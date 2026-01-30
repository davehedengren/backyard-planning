import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

function LoginScreen() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useApp();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }

    try {
      await login(name.trim());
    } catch (err) {
      setError(err.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg shadow-black/5 p-10 w-full max-w-md">
        <h1 className="text-[28px] font-semibold text-[#1d1d1f] tracking-tight mb-2">
          Backyard Planning
        </h1>
        <p className="text-[#86868b] text-[17px] mb-8">
          Enter your name to start collaborating
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full px-4 py-3.5 bg-[#f5f5f7] border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0071e3] text-[#1d1d1f] placeholder-[#86868b] text-[17px]"
            autoFocus
            disabled={loading}
          />

          {error && (
            <p className="mt-3 text-red-500 text-[15px]">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-5 bg-[#0071e3] text-white py-3.5 rounded-xl font-medium text-[17px] hover:bg-[#0077ed] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Loading...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginScreen;
