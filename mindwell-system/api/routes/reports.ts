import { Router, type Request, type Response } from 'express'
import db from '../database/index.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const reports = db.prepare(`
      SELECT r.*, q.name as questionnaire_name, q.code as questionnaire_code,
             ar.total_score, ar.risk_level
      FROM reports r
      LEFT JOIN assessment_results ar ON r.result_id = ar.id
      LEFT JOIN assessments a ON ar.assessment_id = a.id
      LEFT JOIN questionnaires q ON a.questionnaire_id = q.id
      WHERE r.user_id = ?
      ORDER BY r.generated_at DESC
    `).all(req.user!.id)

    res.json({ success: true, data: reports })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取报告列表失败' })
  }
})

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const report = db.prepare(`
      SELECT r.*, q.name as questionnaire_name, q.code as questionnaire_code,
             ar.total_score, ar.risk_level, ar.dimensions, ar.analysis, ar.suggestions
      FROM reports r
      LEFT JOIN assessment_results ar ON r.result_id = ar.id
      LEFT JOIN assessments a ON ar.assessment_id = a.id
      LEFT JOIN questionnaires q ON a.questionnaire_id = q.id
      WHERE r.id = ? AND r.user_id = ?
    `).get(req.params.id, req.user!.id) as any

    if (!report) {
      res.status(404).json({ success: false, error: '报告不存在' })
      return
    }

    res.json({
      success: true,
      data: {
        ...report,
        content: report.content ? JSON.parse(report.content) : null,
        dimensions: report.dimensions ? JSON.parse(report.dimensions) : null,
        suggestions: report.suggestions ? JSON.parse(report.suggestions) : null
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取报告详情失败' })
  }
})

router.post('/:id/share', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const report = db.prepare('SELECT * FROM reports WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.user!.id) as any
    if (!report) {
      res.status(404).json({ success: false, error: '报告不存在' })
      return
    }

    const shareToken = Buffer.from(JSON.stringify({
      reportId: report.id,
      userId: req.user!.id,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000
    })).toString('base64url')

    res.json({
      success: true,
      data: { shareToken, shareUrl: `/shared-report/${shareToken}` }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '分享报告失败' })
  }
})

export default router
