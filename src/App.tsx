// Agent Monitor Dashboard
import { Sidebar } from './components/layout/Sidebar';
import { AgentDetail } from './components/agents/AgentDetail';
import { RealtimeStatus } from './components/status/RealtimeStatus';
import { useRealtime } from './hooks/useRealtime';
import { useDashboardStore } from './stores/dashboardStore';
import { Activity, Wifi, WifiOff } from 'lucide-react';

function ConnectionStatus() {
  const { isConnected, connectionError } = useDashboardStore();

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border-b border-gray-700">
      {isConnected ? (
        <>
          <Wifi className="w-4 h-4 text-green-400" />
          <span className="text-sm text-green-400">已连接</span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4 text-red-400" />
          <span className="text-sm text-red-400">
            {connectionError || '连接中...'}
          </span>
        </>
      )}
    </div>
  );
}

function App() {
  // 初始化实时连接
  useRealtime();

  return (
    <div className="h-screen flex flex-col bg-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-gray-900 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-blue-500" />
          <h1 className="text-xl font-bold text-gray-100">
            Agent Monitor Dashboard
          </h1>
        </div>
        <ConnectionStatus />
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Right Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Panel: Agent Detail */}
          <div className="flex-1 min-h-0 border-b border-gray-700 overflow-hidden">
            <AgentDetail />
          </div>

          {/* Bottom Panel: Real-time Status */}
          <div className="h-80 min-h-0 bg-slate-900">
            <RealtimeStatus />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
