import { Router, type Request, type Response } from 'express'
import db from '../database/index.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.get('/categories', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order').all()
    res.json({ success: true, data: categories })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取分类列表失败' })
  }
})

router.get('/articles', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { keyword, categoryId, page = '1', pageSize = '10' } = req.query
    const pageNum = Math.max(1, Number(page))
    const sizeNum = Math.min(50, Math.max(1, Number(pageSize)))
    const offset = (pageNum - 1) * sizeNum

    let whereClause = 'WHERE 1=1'
    const params: any[] = []

    if (keyword) {
      whereClause += ' AND (a.title LIKE ? OR a.summary LIKE ? OR a.tags LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`)
    }
    if (categoryId) {
      whereClause += ' AND a.category_id = ?'
      params.push(categoryId)
    }

    const countRow = db.prepare(`SELECT COUNT(*) as total FROM articles a ${whereClause}`).get(...params) as { total: number }
    const articles = db.prepare(`
      SELECT a.*, c.name as category_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      ${whereClause}
      ORDER BY a.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, sizeNum, offset)

    res.json({
      success: true,
      data: {
        list: articles,
        pagination: {
          page: pageNum,
          pageSize: sizeNum,
          total: countRow.total,
          totalPages: Math.ceil(countRow.total / sizeNum)
        }
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取文章列表失败' })
  }
})

router.get('/articles/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const article = db.prepare(`
      SELECT a.*, c.name as category_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.id = ?
    `).get(req.params.id) as any

    if (!article) {
      res.status(404).json({ success: false, error: '文章不存在' })
      return
    }

    db.prepare('UPDATE articles SET view_count = view_count + 1 WHERE id = ?').run(article.id)

    const isFavorited = db.prepare('SELECT id FROM article_favorites WHERE user_id = ? AND article_id = ?')
      .get(req.user!.id, article.id)

    res.json({
      success: true,
      data: {
        ...article,
        tags: article.tags ? JSON.parse(article.tags) : [],
        isFavorited: !!isFavorited
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: '获取文章详情失败' })
  }
})

router.post('/articles/:id/favorite', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const article = db.prepare('SELECT id FROM articles WHERE id = ?').get(req.params.id)
    if (!article) {
      res.status(404).json({ success: false, error: '文章不存在' })
      return
    }

    const existing = db.prepare('SELECT id FROM article_favorites WHERE user_id = ? AND article_id = ?')
      .get(req.user!.id, req.params.id)

    if (existing) {
      db.prepare('DELETE FROM article_favorites WHERE user_id = ? AND article_id = ?')
        .run(req.user!.id, req.params.id)
      db.prepare('UPDATE articles SET like_count = like_count - 1 WHERE id = ?').run(req.params.id)
      res.json({ success: true, data: { favorited: false } })
    } else {
      db.prepare('INSERT INTO article_favorites (user_id, article_id) VALUES (?, ?)')
        .run(req.user!.id, req.params.id)
      db.prepare('UPDATE articles SET like_count = like_count + 1 WHERE id = ?').run(req.params.id)
      res.json({ success: true, data: { favorited: true } })
    }
  } catch (error) {
    res.status(500).json({ success: false, error: '收藏操作失败' })
  }
})

export default router
