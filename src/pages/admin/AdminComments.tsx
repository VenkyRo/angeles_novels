import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, Check, Trash2, ArrowLeft, Eye } from 'lucide-react';

interface CommentItem {
  _id: string;
  content: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  } | null;
  chapterId: {
    _id: string;
    chapterNumber: number;
    title: string;
  } | null;
  novelId: {
    _id: string;
    title: string;
    slug: string;
  } | null;
}

export default function AdminComments() {
  const { isAdmin, addToast } = useAuth();
  const navigate = useNavigate();

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters state
  const [statusFilter, setStatusFilter] = useState<'PENDING' | 'APPROVED' | ''>('PENDING'); // default to pending for action-oriented workflow
  const [search, setSearch] = useState('');

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/comments', {
        params: { status: statusFilter, search }
      });
      if (res.data.success) {
        setComments(res.data.comments);
      }
    } catch (err) {
      console.error('Failed to load admin moderation comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchComments();
  }, [isAdmin, statusFilter, search]);

  const handleApprove = async (commentId: string) => {
    try {
      const res = await axios.patch(`/api/admin/comments/${commentId}/approve`, { status: 'APPROVED' });
      if (res.data.success) {
        addToast('Comment has been approved and is now visible to the public.', 'success');
        fetchComments();
      }
    } catch {
      addToast('Failed to approve comment.', 'error');
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!window.confirm('Are you absolutely sure you want to permanently delete this comment? This action is irreversible.')) return;

    try {
      const res = await axios.delete(`/api/admin/comments/${commentId}`);
      if (res.data.success) {
        addToast('Comment permanently deleted.', 'success');
        setComments((prev) => prev.filter((c) => c._id !== commentId));
      }
    } catch {
      addToast('Failed to delete comment.', 'error');
    }
  };

  return (
    <div className="flex-grow bg-[#FDFCF7] text-gray-800 py-10 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-600 font-bold transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Title bar */}
        <div className="border-b border-gray-150 pb-5 mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-955 tracking-tight flex items-center gap-2">
            <MessageSquare className="h-7 w-7 text-amber-600" />
            <span>Comments Moderation Queue</span>
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm font-medium">Approve comments to foster positive reader discussion, or delete thread spam</p>
        </div>

        {/* Filter Toolbar controls */}
        <div className="bg-white border border-gray-100 p-4 rounded-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 shadow-sm">
          
          {/* Moderation Status */}
          <div className="flex items-center gap-3 min-w-[220px]">
            <label className="text-[10px] uppercase font-bold text-gray-400">Moderation Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-[#FDFCF7] border border-gray-200 text-gray-805 text-xs px-3 py-2 rounded-lg focus:outline-none flex-grow font-semibold"
            >
              <option value="PENDING">PENDING APPROVAL (అనుమతి కోసం వేచివున్నవి)</option>
              <option value="APPROVED">APPROVED (పబ్లిక్ సైట్లో కనిపిస్తున్నవి)</option>
              <option value="">ALL COMMENTS (మొత్తం కామెంట్లు)</option>
            </select>
          </div>

          <div className="text-gray-400 text-[11px] font-semibold italic">
            Showing {comments.length} moderate lines
          </div>
        </div>

        {/* Listing cards */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-600 mx-auto mb-3"></div>
            <p className="text-gray-400 text-xs font-semibold">Aligning commentary blocks...</p>
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-100 rounded-xl max-w-sm mx-auto shadow-sm">
            <MessageSquare className="h-10 w-10 text-gray-350 mx-auto mb-2" />
            <h3 className="text-gray-950 font-bold text-md mb-0.5">Moderation Inbox Clean</h3>
            <p className="text-gray-400 text-xs font-medium">No comments found matching your active status filter.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comm) => (
              <div
                key={comm._id}
                className="bg-white border border-[#eae8e2] p-5 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5 transition-all hover:border-amber-500/30"
              >
                
                {/* Information content detail */}
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-extrabold text-amber-700">
                      {comm.userId ? comm.userId.name : 'Unknown Reader'}
                    </span>
                    <span className="text-gray-300">•</span>
                    <span className="text-gray-400 font-bold">{comm.userId?.email}</span>
                    <span className="text-gray-300">•</span>
                    <span className="text-gray-400 font-serif font-medium">
                      {new Date(comm.createdAt).toLocaleDateString()}
                    </span>
                    
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-black tracking-wider uppercase inline-block ${
                      comm.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : 'bg-amber-50 text-amber-750 border border-amber-150'
                    }`}>
                      {comm.status}
                    </span>
                  </div>

                  <div className="text-xs text-gray-500 font-semibold bg-gray-50 p-2 border border-gray-100 rounded inline-block shadow-xs">
                    Novel: <span className="text-gray-800 font-extrabold">{comm.novelId?.title || 'Unknown title'}</span>
                    <span className="mx-2 text-gray-200">|</span>
                    Chapter: <span className="text-sky-700 font-extrabold">Ch. {comm.chapterId?.chapterNumber || '?'} — {comm.chapterId?.title}</span>
                  </div>

                  <p className="text-gray-800 text-sm leading-relaxed p-4 bg-[#FDFCF7] rounded-lg font-normal whitespace-pre-wrap border border-gray-100 shadow-xs">
                    "{comm.content}"
                  </p>
                </div>

                {/* Moderation controls */}
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-end gap-2.5 self-end sm:self-start">
                  
                  {/* Read actual Chapter Link */}
                  {comm.chapterId && (
                    <Link
                      to={`/read/${comm.chapterId._id}`}
                      className="bg-white hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold transition-all flex items-center gap-1 leading-none shadow-sm"
                    >
                      <Eye className="h-3.5 w-3.5 text-gray-400" />
                      <span>View</span>
                    </Link>
                  )}

                  {/* Approve Option (only if pending) */}
                  {comm.status === 'PENDING' && (
                    <button
                      id={`approve-comment-btn-${comm._id}`}
                      onClick={() => handleApprove(comm._id)}
                      className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 px-4 py-2 rounded-lg text-xs font-black cursor-pointer flex items-center gap-1 shadow-sm transition-colors"
                    >
                      <Check className="h-4 w-4" />
                      <span>Approve</span>
                    </button>
                  )}

                  {/* Permanent delete trigger */}
                  <button
                    id={`delete-comment-btn-${comm._id}`}
                    onClick={() => handleDelete(comm._id)}
                    className="bg-white hover:bg-red-50 text-gray-400 hover:text-red-650 border border-gray-150 p-2 rounded-lg transition-all cursor-pointer shadow-sm"
                    title="Delete Comment Spams"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
