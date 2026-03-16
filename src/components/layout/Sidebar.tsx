import { useDashboardStore, useSessionAgents } from '../../stores/dashboardStore';
import { cn, formatDuration } from '../../lib/utils';
import type { Session, Agent } from '../../types/agent';

interface SessionItemProps {
  session: Session;
  isSelected: boolean;
  onClick: () => void;
}

function SessionItem({ session, isSelected, onClick }: SessionItemProps) {
  const agents = useSessionAgents(session.id);
  const activeCount = agents.filter((a) => a.status === 'active').length;

  return (
    <div
      className={cn(
        'cursor-pointer rounded-lg p-3 transition-colors',
        isSelected
          ? 'bg-blue-600/20 border border-blue-500/50'
          : 'hover:bg-gray-800 border border-transparent'
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-gray-100">{session.name}</h3>
        <span className="text-xs text-gray-500">
          {activeCount}/{agents.length} 活跃
        </span>
      </div>
      {session.description && (
        <p className="text-xs text-gray-500 mt-1 truncate">{session.description}</p>
      )}
    </div>
  );
}

interface AgentItemProps {
  agent: Agent;
  isSelected: boolean;
  onClick: () => void;
}

function AgentItem({ agent, isSelected, onClick }: AgentItemProps) {
  const statusColors = {
    idle: 'bg-green-500',
    active: 'bg-blue-500',
    error: 'bg-red-500',
    offline: 'bg-gray-500',
  };

  const phaseLabels = {
    idle: '待命',
    reading: '读取中',
    thinking: '思考中',
    tools: '执行中',
  };

  return (
    <div
      className={cn(
        'cursor-pointer rounded-lg p-3 transition-all border',
        isSelected
          ? 'bg-gray-800 border-blue-500/50'
          : 'hover:bg-gray-800/50 border-transparent'
      )}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className={cn('w-2 h-2 rounded-full', statusColors[agent.status])} />
          {agent.status === 'active' && (
            <div
              className={cn(
                'absolute inset-0 w-2 h-2 rounded-full animate-ping',
                statusColors[agent.status]
              )}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-200 truncate">{agent.name}</span>
            <span className="text-xs text-gray-500">{agent.role}</span>
          </div>

          <div className="flex items-center justify-between mt-1">
            <span
              className={cn(
                'text-xs',
                agent.currentPhase === 'idle' && 'text-green-400',
                agent.currentPhase === 'reading' && 'text-amber-400',
                agent.currentPhase === 'thinking' && 'text-purple-400',
                agent.currentPhase === 'tools' && 'text-blue-400'
              )}
            >
              {phaseLabels[agent.currentPhase]}
            </span>
            {agent.status === 'active' && (
              <span className="text-xs text-gray-600">
                {formatDuration(Date.now() - agent.startTime)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const {
    sessions,
    agents,
    selectedSessionId,
    selectedAgentId,
    sidebarCollapsed,
    selectSession,
    selectAgent,
    toggleSidebar,
  } = useDashboardStore();

  const selectedSession = sessions.find((s) => s.id === selectedSessionId);
  const sessionAgents = selectedSession
    ? selectedSession.agents.map((id) => agents[id]).filter(Boolean)
    : [];

  return (
    <div
      className={cn(
        'flex flex-col border-r border-gray-700 bg-slate-900/50 transition-all duration-300',
        sidebarCollapsed ? 'w-12' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        {!sidebarCollapsed && (
          <h2 className="font-semibold text-gray-100">Sessions</h2>
        )}
        <button
          onClick={toggleSidebar}
          className="p-1 hover:bg-gray-800 rounded transition-colors"
        >
          {sidebarCollapsed ? '→' : '←'}
        </button>
      </div>

      {/* Content */}
      {!sidebarCollapsed && (
        <div className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-thin">
          {/* Sessions List */}
          <div className="space-y-2">
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              所有 Session
            </h3>
            {sessions.map((session) => (
              <SessionItem
                key={session.id}
                session={session}
                isSelected={selectedSessionId === session.id}
                onClick={() => selectSession(session.id)}
              />
            ))}
          </div>

          {/* Agents List for Selected Session */}
          {selectedSession && (
            <div className="space-y-2">
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider pt-2 border-t border-gray-700">
                {selectedSession.name} 的 Agents
              </h3>
              {sessionAgents.map((agent) => (
                <AgentItem
                  key={agent.id}
                  agent={agent}
                  isSelected={selectedAgentId === agent.id}
                  onClick={() => selectAgent(agent.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collapsed View */}
      {sidebarCollapsed && (
        <div className="flex-1 flex flex-col items-center py-4 space-y-2">
          {sessions.map((session) => (
            <div
              key={session.id}
              onClick={() => selectSession(session.id)}
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center cursor-pointer text-xs font-medium',
                selectedSessionId === session.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              )}
              title={session.name}
            >
              {session.name.charAt(0)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
