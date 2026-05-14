# MindWell 技术架构文档

**文档版本：** V2.0
**编制日期：** 2026年5月

---

## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A[React 18 + TypeScript]
        B[Tailwind CSS]
        C[Zustand 状态管理]
        D[React Router v6]
    end
    subgraph "后端层"
        E[Express.js + TypeScript]
        F[JWT 认证中间件]
        G[RESTful API]
    end
    subgraph "数据层"
        H[SQLite - 关系数据]
        I[Better-SQLite3]
    end
    subgraph "外部服务"
        J[AI问答服务]
    end
    A --> G
    G --> H
    G --> J
    C --> A
    D --> A
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **初始化工具**：vite-init (react-express-ts 模板)
- **后端**：Express@4 + TypeScript (ESM格式)
- **数据库**：SQLite (better-sqlite3)，适合单机部署和开发演示
- **状态管理**：Zustand
- **路由**：React Router v6
- **图标**：lucide-react
- **图表**：recharts
- **认证**：JWT (jsonwebtoken)

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 首页仪表盘 |
| `/assessment` | 评估中心 - 量表列表 |
| `/assessment/:id` | 评估答题页面 |
| `/assessment/:id/result` | 评估结果页面 |
| `/action-ability` | 行动能力分析 |
| `/reports` | 报告中心 |
| `/reports/:id` | 报告详情 |
| `/knowledge` | 知识库 |
| `/knowledge/:id` | 文章详情 |
| `/qa` | 智能问答 |
| `/profile` | 用户中心 |
| `/accessibility` | 无障碍设置 |
| `/support` | 辅助支持 |
| `/login` | 登录页 |
| `/register` | 注册页 |

## 4. API定义

### 4.1 认证接口

```typescript
POST /api/auth/register
Request: { phone: string; password: string; name?: string }
Response: { token: string; user: User }

POST /api/auth/login
Request: { phone: string; password: string }
Response: { token: string; user: User }

GET /api/auth/me
Headers: { Authorization: "Bearer <token>" }
Response: { user: User }
```

### 4.2 评估接口

```typescript
GET /api/questionnaires
Response: { data: Questionnaire[] }

GET /api/questionnaires/:id
Response: { data: QuestionnaireDetail }

POST /api/assessments
Request: { questionnaireId: number }
Response: { data: Assessment }

PUT /api/assessments/:id/progress
Request: { answers: Record<string, number | string>; currentQuestion: number }
Response: { success: boolean }

POST /api/assessments/:id/submit
Request: { answers: Record<string, number | string> }
Response: { data: AssessmentResult }

GET /api/assessments/history
Response: { data: AssessmentRecord[] }

GET /api/assessments/:id/result
Response: { data: AssessmentResultDetail }
```

### 4.3 报告接口

```typescript
GET /api/reports
Response: { data: Report[] }

GET /api/reports/:id
Response: { data: ReportDetail }

POST /api/reports/:id/share
Response: { shareLink: string }
```

### 4.4 知识库接口

```typescript
GET /api/kb/categories
Response: { data: Category[] }

GET /api/kb/articles
Query: { keyword?: string; categoryId?: number; page?: number; pageSize?: number }
Response: { data: Article[]; total: number }

GET /api/kb/articles/:id
Response: { data: ArticleDetail }

POST /api/kb/articles/:id/favorite
Response: { success: boolean }
```

### 4.5 智能问答接口

```typescript
POST /api/qa/ask
Request: { question: string; sessionId?: string }
Response: { answer: string; sources?: string[] }

GET /api/qa/history
Response: { data: QARecord[] }
```

### 4.6 行动能力接口

```typescript
GET /api/action/dimensions
Response: { data: ActionDimension[] }

POST /api/action/assess
Request: { dimensionId: number; answers: Record<string, number | string> }
Response: { data: ActionResult }

GET /api/action/history
Response: { data: ActionRecord[] }

GET /api/action/training-plans
Response: { data: TrainingPlan[] }
```

### 4.7 用户接口

```typescript
GET /api/users/profile
Response: { data: UserProfile }

PUT /api/users/profile
Request: { name?: string; gender?: string; birthDate?: string; specialNeeds?: string[] }
Response: { data: UserProfile }

PUT /api/users/settings
Request: { fontSize?: number; highContrast?: boolean; simplifiedMode?: boolean; theme?: string }
Response: { data: UserSettings }
```

## 5. 服务端架构图

```mermaid
graph LR
    A[Router 路由层] --> B[Middleware 中间件层]
    B --> C[Controller 控制器层]
    C --> D[Service 服务层]
    D --> E[Repository 数据层]
    E --> F[SQLite 数据库]
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    User ||--o{ Assessment : creates
    User ||--o{ UserProfile : has
    User ||--o{ UserSettings : has
    Questionnaire ||--o{ Assessment : used_in
    Questionnaire ||--o{ Question : contains
    Assessment ||--o{ AssessmentAnswer : has
    Assessment ||--|| AssessmentResult : generates
    AssessmentResult ||--o{ Report : produces
    Category ||--o{ Article : contains
    Article ||--o{ ArticleFavorite : favorited_by
    User ||--o{ ArticleFavorite : bookmarks

    User {
        number id PK
        string phone
        string password
        string name
        string role
        string status
        datetime created_at
    }
    UserProfile {
        number id PK
        number user_id FK
        string gender
        string birth_date
        string special_needs
        string medical_history
    }
    UserSettings {
        number id PK
        number user_id FK
        number font_size
        boolean high_contrast
        boolean simplified_mode
        string theme
    }
    Questionnaire {
        number id PK
        string code
        string name
        string category
        string description
        string target_audience
        number question_count
        number estimated_minutes
        string scoring_rule
    }
    Question {
        number id PK
        number questionnaire_id FK
        number sort_order
        string content
        string type
        string options
        string scoring
    }
    Assessment {
        number id PK
        number user_id FK
        number questionnaire_id FK
        string status
        number progress
        datetime started_at
        datetime completed_at
    }
    AssessmentAnswer {
        number id PK
        number assessment_id FK
        number question_id FK
        string answer_value
        number answer_time_ms
    }
    AssessmentResult {
        number id PK
        number assessment_id FK
        number total_score
        string risk_level
        string dimensions
        string analysis
        string suggestions
    }
    Report {
        number id PK
        number result_id FK
        number user_id FK
        string report_type
        string status
        datetime generated_at
    }
    Category {
        number id PK
        string name
        number parent_id
        number sort_order
    }
    Article {
        number id PK
        number category_id FK
        string title
        string content
        string summary
        string tags
        number view_count
        datetime created_at
    }
    ArticleFavorite {
        number id PK
        number user_id FK
        number article_id FK
        datetime created_at
    }
```

### 6.2 数据定义语言

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT,
    role TEXT DEFAULT 'user' CHECK(role IN ('user','assessor','admin')),
    status TEXT DEFAULT 'active' CHECK(status IN ('active','disabled','locked')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id),
    gender TEXT,
    birth_date TEXT,
    special_needs TEXT,
    medical_history TEXT,
    emergency_contact TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id),
    font_size INTEGER DEFAULT 16,
    high_contrast INTEGER DEFAULT 0,
    simplified_mode INTEGER DEFAULT 0,
    theme TEXT DEFAULT 'light' CHECK(theme IN ('light','dark')),
    language TEXT DEFAULT 'zh-CN',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE questionnaires (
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

CREATE TABLE questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    questionnaire_id INTEGER NOT NULL REFERENCES questionnaires(id),
    sort_order INTEGER NOT NULL,
    content TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('single','multiple','scale','input')),
    options TEXT,
    scoring TEXT,
    required INTEGER DEFAULT 1
);

CREATE TABLE assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    questionnaire_id INTEGER NOT NULL REFERENCES questionnaires(id),
    status TEXT DEFAULT 'in_progress' CHECK(status IN ('in_progress','completed','cancelled')),
    progress INTEGER DEFAULT 0,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME
);

CREATE TABLE assessment_answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assessment_id INTEGER NOT NULL REFERENCES assessments(id),
    question_id INTEGER NOT NULL REFERENCES questions(id),
    answer_value TEXT,
    answer_time_ms INTEGER,
    answered_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assessment_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    assessment_id INTEGER UNIQUE NOT NULL REFERENCES assessments(id),
    total_score REAL,
    risk_level TEXT CHECK(risk_level IN ('normal','mild','moderate','severe')),
    dimensions TEXT,
    analysis TEXT,
    suggestions TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    result_id INTEGER NOT NULL REFERENCES assessment_results(id),
    user_id INTEGER NOT NULL REFERENCES users(id),
    report_type TEXT DEFAULT 'comprehensive' CHECK(report_type IN ('comprehensive','brief','trend','comparison')),
    status TEXT DEFAULT 'generated',
    content TEXT,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    parent_id INTEGER REFERENCES categories(id),
    sort_order INTEGER DEFAULT 0,
    icon TEXT
);

CREATE TABLE articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER REFERENCES categories(id),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    tags TEXT,
    cover_image TEXT,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE article_favorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    article_id INTEGER NOT NULL REFERENCES articles(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, article_id)
);

CREATE INDEX idx_assessments_user ON assessments(user_id);
CREATE INDEX idx_assessments_status ON assessments(status);
CREATE INDEX idx_assessment_answers_assessment ON assessment_answers(assessment_id);
CREATE INDEX idx_articles_category ON articles(category_id);
CREATE INDEX idx_articles_created ON articles(created_at);
```
