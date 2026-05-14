import { Phone, AlertTriangle, Heart, Calendar, CheckCircle, Shield } from 'lucide-react'

const suggestions = [
  {
    icon: Heart,
    title: '定期评估',
    description: '建议每2-4周进行一次心理健康评估，及时了解自身状态变化。',
    color: 'bg-primary-50 dark:bg-primary-900/20 text-primary',
  },
  {
    icon: CheckCircle,
    title: '坚持训练',
    description: '按照康复训练方案坚持练习，循序渐进提高行动能力。',
    color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600',
  },
  {
    icon: Calendar,
    title: '规律作息',
    description: '保持固定的作息时间，充足的睡眠对心理健康至关重要。',
    color: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600',
  },
  {
    icon: Shield,
    title: '寻求支持',
    description: '遇到困难时不要独自承受，及时向家人、朋友或专业人士寻求帮助。',
    color: 'bg-accent-50 dark:bg-accent-900/20 text-accent-600',
  },
]

const hotlines = [
  { name: '全国24小时心理援助热线', number: '400-161-9995', color: 'bg-danger text-white' },
  { name: '北京心理危机研究与干预中心', number: '010-82951332', color: 'bg-primary text-white' },
  { name: '生命热线', number: '400-821-1215', color: 'bg-accent text-white' },
  { name: '希望24热线', number: '400-161-9995', color: 'bg-indigo-600 text-white' },
]

const warningSigns = [
  '持续两周以上的情绪低落或兴趣减退',
  '严重的睡眠障碍（失眠或嗜睡）',
  '出现自伤或自杀念头',
  '无法完成日常工作和生活',
  '社交退缩，回避与人接触',
  '食欲明显变化（暴食或厌食）',
  '频繁的恐慌发作',
  '酒精或药物滥用',
]

export default function Support() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">辅助支持</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">获取个性化建议和专业支持</p>
      </div>

      <div className="card-base bg-gradient-to-r from-danger-50 to-danger-100 dark:from-danger-900/20 dark:to-danger-900/10 border border-danger-200 dark:border-danger-800/30">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="text-danger" size={24} />
          <h2 className="text-lg font-bold text-danger dark:text-danger-300">危机预警说明</h2>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          如果您或您身边的人出现以下情况，请立即寻求专业帮助：
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {warningSigns.map((sign, i) => (
            <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-white/50 dark:bg-gray-800/50">
              <span className="shrink-0 w-5 h-5 rounded-full bg-danger/20 text-danger flex items-center justify-center text-xs font-bold">
                !
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-300">{sign}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-4">个性化建议</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {suggestions.map((item, i) => (
            <div key={i} className="card-base hover-lift">
              <div className={`inline-flex p-3 rounded-xl mb-3 ${item.color}`}>
                <item.icon size={24} />
              </div>
              <h3 className="font-bold text-gray-800 dark:text-white mb-1">{item.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card-base">
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={20} className="text-primary" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">随访计划</h2>
        </div>
        <div className="space-y-3">
          {[
            { date: '第1周', task: '完成初次心理健康评估', done: true },
            { date: '第2周', task: '开始康复训练方案', done: true },
            { date: '第4周', task: '进行第二次评估，对比变化', done: false },
            { date: '第8周', task: '全面评估，调整方案', done: false },
            { date: '第12周', task: '总结评估，制定长期计划', done: false },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                item.done
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                  : 'bg-gray-200 dark:bg-gray-600 text-gray-400'
              }`}>
                {item.done ? <CheckCircle size={18} /> : <span className="text-xs font-bold">{i + 1}</span>}
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${item.done ? 'text-gray-400 line-through' : 'text-gray-700 dark:text-gray-200'}`}>
                  {item.task}
                </p>
              </div>
              <span className="text-xs text-gray-400 shrink-0">{item.date}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Phone size={20} className="text-danger" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">紧急求助热线</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {hotlines.map((hotline, i) => (
            <a
              key={i}
              href={`tel:${hotline.number.replace(/-/g, '')}`}
              className="card-base hover-lift flex items-center gap-4 group"
            >
              <div className={`shrink-0 p-3 rounded-xl ${hotline.color}`}>
                <Phone size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 dark:text-white text-sm group-hover:text-primary transition-default">
                  {hotline.name}
                </p>
                <p className="text-lg font-bold text-primary mt-0.5">{hotline.number}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
