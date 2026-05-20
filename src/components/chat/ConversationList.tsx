import { Plus, MessageSquarePlus, Hash, Circle } from 'lucide-react';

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
  void onSearchChange;
  const filteredConversations = conversations.filter((conv) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const groupedConversations = {
    channels: filteredConversations.filter((conv) => conv.type === 'group'),
    direct: filteredConversations.filter((conv) => conv.type === 'direct'),
  };

  return (
    <div className="flex h-full flex-col bg-[#201408] text-white">
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mb-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8f8476]">Channels</p>
            <button onClick={onCreateGroup} className="rounded-lg p-1 text-[#8f8476] transition hover:bg-[#2a1c0f] hover:text-white" title="Create Group">
              <Plus size={16} />
            </button>
          </div>
          <div className="space-y-1.5">
            {groupedConversations.channels.map((conv) => (
              <button
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  selectedConversation === conv.id ? 'bg-[#5a3209] text-[#ffb15f]' : 'hover:bg-[#2a1c0f]'
                }`}
              >
                <Hash size={18} className={selectedConversation === conv.id ? 'text-[#ff8a00]' : 'text-[#7e766b]'} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{conv.name}</p>
                </div>
                {conv.unread > 0 && <span className="ml-2 rounded-full bg-[#ff8a00] px-2 py-0.5 text-[11px] font-semibold text-white">{conv.unread}</span>}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.18em] text-[#8f8476]">Direct messages</p>
            <button onClick={onStartChat} className="rounded-lg p-1 text-[#8f8476] transition hover:bg-[#2a1c0f] hover:text-white" title="Start New Chat">
              <MessageSquarePlus size={16} />
            </button>
          </div>
          <div className="space-y-1.5">
            {groupedConversations.direct.map((conv) => (
              <button
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  selectedConversation === conv.id ? 'bg-[#5a3209] text-[#ffb15f]' : 'hover:bg-[#2a1c0f]'
                }`}
              >
                <div className="relative shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f7efe6] text-sm font-semibold text-[#ff8a00]">{conv.avatar}</div>
                  {conv.online && <Circle size={9} className="absolute -bottom-0.5 -right-0.5 fill-[#19c37d] text-[#19c37d]" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">{conv.name}</p>
                    {conv.unread > 0 && <span className="rounded-full bg-[#ff8a00] px-2 py-0.5 text-[11px] font-semibold text-white">{conv.unread}</span>}
                  </div>
                  <p className="truncate text-xs text-[#8f8476]">{conv.lastMessage}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#2f2314] px-4 py-4">
        <button
          onClick={onCreateGroup}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#342616] bg-[#2a1c0f] py-3 text-sm font-medium text-[#f3e7d1] transition hover:bg-[#332110]"
        >
          <Plus size={16} />
          New group
        </button>
      </div>
    </div>
  );
}
