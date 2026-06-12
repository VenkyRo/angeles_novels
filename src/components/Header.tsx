import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { BookOpen, User, LogOut, ShieldAlert, Bookmark, Menu, X, Library } from 'lucide-react';

export default function Header() {
  const { user, isAuthenticated, isAdmin, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-[#1A1A1B] text-slate-100 shadow-md sticky top-0 z-50 border-b border-amber-900/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand */}
          <div className="flex items-center">
            <Link id="nav-brand" to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white hover:opacity-90">
              <Library className="h-6 w-6 text-amber-500" />
              <span>Novel<span className="text-amber-500">Threads</span></span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link id="nav-browse" to="/novels" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">
              Browse Novels
            </Link>
            
            {isAuthenticated && (
              <Link id="nav-bookmarks" to="/bookmarks" className="text-slate-300 hover:text-white transition-colors text-sm font-medium flex items-center gap-1.5">
                <Bookmark className="h-4 w-4 text-amber-500" />
                <span>My Bookmarks</span>
              </Link>
            )}

            {isAdmin && (
              <Link id="nav-admin-dash" to="/admin/dashboard" className="bg-amber-600/20 text-amber-300 hover:bg-amber-600/30 px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1.5 border border-amber-600/40">
                <ShieldAlert className="h-4 w-4 text-amber-400" />
                <span>Admin Panel</span>
              </Link>
            )}

            <div className="border-l border-slate-700 h-6 mx-2"></div>

            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link id="nav-profile" to="/profile" className="flex items-center gap-1.5 hover:text-white transition-colors text-sm font-medium">
                  <User className="h-4 w-4 text-slate-400" />
                  <span className="max-w-[120px] truncate">{user?.name}</span>
                </Link>
                <button
                  id="nav-logout-btn"
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-red-400 transition-colors cursor-pointer flex items-center gap-1 text-sm font-medium"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  id="nav-login"
                  to="/login"
                  className="text-slate-300 hover:text-white px-3 py-1.5 rounded-md text-sm font-medium transition-all"
                >
                  Log In
                </Link>
                <Link
                  id="nav-register"
                  to="/register"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-1.5 rounded-md text-sm font-bold transition-all shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-300 hover:text-white inline-flex items-center justify-center p-2 rounded-md focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#1A1A1B]/95 border-b border-zinc-800 backdrop-blur-sm animate-fade-in">
          <div className="px-2 pt-2 pb-4 space-y-2 sm:px-3">
            <Link
              to="/novels"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
            >
              Browse Novels
            </Link>

            {isAuthenticated && (
              <Link
                to="/bookmarks"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
              >
                My Bookmarks
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium bg-amber-600/30 text-amber-300 border border-amber-600/30"
              >
                Admin Panel Dashboard
              </Link>
            )}

            <div className="border-t border-slate-800 my-2 pt-2"></div>

            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:text-white hover:bg-slate-800"
                >
                  <User className="h-5 w-5 text-slate-400" />
                  <span>My Profile ({user?.name})</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-400 hover:bg-red-950/20"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 p-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 px-4 border border-slate-700 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 leading-tight font-medium"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2 px-4 bg-amber-500 rounded-md text-slate-950 hover:bg-amber-600 font-bold leading-tight"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
