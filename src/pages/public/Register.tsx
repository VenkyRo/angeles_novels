import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, Mail, Lock, ShieldCheck, Library } from 'lucide-react';

export default function Register() {
  const { registerUser, loading, addToast } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      addToast('Please fill out all mandatory fields.', 'error');
      return;
    }

    if (password.length < 6) {
      addToast('Password must be at least 6 characters long.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }

    setIsSubmitting(true);
    const result = await registerUser({ name, email, password, confirmPassword });
    setIsSubmitting(false);

    if (result.success) {
      navigate('/');
    }
  };

  return (
    <div className="flex-1 bg-[#FDFCF7] flex items-center justify-center py-16 px-4">
      <div className="bg-white border border-gray-100 rounded-2xl max-w-md w-full p-8 shadow-sm relative">
        <div className="absolute inset-x-0 -top-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent h-px"></div>
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <Library className="h-7 w-7 text-amber-600" />
            <span className="text-gray-950 font-black text-2xl tracking-tight">
              Novel<span className="text-amber-600">Threads</span>
            </span>
          </Link>
          <h2 className="text-gray-950 font-bold text-xl tracking-tight mb-1">Create Your Reader Account</h2>
          <p className="text-gray-505 text-xs font-medium">Unlock likes, bookmarks, and chapters comments</p>
        </div>

        {/* Input fields */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Name</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-405 font-medium"
              />
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-405 font-medium"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                id="reg-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Must be at least 6 characters"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-405 font-medium"
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Confirm Password</label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                id="reg-confirm-password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Verify password input"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-405 font-medium"
              />
            </div>
          </div>

          <button
            id="reg-submit-btn"
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-amber-600 hover:bg-amber-500 text-white py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 tracking-wide transition-colors cursor-pointer shadow-sm mt-6 disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" />
            <span>{isSubmitting ? 'Creating Account...' : 'Register as Reader'}</span>
          </button>
        </form>

        <div className="border-t border-gray-100 my-6 pt-5 text-center">
          <p className="text-gray-500 text-xs font-medium">
            Already have an active profile?{' '}
            <Link to="/login" className="text-amber-600 font-extrabold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
