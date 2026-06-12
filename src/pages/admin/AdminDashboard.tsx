import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { 
  BookOpen, 
  Eye, 
  ThumbsUp, 
  Users, 
  MessageSquare, 
  BookMarked, 
  ShieldAlert, 
  PlusCircle, 
  UserX,
  FileText,
  Clock,
  Check,
  Trash2
} from 'lucide-react';

interface Stats {
  totalNovels: number;
  publishedNovels: number;
  draftNovels: number;
  totalChapters: number;
  publishedChapters: number;
  draftChapters: number;
  totalUsers: number;
  totalBannedUsers: number;
  pendingComments: number;
  approvedComments: number;
  totalChapterViews: number;
  totalLikes: number;
  totalBookmarks: number;
}

interface Recent {
  novels: any[];
  chapters: any[];
  comments: any[];
  users: any[];
}

export default function AdminDashboard() {
  const { user, isAdmin, addToast } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Recent | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/dashboard');
      if (res.data.success) {
        setStats(res.data.stats);
        setRecent(res.data.recent);
      }
    } catch (err: any) {
      console.error('Admin Dashboard statistics load fail:', err);
      // If unauthorized, redirect to login page or profile
      if (err.response?.status === 403 || err.response?.status === 401) {
        addToast('Access denied: Admin permissions verified.', 'error');
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      addToast('Administrator role required.', 'error');
      navigate('/');
      return;
    }
    fetchStats();
  }, [isAdmin]);

  const handleApproveComment = async (commentId: string) => {
    try {
      const res = await axios.patch(`/api/admin/comments/${commentId}/approve`, { status: 'APPROVED' });
      if (res.data.success) {
        addToast('Comment approved successfully.', 'success');
        fetchStats(); // reload dashboard stats and lists
      }
    } catch {
      addToast('Could not approve comment.', 'error');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm('Are you sure you want to delete this comment permanently?')) return;
    try {
      const res = await axios.delete(`/api/admin/comments/${commentId}`);
      if (res.data.success) {
        addToast('Comment deleted.', 'success');
        fetchStats();
      }
    } catch {
      addToast('Could not delete comment.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 bg-[#FDFCF7] flex flex-col items-center justify-center py-20 gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-600"></div>
        <p className="text-gray-500 text-sm font-medium">Synchronizing admin controls...</p>
      </div>
    );
  }

  if (!stats || !recent) {
    return (
      <div className="flex-grow bg-[#FDFCF7] py-20 px-4 text-center text-gray-400 text-sm font-medium">
        Could not resolve administrative analytics. Verify MongoDB or administrator privileges.
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#FDFCF7] text-gray-800 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dashboard Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-150 pb-5 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight flex items-center gap-2">
              <ShieldAlert className="h-7 w-7 text-amber-600" />
              <span>Novel Threads Admin Dashboard</span>
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm font-medium">Logged in as {user?.name} (Writers panel controls)</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              id="admin-new-novel-btn"
              to="/admin/novels/new"
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2.5 rounded-lg text-xs leading-none transition-all flex items-center gap-1.5 shadow-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Novel</span>
            </Link>
          </div>
        </div>

        {/* Analytics Card grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-10">
          
          {/* Novels Counter */}
          <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm">
            <div className="flex items-center justify-between text-gray-400 mb-3">
              <span className="text-xs uppercase tracking-wider font-extrabold text-gray-400">Novels Catalog</span>
              <BookOpen className="h-4 w-4 text-amber-600" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-gray-950">{stats.totalNovels}</div>
            <div className="text-[10px] text-gray-550 mt-1 font-semibold">
              {stats.publishedNovels} Published • {stats.draftNovels} Drafts
            </div>
          </div>

          {/* Chapters Counter */}
          <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm">
            <div className="flex items-center justify-between text-gray-400 mb-3">
              <span className="text-xs uppercase tracking-wider font-extrabold text-gray-400">Total Chapters</span>
              <FileText className="h-4 w-4 text-sky-500" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-gray-950">{stats.totalChapters}</div>
            <div className="text-[10px] text-gray-550 mt-1 font-semibold">
              {stats.publishedChapters} Published • {stats.draftChapters} Drafts
            </div>
          </div>

          {/* Membership Readers */}
          <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm">
            <div className="flex items-center justify-between text-gray-400 mb-3">
              <span className="text-xs uppercase tracking-wider font-extrabold text-gray-400">Memberships</span>
              <Users className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-gray-950">{stats.totalUsers}</div>
            <div className="text-[10px] text-gray-500 font-semibold mt-1 flex items-center gap-1">
              <UserX className="h-3 w-3 text-rose-500" />
              <span className="text-rose-600 font-extrabold">{stats.totalBannedUsers} banned readers</span>
            </div>
          </div>

          {/* Comments section */}
          <div className="bg-white border border-gray-100 p-5 rounded-xl shadow-sm">
            <div className="flex items-center justify-between text-gray-400 mb-3">
              <span className="text-xs uppercase tracking-wider font-extrabold text-gray-400">Comments Queue</span>
              <MessageSquare className="h-4 w-4 text-rose-500" />
            </div>
            <div className="text-xl sm:text-2xl font-black text-gray-950">{stats.pendingComments}</div>
            <div className="text-[10px] text-gray-555 mt-1 font-semibold">
              Pending Approval • {stats.approvedComments} Approved
            </div>
          </div>
        </div>

        {/* Views and engagement bookmarks summary box */}
        <div className="grid grid-cols-3 gap-6 bg-amber-500/5 p-5 rounded-xl border border-amber-500/10 mb-10 text-center">
          <div>
            <div className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-1">Chapter Reads</div>
            <span className="text-gray-950 font-black text-lg sm:text-xl flex items-center justify-center gap-1.5 leading-none">
              <Eye className="h-4 w-4 text-amber-500/80" />
              <span>{stats.totalChapterViews}</span>
            </span>
          </div>
          <div className="border-l border-r border-gray-200/50">
            <div className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-1">Total Likes</div>
            <span className="text-gray-950 font-black text-lg sm:text-xl flex items-center justify-center gap-1.5 leading-none">
              <ThumbsUp className="h-4 w-4 text-rose-500/85" />
              <span>{stats.totalLikes}</span>
            </span>
          </div>
          <div>
            <div className="text-[10px] text-gray-400 uppercase tracking-widest font-black mb-1">Active Bookmarks</div>
            <span className="text-gray-950 font-black text-lg sm:text-xl flex items-center justify-center gap-1.5 leading-none">
              <BookMarked className="h-4 w-4 text-sky-500" />
              <span>{stats.totalBookmarks}</span>
            </span>
          </div>
        </div>

        {/* Quick panels listing columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          
          {/* Left panel: Novels and chapters management quick navigation links */}
          <div className="space-y-6">
            
            {/* Manage Links Card list */}
            <div className="bg-white border border-gray-100 p-6 rounded-xl shadow-sm">
              <h2 className="text-md sm:text-lg font-bold text-gray-955 mb-4 border-b border-gray-100 pb-3 flex items-center gap-2">
                <span className="h-4 w-1 bg-amber-600 rounded"></span>
                <span>Active Management Shortcuts</span>
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <Link to="/admin/novels" className="bg-[#FDFCF7] hover:bg-amber-50/20 border border-gray-200 p-4 rounded-lg text-center font-bold text-xs text-gray-700 transition-colors block">
                  Manage Novels
                </Link>
                <Link to="/admin/comments" className="bg-[#FDFCF7] hover:bg-rose-50 border border-gray-200 p-4 rounded-lg text-center font-bold text-xs transition-colors block text-rose-600">
                  Moderation ({stats.pendingComments} Queue)
                </Link>
                <Link to="/admin/users" className="bg-[#FDFCF7] hover:bg-emerald-50 border border-gray-200 p-4 rounded-lg text-center font-bold text-xs transition-colors block text-emerald-700">
                  Readers & Bans
                </Link>
                <Link to="/profile" className="bg-[#FDFCF7] hover:bg-gray-100 border border-gray-200 p-4 rounded-lg text-center font-bold text-xs transition-colors block text-gray-500">
                  My Profile
                </Link>
              </div>
            </div>

            {/* Recently Created Novels list */}
            <div className="bg-white border border-gray-100 p-6 rounded-xl shadow-sm">
              <h2 className="text-md sm:text-lg font-bold text-gray-950 mb-4 border-b border-gray-100 pb-3">
                Recently Modified Novels
              </h2>
              {recent.novels.length === 0 ? (
                <p className="text-gray-400 text-xs italic font-medium">No novels created yet.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {recent.novels.map((novel) => (
                    <div key={novel._id} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                      <div>
                        <Link to={`/novels/${novel.slug}`} className="hover:text-amber-600 font-bold text-gray-900">
                          {novel.title}
                        </Link>
                        <p className="text-gray-500 text-[10px] mt-0.5">Category: {novel.category} • Author: {novel.author}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        novel.publishStatus === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
                      }`}>
                        {novel.publishStatus}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right panel: Pending comment approvals queue */}
          <div className="bg-white border border-gray-100 p-6 rounded-xl shadow-sm">
            <h2 className="text-md sm:text-lg font-bold text-gray-950 mb-1 border-b border-gray-100 pb-3 flex items-center justify-between">
              <span>Comment Approvals Queue ({recent.comments.length})</span>
              <Link to="/admin/comments" className="text-amber-600 hover:text-amber-500 text-xs font-bold leading-none">View All</Link>
            </h2>

            {recent.comments.length === 0 ? (
              <p className="text-gray-400 text-xs italic py-10 text-center font-medium">
                All comments are approved! No pending moderation reviews.
              </p>
            ) : (
              <div className="space-y-4 pt-3">
                {recent.comments.map((comm) => (
                  <div key={comm._id} className="bg-[#FDFCF7]/60 border border-gray-100 p-4 rounded-lg flex flex-col justify-between gap-3 shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-black text-amber-700">{comm.userId?.name || 'Anonymous Reader'}</span>
                        <span className="text-[10px] text-gray-400 font-bold">Ch.{comm.chapterId?.chapterNumber || '?'}</span>
                      </div>
                      <span className="text-[10px] text-gray-500 font-medium block mb-2">Novel: {comm.novelId?.title || 'Unknown Novel'}</span>
                      <p className="text-gray-700 text-xs sm:text-sm leading-relaxed italic p-2.5 bg-white rounded border border-gray-100 shadow-sm">
                        "{comm.content}"
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 text-xs">
                      <button
                        onClick={() => handleDeleteComment(comm._id)}
                        className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors shadow-sm"
                      >
                        Delete
                      </button>
                      
                      <button
                        onClick={() => handleApproveComment(comm._id)}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-250 px-4 py-1.5 rounded-lg font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
