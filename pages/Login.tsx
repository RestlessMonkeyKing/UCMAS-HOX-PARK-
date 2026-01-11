import React, { useState } from 'react';
import { UserRole, User } from '../types';
import * as storage from '../services/storage';
import { GraduationCap, Lock, User as UserIcon, ArrowRight, Loader2 } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [role, setRole] = useState<UserRole>(UserRole.TEACHER);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Simulate network delay for realism if we were using a real DB
      await new Promise(r => setTimeout(r, 500));

      if (password !== 'P') {
        setError('Invalid password. (Hint: "P")');
        setLoading(false);
        return;
      }

      const users = await storage.getUsers();
      // Simple matching logic
      const user = users.find(u => 
        u.role === role && 
        u.username.toLowerCase() === username.toLowerCase()
      );

      if (user) {
        onLogin(user);
      } else {
        setError('User not found. Try "Teacher"');
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans">
      <div className="bg-white w-full max-w-md p-10 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center text-white mb-6 shadow-xl shadow-indigo-200 rotate-3">
            <GraduationCap size={40} />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">UCMAS Login</h1>
          <p className="text-gray-400 text-sm font-semibold mt-2 tracking-wide">HOXTON PARK PORTAL</p>
        </div>

        <div className="flex bg-gray-100 p-1.5 rounded-2xl mb-8">
          {[UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => { setRole(r); setUsername(r === UserRole.TEACHER ? 'Teacher' : ''); setError(''); }}
              className={`flex-1 py-2.5 text-[11px] font-bold uppercase tracking-wider rounded-xl transition-all duration-300 ${
                role === r 
                  ? 'bg-white text-indigo-600 shadow-sm scale-100' 
                  : 'text-gray-400 hover:text-gray-600 scale-95'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="relative group">
            <UserIcon size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-12 py-4 text-sm font-semibold text-gray-900 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-gray-400"
            />
          </div>

          <div className="relative group">
            <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-12 py-4 text-sm font-semibold text-gray-900 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-gray-400"
            />
          </div>

          {error && (
            <div className="text-red-500 text-xs font-bold text-center bg-red-50 py-3 rounded-xl animate-in fade-in slide-in-from-top-1">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-200 transition-all hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2 group disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : (
              <>
                <span>Sign In</span>
                <ArrowRight size={20} className="opacity-70 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="text-xs text-gray-300 font-medium">
            Secure Local Environment • v2.1.0
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
