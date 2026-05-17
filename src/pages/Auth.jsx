import { useState } from 'react';
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../utils/firebase';

const Auth = () => {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isLogin = mode === 'login';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      setError(err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg transition-colors duration-300 dark:bg-card-dark">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold">🧠 MindBridge</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">AI-powered mental health companion</p>
        </div>

        <div className="mb-5 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            className={`min-h-11 flex-1 rounded-lg text-sm font-medium ${isLogin ? 'bg-white text-primary shadow dark:bg-slate-700' : ''}`}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={`min-h-11 flex-1 rounded-lg text-sm font-medium ${!isLogin ? 'bg-white text-primary shadow dark:bg-slate-700' : ''}`}
            onClick={() => setMode('signup')}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-transparent px-3 outline-none focus:border-primary dark:border-slate-600"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-transparent px-3 outline-none focus:border-primary dark:border-slate-600"
          />

          {error && <p className="text-sm text-danger">{error}</p>}

          <button type="submit" disabled={loading} className="min-h-11 w-full rounded-2xl bg-primary font-medium text-white disabled:opacity-70">
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <button
          type="button"
          disabled={loading}
          onClick={loginWithGoogle}
          className="mt-3 min-h-11 w-full rounded-2xl border border-slate-300 font-medium transition hover:border-primary disabled:opacity-70 dark:border-slate-600"
        >
          Login with Google
        </button>
      </div>
    </div>
  );
};

export default Auth;
