import { useState } from 'react';
import { X } from 'lucide-react';

const CrisisBar = () => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="animate-slide-down rounded-2xl border border-red-300 bg-red-100 px-4 py-3 text-sm text-red-900 dark:border-red-500/50 dark:bg-red-900/30 dark:text-red-100">
      <div className="flex items-start justify-between gap-3">
        <p>
          You're not alone 💙 Crisis Text Line: Text HOME to 741741 | International:{' '}
          <a href="https://findahelpline.com" target="_blank" rel="noreferrer" className="font-semibold underline">
            findahelpline.com
          </a>
        </p>
        <button type="button" onClick={() => setVisible(false)} className="min-h-11 min-w-11">
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

export default CrisisBar;
