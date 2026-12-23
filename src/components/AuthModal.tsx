import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone, ArrowRight, CheckCircle2, Info, Plane } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, authModalMode, closeAuthModal, login, register } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(authModalMode);
  const [loginMethod, setLoginMethod] = useState<'email' | 'mobile'>('email');

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [role, setRole] = useState<'user' | 'admin'>('user');

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (mode === 'login') {
      await login(loginMethod === 'email' ? email : phone, password, role);
    } else if (mode === 'register') {
      await register(name, email, phone, password);
    } else {
      setNotice('Demo mode: password reset emails require connecting Supabase Auth or an email provider.');
    }
  };

  const inputCls =
    'w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={closeAuthModal}
    >
      <div
        className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0B1F3A] dark:bg-[#0284C7] text-white flex items-center justify-center">
              <Plane className="w-4 h-4 -rotate-45" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#0B1F3A] dark:text-white">SkyWings Global</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {mode === 'login' ? 'Sign in to your account' : mode === 'register' ? 'Create account' : 'Reset password'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-[11px] text-[#0B1F3A] dark:text-sky-100 flex items-start gap-2">
          <Info className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
          <span>
            <strong>Demo Account Mode:</strong> Sessions are stored locally until Supabase Auth credentials are configured.
          </span>
        </div>

        {notice && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {mode === 'login' && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setLoginMethod('email')}
              className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                loginMethod === 'email' ? 'bg-white dark:bg-slate-800 text-[#0B1F3A] dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Email
            </button>
            <button
              type="button"
              onClick={() => setLoginMethod('mobile')}
              className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                loginMethod === 'mobile' ? 'bg-white dark:bg-slate-800 text-[#0B1F3A] dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Mobile
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className={inputCls}
              />
            </div>
          )}

          {(mode === 'register' || mode === 'forgot' || (mode === 'login' && loginMethod === 'email')) && (
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className={inputCls}
              />
            </div>
          )}

          {(mode === 'register' || (mode === 'login' && loginMethod === 'mobile')) && (
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 phone number"
                className={inputCls}
              />
            </div>
          )}

          {mode !== 'forgot' && (
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-10 pr-14 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-500 cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span>Role:</span>
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                  role === 'user' ? 'bg-[#0284C7] text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                Traveler
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                  role === 'admin' ? 'bg-[#0B1F3A] text-white dark:bg-sky-500 dark:text-[#0B1F3A]' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                Admin
              </button>
            </div>
            {mode === 'login' && (
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-[#0284C7] dark:text-sky-400 font-semibold hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Request Reset Link'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          {mode === 'login' ? (
            <>
              New to SkyWings Global?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="text-[#0284C7] dark:text-sky-400 font-semibold hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-[#0284C7] dark:text-sky-400 font-semibold hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
