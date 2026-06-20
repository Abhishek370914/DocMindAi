import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import { authAPI } from '../api/client';
import { FloatingOrb } from '../components/FloatingOrb';
import toast, { Toaster } from 'react-hot-toast';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export default function AuthPage({ mode }: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isLogin = mode === 'login';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !username)) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const res = isLogin
        ? await authAPI.login({ email, password })
        : await authAPI.register({ email, username, password });

      localStorage.setItem('documind_token', res.data.access_token);
      localStorage.setItem(
        'documind_user',
        JSON.stringify({ username: res.data.username, email: res.data.email })
      );
      toast.success(`Welcome${!isLogin ? ', ' + username : ' back'}! 🎉`);
      setTimeout(() => navigate('/dashboard'), 800);
    } catch (err: any) {
      const detail = err.response?.data?.detail || (isLogin ? 'Invalid credentials' : 'Registration failed');
      toast.error(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden px-4"
      style={{ background: '#0a0a0f' }}
    >
      <Toaster
        position="top-center"
        toastOptions={{
          style: { background: '#16161f', color: '#F0F0FF', border: '1px solid #1e1e2e' },
        }}
      />

      <FloatingOrb
        color="radial-gradient(circle, #534AB7, transparent)"
        size={500}
        top="-10%"
        left="-10%"
        animationClass="orb-1"
        blur={120}
        opacity={0.2}
      />
      <FloatingOrb
        color="radial-gradient(circle, #1D9E75, transparent)"
        size={400}
        bottom="-10%"
        right="-10%"
        animationClass="orb-2"
        blur={100}
        opacity={0.15}
      />

      <motion.div
        className="relative w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Card */}
        <div
          className="p-8 rounded-3xl"
          style={{
            background: 'rgba(17,17,24,0.9)',
            border: '1px solid rgba(255,255,255,0.06)',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #534AB7, #1D9E75)' }}
            >
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-black text-lg leading-tight">DocuMind AI</p>
              <p className="text-xs text-[#4A4A6A]">
                {isLogin ? 'Welcome back' : 'Create your account'}
              </p>
            </div>
          </div>

          <h1 className="text-2xl font-black mb-2">
            {isLogin ? 'Sign in' : 'Get started'}
          </h1>
          <p className="text-sm text-[#8B8BA7] mb-8">
            {isLogin
              ? 'Enter your credentials to access your documents.'
              : 'Create an account to start querying your documents with AI.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A4A6A]"
                />
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm text-white outline-none transition-all"
                  style={{
                    background: '#16161f',
                    border: '1px solid #1e1e2e',
                  }}
                  onFocus={(e) =>
                    (e.target.style.borderColor = '#534AB7')
                  }
                  onBlur={(e) => (e.target.style.borderColor = '#1e1e2e')}
                />
              </div>
            )}

            <div className="relative">
              <Mail
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A4A6A]"
              />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm text-white outline-none transition-all"
                style={{ background: '#16161f', border: '1px solid #1e1e2e' }}
                onFocus={(e) => (e.target.style.borderColor = '#534AB7')}
                onBlur={(e) => (e.target.style.borderColor = '#1e1e2e')}
              />
            </div>

            <div className="relative">
              <Lock
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A4A6A]"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3.5 rounded-xl text-sm text-white outline-none transition-all"
                style={{ background: '#16161f', border: '1px solid #1e1e2e' }}
                onFocus={(e) => (e.target.style.borderColor = '#534AB7')}
                onBlur={(e) => (e.target.style.borderColor = '#1e1e2e')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4A4A6A] hover:text-[#8B8BA7] transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm mt-2 disabled:opacity-60 transition-all"
              style={{ background: 'linear-gradient(135deg, #534AB7, #3D3589)' }}
              whileHover={!loading ? { scale: 1.02, boxShadow: '0 0 30px rgba(83,74,183,0.5)' } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full block"
                  />
                  {isLogin ? 'Signing in…' : 'Creating account…'}
                </span>
              ) : isLogin ? (
                'Sign In'
              ) : (
                'Create Account'
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-[#4A4A6A] mt-6">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <Link
              to={isLogin ? '/register' : '/login'}
              className="font-semibold transition-colors"
              style={{ color: '#7B6FD4' }}
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
