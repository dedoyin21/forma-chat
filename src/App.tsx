import { useState, useEffect } from 'react';
import { Plus, Search, Send, Menu, X, Moon, Sun, Users } from 'lucide-react';

// Types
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

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  isMine: boolean;
}

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState('1');
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Mock Data
  const conversations: Conversation[] = [
    {
      id: '1',
      name: 'John',
      avatar: '👨‍💼',
      type: 'direct',
      lastMessage: 'Hey, how are you doing?',
      timestamp: '2m ago',
      unread: 2,
      online: true,
    },
    {
      id: '2',
      name: 'Sarah',
      avatar: '👩',
      type: 'direct',
      lastMessage: 'Thanks for the update!',
      timestamp: '1h ago',
      unread: 0,
      online: true,
    },
    {
      id: '3',
      name: 'Dev Team',
      avatar: '💻',
      type: 'group',
      lastMessage: 'Alex: The new feature is ready',
      timestamp: '3h ago',
      unread: 5,
    },
    {
      id: '4',
      name: 'Design Team',
      avatar: '🎨',
      type: 'group',
      lastMessage: 'Emma: New mockups uploaded',
      timestamp: '5h ago',
      unread: 0,
    },
    {
      id: '5',
      name: 'Lisa Park',
      avatar: '👩‍🎨',
      type: 'direct',
      lastMessage: 'See you tomorrow!',
      timestamp: '1d ago',
      unread: 0,
      online: false,
    },
  ];

  const messages: Message[] = [
    {
      id: '1',
      senderId: '1',
      senderName: 'John',
      senderAvatar: '👨‍💼',
      content: 'Hey, how are you doing?',
      timestamp: '10:30 AM',
      isMine: false,
    },
    {
      id: '2',
      senderId: 'me',
      senderName: 'You',
      senderAvatar: '🙋',
      content: 'Hi John! I\'m doing great, thanks for asking. How about you?',
      timestamp: '10:32 AM',
      isMine: true,
    },
    {
      id: '3',
      senderId: '1',
      senderName: 'John',
      senderAvatar: '👨‍💼',
      content: 'Pretty good! Just wanted to check in about the project timeline.',
      timestamp: '10:35 AM',
      isMine: false,
    },
    {
      id: '4',
      senderId: 'me',
      senderName: 'You',
      senderAvatar: '🙋',
      content: 'Sure! We\'re on track to finish by Friday. I\'ll send you the latest update this afternoon.',
      timestamp: '10:36 AM',
      isMine: true,
    },
    {
      id: '5',
      senderId: '1',
      senderName: 'John',
      senderAvatar: '👨‍💼',
      content: 'Perfect! That sounds great. Looking forward to it.',
      timestamp: '10:38 AM',
      isMine: false,
    },
  ];

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      console.log('Sending message:', messageInput);
      setMessageInput('');
    }
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedConv = conversations.find((c) => c.id === selectedConversation);

  return (
    <div className={`h-screen flex overflow-hidden ${darkMode ? 'dark' : ''}`}>
      {/* Conversations Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-full md:w-80' : 'w-0'
        } bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-all duration-300 overflow-hidden`}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Messages
            </h1>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
              >
                {darkMode ? (
                  <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                )}
              </button>
              <button
                onClick={() => setShowNewGroupModal(true)}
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
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => {
                setSelectedConversation(conv.id);
                if (window.innerWidth < 768) setSidebarOpen(false);
              }}
              className={`w-full p-5 flex items-start gap-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-100 dark:border-gray-800 ${
                selectedConversation === conv.id
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500'
                  : ''
              }`}
            >
              <div className="relative flex-shrink-0">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-2xl">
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
                  <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0 ml-2">
                    {conv.timestamp}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {conv.lastMessage}
                  </p>
                  {conv.unread > 0 && (
                    <span className="ml-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium flex-shrink-0">
                      {conv.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-950">
        {/* Chat Header */}
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
            >
              {sidebarOpen ? (
                <X className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              ) : (
                <Menu className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              )}
            </button>
            {selectedConv && (
              <>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-2xl">
                  {selectedConv.avatar}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedConv.name}
                  </h2>
                  {selectedConv.type === 'direct' && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {selectedConv.online ? 'Active now' : 'Offline'}
                    </p>
                  )}
                  {selectedConv.type === 'group' && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">Group · 8 members</p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-4 ${msg.isMine ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {!msg.isMine && (
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xl">
                    {msg.senderAvatar}
                  </div>
                </div>
              )}
              <div className={`flex flex-col max-w-md ${msg.isMine ? 'items-end' : 'items-start'}`}>
                {!msg.isMine && (
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 px-1">
                    {msg.senderName}
                  </span>
                )}
                <div
                  className={`px-5 py-3 rounded-2xl ${
                    msg.isMine
                      ? 'bg-blue-500 text-white rounded-br-md'
                      : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md shadow-sm'
                  }`}
                >
                  <p className="text-[15px] leading-relaxed">{msg.content}</p>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-1">
                  {msg.timestamp}
                </span>
              </div>
              {msg.isMine && (
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-teal-500 flex items-center justify-center text-xl">
                    {msg.senderAvatar}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Message Input */}
        <div className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-6 py-5">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type a message..."
                className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl resize-none text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                rows={1}
                style={{ minHeight: '56px', maxHeight: '160px' }}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!messageInput.trim()}
              className={`p-4 rounded-2xl transition-all ${
                messageInput.trim()
                  ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg hover:shadow-xl'
                  : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* New Group Modal */}
      {showNewGroupModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Create New Group
              </h3>
              <button
                onClick={() => setShowNewGroupModal(false)}
                className="hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Group Name
                </label>
                <input
                  type="text"
                  placeholder="Enter group name..."
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Add Members
                </label>
                <input
                  type="text"
                  placeholder="Search users..."
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowNewGroupModal(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    console.log('Creating group...');
                    setShowNewGroupModal(false);
                  }}
                  className="flex-1 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors font-medium"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
