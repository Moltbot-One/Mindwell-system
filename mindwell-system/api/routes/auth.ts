import { Router, type Request, type Response } from 'express'
import bcrypt from 'bcryptjs'
import db from '../database/index.js'
import { authMiddleware, generateToken } from '../middleware/auth.js'

const router = Router()

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, password, name } = req.body
    if (!phone || !password || !name) {
      res.status(400).json({ success: false, error: '请填写完整的注册信息' })
      return
    }

    const existing = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone)
    if (existing) {
      res.status(409).json({ success: false, error: '该手机号已注册' })
      return
    }

    const hashedPassword = bcrypt.hashSync(password, 10)
    const result = db.prepare('INSERT INTO users (phone, password, name, role, status) VALUES (?, ?, ?, ?, ?)')
      .run(phone, hashedPassword, name, 'user', 'active')

    const userId = result.lastInsertRowid
    db.prepare('INSERT INTO user_profiles (user_id) VALUES (?)').run(userId)
    db.prepare('INSERT INTO user_settings (user_id) VALUES (?)').run(userId)

    const token = generateToken({ id: Number(userId), phone, name, role: 'user' })

    res.status(201).json({
      success: true,
      data: { token, user: { id: userId, phone, name, role: 'user' } }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '注册失败' })
  }
})

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, password } = req.body
    if (!phone || !password) {
      res.status(400).json({ success: false, error: '请输入手机号和密码' })
      return
    }

    const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone) as any
    if (!user) {
      res.status(401).json({ success: false, error: '手机号或密码错误' })
      return
    }

    const valid = bcrypt.compareSync(password, user.password)
    if (!valid) {
      res.status(401).json({ success: false, error: '手机号或密码错误' })
      return
    }

    if (user.status !== 'active') {
      res.status(403).json({ success: false, error: '账号已被禁用' })
      return
    }

    const token = generateToken({ id: user.id, phone: user.phone, name: user.name, role: user.role })

    res.json({
      success: true,
      data: { token, user: { id: user.id, phone: user.phone, name: user.name, role: user.role } }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '登录失败' })
  }
})

router.get('/me', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = db.prepare('SELECT id, phone, name, role, status, created_at FROM users WHERE id = ?')
      .get(req.user!.id) as any
    if (!user) {
      res.status(404).json({ success: false, error: '用户不存在' })
      return
    }
    res.json({ success: true, data: user })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取用户信息失败' })
  }
})

export default router
