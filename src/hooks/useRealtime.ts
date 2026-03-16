import { useEffect, useCallback, useRef } from 'react';
import { useDashboardStore } from '../stores/dashboardStore';
import type { Agent, Session } from '../types/agent';

// 模拟 WebSocket 连接（实际项目中使用 socket.io-client）
export function useRealtime() {
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    setSessions,
    setAgents,
    updateAgentPhase,
    setConnected,
    setConnectionError,
  } = useDashboardStore();

  const connect = useCallback(() => {
    // 实际项目中连接到真实的 WebSocket 服务器
    // const ws = new WebSocket('ws://localhost:19001/ws');

    // 模拟连接成功
    setConnected(true);
    setConnectionError(undefined);

    // 加载初始模拟数据
    loadMockData();

    // 模拟状态更新
    const interval = setInterval(() => {
      simulateStatusUpdate();
    }, 3000);

    return () => {
      clearInterval(interval);
    };
  }, [setConnected, setConnectionError, setSessions, setAgents, updateAgentPhase]);

  const disconnect = useCallback(() => {
    setConnected(false);
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
  }, [setConnected]);

  useEffect(() => {
    const cleanup = connect();
    return () => {
      cleanup?.();
      disconnect();
    };
  }, [connect, disconnect]);

  // 模拟加载数据
  const loadMockData = () => {
    const mockSessions: Session[] = [
      {
        id: 'session-1',
        name: '开发团队',
        description: '负责核心功能开发',
        agents: ['agent-1', 'agent-2', 'agent-3'],
        createdAt: Date.now() - 3600000,
        updatedAt: Date.now(),
      },
      {
        id: 'session-2',
        name: '测试团队',
        description: '负责质量保证',
        agents: ['agent-4', 'agent-5'],
        createdAt: Date.now() - 7200000,
        updatedAt: Date.now(),
      },
    ];

    const mockAgents: Record<string, Agent> = {
      'agent-1': {
        id: 'agent-1',
        name: '技术虾',
        role: '开发专家',
        sessionId: 'session-1',
        status: 'active',
        currentPhase: 'reading',
        currentTask: '分析代码库结构',
        reading: {
          active: true,
          filePath: '/workspace/src/main.ts',
          progress: 45,
          linesRead: 45,
          totalLines: 100,
          startTime: new Date().toISOString(),
        },
        thinking: { active: false, duration: 0 },
        tools: { active: false },
        stats: {
          totalToolCalls: 12,
          totalFilesRead: 8,
          errorCount: 0,
          avgResponseTime: 250,
          totalMessages: 5,
        },
        logs: [
          {
            id: '1',
            timestamp: Date.now() - 5000,
            type: 'read',
            message: 'Reading /workspace/src/main.ts',
          },
          {
            id: '2',
            timestamp: Date.now() - 10000,
            type: 'think',
            message: 'Analyzing project structure',
          },
        ],
        startTime: Date.now() - 60000,
        lastHeartbeat: Date.now(),
      },
      'agent-2': {
        id: 'agent-2',
        name: '架构虾',
        role: '架构师',
        sessionId: 'session-1',
        status: 'idle',
        currentPhase: 'idle',
        reading: { active: false },
        thinking: { active: false, duration: 0 },
        tools: { active: false },
        stats: {
          totalToolCalls: 5,
          totalFilesRead: 3,
          errorCount: 0,
          avgResponseTime: 180,
          totalMessages: 2,
        },
        logs: [],
        startTime: Date.now() - 300000,
        lastHeartbeat: Date.now() - 120000,
      },
      'agent-3': {
        id: 'agent-3',
        name: '代码审查虾',
        role: 'Reviewer',
        sessionId: 'session-1',
        status: 'active',
        currentPhase: 'thinking',
        currentTask: 'Reviewing PR #142',
        reading: { active: false },
        thinking: {
          active: true,
          duration: 15000,
          depth: 'deep',
          model: 'claude-sonnet-4-6',
          startTime: new Date().toISOString(),
        },
        tools: { active: false },
        stats: {
          totalToolCalls: 8,
          totalFilesRead: 6,
          errorCount: 1,
          avgResponseTime: 320,
          totalMessages: 4,
        },
        logs: [
          {
            id: '3',
            timestamp: Date.now() - 15000,
            type: 'think',
            message: 'Deep analysis of security implications',
          },
        ],
        startTime: Date.now() - 180000,
        lastHeartbeat: Date.now(),
      },
      'agent-4': {
        id: 'agent-4',
        name: '测试虾',
        role: 'QA Engineer',
        sessionId: 'session-2',
        status: 'active',
        currentPhase: 'tools',
        currentTask: 'Running test suite',
        reading: { active: false },
        thinking: { active: false, duration: 0 },
        tools: {
          active: true,
          currentTool: 'Bash',
          params: { command: 'npm test' },
          status: 'running',
          startTime: new Date().toISOString(),
        },
        stats: {
          totalToolCalls: 20,
          totalFilesRead: 2,
          errorCount: 0,
          avgResponseTime: 150,
          totalMessages: 8,
        },
        logs: [
          {
            id: '4',
            timestamp: Date.now() - 2000,
            type: 'tool',
            message: 'Executing: npm test',
            details: { command: 'npm test', cwd: '/workspace' },
          },
        ],
        startTime: Date.now() - 90000,
        lastHeartbeat: Date.now(),
      },
      'agent-5': {
        id: 'agent-5',
        name: 'Bug追踪虾',
        role: 'Bug Hunter',
        sessionId: 'session-2',
        status: 'error',
        currentPhase: 'idle',
        currentTask: 'Failed to connect to API',
        reading: { active: false },
        thinking: { active: false, duration: 0 },
        tools: { active: false },
        stats: {
          totalToolCalls: 3,
          totalFilesRead: 1,
          errorCount: 2,
          avgResponseTime: 500,
          totalMessages: 1,
        },
        logs: [
          {
            id: '5',
            timestamp: Date.now() - 30000,
            type: 'error',
            message: 'API connection timeout',
            details: { error: 'ETIMEDOUT', url: 'http://api.example.com' },
          },
        ],
        startTime: Date.now() - 60000,
        lastHeartbeat: Date.now() - 30000,
      },
    };

    setSessions(mockSessions);
    setAgents(mockAgents);
  };

  // 模拟状态更新
  const simulateStatusUpdate = () => {
    const phases: Array<'reading' | 'thinking' | 'tools' | 'idle'> = [
      'reading',
      'thinking',
      'tools',
      'idle',
    ];
    const randomAgent = ['agent-1', 'agent-3', 'agent-4'][Math.floor(Math.random() * 3)];
    const randomPhase = phases[Math.floor(Math.random() * phases.length)];

    updateAgentPhase(randomAgent, randomPhase, generatePhaseDetails(randomPhase));
  };

  const generatePhaseDetails = (phase: string) => {
    switch (phase) {
      case 'reading':
        return {
          reading: {
            active: true,
            filePath: `/workspace/src/${['main.ts', 'utils.ts', 'hooks.ts'][Math.floor(Math.random() * 3)]}`,
            progress: Math.floor(Math.random() * 100),
          },
        };
      case 'thinking':
        return {
          thinking: {
            active: true,
            duration: Math.floor(Math.random() * 30000),
            depth: Math.random() > 0.5 ? 'deep' : 'quick',
          },
        };
      case 'tools':
        return {
          tools: {
            active: true,
            currentTool: ['Read', 'Glob', 'Grep', 'Bash'][Math.floor(Math.random() * 4)],
            status: 'running' as const,
          },
        };
      default:
        return {};
    }
  };

  return { connect, disconnect };
}
