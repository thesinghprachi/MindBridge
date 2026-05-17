import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveUserProfile } from '../utils/localStorage';

const REASONS = ['😰 Anxiety', '😓 Stress', '😔 Loneliness', '💔 Relationships', '😴 Sleep Problems', '🔥 Burnout', '🤔 Just Exploring'];
const MOODS = ['😢', '😟', '😐', '🙂', '😄'];

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [reasons, setReasons] = useState([]);
  const [emoji, setEmoji] = useState('😐');
  const [moodScore, setMoodScore] = useState(6);

  const toggleReason = (reason) => {
    setReasons((prev) => (prev.includes(reason) ? prev.filter((item) => item !== reason) : [...prev, reason]));
  };

  const complete = () => {
    saveUserProfile({
      name: name || 'Friend',
      reasons,
      moodEmoji: emoji,
      moodScore,
      createdAt: new Date().toISOString(),
    });
    navigate('/chat');
  };

  return (
    <div className="mx-auto max-w-2xl pb-24 md:pb-8">
      <div className="mb-8">
        <div className="mb-2 flex justify-between text-sm text-slate-600 dark:text-slate-300">
          <span>Step {step}/3</span>
          <span>{Math.round((step / 3) * 100)}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${(step / 3) * 100}%` }} />
        </div>
      </div>

      {step === 1 && (
        <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h2 className="text-2xl font-semibold">What should Bridge call you? 👋</h2>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-6 w-full rounded-2xl border border-slate-300 bg-transparent px-4 py-3 text-lg outline-none focus:border-primary dark:border-slate-600"
            placeholder="Type your name"
          />
          <button type="button" onClick={() => setStep(2)} className="mt-6 min-h-11 rounded-2xl bg-primary px-6 font-medium text-white">
            Next
          </button>
        </section>
      )}

      {step === 2 && (
        <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h2 className="text-2xl font-semibold">What brings you here today?</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {REASONS.map((reason) => {
              const selected = reasons.includes(reason);
              return (
                <button
                  key={reason}
                  type="button"
                  onClick={() => toggleReason(reason)}
                  className={`min-h-11 rounded-2xl border p-3 text-left transition-colors ${selected ? 'border-primary bg-primary/10' : 'border-slate-300 dark:border-slate-600'}`}
                >
                  {reason}
                </button>
              );
            })}
          </div>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="min-h-11 rounded-2xl border px-4">Back</button>
            <button type="button" onClick={() => setStep(3)} className="min-h-11 rounded-2xl bg-primary px-6 text-white">Next</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h2 className="text-2xl font-semibold">How are you feeling right now?</h2>
          <div className="mt-6 flex justify-between">
            {MOODS.map((face, index) => (
              <button
                key={face}
                type="button"
                onClick={() => {
                  setEmoji(face);
                  setMoodScore((index + 1) * 2);
                }}
                className={`min-h-11 min-w-11 rounded-xl p-2 text-3xl ${emoji === face ? 'bg-primary/10 ring-2 ring-primary' : ''}`}
              >
                {face}
              </button>
            ))}
          </div>
          <input type="range" min="1" max="10" value={moodScore} onChange={(e) => setMoodScore(Number(e.target.value))} className="mt-6 w-full" />
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Mood score: {moodScore}/10</p>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setStep(2)} className="min-h-11 rounded-2xl border px-4">Back</button>
            <button type="button" onClick={complete} className="min-h-11 rounded-2xl bg-primary px-6 text-white">Start Chat</button>
          </div>
        </section>
      )}
    </div>
  );
};

export default Onboarding;
