import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  isMine: boolean;
}

interface MessageListProps {
  messages: Message[];
  isTyping?: boolean;
}

export default function MessageList({ messages, isTyping = false }: MessageListProps) {
  return (
    <div className="space-y-6 bg-transparent px-0 py-0">
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          avatar={msg.senderAvatar}
          senderName={msg.senderName}
          content={msg.content}
          timestamp={msg.timestamp}
          isMine={msg.isMine}
        />
      ))}
      {isTyping && <TypingIndicator />}
    </div>
  );
}
