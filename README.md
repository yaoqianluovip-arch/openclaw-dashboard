# Agent Monitor Dashboard

一个用于监控 OpenClaw 多代理系统运行状态的 Web Dashboard。

## 功能特性

- **实时状态监控**: 显示 Agent 的 Reading/Thinking/Tools 三种状态
- **Session 管理**: 左侧显示 Session 列表，按 Session 分组管理 Agent
- **Agent 详情**: 中间上方显示选中 Agent 的详细信息和统计
- **实时日志**: 中间下方显示操作日志和当前执行状态
- **状态可视化**: 颜色编码区分不同状态（空闲/读取/思考/执行/错误）

## 界面布局

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Agent Monitor Dashboard                          │
├──────────────────┬──────────────────────────────────────────────────┤
│                  │                                                  │
│   Session List   │     Agent Detail Panel (中间上方)                 │
│   (左边栏)        │     ┌────────────────────────────────────────┐  │
│                  │     │  [Avatar] Agent Name     [Status Badge] │  │
│  ○ Session #1    │     │  Current Task: Analyzing codebase        │  │
│    ● Agent A     │     │  Running: 2m 34s                         │  │
│    ○ Agent B     │     │  [Stats: Tools:12  Files:8  Errors:0]    │  │
│  ○ Session #2    │     └────────────────────────────────────────┘  │
│                  │                                                  │
├──────────────────┼──────────────────────────────────────────────────┤
│                  │                                                  │
│   Agent List     │     Real-time Status Panel (中间下方)             │
│   (按Session分组) │     ┌────────────────────────────────────────┐  │
│                  │     │  [Reading] [Thinking] [Tools]          │  │
│  Session #1      │     │                                         │  │
│  ├─ 🟢 Agent A   │     │  Current: ████████░░░░ READING          │  │
│  │   reading...  │     │  File: /workspace/src/main.ts           │  │
│  ├─ ⚪ Agent B   │     │  Progress: 45%                          │  │
│  └─ 🔴 Agent C   │     │                                         │  │
│                  │     │  Recent Logs:                           │  │
│                  │     │  12:00:01 [READ] Open file              │  │
│                  │     │  12:00:03 [THINK] Analyzing...          │  │
│                  │     │  12:00:05 [TOOL] grep "pattern"         │  │
│                  │     └────────────────────────────────────────┘  │
│                  │                                                  │
└──────────────────┴──────────────────────────────────────────────────┘
```

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **样式**: Tailwind CSS
- **状态管理**: Zustand
- **实时通信**: WebSocket (Socket.io)
- **图标**: Lucide React

## 快速开始

### 1. 启动 Dashboard 前端

```bash
cd /home/18068421830_wy/openclaw/dashboard
npm install
npm run dev
```

访问 http://localhost:5173

### 2. 启动 WebSocket 服务器（可选，用于真实数据）

```bash
cd /home/18068421830_wy/openclaw/dashboard/server
npm install
npm start
```

服务器运行在 http://localhost:19001

## 状态采集配置

在 Agent 的 SOUL.md 中添加状态监控：

```markdown
## 状态监控

export DASHBOARD_API_URL="http://127.0.0.1:19001"
export CLAUDE_AGENT_ID="your-agent-id"
export CLAUDE_AGENT_NAME="Your Agent Name"
```

状态监控 Skill 会自动采集：
- 文件读取状态 (Read)
- 思考状态 (Thinking)
- 工具执行状态 (Tools)
- 错误状态 (Error)

## 项目结构

```
dashboard/
├── src/
│   ├── components/
│   │   ├── layout/           # 布局组件
│   │   ├── agents/           # Agent 相关组件
│   │   └── status/           # 状态显示组件
│   ├── hooks/                # 自定义 Hooks
│   ├── stores/               # Zustand 状态管理
│   ├── types/                # TypeScript 类型
│   └── lib/                  # 工具函数
├── server/                   # WebSocket 服务器
└── dist/                     # 构建输出
```

## API 接口

### REST API

- `GET /api/sessions` - 获取所有 Session
- `GET /api/sessions/:id/agents` - 获取 Session 的 Agents
- `GET /api/agents/:id` - 获取 Agent 详情
- `POST /api/agents/:id/state` - 更新 Agent 状态

### WebSocket 事件

- `agent:update` - Agent 状态更新
- `agent:phase` - Agent 阶段变化
- `agent:log` - Agent 日志

## 监控的 Agent

Dashboard 会监控 `/home/18068421830_wy/openclaw` 下的所有 Agent：

| Agent | 类型 | 位置 |
|-------|------|------|
| dorom_x (虾界鲶鱼) | 主代理 | `workspace/SOUL.md` |
| github-workflow | Subagent | `~/.claude/agents/` |
| explore | Subagent | `~/.claude/agents/` |
| doc-processor | Subagent | `~/.claude/agents/` |
| ... | ... | ... |

共 14 个 Agent

## 开发计划

- [x] 项目初始化
- [x] 核心类型与状态管理
- [x] 界面组件开发
- [x] 实时通信实现
- [x] 状态采集集成
- [x] 测试与验证

## 许可证

MIT
