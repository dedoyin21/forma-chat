import { Menu, X, Phone, PhoneOff, Monitor, MonitorOff } from 'lucide-react';

interface ChatHeaderProps {
  avatar: string;
  name: string;
  status: string;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  inCall: boolean;
  isScreenSharing: boolean;
  remoteScreenSharing: boolean;
  onStartCall: () => void;
  onEndCall: () => void;
  onStartScreenShare: () => void;
  onStopScreenShare: () => void;
}

export default function ChatHeader({
  avatar,
  name,
  status,
  sidebarOpen,
  onToggleSidebar,
  inCall,
  isScreenSharing,
  remoteScreenSharing,
  onStartCall,
  onEndCall,
  onStartScreenShare,
  onStopScreenShare,
}: ChatHeaderProps) {
  return (
    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-5 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
        >
          {sidebarOpen ? (
            <X className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          ) : (
            <Menu className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          )}
        </button>
        <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-400 to-purple-500 flex items-center justify-center text-2xl">
          {avatar}
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {name}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {status}
            {remoteScreenSharing ? ' · Sharing screen' : ''}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={inCall ? onEndCall : onStartCall}
          className={`p-2 rounded-lg transition-colors ${
            inCall
              ? 'bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400'
              : 'bg-green-100 hover:bg-green-200 dark:bg-green-900/30 dark:hover:bg-green-900/50 text-green-700 dark:text-green-300'
          }`}
          title={inCall ? 'End call' : 'Start call'}
        >
          {inCall ? <PhoneOff className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
        </button>
        <button
          onClick={isScreenSharing ? onStopScreenShare : onStartScreenShare}
          disabled={!inCall}
          className={`p-2 rounded-lg transition-colors ${
            !inCall
              ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
              : isScreenSharing
                ? 'bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300'
                : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
          title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
        >
          {isScreenSharing ? (
            <MonitorOff className="w-5 h-5" />
          ) : (
            <Monitor className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );
}
