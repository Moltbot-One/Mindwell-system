import { useState, useEffect, useRef } from 'react'
import { Send, MessageCircle, User, Bot, Headphones } from 'lucide-react'
import { qaApi } from '@/services/qa'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

const quickQuestions = [
  '如何缓解焦虑？',
  '失眠了怎么办？',
  '什么时候该看心理医生？',
  '如何管理压力？',
  '运动对心理健康有什么好处？',
]

export default function SmartQA() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadHistory()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadHistory = async () => {
    try {
      const res = await qaApi.getHistory()
      const history: Message[] = (res.data || []).flatMap((item: any) => [
        {
          id: `q-${item.id}`,
          role: 'user' as const,
          content: item.question,
          timestamp: item.created_at,
        },
        {
          id: `a-${item.id}`,
          role: 'assistant' as const,
          content: item.answer,
          timestamp: item.created_at,
        },
      ])
      setMessages(history)
    } catch {
    }
  }

  const handleSend = async (text?: string) => {
    const question = text || input.trim()
    if (!question || sending) return

    setInput('')
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])
    setSending(true)

    try {
      const res = await qaApi.ask(question)
      const botMsg: Message = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.data.answer,
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, botMsg])
    } catch {
      const errorMsg: Message = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        content: '抱歉，我暂时无法回答这个问题。请拨打心理援助热线400-161-9995获取帮助。',
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col animate-fade-in">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">智能问答</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">为您解答心理健康相关问题</p>
      </div>

      {messages.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center gap-6">
          <div className="p-4 rounded-2xl bg-primary-50 dark:bg-primary-900/20">
            <MessageCircle size={48} className="text-primary" />
          </div>
          <p className="text-gray-400 text-center">您好！我是MindWell智能助手，<br />有什么心理健康问题可以问我</p>
          <div className="flex flex-wrap gap-2 justify-center max-w-md">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                className="px-3 py-1.5 bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 rounded-xl text-sm text-gray-600 dark:text-gray-300 hover:border-primary hover:text-primary transition-default"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {messages.length > 0 && (
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  msg.role === 'user'
                    ? 'bg-primary text-white'
                    : 'bg-accent-50 dark:bg-accent-900/30 text-accent-600 dark:text-accent-300'
                }`}
              >
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-tr-sm'
                    : 'bg-white dark:bg-surface-card-dark text-gray-700 dark:text-gray-200 rounded-tl-sm shadow-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex gap-3">
              <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-accent-50 dark:bg-accent-900/30 text-accent-600 dark:text-accent-300">
                <Bot size={16} />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white dark:bg-surface-card-dark shadow-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      <div className="mt-4 space-y-3">
        {messages.length > 0 && messages.length < 3 && (
          <div className="flex flex-wrap gap-2">
            {quickQuestions.slice(0, 3).map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                className="px-3 py-1.5 bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 rounded-xl text-xs text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary transition-default"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入您的问题..."
              className="w-full px-4 py-3 bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 rounded-xl text-gray-800 dark:text-white placeholder-gray-400 transition-default focus:border-primary"
              disabled={sending}
              aria-label="输入问题"
            />
          </div>
          <button
            onClick={() => handleSend()}
            disabled={sending || !input.trim()}
            className="px-4 py-3 bg-primary text-white rounded-xl hover:bg-primary-500 transition-default disabled:opacity-50"
            aria-label="发送"
          >
            <Send size={20} />
          </button>
        </div>

        <div className="flex items-center justify-center">
          <a
            href="tel:4001619995"
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-danger transition-default"
          >
            <Headphones size={14} />
            如需人工服务，请拨打心理援助热线
          </a>
        </div>
      </div>
    </div>
  )
}
