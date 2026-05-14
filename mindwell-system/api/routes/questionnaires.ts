import { Router, type Request, type Response } from 'express'
import db from '../database/index.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.query
    let questionnaires: any[]
    if (category) {
      questionnaires = db.prepare('SELECT * FROM questionnaires WHERE category = ? AND status = ? ORDER BY id')
        .all(category, 'active')
    } else {
      questionnaires = db.prepare('SELECT * FROM questionnaires WHERE status = ? ORDER BY id')
        .all('active')
    }
    res.json({ success: true, data: questionnaires })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取量表列表失败' })
  }
})

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const questionnaire = db.prepare('SELECT * FROM questionnaires WHERE id = ? AND status = ?')
      .get(req.params.id, 'active') as any
    if (!questionnaire) {
      res.status(404).json({ success: false, error: '量表不存在' })
      return
    }

    const questions = db.prepare('SELECT * FROM questions WHERE questionnaire_id = ? ORDER BY sort_order')
      .all(questionnaire.id)

    res.json({
      success: true,
      data: {
        ...questionnaire,
        questions: questions.map((q: any) => ({
          ...q,
          options: q.options ? JSON.parse(q.options) : null,
          scoring: q.scoring ? JSON.parse(q.scoring) : null
        }))
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取量表详情失败' })
  }
})

export default router
