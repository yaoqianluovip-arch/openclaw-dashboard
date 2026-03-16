import { useSelectedAgent } from '../../stores/dashboardStore';
import { cn, formatTimestamp } from '../../lib/utils';
import { BookOpen, Brain, Wrench, Terminal, AlertCircle, Clock } from 'lucide-react';

export function RealtimeStatus() {
  const agent = useSelectedAgent();

  if (!agent) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <p>选择一个 Agent 查看实时状态</p>
      </div>
    );
  }

  const phaseOrder: Array<'reading' | 'thinking' | 'tools'> = ['reading', 'thinking', 'tools'];
  const currentPhaseIndex = phaseOrder.indexOf(agent.currentPhase as any);

  return (
    <div className="h-full flex flex-col">
      {/* Phase Indicator */}
      <div className="px-6 py-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          {phaseOrder.map((phase, index) => {
            const isActive = agent.currentPhase === phase;
            const isCompleted = currentPhaseIndex > index;

            const phaseConfig = {
              reading: { icon: BookOpen, label: 'Reading', color: 'amber' },
              thinking: { icon: Brain, label: 'Thinking', color: 'purple' },
              tools: { icon: Wrench, label: 'Tools', color: 'blue' },
            };

            const config = phaseConfig[phase];
            const Icon = config.icon;

            return (
              <div key={phase} className="flex items-center">
                <div
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-full border transition-all',
                    isActive && 'bg-gray-800 border-gray-600',
                    isCompleted && 'opacity-50'
                  )}
                >
                  <Icon
                    className={cn(
                      'w-4 h-4',
                      isActive && config.color === 'amber' && 'text-amber-400',
                      isActive && config.color === 'purple' && 'text-purple-400',
                      isActive && config.color === 'blue' && 'text-blue-400',
                      !isActive && 'text-gray-500'
                    )}
                  />
                  <span
                    className={cn(
                      'text-sm font-medium',
                      isActive ? 'text-gray-200' : 'text-gray-500'
                    )}
                  >
                    {config.label}
                  </span>
                  {isActive && (
                    <div
                      className={cn(
                        'w-1.5 h-1.5 rounded-full animate-pulse',
                        config.color === 'amber' && 'bg-amber-500',
                        config.color === 'purple' && 'bg-purple-500',
                        config.color === 'blue' && 'bg-blue-500'
                      )}
                    />
                  )}
                </div>
                {index < phaseOrder.length - 1 && (
                  <div className="w-8 h-px bg-gray-700 mx-2" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Current Phase Detail */}
      <div className="flex-1 overflow-hidden flex">
        {/* Left: Current Operation */}
        <div className="flex-1 p-6 border-r border-gray-700 overflow-y-auto scrollbar-thin">
          <h3 className="text-sm font-medium text-gray-500 mb-4">当前操作</h3>

          {agent.currentPhase === 'reading' && agent.reading.active && (
            <ReadingDetail reading={agent.reading} />
          )}

          {agent.currentPhase === 'thinking' && agent.thinking.active && (
            <ThinkingDetail thinking={agent.thinking} />
          )}

          {agent.currentPhase === 'tools' && agent.tools.active && (
            <ToolsDetail tools={agent.tools} />
          )}

          {agent.currentPhase === 'idle' && (
            <div className="flex items-center justify-center h-32 text-gray-500">
              <p>Agent 处于空闲状态</p>
            </div>
          )}
        </div>

        {/* Right: Operation Log */}
        <div className="w-80 flex flex-col bg-gray-900/30">
          <div className="px-4 py-3 border-b border-gray-700 flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-400">操作日志</h3>
            <span className="text-xs text-gray-600">{agent.logs.length} 条</span>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
            {agent.logs.length === 0 ? (
              <div className="text-center text-gray-600 py-8">
                <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">暂无日志</p>
              </div>
            ) : (
              <div className="space-y-1">
                {agent.logs.map((log) => (
                  <LogEntry key={log.id} log={log} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReadingDetail({ reading }: { reading: any }) {
  return (
    <div className="space-y-4">
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 text-amber-400 mb-3">
          <BookOpen className="w-5 h-5" />
          <span className="font-medium">正在读取文件</span>
        </div>

        {reading.filePath && (
          <div className="mb-3">
            <span className="text-xs text-gray-500">文件路径</span>
            <p className="text-sm text-gray-300 font-mono bg-gray-800 p-2 rounded mt-1">
              {reading.filePath}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {reading.linesRead !== undefined && (
            <div>
              <span className="text-xs text-gray-500">已读行数</span>
              <p className="text-lg font-mono text-gray-200">
                {reading.linesRead}
                {reading.totalLines && ` / ${reading.totalLines}`}
              </p>
            </div>
          )}

          {reading.fileSize && (
            <div>
              <span className="text-xs text-gray-500">文件大小</span>
              <p className="text-lg font-mono text-gray-200">
                {(reading.fileSize / 1024).toFixed(1)} KB
              </p>
            </div>
          )}
        </div>

        {reading.progress !== undefined && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>读取进度</span>
              <span>{reading.progress}%</span>
            </div>
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${reading.progress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ThinkingDetail({ thinking }: { thinking: any }) {
  return (
    <div className="space-y-4">
      <div className="bg-purple-500/5 border border-purple-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 text-purple-400 mb-3">
          <Brain className="w-5 h-5" />
          <span className="font-medium">思考中</span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <span className="text-xs text-gray-500">持续时间</span>
            <p className="text-2xl font-mono text-gray-200">
              {(thinking.duration / 1000).toFixed(1)}s
            </p>
          </div>

          {thinking.depth && (
            <div>
              <span className="text-xs text-gray-500">思考深度</span>
              <p className="text-lg text-gray-200">
                {thinking.depth === 'deep' ? '深度思考' : '快速思考'}
              </p>
            </div>
          )}
        </div>

        {thinking.model && (
          <div>
            <span className="text-xs text-gray-500">使用模型</span>
            <p className="text-sm text-gray-300 font-mono bg-gray-800 p-2 rounded mt-1">
              {thinking.model}
            </p>
          </div>
        )}

        <div className="mt-4 flex items-center gap-2">
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
          <span className="text-sm text-gray-400">正在处理中...</span>
        </div>
      </div>
    </div>
  );
}

function ToolsDetail({ tools }: { tools: any }) {
  return (
    <div className="space-y-4">
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
        <div className="flex items-center gap-2 text-blue-400 mb-3">
          <Wrench className="w-5 h-5" />
          <span className="font-medium">工具执行</span>
        </div>

        {tools.currentTool && (
          <div className="mb-3">
            <span className="text-xs text-gray-500">当前工具</span>
            <p className="text-xl font-bold text-gray-200">{tools.currentTool}</p>
          </div>
        )}

        {tools.status && (
          <div className="mb-3">
            <span className="text-xs text-gray-500">执行状态</span>
            <span
              className={cn(
                'ml-2 px-2 py-0.5 rounded text-xs',
                tools.status === 'running' && 'bg-blue-500/20 text-blue-400',
                tools.status === 'success' && 'bg-green-500/20 text-green-400',
                tools.status === 'error' && 'bg-red-500/20 text-red-400',
                tools.status === 'pending' && 'bg-gray-500/20 text-gray-400'
              )}
            >
              {tools.status === 'running' && '运行中'}
              {tools.status === 'success' && '成功'}
              {tools.status === 'error' && '错误'}
              {tools.status === 'pending' && '等待中'}
            </span>
          </div>
        )}

        {tools.params && Object.keys(tools.params).length > 0 && (
          <div>
            <span className="text-xs text-gray-500">参数</span>
            <pre className="text-xs text-gray-300 font-mono bg-gray-800 p-2 rounded mt-1 overflow-x-auto">
              {JSON.stringify(tools.params, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

function LogEntry({ log }: { log: { type: string; timestamp: number; message: string } }) {
  const iconMap: Record<string, React.ElementType> = {
    read: BookOpen,
    think: Brain,
    tool: Wrench,
    error: AlertCircle,
    state_change: Clock,
  };

  const colorMap: Record<string, string> = {
    read: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    think: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    tool: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    error: 'text-red-400 bg-red-500/10 border-red-500/20',
    state_change: 'text-gray-400 bg-gray-500/10 border-gray-500/20',
  };

  const Icon = iconMap[log.type] || Terminal;
  const colorClass = colorMap[log.type] || colorMap.state_change;

  return (
    <div
      className={cn(
        'flex items-start gap-2 p-2 rounded border text-xs',
        colorClass
      )}
    >
      <Icon className="w-3.5 h-3.5 mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-mono opacity-70">
            {formatTimestamp(log.timestamp)}
          </span>
        </div>
        <p className="truncate">{log.message}</p>
      </div>
    </div>
  );
}
