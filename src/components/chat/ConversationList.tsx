import { Search, Plus, Users, MessageSquarePlus } from 'lucide-react';

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  type: 'direct' | 'group';
  lastMessage: string;
  timestamp: string;
  unread: number;
  online?: boolean;
}

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversation: string;
  onSelectConversation: (id: string) => void;
  onStartChat: () => void;
  onCreateGroup: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function ConversationList({
  conversations,
  selectedConversation,
  onSelectConversation,
  onStartChat,
  onCreateGroup,
  searchQuery,
  onSearchChange,
}: ConversationListProps) {
  const filteredConversations = conversations.filter((conv) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Messages
          </h1>
          <div className="flex items-center gap-2">
            <button
              onClick={onStartChat}
              className="hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
              title="Start New Chat"
            >
              <MessageSquarePlus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button
              onClick={onCreateGroup}
              className="hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
              title="Create Group"
            >
              <Plus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {filteredConversations.map((conv) => (
          <button
            key={conv.id}
            onClick={() => onSelectConversation(conv.id)}
            className={`w-full p-5 flex items-start gap-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-100 dark:border-gray-800 ${
              selectedConversation === conv.id
                ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500'
                : ''
            }`}
          >
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-full bg-linear-to-br from-blue-400 to-purple-500 flex items-center justify-center text-2xl">
                {conv.avatar}
              </div>
              {conv.type === 'direct' && conv.online && (
                <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />
              )}
              {conv.type === 'group' && (
                <span className="absolute -bottom-1 -right-1 w-6 h-6 bg-gray-700 dark:bg-gray-600 rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">
                  <Users className="w-3 h-3 text-white" />
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                  {conv.name}
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0 ml-2">
                  {conv.timestamp}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  {conv.lastMessage}
                </p>
                {conv.unread > 0 && (
                  <span className="ml-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium shrink-0">
                    {conv.unread}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
