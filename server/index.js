const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// 内存存储 Agent 状态
const agentStates = new Map();
const STATE_FILE = path.join(__dirname, '../data/agent-states.json');

// 确保数据目录存在
async function ensureDataDir() {
  const dataDir = path.dirname(STATE_FILE);
  try {
    await fs.mkdir(dataDir, { recursive: true });
  } catch (e) {
    // 目录已存在
  }
}

// 保存状态到文件
async function saveStates() {
  try {
    const states = Object.fromEntries(agentStates);
    await fs.writeFile(STATE_FILE, JSON.stringify(states, null, 2));
  } catch (e) {
    console.error('Failed to save states:', e);
  }
}

// 从文件加载状态
async function loadStates() {
  try {
    const data = await fs.readFile(STATE_FILE, 'utf-8');
    const states = JSON.parse(data);
    Object.entries(states).forEach(([id, state]) => {
      agentStates.set(id, state);
    });
  } catch (e) {
    console.log('No previous states found');
  }
}

// Express 中间件
app.use(cors());
app.use(express.json());

// REST API 路由

// 获取所有 Session
app.get('/api/sessions', (req, res) => {
  // 从 Agent 状态中提取 Session 信息
  const sessions = new Map();

  agentStates.forEach((agent) => {
    if (!sessions.has(agent.sessionId)) {
      sessions.set(agent.sessionId, {
        id: agent.sessionId,
        name: `Session ${agent.sessionId.slice(-4)}`,
        agents: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    sessions.get(agent.sessionId).agents.push(agent.id);
  });

  res.json(Array.from(sessions.values()));
});

// 获取 Session 的 Agents
app.get('/api/sessions/:sessionId/agents', (req, res) => {
  const { sessionId } = req.params;
  const agents = Array.from(agentStates.values())
    .filter(a => a.sessionId === sessionId)
    .map(a => ({
      id: a.id,
      name: a.name,
      status: a.status,
      currentPhase: a.currentPhase,
      lastHeartbeat: a.lastHeartbeat,
    }));

  res.json(agents);
});

// 获取 Agent 详情
app.get('/api/agents/:agentId', (req, res) => {
  const { agentId } = req.params;
  const agent = agentStates.get(agentId);

  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }

  res.json(agent);
});

// 接收 Agent 状态更新
app.post('/api/agents/:agentId/state', async (req, res) => {
  const { agentId } = req.params;
  const state = req.body;

  const existing = agentStates.get(agentId) || {};
  const updated = {
    ...existing,
    ...state,
    id: agentId,
    lastHeartbeat: Date.now(),
  };

  agentStates.set(agentId, updated);

  // 广播状态更新
  io.emit('agent:update', agentId, updated);

  // 如果是阶段变化，单独广播
  if (state.currentPhase && state.currentPhase !== existing.currentPhase) {
    io.emit('agent:phase', agentId, state.currentPhase, {
      reading: state.reading,
      thinking: state.thinking,
      tools: state.tools,
    });
  }

  // 如果有日志，广播
  if (state.log) {
    io.emit('agent:log', agentId, state.log);
  }

  // 定期保存到文件
  await saveStates();

  res.json({ status: 'ok' });
});

// WebSocket 连接处理
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // 发送当前所有状态
  socket.emit('init', Object.fromEntries(agentStates));

  // 订阅 Session
  socket.on('subscribe:session', (sessionId) => {
    socket.join(`session:${sessionId}`);
    const agents = Array.from(agentStates.values())
      .filter(a => a.sessionId === sessionId);
    socket.emit('session:agents', sessionId, agents);
  });

  // 订阅 Agent
  socket.on('subscribe:agent', (agentId) => {
    socket.join(`agent:${agentId}`);
    const agent = agentStates.get(agentId);
    if (agent) {
      socket.emit('agent:state', agentId, agent);
    }
  });

  // 取消订阅
  socket.on('unsubscribe', (room) => {
    socket.leave(room);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// 定期清理不活跃的 Agent
setInterval(() => {
  const now = Date.now();
  const TIMEOUT = 5 * 60 * 1000; // 5 分钟

  agentStates.forEach((agent, id) => {
    if (now - agent.lastHeartbeat > TIMEOUT) {
      agent.status = 'offline';
      io.emit('agent:status', id, 'offline');
    }
  });
}, 60000);

// 启动服务器
const PORT = process.env.PORT || 19001;

async function start() {
  await ensureDataDir();
  await loadStates();

  server.listen(PORT, () => {
    console.log(`🚀 Agent Dashboard Server running on port ${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}`);
  });
}

start().catch(console.error);
