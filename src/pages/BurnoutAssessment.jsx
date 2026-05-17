import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { getBurnoutResult } from '../utils/localStorage';
import { saveBurnoutResultCloud } from '../utils/firestore';
import { auth } from '../utils/firebase';
import { trainAndPredict } from '../utils/burnoutML';

const QUESTIONS = [
  { text: 'How many hours do you sleep on average?', type: 'slider', min: 0, max: 12 },
  { text: 'How stressed do you feel at work or school?', type: 'slider', min: 1, max: 10 },
  { text: 'How often do you feel completely exhausted?', type: 'slider', min: 1, max: 10 },
  { text: 'How many hours do you work or study daily?', type: 'slider', min: 0, max: 16 },
  { text: 'How often do you take proper breaks?', type: 'options', options: [['Never', 1], ['Rarely', 2], ['Sometimes', 3], ['Often', 4]] },
  { text: 'How is your social life lately?', type: 'options', options: [['Very Poor', 1], ['Poor', 2], ['Okay', 3], ['Good', 4]] },
  { text: 'Do you still enjoy hobbies you used to love?', type: 'options', options: [['Not at all', 1], ['Rarely', 2], ['Sometimes', 3], ['Yes', 4]] },
  { text: 'How often do you feel overwhelmed?', type: 'slider', min: 1, max: 10 },
  { text: 'How is your appetite lately?', type: 'options', options: [['Very Poor', 1], ['Poor', 2], ['Okay', 3], ['Good', 4]] },
  { text: 'How motivated do you feel each day?', type: 'slider', min: 1, max: 10 },
];

const loadingStates = ['Processing your answers...', 'Training ML model...', 'Calculating risk score...'];

const BurnoutAssessment = () => {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([6, 5, 5, 8, 2, 2, 2, 5, 2, 5]);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState(loadingStates[0]);
  const [error, setError] = useState('');
  const [result, setResult] = useState(getBurnoutResult());

  useEffect(() => {
    if (!loading) return undefined;
    const timer = setInterval(() => {
      setLoadingText((prev) => loadingStates[(loadingStates.indexOf(prev) + 1) % loadingStates.length]);
    }, 1200);
    return () => clearInterval(timer);
  }, [loading]);

  const data = useMemo(() => {
    if (!result) return [];
    return [
      { name: 'Sleep & Recovery', value: result.dimensions?.sleepRecovery || 0 },
      { name: 'Work Intensity', value: result.dimensions?.workIntensity || 0 },
      { name: 'Emotional State', value: result.dimensions?.emotionalState || 0 },
      { name: 'Social Connection', value: result.dimensions?.socialConnection || 0 },
      { name: 'Motivation & Joy', value: result.dimensions?.motivationJoy || 0 },
    ];
  }, [result]);

  const setValue = (value) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = Number(value);
      return next;
    });
  };

  const analyze = async () => {
    setError('');
    setLoading(true);
    try {
      const prediction = await trainAndPredict(answers);
      const payload = { ...prediction, date: new Date().toISOString() };
      saveBurnoutResultCloud(auth.currentUser?.uid, payload);
      setResult(payload);
    } catch (e) {
      setError(e.message || 'Unable to analyze right now.');
    } finally {
      setLoading(false);
    }
  };

  const tipsMap = {
    Low: ['Keep your sleep and routines consistent.', 'Continue taking real breaks.', 'Stay socially connected each week.'],
    Medium: ['Schedule recovery windows daily.', 'Reduce workload where possible this week.', 'Use grounding and breathing once daily.', 'Talk with someone you trust.', 'Journal and challenge stressful thoughts.'],
    High: ['Pause non-essential tasks now.', 'Reach out for support immediately.', 'Protect sleep, food, and hydration.', 'Use breathing and grounding right away.', 'Talk to a counselor or helpline.', 'Build a short recovery plan.', 'Share your stress with Bridge now.'],
  };

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-lg transition-colors duration-300 dark:bg-card-dark">
        <div className="text-5xl">🧠</div>
        <h2 className="mt-4 text-2xl font-semibold">Analyzing your responses...</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">{loadingText}</p>
      </div>
    );
  }

  if (result) {
    const title = result.risk === 'Low'
      ? "🟢 You're Doing Well!"
      : result.risk === 'Medium'
        ? '🟡 Early Warning Signs Detected'
        : '🔴 Burnout Alert - Please Act Now';

    const subtitle = result.risk === 'Medium' ? 'Your burnout risk is MODERATE' : `Your burnout risk is ${result.risk.toUpperCase()}`;

    return (
      <div className="space-y-6 pb-24 md:pb-8">
        <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-1 font-medium">{subtitle}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Confidence: {result.confidence}%</p>

          <ul className="mt-4 space-y-2 text-sm">
            {tipsMap[result.risk].map((tip) => (
              <li key={tip}>• {tip}</li>
            ))}
          </ul>

          {result.risk === 'High' && (
            <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">
              Crisis resources: Text HOME to 741741 | International: findahelpline.com
            </p>
          )}

          <div className="mt-6 h-72">
            <ResponsiveContainer>
              <RadarChart data={data}>
                <PolarGrid />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 10]} />
                <Radar dataKey="value" stroke="#6C63FF" fill="#6C63FF" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => navigate('/chat')} className="min-h-11 rounded-2xl bg-primary px-5 font-medium text-white">
              Talk to Bridge About This
            </button>
            <button type="button" onClick={() => { setResult(null); setIndex(0); }} className="min-h-11 rounded-2xl border px-5">
              Retake Assessment
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-500">Last assessment: {new Date(result.date).toLocaleString()}</p>
        </section>
      </div>
    );
  }

  const current = QUESTIONS[index];

  return (
    <div className="mx-auto max-w-2xl pb-24 md:pb-8">
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-sm">
          <span>Question {index + 1} of 10</span>
          <span>{Math.round(((index + 1) / 10) * 100)}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${((index + 1) / 10) * 100}%` }} />
        </div>
      </div>

      <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
        <h2 className="text-xl font-semibold">{current.text}</h2>

        {current.type === 'slider' ? (
          <div className="mt-6">
            <input type="range" min={current.min} max={current.max} value={answers[index]} onChange={(e) => setValue(e.target.value)} className="w-full" />
            <p className="mt-2 text-sm">Value: {answers[index]}</p>
          </div>
        ) : (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {current.options.map(([label, value]) => (
              <button
                key={label}
                type="button"
                onClick={() => setValue(value)}
                className={`min-h-11 rounded-2xl border p-3 text-left ${answers[index] === value ? 'border-primary bg-primary/10' : 'border-slate-300 dark:border-slate-600'}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {error && <p className="mt-4 text-sm text-danger">{error}</p>}

        <div className="mt-6 flex gap-3">
          <button type="button" disabled={index === 0} onClick={() => setIndex((prev) => Math.max(0, prev - 1))} className="min-h-11 rounded-2xl border px-4 disabled:opacity-50">
            Back
          </button>
          {index < 9 ? (
            <button type="button" onClick={() => setIndex((prev) => prev + 1)} className="min-h-11 rounded-2xl bg-primary px-6 text-white">
              Next
            </button>
          ) : (
            <button type="button" onClick={analyze} className="min-h-11 rounded-2xl bg-primary px-6 text-white">
              Analyze
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

export default BurnoutAssessment;
