interface MessageBubbleProps {
  avatar: string;
  senderName: string;
  content: string;
  timestamp: string;
  isMine: boolean;
}

export default function MessageBubble({
  avatar,
  senderName,
  content,
  timestamp,
  isMine,
}: MessageBubbleProps) {
  return (
    <div className={`flex gap-4 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isMine && (
        <div className="shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f7efe6] text-xl font-semibold text-[#ff8a00]">
            {avatar}
          </div>
        </div>
      )}
      <div className={`flex max-w-md flex-col lg:max-w-lg ${isMine ? 'items-end' : 'items-start'}`}>
        {!isMine && (
          <span className="mb-1 px-1 text-sm font-medium text-[#f3e7d1]">
            {senderName}
          </span>
        )}
        <div
          className={`px-5 py-3 rounded-2xl ${
            isMine
              ? 'rounded-br-md bg-[#ff8a00] text-white'
              : 'rounded-bl-md border border-[#4a4742] bg-[#34312d] text-white'
          }`}
        >
          <p className="wrap-break-word text-[15px] leading-relaxed">{content}</p>
        </div>
        <span className="mt-1 px-1 text-xs text-[#8f8476]">
          {timestamp}
        </span>
      </div>
      {isMine && (
        <div className="shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ff8a00] text-xl font-semibold text-white">
            {avatar}
          </div>
        </div>
      )}
    </div>
  );
}
