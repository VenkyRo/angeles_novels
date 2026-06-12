import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Search, Filter, Edit, Trash2, Library, Layers, PlusCircle, ArrowLeft } from 'lucide-react';

interface NovelData {
  _id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  publishStatus: 'DRAFT' | 'PUBLISHED';
  novelStatus: 'ONGOING' | 'COMPLETED';
  chaptersCount: number;
  totalViews: number;
}

export default function AdminNovels() {
  const { isAdmin, addToast } = useAuth();
  const navigate = useNavigate();

  const [novels, setNovels] = useState<NovelData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [publishStatus, setPublishStatus] = useState('');

  const fetchNovels = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/novels', {
        params: { search, publishStatus }
      });
      if (res.data.success) {
        setNovels(res.data.novels);
      }
    } catch (err: any) {
      console.error('Admin novels fetching failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchNovels();
  }, [isAdmin, publishStatus, search]);

  const handleDeleteNovel = async (novelId: string, title: string) => {
    const doubleCheck = window.confirm(`CONFIRMATION REQUIRED:\nAre you absolutely sure you want to delete "${title}"?\n\nThis will permanently delete this novel along with ALL of its chapters, liked totals, bookmarks, and reader comments. This cannot be undone.`);
    if (!doubleCheck) return;

    try {
      const res = await axios.delete(`/api/admin/novels/${novelId}`);
      if (res.data.success) {
        addToast(res.data.message || 'Novel permanently deleted.', 'success');
        setNovels((prev) => prev.filter((novel) => novel._id !== novelId));
      }
    } catch {
      addToast('Novel deletion failed.', 'error');
    }
  };

  return (
    <div className="flex-1 bg-[#FDFCF7] text-gray-800 py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumbs */}
        <div className="mb-6">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-600 font-bold transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Header layout */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 justify-between border-b border-gray-150 pb-5 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight flex items-center gap-2">
              <BookOpen className="h-7 w-7 text-amber-600" />
              <span>Manage Novels</span>
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm font-medium">Create, publish/unpublish, and edit serialized novels and chapters</p>
          </div>

          <Link
            to="/admin/novels/new"
            className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2.5 rounded-lg text-xs leading-none flex items-center gap-1.5 tracking-wide transition-all shadow-sm self-start sm:self-center"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Create New Novel</span>
          </Link>
        </div>

        {/* Filter Toolbar controls */}
        <div className="bg-white border border-gray-100 p-4 rounded-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 shadow-sm">
          
          {/* Real-time Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search novels..."
              className="w-full bg-[#FDFCF7] border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:border-amber-500 text-gray-800 shadow-sm"
            />
          </div>

          {/* Publishing states selector */}
          <div className="flex items-center gap-3 min-w-[200px]">
            <label className="text-[10px] uppercase font-extrabold text-gray-400 tracking-wider">Publish State</label>
            <select
              value={publishStatus}
              onChange={(e) => setPublishStatus(e.target.value)}
              className="bg-[#FDFCF7] border border-gray-200 text-gray-700 text-xs px-3 py-2 rounded-lg focus:outline-none flex-1 shadow-sm font-medium"
            >
              <option value="">All Novels</option>
              <option value="PUBLISHED">Published Only</option>
              <option value="DRAFT">Drafts Only</option>
            </select>
          </div>

        </div>

        {/* Table representation list */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-600 mx-auto mb-3"></div>
            <p className="text-gray-400 text-xs font-medium">Scanning novel registries...</p>
          </div>
        ) : novels.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-100 p-8 rounded-xl max-w-md mx-auto shadow-sm">
            <Library className="h-10 w-10 text-gray-350 mx-auto mb-3" />
            <h3 className="text-gray-950 font-bold text-md mb-1">No Novels Created Yet</h3>
            <p className="text-gray-400 text-xs mb-6 font-medium">Create the inaugural novel to launch the platform.</p>
            <Link to="/admin/novels/new" className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 font-bold rounded-lg text-xs shadow-sm">
              Go Create Novel
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider text-[10px] border-b border-gray-100">
                  <tr>
                    <th className="p-4 pl-6">Series Title</th>
                    <th className="p-4">Author</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Chapters</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {novels.map((novel) => (
                    <tr key={novel._id} className="hover:bg-gray-50/40 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-2">
                          <Link to={`/novels/${novel.slug}`} className="hover:text-amber-600 font-extrabold text-gray-950 text-xs sm:text-sm">
                            {novel.title}
                          </Link>
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-black tracking-wider uppercase inline-block ${
                            novel.publishStatus === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : 'bg-rose-50 text-rose-600 border border-rose-150'
                          }`}>
                            {novel.publishStatus}
                          </span>
                        </div>
                      </td>
                      <td className="p-4 text-xs font-semibold text-gray-600">{novel.author}</td>
                      <td className="p-4 text-xs font-semibold text-gray-500">{novel.category}</td>
                      <td className="p-4 text-gray-600">
                        <Link to={`/admin/novels/${novel._id}/chapters`} className="text-amber-600 hover:text-amber-700 hover:underline font-extrabold text-xs flex items-center gap-1">
                          <span>{novel.chaptersCount} chapters</span>
                        </Link>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          novel.novelStatus === 'ONGOING' ? 'bg-blue-50 text-blue-700 border-blue-150' : 'bg-emerald-50 text-emerald-700 border-emerald-150'
                        }`}>
                          {novel.novelStatus}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-3">
                          {/* Manage Chapters link */}
                          <Link
                            id={`admin-edit-chapters-btn-${novel.slug}`}
                            to={`/admin/novels/${novel._id}/chapters`}
                            className="bg-white hover:bg-amber-600 hover:text-white text-amber-700 hover:border-amber-600 border border-gray-200 px-2.5 py-1.5 rounded-lg text-[11px] font-bold shadow-sm transition-colors"
                          >
                            Chapters
                          </Link>
 
                          {/* Edit Details */}
                          <Link
                            id={`admin-edit-novel-btn-${novel.slug}`}
                            to={`/admin/novels/${novel._id}/edit`}
                            className="text-gray-400 hover:text-amber-600 transition-colors"
                            title="Edit Novel Settings"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
 
                          {/* Delete Novel Trigger */}
                          <button
                            id={`admin-delete-novel-btn-${novel.slug}`}
                            onClick={() => handleDeleteNovel(novel._id, novel.title)}
                            className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                            title="Delete Novel permanently"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
