import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FileText, PlusCircle, ArrowLeft, Trash2, Edit, Check, Eye } from 'lucide-react';

interface ChapterItem {
  _id: string;
  chapterNumber: number;
  title: string;
  publishStatus: 'DRAFT' | 'PUBLISHED';
  publishedAt: string | null;
  views: number;
}

interface NovelSummary {
  _id: string;
  title: string;
}

export default function AdminChapters() {
  const { isAdmin, addToast } = useAuth();
  const navigate = useNavigate();
  const { novelId } = useParams<{ novelId: string }>();

  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [novel, setNovel] = useState<NovelSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchChaptersAndSummary = async () => {
    setLoading(true);
    try {
      // Fetch chapters directly under admin scope
      const res = await axios.get(`/api/admin/novels/${novelId}/chapters`);
      if (res.data.success) {
        setChapters(res.data.chapters);
      }

      // Fetch specific novel summary by searching list
      const listRes = await axios.get('/api/admin/novels');
      if (listRes.data.success) {
        const item = listRes.data.novels.find((n: any) => n._id === novelId);
        if (item) setNovel(item);
      }
    } catch (err) {
      console.error('Failed to load admin chapters list:', err);
      addToast('Could not load chapters list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchChaptersAndSummary();
  }, [novelId, isAdmin]);

  const handleDeleteChapter = async (chapterId: string, chapterNumber: number) => {
    const doubleConfirm = window.confirm(`CONFIRMATION REQUIRED:\nAre you sure you want to permanently delete Chapter ${chapterNumber}?\n\nThis will permanently delete this chapter, remove user likes, bookmarks, and all associated moderation comments. This cannot be undone.`);
    if (!doubleConfirm) return;

    try {
      const res = await axios.delete(`/api/admin/chapters/${chapterId}`);
      if (res.data.success) {
        addToast(res.data.message || 'Chapter deleted successfully.', 'success');
        setChapters((prev) => prev.filter((ch) => ch._id !== chapterId));
      }
    } catch {
      addToast('Failed to delete chapter.', 'error');
    }
  };

  return (
    <div className="flex-1 bg-[#FDFCF7] text-gray-800 py-10 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            to="/admin/novels"
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-600 font-bold transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Novels</span>
          </Link>
        </div>

        {/* Title bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 justify-between border-b border-gray-150 pb-5 mb-8">
          <div>
            <span className="text-amber-700 font-extrabold text-xs uppercase tracking-wider block">Series Chapters Manager</span>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-955 tracking-tight mt-1">
              {novel ? novel.title : 'Loading Series...'}
            </h1>
          </div>

          <Link
            id="admin-create-chapter"
            to={`/admin/novels/${novelId}/chapters/new`}
            className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2.5 rounded-lg text-xs leading-none flex items-center gap-1.5 tracking-wide shadow-sm transition-all self-start sm:self-center"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add Chapter</span>
          </Link>
        </div>

        {/* Chapters list */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-600 mx-auto mb-3"></div>
            <p className="text-gray-400 text-xs font-semibold">Listing chapters index...</p>
          </div>
        ) : chapters.length === 0 ? (
          <div className="text-center bg-white border border-gray-100 p-12 rounded-xl max-w-md mx-auto shadow-sm">
            <FileText className="h-10 w-10 text-gray-350 mx-auto mb-3" />
            <h3 className="text-gray-950 font-bold text-md mb-1">No Chapters Created</h3>
            <p className="text-gray-400 text-xs mb-6 font-medium">Write and publish the first chapter to this series.</p>
            <Link
              to={`/admin/novels/${novelId}/chapters/new`}
              className="bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 rounded-lg font-bold text-xs shadow-sm inline-block"
            >
              Write First Chapter
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-gray-50 text-gray-400 font-bold uppercase text-[10px] tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="p-4 pl-6">Chapter Number</th>
                    <th className="p-4">Title</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Published Date</th>
                    <th className="p-4">Reads Total</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {chapters.map((ch) => (
                    <tr key={ch._id} className="hover:bg-gray-50/40 transition-colors">
                      <td className="p-4 pl-6 font-black text-amber-700">Ch. {ch.chapterNumber}</td>
                      <td className="p-4 text-gray-950 font-bold">{ch.title}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black tracking-wider uppercase inline-block ${
                          ch.publishStatus === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : 'bg-rose-50 text-rose-600 border border-rose-150'
                        }`}>
                          {ch.publishStatus}
                        </span>
                      </td>
                      <td className="p-4 text-xs font-semibold text-gray-500">
                        {ch.publishedAt ? new Date(ch.publishedAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="p-4 font-semibold text-gray-650">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5 text-gray-400" />
                          <span>{ch.views}</span>
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-4">
                          {/* Go Read Chapter */}
                          <Link
                            to={`/read/${ch._id}`}
                            className="bg-white hover:bg-amber-600 hover:text-white text-gray-700 border border-gray-200 px-2 rounded py-1 text-[11px] font-bold shadow-sm transition-all"
                          >
                            Read Page
                          </Link>
 
                          {/* Edit Chapter */}
                          <Link
                            id={`admin-edit-chapter-${ch.chapterNumber}`}
                            to={`/admin/novels/${novelId}/chapters/${ch._id}/edit`}
                            className="text-gray-400 hover:text-amber-600 transition-colors"
                            title="Edit Chapter details"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
 
                          {/* Delete Chapter */}
                          <button
                            id={`admin-delete-chapter-${ch.chapterNumber}`}
                            onClick={() => handleDeleteChapter(ch._id, ch.chapterNumber)}
                            className="text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                            title="Delete Chapter permanently"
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
