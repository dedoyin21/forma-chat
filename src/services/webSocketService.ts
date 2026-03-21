// API integration removed - will be implemented with real API later
// WebSocket/polling removed - design phase only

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

export class WebSocketService {
  private messageCallbacks: ((message: IncomingMessage) => void)[] = [];
  private typingCallbacks: ((data: TypingPayload) => void)[] = [];
  private connected = false;

  connect(): void {
    this.connected = true;
  }

  disconnect(): void {
    this.connected = false;
  }

  isConnected(): boolean {
    return this.connected;
  }

  joinConversation(_conversationId: string): void {
    // Placeholder
  }

  leaveConversation(_conversationId: string): void {
    // Placeholder
  }

  getHistory(_conversationId: string): IncomingMessage[] {
    return [];
  }

  sendMessage(_payload: MessagePayload): void {
    // Placeholder
  }

  sendTyping(_conversationId: string, _isTyping: boolean): void {
    // Placeholder
  }

  on<T = unknown>(_event: string, _handler: (data: T) => void): void {
    // Placeholder
  }

  off<T = unknown>(_event: string, _handler: (data: T) => void): void {
    // Placeholder
  }

  emit(_event: string, _data: unknown): void {
    // Placeholder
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
