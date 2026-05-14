import { api } from './api'

interface Category {
  id: number
  name: string
  sort_order: number
}

interface Article {
  id: number
  title: string
  summary: string
  content?: string
  category_id: number
  category_name: string
  tags: string[]
  view_count: number
  like_count: number
  isFavorited?: boolean
  created_at: string
}

interface ArticleListResponse {
  list: Article[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export const knowledgeApi = {
  getCategories: () =>
    api.get<Category[]>('/api/knowledge/categories'),

  getArticles: (params: { keyword?: string; categoryId?: number; page?: number; pageSize?: number }) => {
    const query = new URLSearchParams()
    if (params.keyword) query.set('keyword', params.keyword)
    if (params.categoryId) query.set('categoryId', String(params.categoryId))
    if (params.page) query.set('page', String(params.page))
    if (params.pageSize) query.set('pageSize', String(params.pageSize))
    return api.get<ArticleListResponse>(`/api/knowledge/articles?${query.toString()}`)
  },

  getArticle: (id: number) =>
    api.get<Article>(`/api/knowledge/articles/${id}`),

  toggleFavorite: (id: number) =>
    api.post<{ favorited: boolean }>(`/api/knowledge/articles/${id}/favorite`),
}
