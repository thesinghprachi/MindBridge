import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import Auth from './pages/Auth';
import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Chat from './pages/Chat';
import MoodTracker from './pages/MoodTracker';
import BurnoutAssessment from './pages/BurnoutAssessment';
import Tools from './pages/Tools';
import Settings from './pages/Settings';
import { auth } from './utils/firebase';
import { getDarkMode, saveDarkMode, setStorageUserId } from './utils/localStorage';

const App = () => {
  const [darkMode, setDarkMode] = useState(getDarkMode());
  const [toast, setToast] = useState('');
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setStorageUserId(currentUser?.uid || 'guest');
      setDarkMode(getDarkMode());
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    saveDarkMode(darkMode);
  }, [darkMode]);

  const logout = async () => {
    await signOut(auth);
    setToast('Logged out successfully.');
  };

  if (!authReady) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-bg-light text-slate-900 transition-colors duration-300 dark:bg-bg-dark dark:text-slate-100">
        <Auth />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-bg-light px-4 pb-4 pt-4 text-slate-900 transition-colors duration-300 dark:bg-bg-dark dark:text-slate-100 md:px-6 md:pt-24">
        <Navbar
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          user={user}
          onLogout={logout}
        />

        <main className="mx-auto max-w-6xl">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/mood" element={<MoodTracker onToast={setToast} />} />
            <Route path="/burnout" element={<BurnoutAssessment />} />
            <Route path="/tools" element={<Tools onToast={setToast} />} />
            <Route path="/settings" element={<Settings darkMode={darkMode} setDarkMode={setDarkMode} />} />
          </Routes>
        </main>

        <BottomNav />
        <Toast message={toast} onDone={() => setToast('')} />
      </div>
    </BrowserRouter>
  );
};

export default App;
