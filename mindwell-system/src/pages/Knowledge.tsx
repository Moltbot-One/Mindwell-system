import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import EmptyState from '@/components/EmptyState'
import { knowledgeApi } from '@/services/knowledge'

interface Category {
  id: number
  name: string
  sort_order: number
}

interface Article {
  id: number
  title: string
  summary: string
  category_id: number
  category_name: string
  tags: string[]
  view_count: number
  like_count: number
  created_at: string
}

export default function Knowledge() {
  const [categories, setCategories] = useState<Category[]>([])
  const [articles, setArticles] = useState<Article[]>([])
  const [activeCategory, setActiveCategory] = useState<number | null>(null)
  const [keyword, setKeyword] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    loadArticles()
  }, [activeCategory, keyword, page])

  const loadCategories = async () => {
    try {
      const res = await knowledgeApi.getCategories()
      setCategories(res.data || [])
    } catch {
    }
  }

  const loadArticles = async () => {
    setLoading(true)
    try {
      const res = await knowledgeApi.getArticles({
        keyword: keyword || undefined,
        categoryId: activeCategory || undefined,
        page,
        pageSize: 9,
      })
      setArticles(res.data?.list || [])
      setTotalPages(res.data?.pagination?.totalPages || 1)
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setKeyword(searchInput)
    setPage(1)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">知识库</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">了解心理健康知识，关爱自己</p>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="搜索文章..."
          className="w-full pl-11 pr-4 py-3 bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white placeholder-gray-400 transition-default focus:border-primary"
          aria-label="搜索文章"
        />
      </form>

      <div className="flex gap-2 flex-wrap" role="tablist" aria-label="文章分类">
        <button
          onClick={() => { setActiveCategory(null); setPage(1) }}
          role="tab"
          aria-selected={activeCategory === null}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-default ${
            activeCategory === null
              ? 'bg-primary text-white'
              : 'bg-white dark:bg-surface-card-dark text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
          }`}
        >
          全部
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => { setActiveCategory(cat.id); setPage(1) }}
            role="tab"
            aria-selected={activeCategory === cat.id}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-default ${
              activeCategory === cat.id
                ? 'bg-primary text-white'
                : 'bg-white dark:bg-surface-card-dark text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-base animate-pulse">
              <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-3" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <EmptyState icon={BookOpen} title="暂无文章" description={keyword ? '未找到相关文章，请尝试其他关键词' : '当前分类下暂无文章'} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((article) => (
            <Link
              key={article.id}
              to={`/knowledge/${article.id}`}
              className="card-base hover-lift block group"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 text-xs bg-primary-50 dark:bg-primary-900/30 text-primary dark:text-primary-200 rounded-full">
                  {article.category_name}
                </span>
              </div>
              <h3 className="font-bold text-gray-800 dark:text-white mb-2 group-hover:text-primary transition-default line-clamp-2">
                {article.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
                {article.summary}
              </p>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span>浏览 {article.view_count}</span>
                <span>收藏 {article.like_count}</span>
                <span className="ml-auto">{article.created_at?.slice(0, 10)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="p-2 rounded-xl bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-default disabled:opacity-30"
            aria-label="上一页"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-gray-500">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-xl bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-default disabled:opacity-30"
            aria-label="下一页"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  )
}
