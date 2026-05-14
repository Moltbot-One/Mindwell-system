import { Router, type Request, type Response } from 'express'
import db from '../database/index.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

const dimensions = [
  {
    id: 'adl',
    name: '日常生活活动(ADL)',
    description: '评估基本生活自理能力，包括进食、穿衣、如厕、洗澡等',
    items: [
      { id: 'adl_eating', name: '进食', description: '能否独立完成进食' },
      { id: 'adl_dressing', name: '穿衣', description: '能否独立完成穿脱衣物' },
      { id: 'adl_toileting', name: '如厕', description: '能否独立完成如厕' },
      { id: 'adl_bathing', name: '洗澡', description: '能否独立完成洗浴' },
      { id: 'adl_mobility', name: '行走', description: '能否独立行走或移动' },
      { id: 'adl_stairs', name: '上下楼梯', description: '能否独立上下楼梯' }
    ]
  },
  {
    id: 'motor',
    name: '运动功能',
    description: '评估肢体运动能力和平衡协调能力',
    items: [
      { id: 'motor_balance', name: '平衡能力', description: '站立和行走时的平衡状态' },
      { id: 'motor_strength', name: '肌力', description: '四肢肌肉力量' },
      { id: 'motor_coordination', name: '协调性', description: '手眼协调和精细动作' },
      { id: 'motor_flexibility', name: '柔韧性', description: '关节活动范围' },
      { id: 'motor_endurance', name: '耐力', description: '持续运动的能力' }
    ]
  },
  {
    id: 'cognitive',
    name: '认知功能',
    description: '评估记忆力、注意力、定向力等认知能力',
    items: [
      { id: 'cog_memory', name: '记忆力', description: '短期和长期记忆能力' },
      { id: 'cog_attention', name: '注意力', description: '集中注意力的能力' },
      { id: 'cog_orientation', name: '定向力', description: '对时间、地点和人物的认知' },
      { id: 'cog_calculation', name: '计算力', description: '基本数学运算能力' },
      { id: 'cog_language', name: '语言能力', description: '理解和表达能力' }
    ]
  },
  {
    id: 'social',
    name: '社会功能',
    description: '评估社交能力和日常生活参与程度',
    items: [
      { id: 'soc_interaction', name: '社交互动', description: '与他人交流互动的能力' },
      { id: 'soc_community', name: '社区参与', description: '参与社区活动的程度' },
      { id: 'soc_hobby', name: '兴趣爱好', description: '维持兴趣爱好的能力' },
      { id: 'soc_selfcare', name: '自我管理', description: '管理个人事务的能力' }
    ]
  }
]

const trainingPlans = [
  {
    id: 1,
    name: '日常生活能力提升计划',
    targetDimension: 'adl',
    level: 'basic',
    description: '针对日常生活活动能力的基础训练方案',
    exercises: [
      { name: '进食训练', description: '练习使用餐具，提高进食独立性', duration: '15分钟/次', frequency: '每日2次' },
      { name: '穿衣训练', description: '练习穿脱衣物，使用辅助工具', duration: '10分钟/次', frequency: '每日2次' },
      { name: '如厕训练', description: '练习独立如厕，使用辅助设施', duration: '10分钟/次', frequency: '按需' },
      { name: '行走训练', description: '在安全环境下练习行走', duration: '20分钟/次', frequency: '每日2次' }
    ]
  },
  {
    id: 2,
    name: '运动功能康复计划',
    targetDimension: 'motor',
    level: 'basic',
    description: '改善运动功能和身体协调性的训练方案',
    exercises: [
      { name: '平衡训练', description: '单脚站立、直线行走等平衡练习', duration: '15分钟/次', frequency: '每日1次' },
      { name: '肌力训练', description: '使用弹力带进行轻度抗阻训练', duration: '20分钟/次', frequency: '每周3次' },
      { name: '柔韧性训练', description: '关节活动度和拉伸练习', duration: '15分钟/次', frequency: '每日1次' },
      { name: '协调性训练', description: '手指操、手眼协调练习', duration: '10分钟/次', frequency: '每日2次' }
    ]
  },
  {
    id: 3,
    name: '认知功能训练计划',
    targetDimension: 'cognitive',
    level: 'basic',
    description: '维持和改善认知功能的训练方案',
    exercises: [
      { name: '记忆训练', description: '图片记忆、词语回忆等练习', duration: '15分钟/次', frequency: '每日1次' },
      { name: '注意力训练', description: '数字查找、图形辨识等练习', duration: '10分钟/次', frequency: '每日2次' },
      { name: '计算训练', description: '简单数学运算和逻辑推理', duration: '10分钟/次', frequency: '每日1次' },
      { name: '语言训练', description: '朗读、词语联想等练习', duration: '15分钟/次', frequency: '每日1次' }
    ]
  },
  {
    id: 4,
    name: '社会功能提升计划',
    targetDimension: 'social',
    level: 'basic',
    description: '增强社交能力和社区参与度的训练方案',
    exercises: [
      { name: '社交技能训练', description: '对话练习、情感表达训练', duration: '20分钟/次', frequency: '每周3次' },
      { name: '社区活动参与', description: '参加社区组织的各类活动', duration: '60分钟/次', frequency: '每周2次' },
      { name: '兴趣培养', description: '选择1-2项兴趣爱好进行培养', duration: '30分钟/次', frequency: '每周3次' },
      { name: '自我管理训练', description: '时间管理、财务管理等练习', duration: '15分钟/次', frequency: '每日1次' }
    ]
  }
]

router.get('/dimensions', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  res.json({ success: true, data: dimensions })
})

router.post('/assess', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { scores } = req.body
    if (!scores || typeof scores !== 'object') {
      res.status(400).json({ success: false, error: '请提交评分数据' })
      return
    }

    const adlScore = calculateDimensionScore(scores, 'adl')
    const motorScore = calculateDimensionScore(scores, 'motor')
    const cognitiveScore = calculateDimensionScore(scores, 'cognitive')
    const socialScore = calculateDimensionScore(scores, 'social')
    const totalScore = (adlScore + motorScore + cognitiveScore + socialScore) / 4

    let level: string
    if (totalScore >= 80) level = '优秀'
    else if (totalScore >= 60) level = '良好'
    else if (totalScore >= 40) level = '一般'
    else if (totalScore >= 20) level = '较差'
    else level = '需要帮助'

    const suggestions = generateActionSuggestions(adlScore, motorScore, cognitiveScore, socialScore)

    db.prepare(`
      INSERT INTO action_assessments (user_id, adl_score, motor_score, cognitive_score, social_score, total_score, level, suggestions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user!.id, adlScore, motorScore, cognitiveScore, socialScore, totalScore, level, JSON.stringify(suggestions))

    res.json({
      success: true,
      data: {
        adlScore,
        motorScore,
        cognitiveScore,
        socialScore,
        totalScore,
        level,
        suggestions
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '评估提交失败' })
  }
})

router.get('/history', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const history = db.prepare('SELECT * FROM action_assessments WHERE user_id = ? ORDER BY created_at DESC')
      .all(req.user!.id)
    res.json({
      success: true,
      data: history.map((h: any) => ({
        ...h,
        suggestions: h.suggestions ? JSON.parse(h.suggestions) : []
      }))
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取评估历史失败' })
  }
})

router.get('/training-plans', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { dimension } = req.query
    let plans = trainingPlans
    if (dimension) {
      plans = trainingPlans.filter(p => p.targetDimension === dimension)
    }
    res.json({ success: true, data: plans })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取训练方案失败' })
  }
})

function calculateDimensionScore(scores: Record<string, number>, prefix: string): number {
  const dim = dimensions.find(d => d.id === prefix)
  if (!dim) return 0

  let total = 0
  let count = 0
  for (const item of dim.items) {
    if (scores[item.id] !== undefined) {
      total += scores[item.id]
      count++
    }
  }

  return count > 0 ? Math.round(total / count) : 0
}

function generateActionSuggestions(
  adlScore: number,
  motorScore: number,
  cognitiveScore: number,
  socialScore: number
): { dimension: string; score: number; level: string; suggestion: string }[] {
  const results: { dimension: string; score: number; level: string; suggestion: string }[] = []

  const evaluate = (name: string, score: number, good: string, medium: string, poor: string) => {
    let level: string, suggestion: string
    if (score >= 70) {
      level = '良好'
      suggestion = good
    } else if (score >= 40) {
      level = '一般'
      suggestion = medium
    } else {
      level = '需要改善'
      suggestion = poor
    }
    results.push({ dimension: name, score, level, suggestion })
  }

  evaluate('日常生活活动', adlScore,
    '日常生活活动能力良好，继续保持独立生活的能力。',
    '部分日常活动需要帮助，建议针对性训练提高自理能力。',
    '日常生活活动能力较差，建议制定详细的康复训练计划，必要时寻求照护支持。'
  )
  evaluate('运动功能', motorScore,
    '运动功能良好，建议保持规律运动习惯。',
    '运动功能有所下降，建议增加平衡和肌力训练。',
    '运动功能较差，建议在康复师指导下进行系统训练。'
  )
  evaluate('认知功能', cognitiveScore,
    '认知功能良好，建议继续进行脑力活动保持认知水平。',
    '认知功能有所下降，建议增加认知训练频率。',
    '认知功能较差，建议就医评估并进行专业认知康复训练。'
  )
  evaluate('社会功能', socialScore,
    '社会功能良好，建议继续保持积极的社交活动。',
    '社会功能有所下降，建议增加社交活动和社区参与。',
    '社会功能较差，建议家人协助增加社交互动，必要时寻求专业支持。'
  )

  return results
}

export default router
