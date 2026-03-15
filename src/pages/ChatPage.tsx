import { useEffect, useMemo, useRef, useState } from 'react';
import ChatLayout from '../components/chat/ChatLayout';
import { webSocketService } from '../services/webSocketService';
import { listUsersFromSheetDb } from '../services/auth';
import type { AuthUser, Conversation, Message } from '../types/chat';

interface ChatPageProps {
  darkMode: boolean;
  user: AuthUser;
}

const getTimestamp = () =>
  new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

const getRelativeTimestamp = () => 'just now';

const createDirectRoomId = (firstUserId: string, secondUserId: string): string => {
  const [a, b] = [firstUserId, secondUserId].sort((left, right) => left.localeCompare(right));
  return `dm:${a}:${b}`;
};

const createAvatar = (name: string) => {
  const first = name.trim().charAt(0).toUpperCase();
  return first || '👤';
};

export default function ChatPage({ darkMode: _darkMode, user }: ChatPageProps) {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [groupConversations, setGroupConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState('');
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, Message[]>>({});
  const joinedRoomsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;

    const loadUsers = async () => {
      try {
        const users = await listUsersFromSheetDb();
        if (!active) {
          return;
        }

        setUsers(users.filter((candidate) => candidate.id !== user.id && candidate.email !== user.email));
      } catch {
        if (!active) {
          return;
        }

        setUsers([]);
      }
    };

    void loadUsers();
    return () => {
      active = false;
    };
  }, [user.email, user.id]);

  const directConversations = useMemo(
    () =>
      users.map((candidate) => {
        const roomId = createDirectRoomId(user.id, candidate.id);
        const roomMessages = messagesByRoom[roomId] || [];
        const lastMessage = roomMessages[roomMessages.length - 1];

        return {
          id: roomId,
          name: candidate.name,
          avatar: createAvatar(candidate.name),
          type: 'direct' as const,
          lastMessage: lastMessage?.content || `Say hi to ${candidate.name}`,
          timestamp: lastMessage?.timestamp || getRelativeTimestamp(),
          unread: 0,
          online: true,
        };
      }),
    [messagesByRoom, user.id, users],
  );

  const conversations = useMemo(
    () => [...directConversations, ...groupConversations],
    [directConversations, groupConversations],
  );

  useEffect(() => {
    if (conversations.length === 0) {
      setSelectedConversation('');
      return;
    }

    const stillExists = conversations.some((conversation) => conversation.id === selectedConversation);
    if (!stillExists) {
      setSelectedConversation(conversations[0].id);
    }
  }, [conversations, selectedConversation]);

  useEffect(() => {
    if (!webSocketService.isConnected()) {
      webSocketService.connect();
    }

    const unsubscribe = webSocketService.onMessage((incoming) => {
      const message: Message = {
        id: incoming.id,
        senderId: incoming.senderId,
        senderName: incoming.senderName ?? 'Unknown',
        senderAvatar: incoming.senderAvatar ?? '👤',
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

      // Restore persisted message history for this room
      const history = webSocketService.getHistory(roomId);
      if (history.length > 0) {
        setMessagesByRoom((prev) => ({
          ...prev,
          [roomId]: history.map((msg) => ({
            id: msg.id,
            senderId: msg.senderId,
            senderName: msg.senderName ?? 'Unknown',
            senderAvatar: msg.senderAvatar ?? '👤',
            content: msg.content ?? msg.message ?? '',
            timestamp: msg.timestamp ?? msg.createdAt ?? getTimestamp(),
            isMine: msg.senderId === user.id,
          })),
        }));
      }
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
    return () => {
      Array.from(joinedRoomsRef.current).forEach((roomId) => {
        webSocketService.leaveConversation(roomId);
      });
      joinedRoomsRef.current.clear();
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
      senderAvatar: '🙋',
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
      name: groupName.trim(),
      avatar: '👥',
      type: 'group',
      lastMessage: 'Group created',
      timestamp: getRelativeTimestamp(),
      unread: 0,
      online: true,
    };

    setGroupConversations((prev) => [newGroup, ...prev]);
    setSelectedConversation(roomId);
  };

  const messages = useMemo(
    () => messagesByRoom[selectedConversation] || [],
    [messagesByRoom, selectedConversation],
  );

  return (
    <ChatLayout
      conversations={conversations}
      messages={messages}
      selectedConversation={selectedConversation}
      onSelectConversation={setSelectedConversation}
      onSendMessage={handleSendMessage}
      users={users}
      onStartDirectChat={handleStartDirectChat}
      onCreateGroup={handleCreateGroup}
      socket={webSocketService}
      user={user}
    />
  );
}
