export default function TypingIndicator() {
  return (
    <div className="flex gap-4">
      <div className="shrink-0">
        <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xl">
          👤
        </div>
      </div>
      <div className="flex flex-col items-start">
        <div className="px-5 py-3 rounded-2xl bg-white dark:bg-gray-800 rounded-bl-md shadow-sm">
          <div className="flex gap-1">
            <span className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
          </div>
        </div>
      </div>
    </div>
  );
}
