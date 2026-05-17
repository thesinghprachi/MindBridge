import { useEffect } from 'react';

const Toast = ({ message, onDone }) => {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => onDone(), 3000);
    return () => clearTimeout(timer);
  }, [message, onDone]);

  return (
    <div
      className={`fixed bottom-24 right-4 z-[90] rounded-xl bg-card-dark px-4 py-3 text-sm text-white shadow-lg transition-all duration-300 ${
        message ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      {message}
    </div>
  );
};

export default Toast;
