import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Heart, Tag, Eye } from 'lucide-react'
import { knowledgeApi } from '@/services/knowledge'

interface ArticleData {
  id: number
  title: string
  content?: string
  summary: string
  category_id: number
  category_name: string
  tags: string[]
  view_count: number
  like_count: number
  isFavorited?: boolean
  created_at: string
}

export default function ArticleDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [article, setArticle] = useState<ArticleData | null>(null)
  const [loading, setLoading] = useState(true)
  const [favoriting, setFavoriting] = useState(false)

  useEffect(() => {
    if (id) loadArticle()
  }, [id])

  const loadArticle = async () => {
    try {
      const res = await knowledgeApi.getArticle(Number(id))
      setArticle(res.data)
    } catch {
      alert('加载文章失败')
      navigate('/knowledge')
    } finally {
      setLoading(false)
    }
  }

  const handleFavorite = async () => {
    if (!article || favoriting) return
    setFavoriting(true)
    try {
      const res = await knowledgeApi.toggleFavorite(article.id)
      setArticle({ ...article, isFavorited: res.data.favorited })
    } catch {
    } finally {
      setFavoriting(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto animate-pulse space-y-6 p-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
    )
  }

  if (!article) return null

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <button
        onClick={() => navigate('/knowledge')}
        className="flex items-center gap-2 text-gray-500 hover:text-primary transition-default"
      >
        <ArrowLeft size={20} /> 返回知识库
      </button>

      <article className="card-base">
        <div className="flex items-center gap-3 mb-4">
          <span className="px-3 py-1 text-xs bg-primary-50 dark:bg-primary-900/30 text-primary dark:text-primary-200 rounded-full">
            {article.category_name}
          </span>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Eye size={14} /> {article.view_count}
          </div>
          <span className="text-xs text-gray-400">{article.created_at?.slice(0, 10)}</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">{article.title}</h1>

        {article.tags && article.tags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap mb-6">
            <Tag size={14} className="text-gray-400" />
            {article.tags.map((tag, i) => (
              <span key={i} className="px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div
          className="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap"
        >
          {article.content || article.summary}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <button
            onClick={handleFavorite}
            disabled={favoriting}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-default ${
              article.isFavorited
                ? 'bg-danger-50 dark:bg-danger-900/30 text-danger dark:text-danger-300'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <Heart size={16} className={article.isFavorited ? 'fill-current' : ''} />
            {article.isFavorited ? '已收藏' : '收藏'}
          </button>
          <span className="text-xs text-gray-400">收藏 {article.like_count}</span>
        </div>
      </article>

      <div className="card-base">
        <h3 className="font-bold text-gray-800 dark:text-white mb-3">相关推荐</h3>
        <p className="text-sm text-gray-400">更多相关文章即将推荐</p>
      </div>
    </div>
  )
}
