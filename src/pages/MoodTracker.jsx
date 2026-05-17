import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getMoodLogs } from '../utils/localStorage';
import { getMoodLogsCloud, saveMoodLogCloud } from '../utils/firestore';
import { auth } from '../utils/firebase';

const moodFace = (score) => {
  if (score <= 2) return '😢';
  if (score <= 4) return '😟';
  if (score <= 6) return '😐';
  if (score <= 8) return '🙂';
  return '😄';
};

const todayDate = () => new Date().toISOString().slice(0, 10);

const MoodTracker = ({ onToast }) => {
  const [logs, setLogs] = useState(getMoodLogs());

  useEffect(() => {
    const fetchCloud = async () => {
      if (auth.currentUser?.uid) {
        const cloudLogs = await getMoodLogsCloud(auth.currentUser.uid);
        if (cloudLogs && cloudLogs.length > 0) {
          setLogs(cloudLogs);
        }
      }
    };
    fetchCloud();
  }, []);
  const todayLog = logs.find((entry) => entry.date === todayDate());
  const [score, setScore] = useState(todayLog?.score || 6);
  const [note, setNote] = useState(todayLog?.note || '');

  const weekly = useMemo(() => logs.slice(-7).map((entry) => ({ ...entry, day: new Date(entry.date).toLocaleDateString([], { weekday: 'short' }) })), [logs]);

  const stats = useMemo(() => {
    if (!weekly.length) return { avg: 0, best: null, streak: 0 };

    const avg = weekly.reduce((sum, entry) => sum + entry.score, 0) / weekly.length;
    const best = [...weekly].sort((a, b) => b.score - a.score)[0];

    const sorted = [...logs].sort((a, b) => new Date(a.date) - new Date(b.date));
    let streak = 0;
    for (let i = sorted.length - 1; i >= 0; i -= 1) {
      const expected = new Date();
      expected.setDate(expected.getDate() - streak);
      if (sorted[i].date === expected.toISOString().slice(0, 10)) streak += 1;
      else break;
    }

    return { avg, best, streak };
  }, [logs, weekly]);

  const saveToday = () => {
    saveMoodLogCloud(auth.currentUser?.uid, { date: todayDate(), score, note });
    setLogs(getMoodLogs());
    onToast('Mood logged! 💙');
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
        <h2 className="text-xl font-semibold">How are you feeling today? 💙</h2>
        <div className="mt-4 flex justify-between">
          {[2, 4, 6, 8, 10].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setScore(value)}
              className={`min-h-11 min-w-11 rounded-xl text-3xl ${score === value ? 'bg-primary/10 ring-2 ring-primary' : ''}`}
            >
              {moodFace(value)}
            </button>
          ))}
        </div>
        <input type="range" min="1" max="10" value={score} onChange={(e) => setScore(Number(e.target.value))} className="mt-4 w-full" />
        <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="What's on your mind?" className="mt-4 min-h-24 w-full rounded-2xl border border-slate-300 bg-transparent p-3 dark:border-slate-600" />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={saveToday} className="min-h-11 rounded-2xl bg-primary px-5 font-medium text-white">Log Today's Mood</button>
          {todayLog && <span className="text-sm text-sage">Already logged today ✓</span>}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
        <h3 className="text-lg font-semibold">Weekly Graph</h3>
        {weekly.length < 2 ? (
          <p className="py-8 text-center text-slate-500">No mood data yet</p>
        ) : (
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={weekly}>
                <defs>
                  <linearGradient id="moodFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6C63FF" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6C63FF" stopOpacity={0.06} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis domain={[0, 10]} />
                <Tooltip formatter={(value) => [value, 'Mood Score']} labelFormatter={(label, payload) => payload?.[0]?.payload?.date || label} />
                <Area type="monotone" dataKey="score" stroke="#6C63FF" fill="url(#moodFill)" />
                <Line type="monotone" dataKey="score" stroke="#6C63FF" dot />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl bg-white p-5 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <p className="text-sm text-slate-600 dark:text-slate-300">This week's average mood</p>
          <p className="mt-1 text-2xl font-semibold">{stats.avg ? `${stats.avg.toFixed(1)} ${moodFace(stats.avg)}` : '--'}</p>
        </article>
        <article className="rounded-2xl bg-white p-5 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <p className="text-sm text-slate-600 dark:text-slate-300">Best mood day</p>
          <p className="mt-1 text-lg font-semibold">{stats.best ? `${stats.best.date} (${stats.best.score})` : '--'}</p>
        </article>
        <article className="rounded-2xl bg-white p-5 shadow-lg transition-colors duration-300 dark:bg-card-dark">
          <p className="text-sm text-slate-600 dark:text-slate-300">Current streak</p>
          <p className="mt-1 text-2xl font-semibold">🔥 {stats.streak}</p>
        </article>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
        <h3 className="text-lg font-semibold">Mood History</h3>
        <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-700">
          {logs.length === 0 && <p className="py-8 text-center text-slate-500">No entries yet</p>}
          {[...logs].reverse().slice(0, 10).map((entry) => (
            <div key={entry.date} className="flex items-center justify-between py-3 text-sm">
              <span>{entry.date}</span>
              <span>{moodFace(entry.score)} {entry.score}</span>
              <span className="max-w-[40%] truncate text-slate-500">{entry.note || '-'}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default MoodTracker;
