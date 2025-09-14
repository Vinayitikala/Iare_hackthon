import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SparklesIcon from './icons/SparklesIcon';
import { useAppContext } from '../hooks/useAppContext';

const Auth: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      alert('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const success = await login(email, password); // assuming login is async
      if (success) {
        navigate('/dashboard');
      } else {
        alert('Invalid credentials or no profile found. Please register.');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in px-4">
      <SparklesIcon className="w-24 h-24 text-theme-lavender-primary mb-6" />
      <h1 className="text-4xl font-bold">Digital Companion+</h1>
      <p className="mt-2 mb-8 opacity-70">Your safe space to connect.</p>

      <div className="w-full max-w-sm flex flex-col gap-4">
        <label className="sr-only" htmlFor="email">Email Address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none"
          placeholder="Email Address"
        />

        <label className="sr-only" htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 rounded-lg bg-white/50 border-2 border-transparent focus:border-theme-lavender-primary focus:outline-none"
          placeholder="Password"
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full px-6 py-3 rounded-lg bg-theme-lavender-primary text-white font-semibold text-lg transition-transform hover:scale-105 disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <button
          onClick={() => navigate('/register')}
          className="w-full px-6 py-3 rounded-lg bg-white/50 font-semibold text-lg transition-transform hover:scale-105"
        >
          Register
        </button>
      </div>
    </div>
  );
};

export default Auth;
