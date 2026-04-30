import { Send } from 'lucide-react';
import { useState } from 'react';

interface MessageInputProps {
  onSendMessage: (message: string) => void;
}

export default function MessageInput({ onSendMessage }: MessageInputProps) {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');
    }
  };

  return (
    <div className="flex items-end gap-3">
      <div className="relative flex-1">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Message #design-review"
            className="w-full resize-none rounded-2xl border border-[#4a4742] bg-[#2a1c0f] px-5 py-4 text-white placeholder-[#8f8476] outline-none transition focus:border-[#ff8a00] focus:ring-2 focus:ring-[#ff8a00]/20"
            rows={1}
            style={{ minHeight: '56px', maxHeight: '120px' }}
          />
      </div>
      <button
        onClick={handleSend}
        disabled={!message.trim()}
        className={`shrink-0 rounded-2xl p-4 transition-all ${
          message.trim()
            ? 'bg-[#ff8a00] text-white shadow-lg shadow-[#ff8a00]/20 hover:bg-[#ff9a1f]'
            : 'cursor-not-allowed bg-[#2a1c0f] text-[#6f6558]'
        }`}
      >
        <Send className="h-6 w-6" />
      </button>
    </div>
  );
}
