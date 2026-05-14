import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import bcrypt from 'bcryptjs'

const DB_DIR = path.resolve(process.cwd(), 'data')
const DB_PATH = path.join(DB_DIR, 'mindwell.db')

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

export function createDatabase(): Database.Database {
  ensureDir(DB_DIR)
  const db = new Database(DB_PATH)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  return db
}

export function initTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS user_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      gender TEXT,
      birth_date TEXT,
      special_needs TEXT,
      medical_history TEXT,
      emergency_contact TEXT,
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      font_size TEXT DEFAULT 'medium',
      high_contrast INTEGER DEFAULT 0,
      simplified_mode INTEGER DEFAULT 0,
      theme TEXT DEFAULT 'light',
      language TEXT DEFAULT 'zh-CN',
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS questionnaires (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      target_audience TEXT,
      question_count INTEGER,
      estimated_minutes INTEGER,
      scoring_rule TEXT,
      version TEXT DEFAULT '1.0',
      status TEXT DEFAULT 'active'
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      questionnaire_id INTEGER NOT NULL,
      sort_order INTEGER NOT NULL,
      content TEXT NOT NULL,
      type TEXT DEFAULT 'single',
      options TEXT,
      scoring TEXT,
      required INTEGER DEFAULT 1,
      FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id)
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      questionnaire_id INTEGER NOT NULL,
      status TEXT DEFAULT 'in_progress',
      progress REAL DEFAULT 0,
      started_at TEXT DEFAULT (datetime('now', 'localtime')),
      completed_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (questionnaire_id) REFERENCES questionnaires(id)
    );

    CREATE TABLE IF NOT EXISTS assessment_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assessment_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      answer_value TEXT,
      answer_time_ms INTEGER,
      answered_at TEXT DEFAULT (datetime('now', 'localtime')),
      UNIQUE(assessment_id, question_id),
      FOREIGN KEY (assessment_id) REFERENCES assessments(id),
      FOREIGN KEY (question_id) REFERENCES questions(id)
    );

    CREATE TABLE IF NOT EXISTS assessment_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assessment_id INTEGER UNIQUE NOT NULL,
      total_score REAL,
      risk_level TEXT,
      dimensions TEXT,
      analysis TEXT,
      suggestions TEXT,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (assessment_id) REFERENCES assessments(id)
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      result_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      report_type TEXT DEFAULT 'assessment',
      status TEXT DEFAULT 'generated',
      content TEXT,
      generated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (result_id) REFERENCES assessment_results(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      parent_id INTEGER,
      sort_order INTEGER DEFAULT 0,
      icon TEXT,
      FOREIGN KEY (parent_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      summary TEXT,
      tags TEXT,
      cover_image TEXT,
      view_count INTEGER DEFAULT 0,
      like_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      updated_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS article_favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      article_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      UNIQUE(user_id, article_id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (article_id) REFERENCES articles(id)
    );

    CREATE TABLE IF NOT EXISTS qa_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS action_assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      adl_score REAL,
      motor_score REAL,
      cognitive_score REAL,
      social_score REAL,
      total_score REAL,
      level TEXT,
      suggestions TEXT,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `)
}

export function seedData(db: Database.Database) {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }
  if (userCount.count > 0) return

  const insertUser = db.prepare(`
    INSERT INTO users (phone, password, name, role, status) VALUES (?, ?, ?, ?, ?)
  `)
  const hashedPassword = bcrypt.hashSync('123456', 10)
  const result = insertUser.run('13800138000', hashedPassword, '测试用户', 'user', 'active')
  const userId = result.lastInsertRowid

  db.prepare(`INSERT INTO user_profiles (user_id, gender, birth_date, special_needs, medical_history, emergency_contact) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(userId, 'male', '1960-05-15', '', '', '{"name":"紧急联系人","phone":"13900139000","relation":"配偶"}')

  db.prepare(`INSERT INTO user_settings (user_id, font_size, high_contrast, simplified_mode, theme, language) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(userId, 'large', 0, 1, 'light', 'zh-CN')

  seedQuestionnaires(db)
  seedCategoriesAndArticles(db)
}

function seedQuestionnaires(db: Database.Database) {
  const insertQ = db.prepare(`
    INSERT INTO questionnaires (code, name, category, description, target_audience, question_count, estimated_minutes, scoring_rule, version, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertQuestion = db.prepare(`
    INSERT INTO questions (questionnaire_id, sort_order, content, type, options, scoring, required)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)

  const phq9Options = JSON.stringify([
    { label: '完全没有', value: 0 },
    { label: '有几天', value: 1 },
    { label: '一半以上天数', value: 2 },
    { label: '几乎每天', value: 3 }
  ])
  const phq9Scoring = JSON.stringify({ type: 'sum', max: 27, levels: [
    { min: 0, max: 4, level: '正常', color: 'green' },
    { min: 5, max: 9, level: '轻度抑郁', color: 'yellow' },
    { min: 10, max: 14, level: '中度抑郁', color: 'orange' },
    { min: 15, max: 19, level: '中重度抑郁', color: 'red' },
    { min: 20, max: 27, level: '重度抑郁', color: 'darkred' }
  ]})

  const phq9Id = insertQ.run('PHQ-9', '患者健康问卷-9', 'depression', 'PHQ-9是国际通用的抑郁症状筛查量表，用于评估过去两周内的抑郁症状严重程度。', '成年人', 9, 5, phq9Scoring, '1.0', 'active').lastInsertRowid

  const phq9Questions = [
    '做事时提不起劲或没有兴趣',
    '感到心情低落、沮丧或绝望',
    '入睡困难、睡不安稳或睡眠过多',
    '感觉疲倦或没有活力',
    '食欲不振或吃太多',
    '觉得自己很糟，或觉得自己很失败，或让自己和家人失望',
    '对事物专注有困难，例如阅读报纸或看电视',
    '动作或说话速度缓慢到别人可以察觉，或正好相反，烦躁不安地动来动去',
    '有不如死掉或用某种方式伤害自己的念头'
  ]
  phq9Questions.forEach((q, i) => {
    insertQuestion.run(phq9Id, i + 1, q, 'single', phq9Options, phq9Scoring, 1)
  })

  const gad7Options = JSON.stringify([
    { label: '完全没有', value: 0 },
    { label: '有几天', value: 1 },
    { label: '一半以上天数', value: 2 },
    { label: '几乎每天', value: 3 }
  ])
  const gad7Scoring = JSON.stringify({ type: 'sum', max: 21, levels: [
    { min: 0, max: 4, level: '正常', color: 'green' },
    { min: 5, max: 9, level: '轻度焦虑', color: 'yellow' },
    { min: 10, max: 14, level: '中度焦虑', color: 'orange' },
    { min: 15, max: 21, level: '重度焦虑', color: 'red' }
  ]})

  const gad7Id = insertQ.run('GAD-7', '广泛性焦虑量表-7', 'anxiety', 'GAD-7是国际通用的焦虑症状筛查量表，用于评估过去两周内的焦虑症状严重程度。', '成年人', 7, 4, gad7Scoring, '1.0', 'active').lastInsertRowid

  const gad7Questions = [
    '感到紧张、焦虑或烦躁',
    '不能停止或控制担忧',
    '对各种各样的事情担忧过多',
    '很难放松下来',
    '由于不安而无法静坐',
    '变得容易烦恼或急躁',
    '感到似乎将有可怕的事情发生而害怕'
  ]
  gad7Questions.forEach((q, i) => {
    insertQuestion.run(gad7Id, i + 1, q, 'single', gad7Options, gad7Scoring, 1)
  })

  const pss10Options = JSON.stringify([
    { label: '从不', value: 0 },
    { label: '几乎不', value: 1 },
    { label: '有时', value: 2 },
    { label: '经常', value: 3 },
    { label: '总是', value: 4 }
  ])
  const pss10Scoring = JSON.stringify({ type: 'sum_reverse', reverse_items: [3, 4, 6, 7], max: 40, levels: [
    { min: 0, max: 13, level: '低压力', color: 'green' },
    { min: 14, max: 26, level: '中等压力', color: 'yellow' },
    { min: 27, max: 40, level: '高压力', color: 'red' }
  ]})

  const pss10Id = insertQ.run('PSS-10', '知觉压力量表-10', 'stress', 'PSS-10用于评估个体在过去一个月中对生活事件的感知压力水平。', '成年人', 10, 5, pss10Scoring, '1.0', 'active').lastInsertRowid

  const pss10Questions = [
    '在过去一个月中，您是否因为意料之外的事情发生而感到心烦意乱？',
    '在过去一个月中，您是否感觉无法控制生活中重要的事情？',
    '在过去一个月中，您是否感到紧张和压力？',
    '在过去一个月中，您是否对处理个人事务的能力感到有信心？',
    '在过去一个月中，您是否觉得事情进展顺利？',
    '在过去一个月中，您是否发现自己无法应付所有必须要做的事情？',
    '在过去一个月中，您是否能够控制生活中的恼怒情绪？',
    '在过去一个月中，您是否觉得一切都在掌控之中？',
    '在过去一个月中，您是否因为事情超出控制而生气？',
    '在过去一个月中，您是否觉得困难堆积如山无法克服？'
  ]
  pss10Questions.forEach((q, i) => {
    insertQuestion.run(pss10Id, i + 1, q, 'single', pss10Options, pss10Scoring, 1)
  })

  const psqiOptions = JSON.stringify([
    { label: '非常好', value: 0 },
    { label: '较好', value: 1 },
    { label: '较差', value: 2 },
    { label: '非常差', value: 3 }
  ])
  const psqiScoring = JSON.stringify({ type: 'sum', max: 21, levels: [
    { min: 0, max: 5, level: '睡眠质量好', color: 'green' },
    { min: 6, max: 10, level: '睡眠质量差', color: 'yellow' },
    { min: 11, max: 15, level: '睡眠质量很差', color: 'orange' },
    { min: 16, max: 21, level: '睡眠质量极差', color: 'red' }
  ]})

  const psqiId = insertQ.run('PSQI', '匹兹堡睡眠质量指数', 'sleep', 'PSQI用于评估过去一个月的睡眠质量，涵盖睡眠质量、入睡时间、睡眠时间、睡眠效率、睡眠障碍、催眠药物和日间功能障碍等维度。', '成年人', 10, 8, psqiScoring, '1.0', 'active').lastInsertRowid

  const psqiQuestions = [
    '过去一个月，您总体睡眠质量如何？',
    '过去一个月，您通常需要多长时间才能入睡？',
    '过去一个月，您每晚实际睡眠时间有多长？',
    '过去一个月，您是否因夜间醒来或早醒而影响睡眠？',
    '过去一个月，您是否需要起床如厕？',
    '过去一个月，您是否感觉呼吸不畅？',
    '过去一个月，您是否咳嗽或打鼾影响睡眠？',
    '过去一个月，您是否感觉太冷或太热影响睡眠？',
    '过去一个月，您是否使用药物帮助睡眠？',
    '过去一个月，您在开车、吃饭或参与社交时是否难以保持清醒？'
  ]
  psqiQuestions.forEach((q, i) => {
    insertQuestion.run(psqiId, i + 1, q, 'single', psqiOptions, psqiScoring, 1)
  })

  const isiOptions = JSON.stringify([
    { label: '无', value: 0 },
    { label: '轻度', value: 1 },
    { label: '中度', value: 2 },
    { label: '重度', value: 3 },
    { label: '极重度', value: 4 }
  ])
  const isiScoring = JSON.stringify({ type: 'sum', max: 28, levels: [
    { min: 0, max: 7, level: '无临床失眠', color: 'green' },
    { min: 8, max: 14, level: '亚临床失眠', color: 'yellow' },
    { min: 15, max: 21, level: '临床中度失眠', color: 'orange' },
    { min: 22, max: 28, level: '临床重度失眠', color: 'red' }
  ]})

  const isiId = insertQ.run('ISI', '失眠严重程度指数', 'sleep', 'ISI用于评估失眠症状的严重程度，包括入睡困难、维持睡眠困难和早醒等问题。', '有失眠困扰的成年人', 7, 4, isiScoring, '1.0', 'active').lastInsertRowid

  const isiQuestions = [
    '入睡困难的严重程度',
    '维持睡眠困难的严重程度',
    '早醒的严重程度',
    '对目前睡眠模式的满意度',
    '睡眠问题对日间功能的影响程度',
    '睡眠问题对他人可观察到的程度',
    '对睡眠问题的担忧程度'
  ]
  isiQuestions.forEach((q, i) => {
    insertQuestion.run(isiId, i + 1, q, 'single', isiOptions, isiScoring, 1)
  })

  const gdsOptions = JSON.stringify([
    { label: '是', value: 1 },
    { label: '否', value: 0 }
  ])
  const gdsScoring = JSON.stringify({ type: 'sum', max: 15, levels: [
    { min: 0, max: 4, level: '正常', color: 'green' },
    { min: 5, max: 9, level: '轻度抑郁', color: 'yellow' },
    { min: 10, max: 15, level: '中重度抑郁', color: 'red' }
  ]})

  const gdsId = insertQ.run('GDS-15', '老年抑郁量表-15', 'depression', 'GDS-15是专为老年人设计的抑郁筛查工具，问题简洁，适合老年人群使用。', '老年人', 15, 8, gdsScoring, '1.0', 'active').lastInsertRowid

  const gdsQuestions = [
    '您对自己的生活基本满意吗？',
    '您是否放弃了许多活动和兴趣？',
    '您是否觉得生活空虚？',
    '您是否经常感到厌烦？',
    '您大部分时间精神好吗？',
    '您是否担心有什么不好的事发生？',
    '您大部分时间感到愉快吗？',
    '您是否经常感到无依无靠？',
    '您是否更愿意待在家里而不愿出去做事？',
    '您是否觉得自己比大多数人记性差？',
    '您认为现在活着是件好事吗？',
    '您是否觉得自己现在毫无用处？',
    '您是否觉得精力充沛？',
    '您是否觉得您的处境没有希望？',
    '您是否认为大多数人都比您幸运？'
  ]
  gdsQuestions.forEach((q, i) => {
    insertQuestion.run(gdsId, i + 1, q, 'single', gdsOptions, gdsScoring, 1)
  })

  const mmseOptions = JSON.stringify([
    { label: '从不', value: 0 },
    { label: '很少', value: 1 },
    { label: '有时', value: 2 },
    { label: '经常', value: 3 },
    { label: '总是', value: 4 }
  ])
  const mmseScoring = JSON.stringify({ type: 'sum', max: 40, levels: [
    { min: 0, max: 10, level: '认知功能正常', color: 'green' },
    { min: 11, max: 20, level: '轻度认知障碍', color: 'yellow' },
    { min: 21, max: 30, level: '中度认知障碍', color: 'orange' },
    { min: 31, max: 40, level: '重度认知障碍', color: 'red' }
  ]})

  const mmseId = insertQ.run('MMSE', '简明精神状态检查', 'cognition', 'MMSE用于筛查认知功能损害，评估定向力、记忆力、注意力和计算力等认知领域。', '中老年人', 10, 10, mmseScoring, '1.0', 'active').lastInsertRowid

  const mmseQuestions = [
    '您是否经常忘记刚刚发生的事情？',
    '您是否经常忘记约会或计划？',
    '您是否经常找不到东西？',
    '您是否在熟悉的地方迷路？',
    '您是否经常想不起熟人的名字？',
    '您是否难以集中注意力？',
    '您是否难以做简单的计算？',
    '您是否难以理解别人说的话？',
    '您是否难以表达自己的想法？',
    '您是否难以完成日常事务？'
  ]
  mmseQuestions.forEach((q, i) => {
    insertQuestion.run(mmseId, i + 1, q, 'single', mmseOptions, mmseScoring, 1)
  })

  const adlOptions = JSON.stringify([
    { label: '完全自理', value: 1 },
    { label: '需要部分帮助', value: 2 },
    { label: '需要大量帮助', value: 3 },
    { label: '完全依赖', value: 4 }
  ])
  const adlScoring = JSON.stringify({ type: 'sum', max: 56, levels: [
    { min: 14, max: 21, level: '完全自理', color: 'green' },
    { min: 22, max: 35, level: '轻度依赖', color: 'yellow' },
    { min: 36, max: 49, level: '中度依赖', color: 'orange' },
    { min: 50, max: 56, level: '重度依赖', color: 'red' }
  ]})

  const adlId = insertQ.run('ADL', '日常生活能力量表', 'daily_living', 'ADL用于评估老年人日常生活活动能力，包括基本生活活动和工具性日常生活活动。', '老年人', 14, 8, adlScoring, '1.0', 'active').lastInsertRowid

  const adlQuestions = [
    '进食',
    '穿衣',
    '梳洗（刷牙、洗脸、梳头等）',
    '如厕',
    '洗澡',
    '行走',
    '上下楼梯',
    '打电话',
    '购物',
    '做饭',
    '做家务',
    '洗衣',
    '乘坐交通工具',
    '管理财务'
  ]
  adlQuestions.forEach((q, i) => {
    insertQuestion.run(adlId, i + 1, q, 'single', adlOptions, adlScoring, 1)
  })
}

function seedCategoriesAndArticles(db: Database.Database) {
  const insertCategory = db.prepare(`INSERT INTO categories (name, parent_id, sort_order, icon) VALUES (?, ?, ?, ?)`)
  const insertArticle = db.prepare(`
    INSERT INTO articles (category_id, title, content, summary, tags, cover_image, view_count, like_count)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const cat1 = insertCategory.run('心理健康', null, 1, 'heart').lastInsertRowid
  const cat2 = insertCategory.run('睡眠健康', null, 2, 'moon').lastInsertRowid
  const cat3 = insertCategory.run('老年关怀', null, 3, 'users').lastInsertRowid
  const cat4 = insertCategory.run('压力管理', null, 4, 'shield').lastInsertRowid
  const cat5 = insertCategory.run('康复指导', null, 5, 'activity').lastInsertRowid

  insertArticle.run(cat1,
    '如何识别抑郁情绪？',
    '抑郁情绪是现代人常见的心理健康问题。识别抑郁情绪的关键信号包括：持续的情绪低落、对日常活动失去兴趣、睡眠和食欲变化、注意力难以集中、自我评价过低等。如果您或您身边的人出现这些症状持续两周以上，建议及时寻求专业帮助。\n\n抑郁不同于普通的情绪波动，它是一种持续性的情绪障碍，会严重影响日常生活和工作。常见的抑郁表现包括：\n1. 情绪方面：持续感到悲伤、空虚、绝望\n2. 行为方面：对以前喜欢的活动失去兴趣，社交退缩\n3. 身体方面：睡眠障碍、食欲变化、疲劳\n4. 认知方面：注意力下降、决策困难、自我否定\n\n早期识别和干预对于抑郁的康复至关重要。如果您发现自己有上述症状，不要害怕寻求帮助。',
    '了解抑郁情绪的关键信号，学会识别自己和他人的心理健康状况。',
    '["抑郁","心理健康","情绪管理"]', '', 128, 35
  )
  insertArticle.run(cat1,
    '焦虑与恐惧：如何区分和应对',
    '焦虑和恐惧是两种常见的情绪反应，但它们有着本质的区别。恐惧是对明确威胁的反应，而焦虑则是对模糊或未来可能发生的事件的担忧。\n\n适度的焦虑是正常的，甚至有助于提高警觉性和表现。但当焦虑过度、持续时间过长时，就可能发展为焦虑障碍。\n\n应对焦虑的方法：\n1. 深呼吸练习：缓慢深呼吸可以帮助激活副交感神经系统\n2. 正念冥想：关注当下，减少对未来的过度担忧\n3. 规律运动：每周至少150分钟的中等强度运动\n4. 社交支持：与信任的人分享自己的感受\n5. 专业帮助：如果焦虑严重影响生活，请寻求心理咨询',
    '了解焦虑与恐惧的区别，掌握实用的焦虑应对方法。',
    '["焦虑","恐惧","情绪管理"]', '', 96, 28
  )
  insertArticle.run(cat1,
    '正念冥想入门指南',
    '正念冥想是一种源自佛教禅修的心理训练方法，已被现代科学证实对改善心理健康有显著效果。\n\n正念的核心是"有意识地、不加评判地关注当下"。通过正念练习，我们可以：\n1. 减少焦虑和抑郁症状\n2. 提高注意力和专注力\n3. 增强情绪调节能力\n4. 改善睡眠质量\n\n入门步骤：\n1. 找一个安静的地方，舒适地坐下\n2. 闭上眼睛，关注呼吸\n3. 当思绪飘走时，温柔地把注意力带回呼吸\n4. 从每天5分钟开始，逐渐增加时间\n5. 不要评判自己的表现，保持耐心',
    '学习正念冥想的基础方法，提升心理健康水平。',
    '["正念","冥想","心理健康"]', '', 85, 42
  )

  insertArticle.run(cat2,
    '改善睡眠质量的10个方法',
    '良好的睡眠对身心健康至关重要。以下是10个改善睡眠质量的实用方法：\n\n1. 保持规律的作息时间，每天同一时间上床和起床\n2. 创造舒适的睡眠环境：安静、黑暗、凉爽\n3. 避免睡前使用电子设备\n4. 限制咖啡因和酒精的摄入\n5. 规律运动，但避免睡前3小时内剧烈运动\n6. 建立放松的睡前仪式\n7. 如果20分钟内无法入睡，起来做些放松的事\n8. 避免白天过长的午睡\n9. 控制卧室温度在18-22度之间\n10. 如有持续睡眠问题，请咨询医生',
    '掌握10个科学方法，有效改善您的睡眠质量。',
    '["睡眠","健康生活","睡眠改善"]', '', 156, 67
  )
  insertArticle.run(cat2,
    '老年人失眠的原因与对策',
    '老年人失眠是一个常见的健康问题，据统计65岁以上老年人中约有40-50%存在睡眠障碍。\n\n老年人失眠的主要原因：\n1. 生理变化：随着年龄增长，深度睡眠时间减少\n2. 慢性疾病：疼痛、尿频等症状影响睡眠\n3. 药物影响：某些药物可能影响睡眠\n4. 生活变化：退休、丧偶等生活事件\n5. 环境因素：噪音、光线等\n\n对策建议：\n1. 保持规律的作息时间\n2. 适当增加白天活动量\n3. 控制午睡时间在30分钟以内\n4. 睡前避免大量饮水\n5. 营造舒适的睡眠环境\n6. 在医生指导下调整可能影响睡眠的药物',
    '了解老年人失眠的原因，掌握有效的应对策略。',
    '["失眠","老年人","睡眠"]', '', 89, 31
  )

  insertArticle.run(cat3,
    '关爱老年人心理健康',
    '老年人心理健康问题日益受到社会关注。随着年龄增长，老年人面临着身体机能下降、社会角色转变、亲友离世等多重挑战，容易产生孤独、焦虑和抑郁情绪。\n\n关爱老年人心理健康的建议：\n1. 保持社交联系：鼓励老年人参与社区活动\n2. 培养兴趣爱好：书法、园艺、唱歌等\n3. 规律运动：太极拳、散步等适合老年人的运动\n4. 家庭关爱：定期探望、耐心倾听\n5. 专业支持：必要时寻求心理咨询\n6. 警惕抑郁信号：持续情绪低落、食欲下降、社交退缩',
    '了解老年人心理健康的重要性，学会关爱身边的长者。',
    '["老年人","心理健康","关爱"]', '', 112, 45
  )
  insertArticle.run(cat3,
    '如何与老年痴呆症患者沟通',
    '与老年痴呆症（阿尔茨海默病）患者沟通需要特别的耐心和技巧。以下是一些实用的沟通建议：\n\n1. 保持眼神交流，用温和的语气说话\n2. 使用简单、清晰的短句\n3. 一次只问一个问题\n4. 给予充足的时间回应\n5. 避免争论或纠正\n6. 使用肢体语言辅助表达\n7. 关注情绪而非内容\n8. 创造安静、无干扰的沟通环境\n9. 使用照片或物品帮助回忆\n10. 保持积极的态度和微笑\n\n记住，患者的行为是疾病导致的，不是故意的。耐心和理解是最好的沟通方式。',
    '学习与老年痴呆症患者有效沟通的实用技巧。',
    '["老年痴呆","沟通","照护"]', '', 76, 29
  )
  insertArticle.run(cat3,
    '老年人跌倒预防指南',
    '跌倒是老年人最常见的意外伤害之一，每年约有三分之一的65岁以上老年人发生跌倒。\n\n预防跌倒的措施：\n1. 家居安全：保持地面干燥、清除障碍物、安装扶手\n2. 穿着合适：防滑鞋、避免过长裤腿\n3. 规律运动：增强平衡能力和肌肉力量\n4. 定期检查视力和听力\n5. 合理用药：了解药物副作用\n6. 起床三部曲：醒来后先躺30秒，再坐30秒，最后站立30秒\n7. 使用辅助器具：如拐杖、助行器',
    '了解老年人跌倒的风险因素和预防措施，保障安全。',
    '["跌倒预防","老年人","安全"]', '', 94, 38
  )

  insertArticle.run(cat4,
    '职场压力管理策略',
    '职场压力是现代人面临的主要压力源之一。长期的工作压力不仅影响工作效率，还可能导致身心健康问题。\n\n有效的职场压力管理策略：\n1. 时间管理：合理规划工作优先级\n2. 学会说"不"：设定合理的工作边界\n3. 休息与放松：利用午休和间隙时间放松\n4. 社交支持：与同事建立良好关系\n5. 运动减压：下班后进行适度运动\n6. 正念练习：工作中的短暂冥想\n7. 寻求帮助：必要时向上级或HR反映\n8. 工作与生活平衡：确保有足够的个人时间',
    '掌握职场压力管理的有效策略，提升工作幸福感。',
    '["职场","压力管理","工作"]', '', 134, 52
  )
  insertArticle.run(cat4,
    '呼吸放松训练法',
    '呼吸放松训练是一种简单有效的压力缓解方法，可以在任何时间、任何地点进行。\n\n腹式呼吸法步骤：\n1. 找一个舒适的姿势，放松肩膀\n2. 一只手放在胸口，一只手放在腹部\n3. 通过鼻子缓慢吸气4秒，感受腹部隆起\n4. 屏住呼吸2秒\n5. 通过嘴巴缓慢呼气6秒，感受腹部收缩\n6. 重复5-10次\n\n4-7-8呼吸法：\n1. 通过鼻子吸气4秒\n2. 屏住呼吸7秒\n3. 通过嘴巴呼气8秒\n4. 重复3-4次\n\n建议每天练习2-3次，特别是在感到紧张或焦虑时使用。',
    '学习简单有效的呼吸放松技巧，随时随地缓解压力。',
    '["呼吸","放松","压力管理"]', '', 108, 56
  )

  insertArticle.run(cat5,
    '中风后康复训练指南',
    '中风后的康复训练对于恢复功能至关重要。康复应该尽早开始，并在专业指导下进行。\n\n康复训练的主要内容：\n1. 肢体功能训练：从被动运动到主动运动\n2. 日常生活活动训练：穿衣、进食、如厕等\n3. 语言训练：发音、理解和表达练习\n4. 认知训练：记忆、注意力、执行功能\n5. 平衡与协调训练\n\n康复注意事项：\n1. 循序渐进，不可急于求成\n2. 坚持训练，保持规律性\n3. 注意安全，防止跌倒\n4. 保持积极心态\n5. 定期评估康复进展\n6. 家属参与和支持非常重要',
    '了解中风后康复训练的方法和注意事项，促进功能恢复。',
    '["中风","康复","训练"]', '', 87, 33
  )
  insertArticle.run(cat5,
    '慢性疼痛的自我管理',
    '慢性疼痛是影响生活质量的常见问题，良好的自我管理可以显著改善症状。\n\n自我管理策略：\n1. 规律运动：温和的有氧运动如散步、游泳\n2. 放松技巧：深呼吸、渐进性肌肉放松\n3. 热敷冷敷：根据疼痛类型选择\n4. 规律作息：保证充足睡眠\n5. 心理调节：接受疼痛、减少焦虑\n6. 社交活动：避免因疼痛而孤立自己\n7. 记录疼痛日记：了解疼痛规律\n8. 遵医嘱用药：不自行增减药物\n\n记住，慢性疼痛管理是一个长期过程，需要耐心和坚持。',
    '学习慢性疼痛的自我管理方法，提高生活质量。',
    '["慢性疼痛","自我管理","康复"]', '', 72, 25
  )
}
