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
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xl">
            {avatar}
          </div>
        </div>
      )}
      <div className={`flex flex-col max-w-md lg:max-w-lg ${isMine ? 'items-end' : 'items-start'}`}>
        {!isMine && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 px-1">
            {senderName}
          </span>
        )}
        <div
          className={`px-5 py-3 rounded-2xl ${
            isMine
              ? 'bg-blue-500 text-white rounded-br-md'
              : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-md shadow-sm'
          }`}
        >
          <p className="text-[15px] leading-relaxed wrap-break-word">{content}</p>
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-1">
          {timestamp}
        </span>
      </div>
      {isMine && (
        <div className="shrink-0">
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-green-400 to-teal-500 flex items-center justify-center text-xl">
            {avatar}
          </div>
        </div>
      )}
    </div>
  );
}
