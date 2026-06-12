import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FileText, ArrowLeft, RefreshCw } from 'lucide-react';

export default function AdminChapterForm() {
  const { isAdmin, addToast } = useAuth();
  const navigate = useNavigate();
  const { novelId, chapterId } = useParams<{ novelId: string; chapterId?: string }>();
  const isEditMode = !!chapterId;

  // Form parameters
  const [chapterNumber, setChapterNumber] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [publishStatus, setPublishStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }

    const loadChapterContextObj = async () => {
      try {
        if (isEditMode) {
          // Edit mode: Fetch Chapter Details directly from admin endpoint (or standard public endpoint since we are logged in as admin)
          const res = await axios.get(`/api/chapters/${chapterId}`);
          if (res.data.success) {
            const ch = res.data.chapter;
            setChapterNumber(ch.chapterNumber.toString());
            setTitle(ch.title);
            setContent(ch.content);
            setPublishStatus(ch.publishStatus);
          }
        } else {
          // Create mode: pre-fill chapterNumber automatically
          const res = await axios.get(`/api/admin/novels/${novelId}/chapters`);
          if (res.data.success) {
            const existing = res.data.chapters;
            if (existing && existing.length > 0) {
              const maxNum = Math.max(...existing.map((ch: any) => ch.chapterNumber));
              setChapterNumber((maxNum + 1).toString());
            } else {
              setChapterNumber('1');
            }
          }
        }
      } catch (err) {
        console.error('Failed to prefill chapter controls:', err);
        addToast('Failed to resolve context.', 'error');
      } finally {
        setLoadingDetails(false);
      }
    };
    loadChapterContextObj();
  }, [novelId, chapterId, isEditMode, isAdmin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!chapterNumber || !title.trim() || !content.trim()) {
      addToast('Please complete all mandatory chapter input parameters.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        chapterNumber: Number(chapterNumber),
        title: title.trim(),
        content: content.trim(),
        publishStatus
      };

      const url = isEditMode
        ? `/api/admin/chapters/${chapterId}`
        : `/api/admin/novels/${novelId}/chapters`;

      const res = isEditMode
        ? await axios.put(url, payload)
        : await axios.post(url, payload);

      if (res.data.success) {
        addToast(res.data.message || 'Chapter saved successfully.', 'success');
        navigate(`/admin/novels/${novelId}/chapters`);
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Failed to save chapter.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingDetails) {
    return (
      <div className="flex-grow bg-[#FDFCF7] flex flex-col items-center justify-center py-20 gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-600"></div>
        <p className="text-gray-500 text-xs text-center font-medium">Refining text panels...</p>
      </div>
    );
  }

  return (
    <div className="flex-grow bg-[#FDFCF7] text-gray-800 py-10 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            to={`/admin/novels/${novelId}/chapters`}
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-600 font-bold transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Cancel and Go Back</span>
          </Link>
        </div>

        {/* Title bar */}
        <div className="border-b border-gray-150 pb-5 mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-955 tracking-tight flex items-center gap-2">
            <FileText className="h-7 w-7 text-amber-600" />
            <span>{isEditMode ? `Edit Chapter ${chapterNumber}` : 'Write New Novel Chapter'}</span>
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm font-medium">Structure Telugu storytelling elements with unlimited text inputs</p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="bg-white border border-gray-100 p-6 sm:p-8 rounded-xl shadow-sm space-y-5">
          
          {/* Chapter Number and Title in single row */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            
            {/* Chapter Number */}
            <div className="sm:col-span-1 flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Chapter No.</label>
              <input
                id="chapter-number-input"
                type="number"
                required
                min="1"
                value={chapterNumber}
                onChange={(e) => setChapterNumber(e.target.value)}
                placeholder="e.g. 1"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-2.5 px-3 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 shadow-sm"
              />
            </div>

            {/* Title */}
            <div className="sm:col-span-3 flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400 font-sans">Chapter Title</label>
              <input
                id="chapter-title-input"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. పరిచయం (Introduction)"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-2.5 px-3.5 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 shadow-sm"
              />
            </div>

          </div>

          {/* Large Text Content Editor */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Chapter Telugu Content</label>
              <span className="text-[10px] text-gray-400 font-mono">Word count estimate: {content.split(/\s+/).filter(Boolean).length} expressions</span>
            </div>
            <textarea
              id="chapter-content-input"
              required
              rows={20}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste or write your Telugu story narration here. Formatting paragraphs using double entering line breaks will preserve highly readable presentation modes."
              className="w-full bg-[#FDFCF7] border border-gray-200 text-sm p-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-400 shadow-sm font-normal leading-relaxed whitespace-pre"
            />
          </div>

          {/* Publishing state */}
          <div className="bg-[#FDFCF7] p-4 border border-gray-150 rounded-lg flex items-center justify-between gap-4 mt-6 shadow-sm">
            <div>
              <span className="text-xs font-black uppercase tracking-wide text-amber-700 block">Chapter Publication status</span>
              <span className="text-[10px] text-gray-400 font-semibold mt-1 block">Specify if this chapter text is visible immediately to public readers.</span>
            </div>
            <select
              id="chapter-publish-status"
              value={publishStatus}
              onChange={(e) => setPublishStatus(e.target.value as any)}
              className="bg-white border border-gray-200 text-gray-750 text-xs px-3.5 py-2 rounded focus:outline-none shadow-sm"
            >
              <option value="DRAFT">DRAFT (సాధారణ పాఠకులకు కనిపించదు)</option>
              <option value="PUBLISHED">PUBLISHED (పబ్లిక్ కార్డ్ కనిపిస్తుంది)</option>
            </select>
          </div>

          {/* Submit indicators */}
          <div className="pt-4 flex items-center justify-end gap-3">
            <Link
              to={`/admin/novels/${novelId}/chapters`}
              className="text-gray-400 hover:text-gray-800 text-xs font-bold transition-colors"
            >
              Cancel
            </Link>
            <button
              id="chapter-form-submit"
              type="submit"
              disabled={isSubmitting}
              className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold px-6 py-2.5 rounded-lg text-xs cursor-pointer shadow-sm disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? 'Saving...' : isEditMode ? 'Update Chapter text' : 'Publish Chapter text'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
