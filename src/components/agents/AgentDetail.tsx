import { useSelectedAgent } from '../../stores/dashboardStore';
import { cn, formatDuration, formatTimestamp } from '../../lib/utils';
import { BookOpen, Brain, Wrench, Clock, Activity, FileText, AlertCircle } from 'lucide-react';

export function AgentDetail() {
  const agent = useSelectedAgent();

  if (!agent) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <div className="text-center">
          <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>选择一个 Agent 查看详情</p>
        </div>
      </div>
    );
  }

  const statusConfig = {
    idle: { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30' },
    active: { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
    error: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30' },
    offline: { color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/30' },
  };

  const config = statusConfig[agent.status];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between p-6 border-b border-gray-700">
        <div className="flex items-center gap-4">
          <div
            className={cn(
              'w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold',
              config.bg,
              config.color
            )}
          >
            {agent.name.charAt(0)}
          </div>

          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-gray-100">{agent.name}</h2>
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-xs font-medium border',
                  config.bg,
                  config.color,
                  config.border
                )}
              >
                {agent.status === 'idle' && '待命'}
                {agent.status === 'active' && '运行中'}
                {agent.status === 'error' && '异常'}
                {agent.status === 'offline' && '离线'}
              </span>
            </div>
            <p className="text-gray-500 text-sm mt-1">{agent.role}</p>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Clock className="w-4 h-4" />
            <span>运行时长</span>
          </div>
          <p className="text-lg font-mono text-gray-200">
            {formatDuration(Date.now() - agent.startTime)}
          </p>
        </div>
      </div>

      {/* Current Task */}
      {agent.currentTask && (
        <div className="px-6 py-4 border-b border-gray-700">
          <h3 className="text-sm font-medium text-gray-500 mb-2">当前任务</h3>
          <p className="text-gray-200">{agent.currentTask}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4 p-6 border-b border-gray-700">
        <StatCard
          icon={Wrench}
          label="工具调用"
          value={agent.stats.totalToolCalls}
          color="text-blue-400"
        />
        <StatCard
          icon={FileText}
          label="文件读取"
          value={agent.stats.totalFilesRead}
          color="text-amber-400"
        />
        <StatCard
          icon={AlertCircle}
          label="错误数"
          value={agent.stats.errorCount}
          color={agent.stats.errorCount > 0 ? 'text-red-400' : 'text-gray-400'}
        />
        <StatCard
          icon={Activity}
          label="平均响应"
          value={`${agent.stats.avgResponseTime}ms`}
          color="text-green-400"
        />
      </div>

      {/* Phase Status */}
      <div className="flex-1 p-6">
        <h3 className="text-sm font-medium text-gray-500 mb-4">状态详情</h3>
        <div className="grid grid-cols-3 gap-4">
          <PhaseCard
            icon={BookOpen}
            label="Reading"
            active={agent.reading.active}
            details={
              agent.reading.active
                ? agent.reading.filePath
                  ? `${agent.reading.filePath.split('/').pop()}`
                  : '读取中...'
                : '空闲'
            }
            progress={agent.reading.progress}
            color="amber"
          />
          <PhaseCard
            icon={Brain}
            label="Thinking"
            active={agent.thinking.active}
            details={
              agent.thinking.active
                ? `${formatDuration(agent.thinking.duration)}`
                : '空闲'
            }
            subDetails={agent.thinking.model}
            color="purple"
          />
          <PhaseCard
            icon={Wrench}
            label="Tools"
            active={agent.tools.active}
            details={
              agent.tools.active
                ? agent.tools.currentTool || '执行中...'
                : '空闲'
            }
            subDetails={agent.tools.status}
            color="blue"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 border-t border-gray-700 text-xs text-gray-500 flex justify-between">
        <span>ID: {agent.id}</span>
        <span>最后心跳: {formatTimestamp(agent.lastHeartbeat)}</span>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
}

function StatCard({ icon: Icon, label, value, color }: StatCardProps) {
  return (
    <div className="bg-gray-800/50 rounded-lg p-3">
      <div className="flex items-center gap-2 text-gray-500 mb-1">
        <Icon className="w-4 h-4" />
        <span className="text-xs">{label}</span>
      </div>
      <p className={cn('text-xl font-bold', color)}>{value}</p>
    </div>
  );
}

interface PhaseCardProps {
  icon: React.ElementType;
  label: string;
  active: boolean;
  details: string;
  subDetails?: string;
  progress?: number;
  color: 'amber' | 'purple' | 'blue';
}

function PhaseCard({
  icon: Icon,
  label,
  active,
  details,
  subDetails,
  progress,
  color,
}: PhaseCardProps) {
  const colorMap = {
    amber: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      bar: 'bg-amber-500',
    },
    purple: {
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/30',
      text: 'text-purple-400',
      bar: 'bg-purple-500',
    },
    blue: {
      bg: 'bg-blue-500/10',
      border: 'border-blue-500/30',
      text: 'text-blue-400',
      bar: 'bg-blue-500',
    },
  };

  const c = colorMap[color];

  return (
    <div
      className={cn(
        'rounded-lg p-4 border transition-all',
        active ? `${c.bg} ${c.border}` : 'bg-gray-800/30 border-gray-700'
      )}
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon className={cn('w-5 h-5', active ? c.text : 'text-gray-500')} />
        <span className={cn('font-medium', active ? c.text : 'text-gray-500')}>
          {label}
        </span>
        {active && (
          <div className={cn('w-2 h-2 rounded-full animate-pulse', c.bar)} />
        )}
      </div>

      <p className={cn('text-sm truncate', active ? 'text-gray-200' : 'text-gray-500')}>
        {details}
      </p>

      {subDetails && active && (
        <p className="text-xs text-gray-500 mt-1">{subDetails}</p>
      )}

      {active && progress !== undefined && (
        <div className="mt-3 h-1 bg-gray-700 rounded-full overflow-hidden">
          <div
            className={cn('h-full transition-all duration-300', c.bar)}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
