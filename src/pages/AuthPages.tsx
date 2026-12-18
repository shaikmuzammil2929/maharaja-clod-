import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CustomerLoginPage: React.FC = () => {
  const { loginCustomer, loginWithGoogle } = useApp();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('rajesh@example.com');
  const [password, setPassword] = useState('123456');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginCustomer(identifier, password);
    if (!res.ok) {
      setError(res.error || 'Login failed');
    } else {
      navigate('/customer');
    }
  };

  return (
    <div className="animated-section-bg min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <Link to="/">
            <img
              src="/images/logo.png"
              alt="MAHARAJA Cloud"
              className="mx-auto h-24 w-24 rounded-full border-2 border-amber-400/70 shadow-xl shadow-purple-900/60"
            />
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="neon-frame card-royal-static rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Customer <span className="text-royal-gold">Login</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-300">
              Access your MAHARAJA Cloud account and manage your VPS, servers, orders and support.
            </p>
          </div>

          {error && <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 p-3 text-xs text-rose-200">{error}</div>}
          {forgotMsg && <div className="rounded-xl border border-emerald-500/50 bg-emerald-500/15 p-3 text-xs text-emerald-200">{forgotMsg}</div>}

          <div className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Email Address / Mobile Number"
                className="w-full rounded-xl border border-purple-500/40 bg-[#090414] pl-10 pr-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                required
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-purple-500/40 bg-[#090414] pl-10 pr-10 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-3 text-gray-400 hover:text-white"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="text-right">
              <button
                type="button"
                onClick={() => setForgotMsg('Password reset link sent to your registered email/mobile.')}
                className="text-xs font-medium text-amber-400 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          </div>

          <button type="submit" className="btn-gold w-full rounded-xl py-3 text-sm inline-flex items-center justify-center gap-2">
            <LogIn className="h-4 w-4" /> Login
          </button>

          <div className="relative flex items-center justify-center text-xs text-gray-400">
            <span className="h-px flex-1 bg-purple-500/30" />
            <span className="px-3">OR</span>
            <span className="h-px flex-1 bg-purple-500/30" />
          </div>

          <button
            type="button"
            onClick={() => {
              loginWithGoogle();
              navigate('/customer');
            }}
            className="w-full rounded-xl bg-white py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-100 transition inline-flex items-center justify-center gap-2"
          >
            <span className="font-bold text-blue-600">G</span> Continue with Google
          </button>

          <div className="text-center text-xs text-gray-300 space-y-2">
            <p>
              New to MAHARAJA Cloud?{' '}
              <Link to="/register" className="font-semibold text-amber-400 underline">
                Create an Account
              </Link>
            </p>
            <p>
              <Link to="/admin/login" className="text-purple-300 hover:text-amber-300">
                Staff / Super Admin Login →
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export const CustomerRegisterPage: React.FC = () => {
  const { registerCustomer } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const res = registerCustomer(form);
    if (!res.ok) {
      setError(res.error || 'Registration failed');
    } else {
      navigate('/customer');
    }
  };

  return (
    <div className="animated-section-bg min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <img
            src="/images/logo.png"
            alt="MAHARAJA Cloud"
            className="mx-auto h-20 w-20 rounded-full border-2 border-amber-400/70 shadow-xl"
          />
        </div>
        <form onSubmit={handleSubmit} className="neon-frame card-royal-static rounded-3xl p-6 sm:p-8 space-y-4">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-white">
              Create <span className="text-royal-gold">Account</span>
            </h1>
            <p className="text-xs text-gray-300 mt-1">Join MAHARAJA Cloud &amp; get ₹500 welcome wallet bonus!</p>
          </div>

          {error && <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 p-3 text-xs text-rose-200">{error}</div>}

          <div className="space-y-3">
            <div className="relative">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-purple-500/40 bg-[#090414] pl-10 pr-4 py-2.5 text-sm text-white"
              />
            </div>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-purple-500/40 bg-[#090414] pl-10 pr-4 py-2.5 text-sm text-white"
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                required
                placeholder="Mobile Number (+91...)"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full rounded-xl border border-purple-500/40 bg-[#090414] pl-10 pr-4 py-2.5 text-sm text-white"
              />
            </div>
            <input
              required
              type="password"
              placeholder="Create Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-purple-500/40 bg-[#090414] px-4 py-2.5 text-sm text-white"
            />
            <input
              required
              type="password"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="w-full rounded-xl border border-purple-500/40 bg-[#090414] px-4 py-2.5 text-sm text-white"
            />
          </div>

          <button type="submit" className="btn-gold w-full rounded-xl py-3 text-sm">
            Register &amp; Verify Account
          </button>

          <p className="text-center text-xs text-gray-300">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-amber-400 underline">
              Login Here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@maharajavps.in');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginAdmin(email, password);
    if (!res.ok) {
      setError(res.error || 'Admin login failed');
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="animated-section-bg min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <img src="/images/logo.png" alt="Logo" className="mx-auto h-20 w-20 rounded-full border-2 border-amber-400/70" />
        </div>
        <form onSubmit={handleSubmit} className="neon-frame card-royal-static rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-400/40 px-3 py-0.5 text-xs font-semibold text-amber-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Super Admin &amp; Staff Portal
            </div>
            <h1 className="text-2xl font-extrabold text-white pt-1">Admin Login</h1>
            <p className="text-xs text-gray-300">Demo: admin@maharajavps.in / admin123</p>
          </div>

          {error && <div className="rounded-xl border border-rose-500/50 bg-rose-500/15 p-3 text-xs text-rose-200">{error}</div>}

          <div className="space-y-3">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full rounded-xl border border-purple-500/40 bg-[#090414] px-4 py-2.5 text-sm text-white"
            />
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-purple-500/40 bg-[#090414] px-4 py-2.5 text-sm text-white"
            />
          </div>

          <button type="submit" className="btn-gold w-full rounded-xl py-3 text-sm">
            Access Admin Panel
          </button>
        </form>
      </div>
    </div>
  );
};
