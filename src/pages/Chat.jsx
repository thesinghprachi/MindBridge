import { useEffect, useMemo, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import MessageBubble from '../components/MessageBubble';
import LoadingDots from '../components/LoadingDots';
import CrisisBar from '../components/CrisisBar';
import { callClaude } from '../utils/claude';
import { getBurnoutResult, getChatHistory, getUserProfile } from '../utils/localStorage';
import { saveChatHistoryCloud } from '../utils/firestore';
import { auth } from '../utils/firebase';
import { isCrisisMessage } from '../utils/crisisDetection';

const formatTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [showResources, setShowResources] = useState(false);
  const scrollRef = useRef(null);

  const profile = useMemo(() => getUserProfile() || { name: 'Friend', reasons: [] }, []);

  useEffect(() => {
    const history = getChatHistory();
    if (history.length > 0) {
      setMessages(history);
      return;
    }

    const burnout = getBurnoutResult();
    const welcome = {
      id: crypto.randomUUID(),
      role: 'assistant',
      text: `Hi ${profile.name}! I'm Bridge 🧠 I see you're dealing with ${(profile.reasons || []).join(', ') || 'a lot right now'}. I'm here to listen without judgment. How are you feeling today?`,
      timestamp: formatTime(),
    };

    const starter = [welcome];
    if (burnout && ['Medium', 'High'].includes(burnout.risk)) {
      starter.push({
        id: crypto.randomUUID(),
        role: 'assistant',
        text: `I see you just completed the burnout assessment. Your risk came back as ${burnout.risk}. That takes courage to face. What feels hardest right now?`,
        timestamp: formatTime(),
      });
    }

    setMessages(starter);
    saveChatHistoryCloud(auth.currentUser?.uid, starter);
  }, [profile]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text: input.trim(),
      timestamp: formatTime(),
    };

    const next = [...messages, userMessage];
    setMessages(next);
    setInput('');
    setLoading(true);

    if (isCrisisMessage(userMessage.text)) setShowCrisis(true);

    try {
      const systemPrompt = `You are Bridge, a compassionate AI mental health companion trained in CBT techniques. You provide emotional support only, never medical diagnosis.

Rules:
- Always validate emotions before giving advice
- Ask one open-ended follow-up question per response
- Use CBT: thought challenging, reframing, grounding
- Be warm, concise (3-4 sentences usually)
- Never diagnose conditions
- Address user as ${profile.name}
- If crisis keywords detected in conversation, include crisis resources gently

User profile: ${JSON.stringify(profile)}`;

      const context = next.slice(-10).map((item) => ({ role: item.role === 'assistant' ? 'assistant' : 'user', content: item.text }));
      const replyText = await callClaude(context, systemPrompt);

      const assistantMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: replyText,
        timestamp: formatTime(),
      };

      const updated = [...next, assistantMessage];
      setMessages(updated);
      saveChatHistoryCloud(auth.currentUser?.uid, updated);
    } catch {
      const failMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: 'Bridge is having trouble connecting. Please try again.',
        timestamp: formatTime(),
      };
      const updated = [...next, failMessage];
      setMessages(updated);
      saveChatHistoryCloud(auth.currentUser?.uid, updated);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-40 md:pb-28">
      <header className="sticky top-0 z-20 mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md transition-colors duration-300 dark:border-slate-700 dark:bg-card-dark/90">
        <h1 className="font-semibold">🧠 Bridge <span className="ml-1 inline-block h-2 w-2 rounded-full bg-sage" /></h1>
        <button type="button" onClick={() => setShowResources(true)} className="min-h-11 rounded-xl bg-danger px-3 text-sm font-medium text-white">Crisis Help</button>
      </header>

      {showCrisis && <div className="mb-4"><CrisisBar /></div>}

      <section ref={scrollRef} className="rounded-2xl bg-white p-4 shadow-lg transition-colors duration-300 dark:bg-card-dark h-[58vh] overflow-y-auto space-y-3 md:h-[62vh]">
        {messages.length === 0 && <p className="py-8 text-center text-slate-500">Start a conversation with Bridge 💬</p>}
        {messages.map((message) => <MessageBubble key={message.id} message={message} />)}
        {loading && <div className="max-w-[70%] rounded-2xl bg-white px-4 py-3 shadow dark:bg-slate-800"><LoadingDots /></div>}
      </section>

      <div className="fixed bottom-14 left-0 right-0 z-30 px-4 md:bottom-4 md:mx-auto md:max-w-6xl">
        <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-card-dark">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Share what's on your mind..."
            className="min-h-11 flex-1 rounded-xl bg-transparent px-3 outline-none"
          />
          <button type="button" onClick={sendMessage} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-primary text-white">
            <Send size={16} />
          </button>
        </div>
      </div>

      {showResources && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Immediate Support</h2>
              <button type="button" onClick={() => setShowResources(false)} className="min-h-11 min-w-11"><X /></button>
            </div>
            <ul className="space-y-2 text-sm">
              <li>🇺🇸 Crisis Text Line: Text HOME to 741741</li>
              <li>🌍 International: findahelpline.com</li>
              <li>If you're in immediate danger, contact emergency services now.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
