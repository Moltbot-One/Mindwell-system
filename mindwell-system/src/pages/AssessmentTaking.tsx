import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Save, Send, Volume2, Type, X } from 'lucide-react'
import { assessmentApi } from '@/services/assessment'

interface Question {
  id: number
  content: string
  sort_order: number
  options: { value: number; label: string }[] | null
  scoring: { min: number; max: number } | null
}

export default function AssessmentTaking() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [assessment, setAssessment] = useState<any>(null)
  const [questionnaire, setQuestionnaire] = useState<any>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Map<number, number>>(new Map())
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [startTime] = useState(Date.now())
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal')
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    if (id) loadAssessment()
  }, [id])

  const loadAssessment = async () => {
    try {
      const res = await assessmentApi.getAssessment(Number(id))
      const data = res.data
      setAssessment(data)

      const qRes = await assessmentApi.getQuestionnaire(data.questionnaire_id)
      const qData = qRes.data
      setQuestionnaire(qData)
      setQuestions(qData.questions || [])

      if (data.answers && Array.isArray(data.answers)) {
        const map = new Map<number, number>()
        data.answers.forEach((a: any) => map.set(a.question_id, Number(a.answer_value)))
        setAnswers(map)
      }
    } catch {
      alert('加载评估失败')
      navigate('/assessment')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswer = (questionId: number, value: number) => {
    setAnswers((prev) => new Map(prev).set(questionId, value))
  }

  const handleSave = async () => {
    const progress = questions.length > 0 ? answers.size / questions.length : 0
    const answerList = Array.from(answers.entries()).map(([questionId, answerValue]) => ({
      question_id: questionId,
      answer_value: answerValue,
    }))
    try {
      await assessmentApi.saveProgress(Number(id), answerList, progress)
      alert('进度已保存')
    } catch {
      alert('保存失败')
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const answerList = Array.from(answers.entries()).map(([questionId, answerValue]) => ({
        question_id: questionId,
        answer_value: answerValue,
        answer_time_ms: Date.now() - startTime,
      }))
      await assessmentApi.submitAssessment(Number(id), answerList)
      navigate(`/assessment/${id}/result`)
    } catch (err) {
      alert(err instanceof Error ? err.message : '提交失败')
    } finally {
      setSubmitting(false)
      setShowConfirm(false)
    }
  }

  const handleSpeak = useCallback(() => {
    if (!questions[currentIndex]) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(questions[currentIndex].content)
    utterance.lang = 'zh-CN'
    utterance.onend = () => setSpeaking(false)
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }, [currentIndex, questions, speaking])

  const progress = questions.length > 0 ? (answers.size / questions.length) * 100 : 0
  const currentQuestion = questions[currentIndex]
  const currentAnswer = currentQuestion ? answers.get(currentQuestion.id) : undefined
  const allAnswered = questions.length > 0 && answers.size === questions.length
  const fontSizeClass = fontSize === 'xlarge' ? 'text-xl' : fontSize === 'large' ? 'text-lg' : 'text-base'

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto animate-pulse space-y-6 p-6">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    )
  }

  if (assessment?.status === 'completed') {
    navigate(`/assessment/${id}/result`)
    return null
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="sticky top-0 z-10 bg-white/80 dark:bg-surface-card-dark/80 backdrop-blur-sm rounded-xl p-4 shadow">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold text-gray-800 dark:text-white text-sm truncate">
            {questionnaire?.name}
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>
        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </div>

      {currentQuestion && (
        <div className="card-base" key={currentQuestion.id}>
          <div className="flex items-center gap-2 mb-6">
            <span className="shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
              {currentIndex + 1}
            </span>
            <p className={`font-medium text-gray-800 dark:text-white leading-relaxed ${fontSizeClass}`}>
              {currentQuestion.content}
            </p>
          </div>

          {currentQuestion.options ? (
            <div className="space-y-3">
              {currentQuestion.options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleAnswer(currentQuestion.id, option.value)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-default ${
                    currentAnswer === option.value
                      ? 'border-primary bg-primary-50 dark:bg-primary-900/20 text-primary dark:text-primary-200'
                      : 'border-gray-200 dark:border-gray-600 hover:border-primary/50 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                  aria-pressed={currentAnswer === option.value}
                >
                  <span className="font-medium">{option.label}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <input
                type="range"
                min={currentQuestion.scoring?.min || 0}
                max={currentQuestion.scoring?.max || 10}
                value={currentAnswer ?? (currentQuestion.scoring?.min || 0)}
                onChange={(e) => handleAnswer(currentQuestion.id, Number(e.target.value))}
                className="w-full accent-primary"
                aria-label="评分滑块"
              />
              <div className="flex justify-between text-sm text-gray-400">
                <span>{currentQuestion.scoring?.min || 0}</span>
                <span className="text-primary font-bold text-lg">{currentAnswer ?? '-'}</span>
                <span>{currentQuestion.scoring?.max || 10}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="p-2.5 rounded-xl bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-default disabled:opacity-30"
            aria-label="上一题"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
            disabled={currentIndex === questions.length - 1}
            className="p-2.5 rounded-xl bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-default disabled:opacity-30"
            aria-label="下一题"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSpeak}
            className={`p-2.5 rounded-xl border transition-default ${
              speaking
                ? 'bg-primary text-white border-primary'
                : 'bg-white dark:bg-surface-card-dark border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
            aria-label={speaking ? '停止朗读' : '语音朗读'}
            title="语音朗读"
          >
            <Volume2 size={20} />
          </button>
          <button
            onClick={() => setFontSize(fontSize === 'normal' ? 'large' : fontSize === 'large' ? 'xlarge' : 'normal')}
            className="p-2.5 rounded-xl bg-white dark:bg-surface-card-dark border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-default"
            aria-label="调整字体大小"
            title="调整字体大小"
          >
            <Type size={20} />
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2.5 rounded-xl bg-accent-50 dark:bg-accent-900/30 text-accent-600 dark:text-accent-300 font-medium text-sm hover:bg-accent-100 dark:hover:bg-accent-900/50 transition-default"
          >
            <Save size={16} className="inline mr-1" />
            保存
          </button>
          <button
            onClick={() => setShowConfirm(true)}
            disabled={!allAnswered || submitting}
            className="px-4 py-2.5 rounded-xl bg-primary text-white font-medium text-sm hover:bg-primary-500 transition-default disabled:opacity-50"
          >
            <Send size={16} className="inline mr-1" />
            {submitting ? '提交中...' : '提交'}
          </button>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowConfirm(false)}>
          <div className="bg-white dark:bg-surface-card-dark rounded-2xl p-8 max-w-sm w-full mx-4 shadow-xl animate-fade-in" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="确认提交">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">确认提交</h3>
              <button onClick={() => setShowConfirm(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="关闭">
                <X size={20} />
              </button>
            </div>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              您已完成全部 {questions.length} 道题目，确认提交评估吗？提交后将无法修改答案。
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(false)} className="flex-1 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-default">
                返回检查
              </button>
              <button onClick={handleSubmit} disabled={submitting} className="flex-1 py-2.5 rounded-xl bg-primary text-white font-medium hover:bg-primary-500 transition-default disabled:opacity-50">
                {submitting ? '提交中...' : '确认提交'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
