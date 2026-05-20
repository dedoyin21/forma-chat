export interface MessagePayload {
  conversationId: string;
  message: string;
  type: 'TEXT';
  senderId?: string;
  senderName?: string;
  senderAvatar?: string;
  attachments?: string[];
  images?: string[];
}

export interface IncomingMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  content?: string;
  message?: string;
  timestamp?: string;
  createdAt?: string;
  read?: boolean;
  attachments?: string[];
  images?: string[];
}

export interface TypingPayload {
  conversationId: string;
  userId: string;
  userName?: string;
  isTyping: boolean;
}

type EventHandler<T = unknown> = (data: T) => void;

const createTimestamp = () =>
  new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

export class WebSocketService {
  private messageCallbacks: ((message: IncomingMessage) => void)[] = [];
  private typingCallbacks: ((data: TypingPayload) => void)[] = [];
  private connected = false;
  private joinedRooms = new Set<string>();
  private roomHistory = new Map<string, IncomingMessage[]>();
  private eventHandlers = new Map<string, Set<EventHandler>>();

  connect(): void {
    this.connected = true;
  }

  disconnect(): void {
    this.connected = false;
    this.joinedRooms.clear();
  }

  isConnected(): boolean {
    return this.connected;
  }

  joinConversation(conversationId: string): void {
    this.joinedRooms.add(conversationId);
  }

  leaveConversation(conversationId: string): void {
    this.joinedRooms.delete(conversationId);
  }

  getHistory(conversationId: string): IncomingMessage[] {
    return this.roomHistory.get(conversationId) ?? [];
  }

  sendMessage(payload: MessagePayload): void {
    const incoming: IncomingMessage = {
      id: crypto.randomUUID(),
      conversationId: payload.conversationId,
      senderId: payload.senderId ?? 'unknown-user',
      senderName: payload.senderName ?? 'Unknown',
      senderAvatar: payload.senderAvatar ?? 'U',
      content: payload.message,
      message: payload.message,
      timestamp: createTimestamp(),
      createdAt: createTimestamp(),
      attachments: payload.attachments,
      images: payload.images,
      read: true,
    };

    const history = this.roomHistory.get(payload.conversationId) ?? [];
    this.roomHistory.set(payload.conversationId, [...history, incoming]);
    this.messageCallbacks.forEach((callback) => callback(incoming));
  }

  sendTyping(conversationId: string, isTyping: boolean): void {
    const payload: TypingPayload = {
      conversationId,
      userId: 'local-user',
      isTyping,
    };

    this.typingCallbacks.forEach((callback) => callback(payload));
  }

  on<T = unknown>(event: string, handler: (data: T) => void): void {
    const handlers = this.eventHandlers.get(event) ?? new Set<EventHandler>();
    handlers.add(handler as EventHandler);
    this.eventHandlers.set(event, handlers);
  }

  off<T = unknown>(event: string, handler: (data: T) => void): void {
    const handlers = this.eventHandlers.get(event);
    if (!handlers) {
      return;
    }

    handlers.delete(handler as EventHandler);
    if (handlers.size === 0) {
      this.eventHandlers.delete(event);
    }
  }

  emit(event: string, data: unknown): void {
    const handlers = this.eventHandlers.get(event);
    if (!handlers) {
      return;
    }

    handlers.forEach((handler) => handler(data));
  }

  onMessage(callback: (message: IncomingMessage) => void): () => void {
    this.messageCallbacks.push(callback);
    return () => {
      this.messageCallbacks = this.messageCallbacks.filter((cb) => cb !== callback);
    };
  }

  onTyping(callback: (data: TypingPayload) => void): () => void {
    this.typingCallbacks.push(callback);
    return () => {
      this.typingCallbacks = this.typingCallbacks.filter((cb) => cb !== callback);
    };
  }
}

export const webSocketService = new WebSocketService();
