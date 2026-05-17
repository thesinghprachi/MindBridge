const MessageBubble = ({ message }) => {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-lg ${isUser ? 'bg-primary text-white' : 'bg-white dark:bg-card-dark'}`}>
        {!isUser && <p className="mb-1 text-xs opacity-70">🧠 Bridge</p>}
        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
        <p className="mt-2 text-[10px] opacity-70">{message.timestamp}</p>
      </div>
    </div>
  );
};

export default MessageBubble;
