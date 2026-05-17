import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Moon, Shield, Database, LogOut, Trash2 } from 'lucide-react';
import { auth } from '../utils/firebase';
import { signOut } from 'firebase/auth';
import { getUserProfile, saveUserProfile } from '../utils/localStorage';

const REASONS = ['😰 Anxiety', '😓 Stress', '😔 Loneliness', '💔 Relationships', '😴 Sleep Problems', '🔥 Burnout', '🤔 Just Exploring'];

const Settings = ({ darkMode, setDarkMode }) => {
  const navigate = useNavigate();
  const user = auth.currentUser;
  const [profile, setProfile] = useState({ name: '', reasons: [] });
  const [savedMessage, setSavedMessage] = useState(false);

  useEffect(() => {
    const p = getUserProfile();
    setProfile({
      name: p?.name || user?.displayName || '',
      reasons: p?.reasons || [],
    });
  }, [user]);

  const toggleReason = (reason) => {
    setProfile(prev => ({
      ...prev,
      reasons: prev.reasons.includes(reason)
        ? prev.reasons.filter(r => r !== reason)
        : [...prev.reasons, reason]
    }));
  };

  const handleSaveProfile = () => {
    const p = getUserProfile() || {};
    saveUserProfile({ ...p, name: profile.name, reasons: profile.reasons });
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 2000);
  };

  const handleClearData = () => {
    if (window.confirm("Are you sure you want to clear all your local data? This cannot be undone.")) {
      localStorage.clear();
      navigate('/onboarding');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you absolutely sure you want to delete your account permanently?")) {
      try {
        await user.delete();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const avatarLetter = profile.name ? profile.name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : '?');

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-24 md:pb-8">
      <h1 className="text-3xl font-bold">Settings</h1>
      
      {/* Profile Section */}
      <section className="rounded-2xl bg-white p-6 shadow-sm transition-colors duration-300 dark:bg-card-dark border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <User className="text-primary" size={24} />
          <h2 className="text-xl font-semibold">Profile</h2>
        </div>
        
        <div className="flex flex-col items-center mb-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-white shadow-lg">
            {avatarLetter}
          </div>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Display Name</label>
            <input 
              type="text" 
              value={profile.name} 
              onChange={e => setProfile({...profile, name: e.target.value})}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2 outline-none focus:border-primary dark:border-slate-600"
            />
          </div>
          
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">My Main Reasons</label>
            <div className="flex flex-wrap gap-2">
              {REASONS.map(reason => {
                const isSelected = profile.reasons.includes(reason);
                return (
                  <button 
                    key={reason}
                    onClick={() => toggleReason(reason)}
                    className={`rounded-full px-3 py-1.5 text-sm transition-colors border ${isSelected ? 'border-primary bg-primary/10 text-primary' : 'border-slate-300 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800'}`}
                  >
                    {reason}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <button 
              onClick={handleSaveProfile}
              className="rounded-xl bg-primary px-6 py-2.5 font-medium text-white transition-colors hover:bg-primary/90"
            >
              Save Changes
            </button>
            {savedMessage && <span className="text-sm font-medium text-green-600 dark:text-green-400">Saved! ✓</span>}
          </div>
        </div>
      </section>

      {/* Appearance Section */}
      <section className="rounded-2xl bg-white p-6 shadow-sm transition-colors duration-300 dark:bg-card-dark border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <Moon className="text-primary" size={24} />
          <h2 className="text-xl font-semibold">Appearance</h2>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-medium">Dark Mode</span>
          <button 
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${darkMode ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}
          >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </section>

      {/* Account Section */}
      <section className="rounded-2xl bg-white p-6 shadow-sm transition-colors duration-300 dark:bg-card-dark border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="text-primary" size={24} />
          <h2 className="text-xl font-semibold">Account</h2>
        </div>
        <div className="space-y-4 text-sm">
          <div className="flex justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Email</span>
            <span className="font-medium">{user?.email}</span>
          </div>
          <div className="flex justify-between pb-3">
            <span className="text-slate-500 dark:text-slate-400">Member Since</span>
            <span className="font-medium">{user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'Unknown'}</span>
          </div>
        </div>
      </section>

      {/* Data & Privacy Section */}
      <section className="rounded-2xl bg-white p-6 shadow-sm transition-colors duration-300 dark:bg-card-dark border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <Database className="text-[#E76F51]" size={24} />
          <h2 className="text-xl font-semibold text-[#E76F51]">Data & Privacy</h2>
        </div>
        <div className="space-y-3">
          <button 
            onClick={handleClearData}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 font-medium transition-colors hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            <Database size={18} />
            Clear All My Data
          </button>
          <button 
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 font-medium transition-colors hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            <LogOut size={18} />
            Sign Out
          </button>
          <button 
            onClick={handleDeleteAccount}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E76F51]/10 px-4 py-3 font-medium text-[#E76F51] transition-colors hover:bg-[#E76F51]/20"
          >
            <Trash2 size={18} />
            Delete Account
          </button>
        </div>
      </section>

      <footer className="pt-4 pb-8 text-center text-xs text-slate-400 dark:text-slate-500">
        MindBridge v1.0 &middot; Built for ML Empowerment Challenge 2026 💙
      </footer>
    </div>
  );
};

export default Settings;
