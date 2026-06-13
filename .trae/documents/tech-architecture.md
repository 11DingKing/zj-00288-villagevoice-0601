# 村声·赣台眷村口述史平台 - 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (Frontend)"
        A["React + TypeScript + Vite"]
        B["公众端页面<br/>首页/展览/故事详情/投稿"]
        C["后台管理页<br/>登录/稿件/展区/统计"]
        D["Zustand 状态管理"]
        E["Tailwind CSS 样式"]
    end

    subgraph "后端层 (Backend)"
        F["Express.js + TypeScript"]
        G["RESTful API"]
        H["JWT 认证中间件"]
        I["文件上传中间件 (Multer)"]
    end

    subgraph "数据层 (Data)"
        J["SQLite 数据库<br/>(better-sqlite3)"]
        K["本地文件存储<br/>(上传素材)"]
    end

    A --> F
    F --> J
    F --> K
```

## 2. 技术选型说明

- **前端框架**：React@18 + TypeScript + Vite
  - 组件化开发，类型安全
  - Vite 提供极速开发体验
- **状态管理**：Zustand
  - 轻量级，上手简单
  - 适合中小型项目
- **样式方案**：Tailwind CSS@3
  - 原子化CSS，快速开发
  - 配合自定义主题实现怀旧设计风格
- **后端框架**：Express@4 + TypeScript
  - 轻量灵活，适合快速开发
  - 中间件生态丰富
- **数据库**：SQLite (better-sqlite3)
  - 零配置，文件型数据库
  - 适合原型开发和中小规模应用
- **文件上传**：Multer
  - 处理 multipart/form-data 表单
  - 支持音视频、图文素材上传
- **认证**：JWT (jsonwebtoken)
  - 无状态认证
  - 前后端分离架构适用
- **路由**：react-router-dom@6
  - 前端单页应用路由

## 3. 前端路由定义

| 路由路径 | 页面名称 | 权限 |
|---------|----------|------|
| `/` | 首页（展览大厅） | 公开 |
| `/exhibitions` | 全部主题展区 | 公开 |
| `/exhibition/:id` | 展区详情（故事列表） | 公开 |
| `/story/:id` | 口述故事详情 | 公开 |
| `/submit` | 我要投稿 | 公开 |
| `/query` | 投稿状态查询 | 公开 |
| `/admin/login` | 后台登录 | 公开 |
| `/admin` | 后台首页（数据看板） | 编辑 |
| `/admin/submissions` | 稿件管理 | 编辑 |
| `/admin/submissions/:id` | 稿件编辑 | 编辑 |
| `/admin/exhibitions` | 展区管理 | 编辑 |
| `/admin/exhibitions/:id` | 展区编辑/排序 | 编辑 |
| `/admin/statistics` | 数据统计 | 编辑 |

## 4. API 接口定义

### 4.1 数据类型定义

```typescript
// 稿件状态
type SubmissionStatus = 'draft' | 'pending' | 'published' | 'removed';

// 口述故事/稿件
interface Story {
  id: number;
  submissionCode: string;      // 投稿编号
  narratorName: string;         // 讲述人姓名
  narratorGender?: 'male' | 'female';
  narratorBirthYear?: number;
  originProvince: string;       // 原籍省份
  originCity?: string;          // 原籍城市
  villageLocation: string;      // 眷村所在地
  villageName?: string;         // 眷村名称
  storyTheme: string;           // 故事主题标签
  title: string;                // 故事标题
  content: string;              // 故事正文
  mediaFiles?: MediaFile[];     // 素材文件
  backgroundResearch?: string;  // 背景考据（编辑补充）
  status: SubmissionStatus;
  views: number;
  likes: number;
  submitterName?: string;
  submitterContact?: string;
  exhibitionId?: number;        // 所属展区
  sortOrder?: number;           // 展区内排序
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

// 素材文件
interface MediaFile {
  id: number;
  storyId: number;
  type: 'image' | 'audio' | 'video';
  url: string;
  filename: string;
  description?: string;
  createdAt: string;
}

// 主题展区
interface Exhibition {
  id: number;
  title: string;
  slug: string;
  subtitle?: string;
  introduction: string;         // 展区导语
  coverImage?: string;
  color?: string;               // 主题色
  sortOrder: number;
  isActive: boolean;
  storyCount: number;
  createdAt: string;
  updatedAt: string;
}

// 留言
interface Comment {
  id: number;
  storyId: number;
  authorName: string;
  content: string;
  createdAt: string;
}

// 编辑用户
interface AdminUser {
  id: number;
  username: string;
  name: string;
  role: 'admin' | 'editor';
}

// 统计数据
interface Statistics {
  totalSubmissions: number;
  publishedCount: number;
  pendingCount: number;
  totalViews: number;
  totalLikes: number;
  byProvince: { province: string; count: number; published: number }[];
  byTheme: { theme: string; count: number; published: number }[];
  hotStories: { id: number; title: string; views: number; likes: number }[];
}
```

### 4.2 接口列表

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/api/stories` | 获取故事列表（已入展） | 公开 |
| GET | `/api/stories/:id` | 获取故事详情 | 公开 |
| POST | `/api/stories/:id/like` | 点赞 | 公开 |
| GET | `/api/stories/:id/comments` | 获取留言列表 | 公开 |
| POST | `/api/stories/:id/comments` | 提交留言 | 公开 |
| POST | `/api/submissions` | 提交投稿 | 公开 |
| GET | `/api/submissions/query/:code` | 查询投稿状态 | 公开 |
| GET | `/api/exhibitions` | 获取展区列表 | 公开 |
| GET | `/api/exhibitions/:id` | 获取展区详情及故事 | 公开 |
| GET | `/api/statistics/public` | 公开统计数据 | 公开 |
| POST | `/api/admin/login` | 编辑登录 | 公开 |
| GET | `/api/admin/submissions` | 获取稿件列表 | 编辑 |
| GET | `/api/admin/submissions/:id` | 获取稿件详情 | 编辑 |
| PUT | `/api/admin/submissions/:id` | 编辑稿件（含状态变更） | 编辑 |
| DELETE | `/api/admin/submissions/:id` | 删除稿件 | 编辑 |
| POST | `/api/admin/exhibitions` | 新增展区 | 编辑 |
| GET | `/api/admin/exhibitions` | 获取全部展区（含未启用） | 编辑 |
| PUT | `/api/admin/exhibitions/:id` | 编辑展区 | 编辑 |
| DELETE | `/api/admin/exhibitions/:id` | 删除展区 | 编辑 |
| PUT | `/api/admin/exhibitions/:id/stories/sort` | 故事排序 | 编辑 |
| GET | `/api/admin/statistics` | 完整统计数据 | 编辑 |
| POST | `/api/admin/submissions/:id/publish` | 发布/编入展区 | 编辑 |

## 5. 后端分层架构

```mermaid
graph LR
    A["Routes 路由层<br/>(定义API端点)"] --> B["Middleware 中间件<br/>(认证、文件上传)"]
    B --> C["Controllers 控制层<br/>(请求处理、响应格式化)"]
    C --> D["Services 服务层<br/>(业务逻辑、状态流转)"]
    D --> E["Repositories 数据访问层<br/>(SQL操作)"]
    E --> F["SQLite Database"]
```

### 目录结构

```
api/
├── src/
│   ├── index.ts              # 入口文件
│   ├── app.ts                # Express应用配置
│   ├── config/               # 配置
│   │   └── database.ts
│   ├── routes/               # 路由
│   │   ├── public.ts
│   │   ├── admin.ts
│   │   └── index.ts
│   ├── controllers/          # 控制器
│   │   ├── storyController.ts
│   │   ├── submissionController.ts
│   │   ├── exhibitionController.ts
│   │   ├── commentController.ts
│   │   ├── authController.ts
│   │   └── statsController.ts
│   ├── services/             # 服务层
│   │   ├── storyService.ts
│   │   ├── exhibitionService.ts
│   │   ├── commentService.ts
│   │   └── authService.ts
│   ├── repositories/         # 数据访问
│   │   ├── storyRepository.ts
│   │   ├── exhibitionRepository.ts
│   │   ├── commentRepository.ts
│   │   └── adminRepository.ts
│   ├── middleware/           # 中间件
│   │   ├── auth.ts
│   │   └── upload.ts
│   ├── types/                # 类型定义
│   │   └── index.ts
│   └── utils/                # 工具函数
│       ├── jwt.ts
│       └── codeGenerator.ts
├── data/                     # SQLite数据库文件
├── uploads/                  # 上传文件存储
├── migrations/               # 数据库迁移
│   └── 001_init.sql
└── package.json
```

## 6. 数据模型

### 6.1 ER图

```mermaid
erDiagram
    EXHIBITION ||--o{ STORY : "包含"
    STORY ||--o{ MEDIA_FILE : "拥有"
    STORY ||--o{ COMMENT : "有"

    EXHIBITION {
        integer id PK
        string title
        string slug
        string subtitle
        text introduction
        string cover_image
        string color
        integer sort_order
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    STORY {
        integer id PK
        string submission_code UK
        string narrator_name
        string narrator_gender
        integer narrator_birth_year
        string origin_province
        string origin_city
        string village_location
        string village_name
        string story_theme
        string title
        text content
        text background_research
        string status
        integer views
        integer likes
        string submitter_name
        string submitter_contact
        integer exhibition_id FK
        integer sort_order
        datetime created_at
        datetime updated_at
        datetime published_at
    }

    MEDIA_FILE {
        integer id PK
        integer story_id FK
        string type
        string url
        string filename
        string description
        datetime created_at
    }

    COMMENT {
        integer id PK
        integer story_id FK
        string author_name
        text content
        datetime created_at
    }

    ADMIN_USER {
        integer id PK
        string username UK
        string password_hash
        string name
        string role
        datetime created_at
    }
```

### 6.2 DDL初始化语句

```sql
-- 展区表
CREATE TABLE IF NOT EXISTS exhibitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    subtitle VARCHAR(500),
    introduction TEXT,
    cover_image VARCHAR(500),
    color VARCHAR(20),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 故事/稿件表
CREATE TABLE IF NOT EXISTS stories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_code VARCHAR(20) UNIQUE NOT NULL,
    narrator_name VARCHAR(100) NOT NULL,
    narrator_gender VARCHAR(10),
    narrator_birth_year INTEGER,
    origin_province VARCHAR(50) NOT NULL,
    origin_city VARCHAR(100),
    village_location VARCHAR(200) NOT NULL,
    village_name VARCHAR(200),
    story_theme VARCHAR(100),
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    background_research TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    submitter_name VARCHAR(100),
    submitter_contact VARCHAR(200),
    exhibition_id INTEGER,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    published_at DATETIME,
    FOREIGN KEY (exhibition_id) REFERENCES exhibitions(id)
);

-- 素材文件表
CREATE TABLE IF NOT EXISTS media_files (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    story_id INTEGER NOT NULL,
    type VARCHAR(20) NOT NULL,
    url VARCHAR(500) NOT NULL,
    filename VARCHAR(500) NOT NULL,
    description VARCHAR(1000),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
);

-- 留言表
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    story_id INTEGER NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (story_id) REFERENCES stories(id) ON DELETE CASCADE
);

-- 管理员表
CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(200) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) DEFAULT 'editor',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_stories_status ON stories(status);
CREATE INDEX IF NOT EXISTS idx_stories_origin_province ON stories(origin_province);
CREATE INDEX IF NOT EXISTS idx_stories_story_theme ON stories(story_theme);
CREATE INDEX IF NOT EXISTS idx_stories_exhibition_id ON stories(exhibition_id);
CREATE INDEX IF NOT EXISTS idx_comments_story_id ON comments(story_id);
CREATE INDEX IF NOT EXISTS idx_media_story_id ON media_files(story_id);
```

### 6.3 初始数据

```sql
-- 默认管理员 (密码: admin123)
INSERT INTO admin_users (username, password_hash, name, role)
VALUES ('admin', '$2b$10$...', '系统管理员', 'admin');

-- 初始主题展区
INSERT INTO exhibitions (title, slug, subtitle, introduction, color, sort_order, is_active) VALUES
('赣水迢迢', 'ganjiang-river', '从江西到台湾的远行记忆',
 '他们从赣江边出发，渡海赴台，在眷村里延续着江西的乡音与乡情。每一个故事，都是一条跨越海峡的河流。',
 '#8B5A2B', 1, 1),
('村里烟火', 'village-life', '眷村日常生活琐记',
 '铁皮屋顶下的炊烟、竹篱笆旁的嬉戏、收音机里的京戏——这些烟火气，是眷村人共同的青春。',
 '#3D5A45', 2, 1),
('两地家书', 'letters-home', '隔不断的亲情牵念',
 '一封封家书，从台湾飘回江西，又从江西飘向台湾。字里行间，是数十年的牵挂与等待。',
 '#A0522D', 3, 1);
```
