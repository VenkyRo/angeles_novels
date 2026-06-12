import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogIn, Mail, Lock, Library } from 'lucide-react';

export default function Login() {
  const { loginUser, addToast } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      addToast('Please input email and password variables.', 'error');
      return;
    }

    setIsSubmitting(true);
    const result = await loginUser(email, password);
    setIsSubmitting(false);

    if (result.success) {
      // Decode user role to trigger custom redirection
      // Since context has been modified, we can fetch from localStorage or a quick axios query.
      try {
        const checkMe = await axios.get('/api/auth/me');
        if (checkMe.data.success && checkMe.data.user.role === 'ADMIN') {
          navigate('/admin/dashboard');
        } else {
          navigate('/');
        }
      } catch {
        navigate('/');
      }
    }
  };

  return (
    <div className="flex-1 bg-[#FDFCF7] flex items-center justify-center py-20 px-4">
      <div className="bg-white border border-gray-100 rounded-2xl max-w-md w-full p-8 shadow-sm relative">
        <div className="absolute inset-x-0 -top-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent h-px"></div>

        {/* Header decoration */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <Library className="h-7 w-7 text-amber-600" />
            <span className="text-gray-950 font-black text-2xl tracking-tight">
              Novel<span className="text-amber-600">Threads</span>
            </span>
          </Link>
          <h2 className="text-gray-950 font-bold text-xl tracking-tight mb-1">Welcome Back, Reader</h2>
          <p className="text-gray-500 text-xs font-medium">Sign in to resume reading your Telugu stories</p>
        </div>

        {/* Login form layout */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-405 font-medium"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-405 font-medium"
              />
            </div>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-amber-600 hover:bg-amber-500 text-white py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 mt-6 tracking-wide transition-colors cursor-pointer shadow-sm disabled:opacity-50"
          >
            <LogIn className="h-4 w-4" />
            <span>{isSubmitting ? 'Signing In...' : 'Access My Account'}</span>
          </button>
        </form>

        <div className="border-t border-gray-100 my-6 pt-5 text-center">
          <p className="text-gray-500 text-xs text-center font-medium">
            Are you a writer/new reader?{' '}
            <Link to="/register" className="text-amber-600 font-extrabold hover:underline">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// Inline missing import support
import axios from 'axios';
