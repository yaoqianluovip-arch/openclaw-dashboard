import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { Agent, Session, AgentStatus, AgentStatusPhase } from '../types/agent';

interface DashboardStore {
  // 数据
  sessions: Session[];
  agents: Record<string, Agent>;

  // UI 状态
  selectedSessionId: string | null;
  selectedAgentId: string | null;
  layoutMode: 'split' | 'compact' | 'full';
  sidebarCollapsed: boolean;

  // 连接状态
  isConnected: boolean;
  connectionError?: string;

  // 操作
  setSessions: (sessions: Session[]) => void;
  setAgents: (agents: Record<string, Agent>) => void;
  updateAgent: (agentId: string, updates: Partial<Agent>) => void;
  updateAgentPhase: (agentId: string, phase: AgentStatusPhase, details?: any) => void;
  updateAgentStatus: (agentId: string, status: AgentStatus) => void;
  addAgentLog: (agentId: string, log: any) => void;
  selectSession: (id: string | null) => void;
  selectAgent: (id: string | null) => void;
  setConnected: (connected: boolean) => void;
  setConnectionError: (error?: string) => void;
  toggleSidebar: () => void;
  setLayoutMode: (mode: 'split' | 'compact' | 'full') => void;
}

export const useDashboardStore = create<DashboardStore>()(
  devtools(
    persist(
      (set) => ({
        sessions: [],
        agents: {},
        selectedSessionId: null,
        selectedAgentId: null,
        layoutMode: 'split',
        sidebarCollapsed: false,
        isConnected: false,
        connectionError: undefined,

        setSessions: (sessions) => set({ sessions }),

        setAgents: (agents) => set({ agents }),

        updateAgent: (agentId, updates) => set((state) => ({
          agents: {
            ...state.agents,
            [agentId]: {
              ...state.agents[agentId],
              ...updates,
              lastHeartbeat: Date.now(),
            },
          },
        })),

        updateAgentPhase: (agentId, phase, details) => set((state) => {
          const agent = state.agents[agentId];
          if (!agent) return state;

          const now = Date.now();

          return {
            agents: {
              ...state.agents,
              [agentId]: {
                ...agent,
                currentPhase: phase,
                status: phase === 'idle' ? 'idle' : 'active',
                lastHeartbeat: now,
                reading: details?.reading !== undefined
                  ? { ...agent.reading, ...details.reading }
                  : agent.reading,
                thinking: details?.thinking !== undefined
                  ? { ...agent.thinking, ...details.thinking }
                  : agent.thinking,
                tools: details?.tools !== undefined
                  ? { ...agent.tools, ...details.tools }
                  : agent.tools,
              },
            },
          };
        }),

        updateAgentStatus: (agentId, status) => set((state) => {
          const agent = state.agents[agentId];
          if (!agent) return state;

          return {
            agents: {
              ...state.agents,
              [agentId]: {
                ...agent,
                status,
                lastHeartbeat: Date.now(),
              },
            },
          };
        }),

        addAgentLog: (agentId, log) => set((state) => {
          const agent = state.agents[agentId];
          if (!agent) return state;

          return {
            agents: {
              ...state.agents,
              [agentId]: {
                ...agent,
                logs: [log, ...agent.logs].slice(0, 100), // 保持最近100条
              },
            },
          };
        }),

        selectSession: (id) => set({
          selectedSessionId: id,
          selectedAgentId: null,
        }),

        selectAgent: (id) => set({ selectedAgentId: id }),

        setConnected: (connected) => set({ isConnected: connected }),

        setConnectionError: (error) => set({ connectionError: error }),

        toggleSidebar: () => set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed,
        })),

        setLayoutMode: (mode) => set({ layoutMode: mode }),
      }),
      {
        name: 'dashboard-storage',
        partialize: (state) => ({
          layoutMode: state.layoutMode,
          sidebarCollapsed: state.sidebarCollapsed,
        }),
      }
    )
  )
);

// 选择器 hook
export const useSelectedAgent = () => {
  const { agents, selectedAgentId } = useDashboardStore();
  return selectedAgentId ? agents[selectedAgentId] : null;
};

export const useSelectedSession = () => {
  const { sessions, selectedSessionId } = useDashboardStore();
  return sessions.find((s) => s.id === selectedSessionId) || null;
};

export const useSessionAgents = (sessionId: string | null) => {
  const { agents } = useDashboardStore();
  if (!sessionId) return [];
  return Object.values(agents).filter((a) => a.sessionId === sessionId);
};
