const HISTORY_PREFIX = 'forma-chat-history:';
const getHistoryKey = (roomId: string) => `${HISTORY_PREFIX}${roomId}`;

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

type ChannelEnvelope =
  | { type: 'message'; sourceId: string; roomId: string; message: IncomingMessage }
  | { type: 'typing'; sourceId: string; roomId: string; typing: TypingPayload };

export class WebSocketService {
  private channel = new BroadcastChannel('forma-chat');
  private joinedRooms = new Set<string>();
  private messageCallbacks: ((message: IncomingMessage) => void)[] = [];
  private typingCallbacks: ((data: TypingPayload) => void)[] = [];
  private readonly instanceId = crypto.randomUUID();

  constructor() {
    this.channel.onmessage = (event: MessageEvent<ChannelEnvelope>) => {
      this.handleChannelMessage(event.data);
    };
  }

  /** No-op  BroadcastChannel is always available */
  connect(): void {}

  /** No-op  cleanup is handled per-room via leaveConversation */
  disconnect(): void {}

  isConnected(): boolean {
    return true;
  }

  joinConversation(conversationId: string): void {
    this.joinedRooms.add(conversationId);
  }

  leaveConversation(conversationId: string): void {
    this.joinedRooms.delete(conversationId);
  }

  /** Returns persisted messages for a room from localStorage */
  getHistory(conversationId: string): IncomingMessage[] {
    return this.loadHistory(conversationId);
  }

  sendMessage(payload: MessagePayload): void {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg: IncomingMessage = {
      id: crypto.randomUUID(),
      conversationId: payload.conversationId,
      senderId: payload.senderId ?? '',
      senderName: payload.senderName,
      senderAvatar: payload.senderAvatar,
      content: payload.message,
      message: payload.message,
      timestamp: now,
      createdAt: now,
    };

    // Persist to localStorage
    const stored = this.loadHistory(payload.conversationId);
    stored.push(msg);
    localStorage.setItem(getHistoryKey(payload.conversationId), JSON.stringify(stored));

    // Notify local listeners immediately
    this.notifyMessageCallbacks(msg);

    // Broadcast to other tabs
    const envelope: ChannelEnvelope = {
      type: 'message',
      sourceId: this.instanceId,
      roomId: payload.conversationId,
      message: msg,
    };
    this.channel.postMessage(envelope);
  }

  sendTyping(_conversationId: string, _isTyping: boolean): void {
    // Reserved for future typing indicator support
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

  private loadHistory(roomId: string): IncomingMessage[] {
    try {
      const raw = localStorage.getItem(getHistoryKey(roomId));
      return raw ? (JSON.parse(raw) as IncomingMessage[]) : [];
    } catch {
      return [];
    }
  }

  private handleChannelMessage(envelope: ChannelEnvelope): void {
    if (envelope.sourceId === this.instanceId) return;
    if (!this.joinedRooms.has(envelope.roomId)) return;

    if (envelope.type === 'message') {
      this.notifyMessageCallbacks(envelope.message);
    } else if (envelope.type === 'typing') {
      this.notifyTypingCallbacks(envelope.typing);
    }
  }

  private notifyMessageCallbacks(message: IncomingMessage): void {
    this.messageCallbacks.forEach((cb) => cb(message));
  }

  private notifyTypingCallbacks(data: TypingPayload): void {
    this.typingCallbacks.forEach((cb) => cb(data));
  }
}

export const webSocketService = new WebSocketService();
