// Agent 三种核心状态阶段
export type AgentStatusPhase = 'reading' | 'thinking' | 'tools' | 'idle';

// Agent 状态
export type AgentStatus = 'idle' | 'active' | 'error' | 'offline';

// 读取状态详情
export interface ReadingState {
  active: boolean;
  filePath?: string;
  fileSize?: number;
  linesRead?: number;
  totalLines?: number;
  progress?: number;
  startTime?: string;
}

// 思考状态详情
export interface ThinkingState {
  active: boolean;
  duration: number;
  depth?: 'quick' | 'deep';
  model?: string;
  startTime?: string;
}

// 工具执行状态详情
export interface ToolsState {
  active: boolean;
  currentTool?: string;
  params?: Record<string, any>;
  result?: any;
  status?: 'pending' | 'running' | 'success' | 'error';
  startTime?: string;
}

// 日志条目
export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'read' | 'think' | 'tool' | 'error' | 'state_change';
  message: string;
  details?: any;
}

// 统计信息
export interface AgentStats {
  totalToolCalls: number;
  totalFilesRead: number;
  errorCount: number;
  avgResponseTime: number;
  totalMessages: number;
}

// Agent 实体
export interface Agent {
  id: string;
  name: string;
  avatar?: string;
  role: string;
  sessionId: string;

  // 当前状态
  status: AgentStatus;
  currentPhase: AgentStatusPhase;

  // 详细状态
  reading: ReadingState;
  thinking: ThinkingState;
  tools: ToolsState;

  // 当前任务
  currentTask?: string;

  // 统计
  stats: AgentStats;

  // 日志
  logs: LogEntry[];

  // 时间戳
  startTime: number;
  lastHeartbeat: number;
}

// Session 实体
export interface Session {
  id: string;
  name: string;
  description?: string;
  agents: string[]; // Agent IDs
  createdAt: number;
  updatedAt: number;
}

// 状态更新消息（WebSocket）
export interface StatusUpdateMessage {
  type: 'status_change' | 'phase_transition' | 'heartbeat' | 'error' | 'log';
  agentId: string;
  sessionId: string;
  timestamp: number;
  payload: {
    previousPhase?: AgentStatusPhase;
    currentPhase?: AgentStatusPhase;
    status?: AgentStatus;
    reading?: Partial<ReadingState>;
    thinking?: Partial<ThinkingState>;
    tools?: Partial<ToolsState>;
    log?: LogEntry;
    error?: string;
  };
}

// Dashboard 状态
export interface DashboardState {
  sessions: Session[];
  agents: Record<string, Agent>;
  selectedSessionId: string | null;
  selectedAgentId: string | null;
  isConnected: boolean;
  connectionError?: string;
}
