import { Router, type Request, type Response } from 'express'
import db from '../database/index.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.post('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { questionnaire_id } = req.body
    if (!questionnaire_id) {
      res.status(400).json({ success: false, error: '请选择评估量表' })
      return
    }

    const questionnaire = db.prepare('SELECT * FROM questionnaires WHERE id = ? AND status = ?')
      .get(questionnaire_id, 'active') as any
    if (!questionnaire) {
      res.status(404).json({ success: false, error: '量表不存在' })
      return
    }

    const result = db.prepare('INSERT INTO assessments (user_id, questionnaire_id, status, progress) VALUES (?, ?, ?, ?)')
      .run(req.user!.id, questionnaire_id, 'in_progress', 0)

    res.status(201).json({
      success: true,
      data: { id: result.lastInsertRowid, questionnaire_id, status: 'in_progress', progress: 0 }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '创建评估失败' })
  }
})

router.get('/history', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const assessments = db.prepare(`
      SELECT a.*, q.name as questionnaire_name, q.code as questionnaire_code, q.category,
             ar.total_score, ar.risk_level
      FROM assessments a
      LEFT JOIN questionnaires q ON a.questionnaire_id = q.id
      LEFT JOIN assessment_results ar ON a.id = ar.assessment_id
      WHERE a.user_id = ?
      ORDER BY a.started_at DESC
    `).all(req.user!.id)

    res.json({ success: true, data: assessments })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取评估历史失败' })
  }
})

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const assessment = db.prepare(`
      SELECT a.*, q.name as questionnaire_name, q.code as questionnaire_code, q.category
      FROM assessments a
      LEFT JOIN questionnaires q ON a.questionnaire_id = q.id
      WHERE a.id = ? AND a.user_id = ?
    `).get(req.params.id, req.user!.id) as any

    if (!assessment) {
      res.status(404).json({ success: false, error: '评估记录不存在' })
      return
    }

    const answers = db.prepare(`
      SELECT aa.*, q.content as question_content, q.sort_order
      FROM assessment_answers aa
      LEFT JOIN questions q ON aa.question_id = q.id
      WHERE aa.assessment_id = ?
      ORDER BY q.sort_order
    `).all(assessment.id)

    res.json({ success: true, data: { ...assessment, answers } })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取评估详情失败' })
  }
})

router.put('/:id/progress', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const assessment = db.prepare('SELECT * FROM assessments WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user!.id) as any
    if (!assessment) {
      res.status(404).json({ success: false, error: '评估记录不存在' })
      return
    }

    const { answers, progress } = req.body

    if (answers && Array.isArray(answers)) {
      const upsertAnswer = db.prepare(`
        INSERT INTO assessment_answers (assessment_id, question_id, answer_value, answer_time_ms)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(assessment_id, question_id) DO UPDATE SET
          answer_value = excluded.answer_value,
          answer_time_ms = excluded.answer_time_ms,
          answered_at = datetime('now', 'localtime')
      `)

      const transaction = db.transaction(() => {
        for (const ans of answers) {
          upsertAnswer.run(assessment.id, ans.question_id, String(ans.answer_value), ans.answer_time_ms || null)
        }
      })
      transaction()
    }

    if (typeof progress === 'number') {
      db.prepare('UPDATE assessments SET progress = ? WHERE id = ?').run(progress, assessment.id)
    }

    res.json({ success: true, data: { id: assessment.id, progress: progress ?? assessment.progress } })
  } catch (error) {
    res.status(500).json({ success: false, error: '保存进度失败' })
  }
})

router.post('/:id/submit', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const assessment = db.prepare('SELECT * FROM assessments WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user!.id) as any
    if (!assessment) {
      res.status(404).json({ success: false, error: '评估记录不存在' })
      return
    }
    if (assessment.status === 'completed') {
      res.status(400).json({ success: false, error: '评估已提交' })
      return
    }

    const { answers } = req.body
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      res.status(400).json({ success: false, error: '请提交答题数据' })
      return
    }

    const questionnaire = db.prepare('SELECT * FROM questionnaires WHERE id = ?')
      .get(assessment.questionnaire_id) as any
    const questions = db.prepare('SELECT * FROM questions WHERE questionnaire_id = ? ORDER BY sort_order')
      .all(assessment.questionnaire_id) as any[]

    const upsertAnswer = db.prepare(`
      INSERT INTO assessment_answers (assessment_id, question_id, answer_value, answer_time_ms)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(assessment_id, question_id) DO UPDATE SET
        answer_value = excluded.answer_value,
        answer_time_ms = excluded.answer_time_ms,
        answered_at = datetime('now', 'localtime')
    `)

    const transaction = db.transaction(() => {
      for (const ans of answers) {
        upsertAnswer.run(assessment.id, ans.question_id, String(ans.answer_value), ans.answer_time_ms || null)
      }

      const scoringRule = questionnaire.scoring_rule ? JSON.parse(questionnaire.scoring_rule) : null
      const result = calculateScore(answers, questions, scoringRule, questionnaire.code)

      db.prepare('UPDATE assessments SET status = ?, progress = 100, completed_at = datetime(\'now\', \'localtime\') WHERE id = ?')
        .run('completed', assessment.id)

      const existingResult = db.prepare('SELECT id FROM assessment_results WHERE assessment_id = ?').get(assessment.id)
      if (existingResult) {
        db.prepare(`UPDATE assessment_results SET total_score = ?, risk_level = ?, dimensions = ?, analysis = ?, suggestions = ? WHERE assessment_id = ?`)
          .run(result.totalScore, result.riskLevel, JSON.stringify(result.dimensions), result.analysis, JSON.stringify(result.suggestions), assessment.id)
      } else {
        db.prepare(`INSERT INTO assessment_results (assessment_id, total_score, risk_level, dimensions, analysis, suggestions) VALUES (?, ?, ?, ?, ?, ?)`)
          .run(assessment.id, result.totalScore, result.riskLevel, JSON.stringify(result.dimensions), result.analysis, JSON.stringify(result.suggestions))
      }

      const resultRow = db.prepare('SELECT id FROM assessment_results WHERE assessment_id = ?').get(assessment.id) as any
      const existingReport = db.prepare('SELECT id FROM reports WHERE result_id = ?').get(resultRow.id)
      if (!existingReport) {
        const reportContent = generateReportContent(questionnaire, result)
        db.prepare(`INSERT INTO reports (result_id, user_id, report_type, status, content) VALUES (?, ?, ?, ?, ?)`)
          .run(resultRow.id, req.user!.id, 'assessment', 'generated', JSON.stringify(reportContent))
      }
    })

    transaction()

    const assessmentResult = db.prepare(`
      SELECT ar.*, r.id as report_id FROM assessment_results ar
      LEFT JOIN reports r ON r.result_id = ar.id
      WHERE ar.assessment_id = ?
    `).get(assessment.id) as any

    res.json({ success: true, data: assessmentResult })
  } catch (error) {
    res.status(500).json({ success: false, error: '提交评估失败' })
  }
})

router.get('/:id/result', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const assessment = db.prepare('SELECT * FROM assessments WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user!.id) as any
    if (!assessment) {
      res.status(404).json({ success: false, error: '评估记录不存在' })
      return
    }

    const result = db.prepare(`
      SELECT ar.*, q.name as questionnaire_name, q.code as questionnaire_code, q.category
      FROM assessment_results ar
      LEFT JOIN assessments a ON ar.assessment_id = a.id
      LEFT JOIN questionnaires q ON a.questionnaire_id = q.id
      WHERE ar.assessment_id = ?
    `).get(assessment.id) as any

    if (!result) {
      res.status(404).json({ success: false, error: '评估结果不存在' })
      return
    }

    res.json({
      success: true,
      data: {
        ...result,
        dimensions: result.dimensions ? JSON.parse(result.dimensions) : null,
        suggestions: result.suggestions ? JSON.parse(result.suggestions) : null
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取评估结果失败' })
  }
})

interface ScoringRule {
  type: string
  max: number
  reverse_items?: number[]
  levels: { min: number; max: number; level: string; color: string }[]
}

interface ScoreResult {
  totalScore: number
  riskLevel: string
  dimensions: { name: string; score: number; description: string }[]
  analysis: string
  suggestions: { title: string; description: string }[]
}

function calculateScore(
  answers: { question_id: number; answer_value: string | number }[],
  questions: any[],
  scoringRule: ScoringRule | null,
  code: string
): ScoreResult {
  const answerMap = new Map(answers.map(a => [a.question_id, Number(a.answer_value)]))

  let totalScore = 0
  const reverseItems = scoringRule?.reverse_items || []

  questions.forEach((q, index) => {
    const val = answerMap.get(q.id)
    if (val !== undefined) {
      if (reverseItems.includes(index + 1)) {
        const maxOptionVal = 4
        totalScore += maxOptionVal - val
      } else {
        totalScore += val
      }
    }
  })

  let riskLevel = '正常'
  if (scoringRule?.levels) {
    for (const level of scoringRule.levels) {
      if (totalScore >= level.min && totalScore <= level.max) {
        riskLevel = level.level
        break
      }
    }
  }

  const dimensions = calculateDimensions(code, answers, questions)
  const analysis = generateAnalysis(code, totalScore, riskLevel)
  const suggestions = generateSuggestions(code, totalScore, riskLevel)

  return { totalScore, riskLevel, dimensions, analysis, suggestions }
}

function calculateDimensions(
  code: string,
  answers: { question_id: number; answer_value: string | number }[],
  questions: any[]
): { name: string; score: number; description: string }[] {
  const answerMap = new Map(answers.map(a => [a.question_id, Number(a.answer_value)]))

  switch (code) {
    case 'PHQ-9': {
      const emotional = [1, 2, 6].reduce((s, qi) => s + (answerMap.get(questions[qi]?.id) || 0), 0)
      const somatic = [0, 2, 3, 4].reduce((s, qi) => s + (answerMap.get(questions[qi]?.id) || 0), 0)
      const cognitive = [5, 6, 7].reduce((s, qi) => s + (answerMap.get(questions[qi]?.id) || 0), 0)
      return [
        { name: '情绪维度', score: emotional, description: '反映抑郁情绪的核心症状' },
        { name: '躯体维度', score: somatic, description: '反映抑郁的躯体化症状' },
        { name: '认知维度', score: cognitive, description: '反映抑郁的认知功能影响' }
      ]
    }
    case 'GAD-7': {
      const cognitive_anxiety = [1, 2, 6].reduce((s, qi) => s + (answerMap.get(questions[qi]?.id) || 0), 0)
      const somatic_anxiety = [0, 4, 5].reduce((s, qi) => s + (answerMap.get(questions[qi]?.id) || 0), 0)
      const behavioral = [3, 4].reduce((s, qi) => s + (answerMap.get(questions[qi]?.id) || 0), 0)
      return [
        { name: '认知焦虑', score: cognitive_anxiety, description: '反映担忧和恐惧的认知症状' },
        { name: '躯体焦虑', score: somatic_anxiety, description: '反映焦虑的躯体症状' },
        { name: '行为症状', score: behavioral, description: '反映焦虑的行为表现' }
      ]
    }
    case 'PSS-10': {
      const helplessness = [0, 1, 3, 6, 8, 9].reduce((s, qi) => s + (answerMap.get(questions[qi]?.id) || 0), 0)
      const efficacy = [2, 4, 5, 7].reduce((s, qi) => s + (answerMap.get(questions[qi]?.id) || 0), 0)
      return [
        { name: '无助感', score: helplessness, description: '反映面对压力时的无力感' },
        { name: '自我效能', score: efficacy, description: '反映应对压力的信心和能力' }
      ]
    }
    default:
      return [{ name: '总分', score: 0, description: '综合评估得分' }]
  }
}

function generateAnalysis(code: string, totalScore: number, riskLevel: string): string {
  const analyses: Record<string, Record<string, string>> = {
    'PHQ-9': {
      '正常': '您目前的抑郁症状在正常范围内，情绪状态良好。建议继续保持健康的生活方式。',
      '轻度抑郁': '您存在轻度抑郁症状，可能偶尔感到情绪低落或兴趣减退。建议关注自身情绪变化，适当调整生活节奏。',
      '中度抑郁': '您存在中度抑郁症状，情绪低落和功能受损较为明显。建议寻求专业心理咨询帮助。',
      '中重度抑郁': '您存在中重度抑郁症状，日常生活和工作受到明显影响。强烈建议尽快寻求专业心理治疗。',
      '重度抑郁': '您存在重度抑郁症状，需要立即寻求专业帮助。请尽快联系心理健康专业人士或拨打心理援助热线。'
    },
    'GAD-7': {
      '正常': '您目前的焦虑症状在正常范围内，心理状态平稳。',
      '轻度焦虑': '您存在轻度焦虑症状，可能偶尔感到紧张或不安。建议学习放松技巧，保持规律运动。',
      '中度焦虑': '您存在中度焦虑症状，紧张和担忧已影响日常生活。建议寻求专业心理咨询。',
      '重度焦虑': '您存在重度焦虑症状，焦虑已严重影响生活功能。请尽快寻求专业治疗。'
    },
    'PSS-10': {
      '低压力': '您目前的压力水平较低，能够较好地应对生活中的挑战。',
      '中等压力': '您承受中等程度的压力，有时可能感到难以应对。建议学习压力管理技巧。',
      '高压力': '您承受较高水平的压力，可能感到不堪重负。建议积极寻求支持和专业帮助。'
    },
    'PSQI': {
      '睡眠质量好': '您的睡眠质量良好，继续保持健康的睡眠习惯。',
      '睡眠质量差': '您的睡眠质量欠佳，建议改善睡眠环境和习惯。',
      '睡眠质量很差': '您的睡眠质量较差，已影响日间功能。建议咨询医生。',
      '睡眠质量极差': '您的睡眠质量极差，严重影响健康。请尽快就医。'
    },
    'ISI': {
      '无临床失眠': '您目前没有临床意义上的失眠问题。',
      '亚临床失眠': '您存在亚临床失眠，偶尔有入睡或维持睡眠困难。建议改善睡眠习惯。',
      '临床中度失眠': '您存在中度失眠，建议寻求专业帮助。',
      '临床重度失眠': '您存在重度失眠，请尽快就医治疗。'
    },
    'GDS-15': {
      '正常': '您目前的情绪状态良好，没有明显的抑郁倾向。',
      '轻度抑郁': '您存在轻度抑郁倾向，建议增加社交活动和兴趣爱好。',
      '中重度抑郁': '您存在较明显的抑郁症状，建议寻求专业帮助。'
    },
    'MMSE': {
      '认知功能正常': '您的认知功能在正常范围内。',
      '轻度认知障碍': '您存在轻度认知功能下降，建议进行认知训练。',
      '中度认知障碍': '您存在中度认知障碍，建议就医评估。',
      '重度认知障碍': '您存在严重认知障碍，请尽快就医。'
    },
    'ADL': {
      '完全自理': '您的日常生活能力良好，能够完全自理。',
      '轻度依赖': '您在部分日常活动中需要少量帮助，建议加强锻炼。',
      '中度依赖': '您在较多日常活动中需要帮助，建议制定康复计划。',
      '重度依赖': '您在大部分日常活动中需要他人帮助，建议寻求照护支持。'
    }
  }
  return analyses[code]?.[riskLevel] || '评估结果分析：您的得分为' + totalScore + '，风险等级为' + riskLevel + '。'
}

function generateSuggestions(code: string, totalScore: number, riskLevel: string): { title: string; description: string }[] {
  const baseSuggestions: Record<string, { title: string; description: string }[]> = {
    'PHQ-9': [
      { title: '规律运动', description: '每周进行至少150分钟中等强度有氧运动，如快走、游泳等。' },
      { title: '社交活动', description: '保持与家人朋友的联系，参加社区活动，避免社交隔离。' },
      { title: '规律作息', description: '保持固定的起床和就寝时间，确保充足睡眠。' },
      { title: '专业咨询', description: '如症状持续或加重，请及时寻求心理咨询师或精神科医生的帮助。' }
    ],
    'GAD-7': [
      { title: '深呼吸练习', description: '每天练习腹式呼吸10-15分钟，帮助缓解焦虑症状。' },
      { title: '正念冥想', description: '每天进行10-20分钟正念练习，关注当下，减少对未来的过度担忧。' },
      { title: '限制咖啡因', description: '减少咖啡、茶等含咖啡因饮品的摄入。' },
      { title: '专业帮助', description: '如焦虑严重影响生活，建议寻求认知行为治疗等专业帮助。' }
    ],
    'PSS-10': [
      { title: '时间管理', description: '合理规划日程，区分紧急和重要事项，避免过度承诺。' },
      { title: '放松训练', description: '学习渐进性肌肉放松法，每天练习15-20分钟。' },
      { title: '运动减压', description: '规律运动是缓解压力的有效方法，建议每周运动3-5次。' },
      { title: '社交支持', description: '与信任的人分享感受，不要独自承受压力。' }
    ],
    'PSQI': [
      { title: '睡眠环境', description: '保持卧室安静、黑暗、凉爽，温度控制在18-22度。' },
      { title: '睡前习惯', description: '建立固定的睡前仪式，避免睡前使用电子设备。' },
      { title: '限制午睡', description: '午睡控制在30分钟以内，下午3点后避免午睡。' },
      { title: '就医咨询', description: '如睡眠问题持续超过一个月，建议就医检查。' }
    ],
    'ISI': [
      { title: '睡眠卫生', description: '保持规律的作息时间，避免在床上做与睡眠无关的事。' },
      { title: '刺激控制', description: '如果20分钟内无法入睡，起床做些放松的事，有睡意再回床。' },
      { title: '认知调整', description: '减少对睡眠的过度关注和焦虑，接受偶尔的睡眠不佳。' },
      { title: '专业治疗', description: '严重失眠建议接受失眠认知行为治疗(CBT-I)。' }
    ],
    'GDS-15': [
      { title: '增加活动', description: '鼓励参与社区活动和兴趣小组，保持生活充实。' },
      { title: '家庭关怀', description: '家人应多陪伴、倾听，关注老人的情感需求。' },
      { title: '规律运动', description: '适合老年人的运动如太极拳、散步，有助于改善情绪。' },
      { title: '专业评估', description: '如抑郁症状明显，建议到专业机构进行评估和治疗。' }
    ],
    'MMSE': [
      { title: '认知训练', description: '进行记忆、注意力、计算力等方面的认知训练。' },
      { title: '脑力活动', description: '阅读、下棋、学习新技能等有助于保持认知功能。' },
      { title: '社交互动', description: '保持积极的社交活动，与人交流有助于维持认知能力。' },
      { title: '医学评估', description: '建议定期进行认知功能评估，排除可治疗的认知障碍原因。' }
    ],
    'ADL': [
      { title: '功能锻炼', description: '针对受限的日常活动进行针对性训练。' },
      { title: '辅助器具', description: '适当使用辅助器具如扶手、防滑垫等提高自理能力。' },
      { title: '居家改造', description: '优化居家环境，消除安全隐患，方便日常活动。' },
      { title: '康复指导', description: '在专业康复师指导下制定个性化训练计划。' }
    ]
  }
  return baseSuggestions[code] || [
    { title: '保持健康生活方式', description: '规律作息、均衡饮食、适度运动。' },
    { title: '寻求专业帮助', description: '如有需要，请咨询专业医生或心理咨询师。' }
  ]
}

function generateReportContent(questionnaire: any, result: ScoreResult): any {
  return {
    title: `${questionnaire.name}评估报告`,
    questionnaire: {
      name: questionnaire.name,
      code: questionnaire.code,
      category: questionnaire.category
    },
    result: {
      totalScore: result.totalScore,
      riskLevel: result.riskLevel,
      dimensions: result.dimensions,
      analysis: result.analysis,
      suggestions: result.suggestions
    },
    generatedAt: new Date().toISOString()
  }
}

export default router
