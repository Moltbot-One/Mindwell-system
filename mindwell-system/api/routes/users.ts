import { Router, type Request, type Response } from 'express'
import db from '../database/index.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/profile', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const profile = db.prepare(`
      SELECT up.*, u.phone, u.name, u.role, u.status, u.created_at
      FROM user_profiles up
      LEFT JOIN users u ON up.user_id = u.id
      WHERE up.user_id = ?
    `).get(req.user!.id) as any

    if (!profile) {
      res.status(404).json({ success: false, error: '用户档案不存在' })
      return
    }

    res.json({ success: true, data: profile })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取用户档案失败' })
  }
})

router.put('/profile', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, gender, birth_date, special_needs, medical_history, emergency_contact } = req.body

    if (name) {
      db.prepare('UPDATE users SET name = ?, updated_at = datetime(\'now\', \'localtime\') WHERE id = ?')
        .run(name, req.user!.id)
    }

    const existing = db.prepare('SELECT id FROM user_profiles WHERE user_id = ?').get(req.user!.id)
    if (existing) {
      const updates: string[] = []
      const values: any[] = []

      if (gender !== undefined) { updates.push('gender = ?'); values.push(gender) }
      if (birth_date !== undefined) { updates.push('birth_date = ?'); values.push(birth_date) }
      if (special_needs !== undefined) { updates.push('special_needs = ?'); values.push(special_needs) }
      if (medical_history !== undefined) { updates.push('medical_history = ?'); values.push(medical_history) }
      if (emergency_contact !== undefined) { updates.push('emergency_contact = ?'); values.push(emergency_contact) }

      if (updates.length > 0) {
        updates.push("updated_at = datetime('now', 'localtime')")
        values.push(req.user!.id)
        db.prepare(`UPDATE user_profiles SET ${updates.join(', ')} WHERE user_id = ?`).run(...values)
      }
    } else {
      db.prepare(`INSERT INTO user_profiles (user_id, gender, birth_date, special_needs, medical_history, emergency_contact) VALUES (?, ?, ?, ?, ?, ?)`)
        .run(req.user!.id, gender || null, birth_date || null, special_needs || null, medical_history || null, emergency_contact || null)
    }

    const profile = db.prepare(`
      SELECT up.*, u.phone, u.name, u.role
      FROM user_profiles up
      LEFT JOIN users u ON up.user_id = u.id
      WHERE up.user_id = ?
    `).get(req.user!.id)

    res.json({ success: true, data: profile })
  } catch (error) {
    res.status(500).json({ success: false, error: '更新用户档案失败' })
  }
})

router.put('/settings', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { font_size, high_contrast, simplified_mode, theme, language } = req.body

    const existing = db.prepare('SELECT id FROM user_settings WHERE user_id = ?').get(req.user!.id)
    if (existing) {
      const updates: string[] = []
      const values: any[] = []

      if (font_size !== undefined) { updates.push('font_size = ?'); values.push(font_size) }
      if (high_contrast !== undefined) { updates.push('high_contrast = ?'); values.push(high_contrast ? 1 : 0) }
      if (simplified_mode !== undefined) { updates.push('simplified_mode = ?'); values.push(simplified_mode ? 1 : 0) }
      if (theme !== undefined) { updates.push('theme = ?'); values.push(theme) }
      if (language !== undefined) { updates.push('language = ?'); values.push(language) }

      if (updates.length > 0) {
        updates.push("updated_at = datetime('now', 'localtime')")
        values.push(req.user!.id)
        db.prepare(`UPDATE user_settings SET ${updates.join(', ')} WHERE user_id = ?`).run(...values)
      }
    } else {
      db.prepare(`INSERT INTO user_settings (user_id, font_size, high_contrast, simplified_mode, theme, language) VALUES (?, ?, ?, ?, ?, ?)`)
        .run(req.user!.id, font_size || 'medium', high_contrast ? 1 : 0, simplified_mode ? 1 : 0, theme || 'light', language || 'zh-CN')
    }

    const settings = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(req.user!.id)
    res.json({ success: true, data: settings })
  } catch (error) {
    res.status(500).json({ success: false, error: '更新用户设置失败' })
  }
})

export default router
