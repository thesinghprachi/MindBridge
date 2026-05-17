import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { callClaude } from '../utils/claude';
import {
  getAffirmations,
  getGratitudeLogs,
  getMoodLogs,
  getReframes,
  saveAffirmations,
  saveGratitudeLogs,
  saveReframes,
} from '../utils/localStorage';

const tools = [
  ['breathing', 'Box Breathing 🫁', 'Guided inhale, hold, exhale cycles'],
  ['grounding', 'Grounding Exercise 🌿', '5-4-3-2-1 sensory grounding flow'],
  ['reframing', 'Thought Reframing 📝', 'Rewrite negative thoughts with CBT support'],
  ['gratitude', 'Gratitude Log 🙏', 'Record 3 things you are grateful for'],
  ['affirmation', 'Affirmations 💬', 'Generate personalized affirmations'],
  ['crisis', 'Crisis Resources 🆘', 'Immediate help resources'],
];

const prompts = [
  'Name 5 things you can SEE 👁️',
  'Name 4 things you can TOUCH 🤚',
  'Name 3 things you can HEAR 👂',
  'Name 2 things you can SMELL 👃',
  'Name 1 thing you can TASTE 👅',
];

const Tools = ({ onToast }) => {
  const navigate = useNavigate();
  const [active, setActive] = useState('');

  const [breathPhase, setBreathPhase] = useState(0);
  const [breathRounds, setBreathRounds] = useState(0);

  const [groundingStep, setGroundingStep] = useState(0);
  const [groundingValues, setGroundingValues] = useState([[ '', '', '', '', '' ], [ '', '', '', '' ], [ '', '', '' ], [ '', '' ], [ '' ]]);

  const [negativeThought, setNegativeThought] = useState('');
  const [reframeResult, setReframeResult] = useState('');
  const [reframeLoading, setReframeLoading] = useState(false);
  const [reframes, setReframes] = useState(getReframes());

  const [gratitudeInputs, setGratitudeInputs] = useState(['', '', '']);
  const [gratitudeLogs, setGratitudeLogs] = useState(getGratitudeLogs());

  const [affirmation, setAffirmation] = useState('');
  const [affirmationLoading, setAffirmationLoading] = useState(false);
  const [affirmations, setAffirmations] = useState(getAffirmations());

  useEffect(() => {
    if (active !== 'breathing') return undefined;
    const interval = setInterval(() => {
      setBreathPhase((prev) => {
        const next = (prev + 1) % 4;
        if (next === 0) setBreathRounds((count) => count + 1);
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [active]);

  const phaseText = ['Inhale...', 'Hold...', 'Exhale...', 'Hold...'];

  const updateGroundingInput = (index, value) => {
    setGroundingValues((prev) => {
      const clone = [...prev];
      clone[groundingStep] = [...clone[groundingStep]];
      clone[groundingStep][index] = value;
      return clone;
    });
  };

  const runReframe = async () => {
    if (!negativeThought.trim()) return;
    setReframeLoading(true);
    try {
      const response = await callClaude(
        [{ role: 'user', content: negativeThought }],
        "You are a CBT therapist. Take the user's negative thought and provide a compassionate, evidence-based cognitive reframe. Format: show the thinking error identified, then the balanced thought. Keep it concise and warm."
      );
      setReframeResult(response);
      const updated = [{ id: crypto.randomUUID(), thought: negativeThought, response, date: new Date().toISOString() }, ...reframes].slice(0, 10);
      setReframes(updated);
      saveReframes(updated);
    } catch {
      setReframeResult('Bridge is having trouble connecting. Please try again.');
    } finally {
      setReframeLoading(false);
    }
  };

  const saveGratitude = () => {
    const hasAny = gratitudeInputs.some(Boolean);
    if (!hasAny) return;
    const updated = [{ date: new Date().toISOString(), items: gratitudeInputs }, ...gratitudeLogs];
    setGratitudeLogs(updated);
    saveGratitudeLogs(updated);
    setGratitudeInputs(['', '', '']);
    onToast('Gratitude saved! 🙏');
  };

  const generateAffirmation = async () => {
    setAffirmationLoading(true);
    try {
      const mood = getMoodLogs().slice(-1)[0]?.score || 6;
      const response = await callClaude(
        [{ role: 'user', content: `Current mood: ${mood}` }],
        `Generate one powerful, personalized affirmation for someone feeling mood score ${mood}. Make it specific, believable, present-tense. Just the affirmation, nothing else.`
      );
      setAffirmation(response);
    } catch {
      setAffirmation('Bridge is having trouble connecting. Please try again.');
    } finally {
      setAffirmationLoading(false);
    }
  };

  const storeAffirmation = () => {
    if (!affirmation) return;
    const updated = [{ id: crypto.randomUUID(), text: affirmation, date: new Date().toISOString() }, ...affirmations].slice(0, 20);
    setAffirmations(updated);
    saveAffirmations(updated);
    onToast('Affirmation saved! ✨');
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map(([key, title, desc]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(key)}
            className="min-h-[170px] rounded-2xl bg-white p-5 text-left shadow-lg transition hover:-translate-y-0.5 dark:bg-card-dark"
          >
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{desc}</p>
          </button>
        ))}
      </section>

      {!active && (
        <section className="rounded-2xl bg-white p-8 text-center shadow-lg transition-colors duration-300 dark:bg-card-dark">
          Choose a tool to begin your self-care session 🛠️
        </section>
      )}

      {active === 'grounding' && (
        <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h2 className="text-xl font-semibold">{prompts[groundingStep]}</h2>
          <div className="mt-4 space-y-2">
            {groundingValues[groundingStep].map((value, index) => (
              <input
                key={`${groundingStep}-${index}`}
                value={value}
                onChange={(e) => updateGroundingInput(index, e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-transparent px-3 dark:border-slate-600"
                placeholder={`Item ${index + 1}`}
              />
            ))}
          </div>
          <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-slate-700">
            <div className="h-full rounded-full bg-primary" style={{ width: `${((groundingStep + 1) / 5) * 100}%` }} />
          </div>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => setGroundingStep((s) => Math.max(0, s - 1))} disabled={groundingStep === 0} className="min-h-11 rounded-2xl border px-4 disabled:opacity-50">Back</button>
            {groundingStep < 4 ? (
              <button type="button" onClick={() => setGroundingStep((s) => s + 1)} className="min-h-11 rounded-2xl bg-primary px-5 text-white">Next</button>
            ) : (
              <div className="rounded-2xl bg-sage/15 px-4 py-3 text-sm">Well done! You're grounded 🌿</div>
            )}
          </div>
        </section>
      )}

      {active === 'reframing' && (
        <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h2 className="text-xl font-semibold">Thought Reframing 📝</h2>
          <textarea value={negativeThought} onChange={(e) => setNegativeThought(e.target.value)} placeholder="What negative thought are you having?" className="mt-4 min-h-24 w-full rounded-2xl border border-slate-300 bg-transparent p-3 dark:border-slate-600" />
          <button type="button" onClick={runReframe} className="mt-4 min-h-11 rounded-2xl bg-primary px-5 text-white">{reframeLoading ? 'Reframing...' : 'Reframe with AI ✨'}</button>

          {reframeResult && (
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <article className="rounded-2xl bg-red-50 p-4 dark:bg-red-950/30">
                <h3 className="font-semibold">Your thought</h3>
                <p className="mt-2 text-sm">{negativeThought}</p>
              </article>
              <article className="rounded-2xl bg-green-50 p-4 dark:bg-green-950/30">
                <h3 className="font-semibold">Reframed thought</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm">{reframeResult}</p>
              </article>
            </div>
          )}

          <div className="mt-5 space-y-2">
            {reframes.slice(0, 3).map((entry) => (
              <article key={entry.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <p className="text-xs text-slate-500">{new Date(entry.date).toLocaleString()}</p>
                <p className="text-sm">{entry.thought}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {active === 'gratitude' && (
        <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h2 className="text-xl font-semibold">What are 3 things you're grateful for today?</h2>
          <div className="mt-4 space-y-2">
            {gratitudeInputs.map((value, index) => (
              <input
                key={index}
                value={value}
                onChange={(e) => setGratitudeInputs((prev) => prev.map((item, i) => (i === index ? e.target.value : item)))}
                placeholder={`Gratitude ${index + 1}`}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-transparent px-3 dark:border-slate-600"
              />
            ))}
          </div>
          <button type="button" onClick={saveGratitude} className="mt-4 min-h-11 rounded-2xl bg-primary px-5 text-white">Save Today's Gratitude</button>
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">You've logged {gratitudeLogs.length} days of gratitude 🌟</p>
        </section>
      )}

      {active === 'affirmation' && (
        <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h2 className="text-xl font-semibold">Affirmations 💬</h2>
          <button type="button" onClick={generateAffirmation} className="mt-4 min-h-11 rounded-2xl bg-primary px-5 text-white">
            {affirmationLoading ? 'Generating...' : 'Generate My Affirmation'}
          </button>

          {affirmation && (
            <article className="mt-5 rounded-2xl bg-gradient-to-r from-primary/20 to-secondary/20 p-6 text-lg font-semibold">
              {affirmation}
            </article>
          )}

          {affirmation && (
            <button type="button" onClick={storeAffirmation} className="mt-4 min-h-11 rounded-2xl bg-sage px-5 text-white">
              Save This Affirmation
            </button>
          )}

          <div className="mt-5 grid gap-2">
            {affirmations.map((item) => (
              <article key={item.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                {item.text}
              </article>
            ))}
          </div>
        </section>
      )}

      {active === 'crisis' && (
        <section className="rounded-2xl bg-sky-50 p-6 shadow-lg transition-colors duration-300 dark:bg-sky-950/20">
          <h2 className="text-2xl font-semibold">You matter. Help is always available. 💙</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>🇺🇸 Crisis Text Line: Text HOME to 741741</li>
            <li>🇬🇧 Samaritans: 116 123</li>
            <li>🇦🇺 Lifeline Australia: 13 11 14</li>
            <li>🌍 International: findahelpline.com</li>
            <li>🇮🇳 iCall: 9152987821</li>
            <li>🇨🇦 Crisis Services Canada: 1-833-456-4566</li>
          </ul>
          <button type="button" onClick={() => navigate('/chat')} className="mt-5 min-h-11 rounded-2xl bg-primary px-5 text-white">Talk to Bridge</button>
        </section>
      )}

      {active === 'breathing' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-indigo-900 to-sky-900 p-4 text-white">
          <button type="button" onClick={() => setActive('')} className="absolute right-4 top-4 min-h-11 rounded-xl bg-white/20 px-3">Close</button>
          <div className="text-center">
            <div className={`mx-auto flex h-56 w-56 items-center justify-center rounded-full bg-white/20 text-2xl font-semibold transition-all duration-[3800ms] ${breathPhase === 0 ? 'scale-110' : breathPhase === 2 ? 'scale-90' : 'scale-100'}`}>
              {phaseText[breathPhase]}
            </div>
            <p className="mt-5">Session rounds: {breathRounds}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tools;
