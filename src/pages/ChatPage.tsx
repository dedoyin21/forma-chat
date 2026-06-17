import { useEffect, useMemo, useRef, useState } from 'react';
import ChatLayout from '../components/chat/ChatLayout';
import { listUsersFromSheetDb } from '../services/auth';
import { webSocketService } from '../services/webSocketService';
import type { AuthUser, Conversation, Message } from '../types/chat';

interface ChatPageProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  user: AuthUser;
}

const DEMO_USERS: AuthUser[] = [
  { id: 'alex-johnson', name: 'Alex Johnson', email: 'alex@luma.co' },
  { id: 'maya-lee', name: 'Maya Lee', email: 'maya@luma.co' },
  { id: 'pedro-kim', name: 'Pedro Kim', email: 'pedro@luma.co' },
  { id: 'rita-osei', name: 'Rita Osei', email: 'rita@luma.co' },
  { id: 'tom-walsh', name: 'Tom Walsh', email: 'tom@luma.co' },
];

const DEMO_GROUPS: Conversation[] = [
  {
    id: 'group:general',
    name: 'general',
    avatar: '#',
    type: 'group',
    lastMessage: 'Kickoff notes are live for the week.',
    timestamp: '9:02 AM',
    unread: 3,
    online: true,
  },
  {
    id: 'group:design-review',
    name: 'design-review',
    avatar: '#',
    type: 'group',
    lastMessage: 'Uploading the new Figma components for review.',
    timestamp: '9:14 AM',
    unread: 0,
    online: true,
  },
  {
    id: 'group:engineering',
    name: 'engineering',
    avatar: '#',
    type: 'group',
    lastMessage: 'Build pipeline is green again.',
    timestamp: '8:41 AM',
    unread: 11,
    online: true,
  },
];

const ONLINE_USERS = new Set(['Alex Johnson', 'Maya Lee', 'Tom Walsh']);
const DIRECT_UNREAD: Record<string, number> = {
  'Tom Walsh': 2,
};

const getTimestamp = () =>
  new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

const createDirectRoomId = (firstUserId: string, secondUserId: string): string => {
  const [a, b] = [firstUserId, secondUserId].sort((left, right) => left.localeCompare(right));
  return `dm:${a}:${b}`;
};

const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U';

const createMessage = (
  id: string,
  senderId: string,
  senderName: string,
  content: string,
  timestamp: string,
  isMine = false,
): Message => ({
  id,
  senderId,
  senderName,
  senderAvatar: getInitials(senderName),
  content,
  timestamp,
  isMine,
});

const createDemoMessages = (user: AuthUser): Record<string, Message[]> => ({
  'group:design-review': [
    createMessage(
      'msg-design-1',
      'alex-johnson',
      'Alex Johnson',
      'Morning everyone! Uploading the new Figma components for review - let me know what you think before standup.',
      '9:14 AM',
    ),
    createMessage(
      'msg-design-2',
      'maya-lee',
      'Maya Lee',
      'Looks clean! The new button variants are reading much better on the darker surfaces.',
      '9:31 AM',
    ),
    createMessage(
      'msg-design-3',
      user.id,
      user.name,
      'I am sharing notes in the call thread next. We should lock spacing before handoff.',
      '9:36 AM',
      true,
    ),
  ],
  'group:general': [
    createMessage(
      'msg-general-1',
      'tom-walsh',
      'Tom Walsh',
      'Weekly planning deck is ready. Add blockers before 10 AM.',
      '8:57 AM',
    ),
  ],
  'group:engineering': [
    createMessage(
      'msg-eng-1',
      'alex-johnson',
      'Alex Johnson',
      'CI is passing again after the token refresh fix.',
      '8:41 AM',
    ),
  ],
});

const mergeUsers = (remoteUsers: AuthUser[], currentUser: AuthUser) => {
  const merged = new Map<string, AuthUser>();

  [...DEMO_USERS, ...remoteUsers].forEach((candidate) => {
    if (candidate.id === currentUser.id || candidate.email === currentUser.email) {
      return;
    }

    merged.set(candidate.email.toLowerCase(), candidate);
  });

  return Array.from(merged.values());
};

export default function ChatPage({ darkMode, onToggleDarkMode, user }: ChatPageProps) {
  const [users, setUsers] = useState<AuthUser[]>(() => mergeUsers([], user));
  const [groupConversations, setGroupConversations] = useState<Conversation[]>(DEMO_GROUPS);
  const [selectedConversation, setSelectedConversation] = useState('group:design-review');
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, Message[]>>(() =>
    createDemoMessages(user),
  );
  const joinedRoomsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;

    const loadUsers = async () => {
      try {
        const fetchedUsers = await listUsersFromSheetDb();
        if (!active) {
          return;
        }

        setUsers(mergeUsers(fetchedUsers, user));
      } catch {
        if (!active) {
          return;
        }

        setUsers(mergeUsers([], user));
      }
    };

    void loadUsers();

    return () => {
      active = false;
    };
  }, [user]);

  const directConversations = useMemo(
    () =>
      users.map((candidate) => {
        const roomId = createDirectRoomId(user.id, candidate.id);
        const roomMessages = messagesByRoom[roomId] || [];
        const lastMessage = roomMessages[roomMessages.length - 1];

        return {
          id: roomId,
          name: candidate.name,
          avatar: getInitials(candidate.name),
          type: 'direct' as const,
          lastMessage: lastMessage?.content || `Say hi to ${candidate.name}`,
          timestamp: lastMessage?.timestamp || 'just now',
          unread: DIRECT_UNREAD[candidate.name] ?? 0,
          online: ONLINE_USERS.has(candidate.name),
        };
      }),
    [messagesByRoom, user.id, users],
  );

  const conversations = useMemo(
    () => [...groupConversations, ...directConversations],
    [directConversations, groupConversations],
  );

  useEffect(() => {
    if (!webSocketService.isConnected()) {
      webSocketService.connect();
    }

    const unsubscribe = webSocketService.onMessage((incoming) => {
      const message: Message = {
        id: incoming.id,
        senderId: incoming.senderId,
        senderName: incoming.senderName ?? 'Unknown',
        senderAvatar: incoming.senderAvatar ?? 'U',
        content: incoming.content ?? incoming.message ?? '',
        timestamp: incoming.timestamp ?? incoming.createdAt ?? getTimestamp(),
        isMine: incoming.senderId === user.id,
      };

      setMessagesByRoom((prev) => ({
        ...prev,
        [incoming.conversationId]: [...(prev[incoming.conversationId] || []), message],
      }));
    });

    return () => {
      unsubscribe();
    };
  }, [user.id]);

  useEffect(() => {
    const nextRoomIds = new Set(conversations.map((conversation) => conversation.id));

    nextRoomIds.forEach((roomId) => {
      if (joinedRoomsRef.current.has(roomId)) {
        return;
      }

      webSocketService.joinConversation(roomId);
      joinedRoomsRef.current.add(roomId);

      const history = webSocketService.getHistory(roomId);
      if (history.length === 0) {
        return;
      }

      setMessagesByRoom((prev) => ({
        ...prev,
        [roomId]: history.map((message) => ({
          id: message.id,
          senderId: message.senderId,
          senderName: message.senderName ?? 'Unknown',
          senderAvatar: message.senderAvatar ?? 'U',
          content: message.content ?? message.message ?? '',
          timestamp: message.timestamp ?? message.createdAt ?? getTimestamp(),
          isMine: message.senderId === user.id,
        })),
      }));
    });

    Array.from(joinedRoomsRef.current).forEach((roomId) => {
      if (nextRoomIds.has(roomId)) {
        return;
      }

      webSocketService.leaveConversation(roomId);
      joinedRoomsRef.current.delete(roomId);
    });
  }, [conversations, user.id]);

  useEffect(() => {
    const joinedRooms = joinedRoomsRef.current;

    return () => {
      Array.from(joinedRooms).forEach((roomId) => {
        webSocketService.leaveConversation(roomId);
      });
      joinedRooms.clear();
    };
  }, []);

  const handleSendMessage = (content: string) => {
    if (!selectedConversation) {
      return;
    }

    webSocketService.sendMessage({
      conversationId: selectedConversation,
      message: content,
      type: 'TEXT',
      senderId: user.id,
      senderName: user.name,
      senderAvatar: getInitials(user.name),
    });
  };

  const handleStartDirectChat = (targetUserId: string) => {
    const roomId = createDirectRoomId(user.id, targetUserId);
    setSelectedConversation(roomId);
  };

  const handleCreateGroup = (groupName: string, memberIds: string[]) => {
    if (!groupName.trim() || memberIds.length === 0) {
      return;
    }

    const roomId = `group:${crypto.randomUUID()}`;
    const newGroup: Conversation = {
      id: roomId,
      name: groupName.trim().toLowerCase().replace(/\s+/g, '-'),
      avatar: '#',
      type: 'group',
      lastMessage: 'Group created',
      timestamp: 'just now',
      unread: 0,
      online: true,
    };

    setGroupConversations((prev) => [newGroup, ...prev]);
    setSelectedConversation(roomId);
    setMessagesByRoom((prev) => ({
      ...prev,
      [roomId]: [
        createMessage(
          `welcome-${roomId}`,
          user.id,
          user.name,
          `Welcome to #${newGroup.name}.`,
          getTimestamp(),
          true,
        ),
      ],
    }));
  };

  const messages = useMemo(
    () => messagesByRoom[selectedConversation] || [],
    [messagesByRoom, selectedConversation],
  );

  return (
    <ChatLayout
      darkMode={darkMode}
      conversations={conversations}
      messages={messages}
      selectedConversation={selectedConversation}
      onSelectConversation={setSelectedConversation}
      onSendMessage={handleSendMessage}
      onToggleDarkMode={onToggleDarkMode}
      users={users}
      onStartDirectChat={handleStartDirectChat}
      onCreateGroup={handleCreateGroup}
      socket={webSocketService}
      user={user}
    />
  );
}
