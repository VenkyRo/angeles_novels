import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Upload, Folder, User, FileText, ArrowLeft, Image as ImageIcon } from 'lucide-react';

export default function AdminNovelForm() {
  const { isAdmin, addToast } = useAuth();
  const navigate = useNavigate();
  const { novelId } = useParams<{ novelId?: string }>();
  const isEditMode = !!novelId;

  // Form parameters
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Romance');
  const [shortSummary, setShortSummary] = useState('');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [novelStatus, setNovelStatus] = useState<'ONGOING' | 'COMPLETED'>('ONGOING');
  const [publishStatus, setPublishStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  
  // Cover image states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(isEditMode);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }

    if (isEditMode) {
      const fetchNovelDetails = async () => {
        try {
          const res = await axios.get(`/api/admin/novels`);
          if (res.data.success) {
            const list = res.data.novels;
            const item = list.find((n: any) => n._id === novelId);
            if (item) {
              setTitle(item.title);
              setAuthor(item.author);
              setCategory(item.category);
              setShortSummary(item.shortSummary || '');
              
              // Load description too from slug-based detail path since admin novels list has minimal fields
              const detailRes = await axios.get(`/api/novels/${item.slug}`);
              if (detailRes.data.success) {
                setDescription(detailRes.data.novel.description || '');
                setTagsInput(detailRes.data.novel.tags?.join(', ') || '');
              }

              setNovelStatus(item.novelStatus);
              setPublishStatus(item.publishStatus);
              setImagePreview(item.coverImageUrl);
            } else {
              addToast('Novel details could not be found.', 'error');
              navigate('/admin/novels');
            }
          }
        } catch (err) {
          console.error('Failed to load edit mode novel details:', err);
        } finally {
          setLoadingDetails(false);
        }
      };
      fetchNovelDetails();
    }
  }, [novelId, isEditMode, isAdmin]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image holds a 5MB size limit.', 'error');
      return;
    }

    // Validate type
    if (!file.type.startsWith('image/')) {
      addToast('Only image files are allowed.', 'error');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !author.trim() || !shortSummary.trim() || !description.trim()) {
      addToast('Please input all mandatory text fields.', 'error');
      return;
    }

    if (shortSummary.length > 1500) {
      addToast('Summary text holds a 1500 limit.', 'error');
      return;
    }

    setIsSubmitting(true);
    
    // Package into FormData for multipart covers upload
    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('author', author.trim());
    formData.append('category', category);
    formData.append('shortSummary', shortSummary.trim());
    formData.append('description', description.trim());
    formData.append('novelStatus', novelStatus);
    formData.append('publishStatus', publishStatus);

    // Tags parse
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    formData.append('tags', JSON.stringify(parsedTags));

    if (imageFile) {
      formData.append('coverImage', imageFile);
    }

    try {
      const url = isEditMode ? `/api/admin/novels/${novelId}` : '/api/admin/novels';
      const response = isEditMode
        ? await axios.put(url, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        : await axios.post(url, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

      if (response.data.success) {
        addToast(response.data.message || 'Novel saved successfully.', 'success');
        navigate('/admin/novels');
      }
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Failed to persist novel.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = ['Romance', 'Thriller', 'Mythology', 'Suspense', 'Social'];

  if (loadingDetails) {
    return (
      <div className="flex-grow bg-[#FDFCF7] flex flex-col items-center justify-center py-20 gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-600"></div>
        <p className="text-gray-500 text-xs text-center font-medium">Loading novel options...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#FDFCF7] text-gray-800 py-10 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            to="/admin/novels"
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-600 font-bold transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Cancel and Go Back</span>
          </Link>
        </div>

        {/* Title bar */}
        <div className="border-b border-gray-150 pb-5 mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 tracking-tight flex items-center gap-2">
            <BookOpen className="h-7 w-7 text-amber-600" />
            <span>{isEditMode ? 'Edit Novel Profile' : 'Create New Novel Series'}</span>
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm font-medium">Specify series overview summary and upload eye-catching covers</p>
        </div>

        {/* Form elements */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left: Image uploader module */}
          <div className="md:col-span-1">
            <div className="bg-white border border-gray-100 p-6 rounded-xl flex flex-col items-center text-center shadow-sm">
              <label className="text-xs font-black uppercase tracking-wider text-gray-400 mb-4 block">Series Cover Image</label>
              
              {/* Display preview or folder image placeholder */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="aspect-[3/4] w-full rounded-lg border-2 border-dashed border-gray-200 hover:border-amber-500/50 cursor-pointer overflow-hidden bg-[#FDFCF7] flex flex-col items-center justify-center p-2 group transition-all relative"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Cover preview"
                    className="w-full h-full object-cover rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/uploads/placeholder-cover.jpg';
                    }}
                  />
                ) : (
                  <div className="text-gray-400 flex flex-col items-center p-4">
                    <ImageIcon className="h-10 w-10 text-gray-350 mb-2 group-hover:text-amber-600 transition-colors" />
                    <span className="text-xs font-bold text-gray-600">Click to upload cover</span>
                    <span className="text-[10px] text-gray-400 mt-1 font-medium">JPEG, PNG, WEBP (Max 5MB)</span>
                  </div>
                )}
              </div>

              <input
                id="novel-cover-picker"
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-xs font-bold border border-gray-200 cursor-pointer flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Upload className="h-4 w-4 text-amber-600" />
                <span>Select Cover</span>
              </button>
            </div>
          </div>

          {/* Right: Content details text */}
          <div className="md:col-span-2 space-y-5 bg-white border border-gray-100 p-6 rounded-xl shadow-sm">
            
            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Novel Title (తెలుగు లేదా ఆంగ్లం)</label>
              <div className="relative">
                <FileText className="absolute left-3 top-3.5 h-4 w-4 text-gray-450" />
                <input
                  id="novel-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. స్నేహ బంధం (Bond of friendship)"
                  className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-2.5 pl-10 pr-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 shadow-sm"
                />
              </div>
            </div>

            {/* Author */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Author Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 h-4 w-4 text-gray-450" />
                <input
                  id="novel-author"
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. శ్రీ ప్రసాద్ (Sri Prasad)"
                  className="w-full bg-[#FDFCF7] border border-gray-200 text-sm py-2.5 pl-10 pr-4 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 shadow-sm"
                />
              </div>
            </div>

            {/* Grid for Category, status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Category */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Story Category</label>
                <select
                  id="novel-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#FDFCF7] border border-gray-200 text-sm p-2.5 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 shadow-sm font-medium"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Novel Progress Status</label>
                <select
                  id="novel-status"
                  value={novelStatus}
                  onChange={(e) => setNovelStatus(e.target.value as any)}
                  className="w-full bg-[#FDFCF7] border border-gray-200 text-sm p-2.5 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 shadow-sm font-medium"
                >
                  <option value="ONGOING">ONGOING (ధారావాహిక ఇంకా సాగుతోంది)</option>
                  <option value="COMPLETED">COMPLETED (ముగిసింది)</option>
                </select>
              </div>

            </div>

            {/* Short Summary */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Short Summary ({1500 - shortSummary.length} chars remaining)
              </label>
              <textarea
                id="novel-short-summary"
                required
                maxLength={1500}
                rows={2}
                value={shortSummary}
                onChange={(e) => setShortSummary(e.target.value)}
                placeholder="A small elevator pitch or teaser about the novel. (Max 1500 characters)"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm p-3.5 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-400 shadow-sm"
              />
            </div>

            {/* Full Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Full Description</label>
              <textarea
                id="novel-description"
                required
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide a comprehensive introduction, synopsis, overview of major characters, and backstory of this series."
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm p-3.5 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-400 shadow-sm"
              />
            </div>

            {/* Tags comma split */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-400">Tags (Separated by commas)</label>
              <input
                id="novel-tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="e.g. సస్పెన్స్, అపరాధ పరిశోధన, Classic, Thrilling"
                className="w-full bg-[#FDFCF7] border border-gray-200 text-sm p-2.5 rounded-lg focus:outline-none focus:border-amber-500 text-gray-800 shadow-sm"
              />
            </div>

            {/* Administrative publishing block */}
            <div className="bg-[#FDFCF7] p-4 border border-gray-150 rounded-lg flex items-center justify-between gap-4 mt-6 shadow-sm">
              <div>
                <span className="text-xs font-black uppercase tracking-wide text-amber-700 block">Administration Publishing Controls</span>
                <span className="text-[10px] text-gray-400 font-semibold mt-1 block">Specify if this series profile is visible publicly or saved as a draft.</span>
              </div>
              <select
                id="novel-publish-status"
                value={publishStatus}
                onChange={(e) => setPublishStatus(e.target.value as any)}
                className="bg-white border border-gray-200 text-gray-700 text-xs px-3.5 py-2 rounded focus:outline-none shadow-sm"
              >
                <option value="DRAFT">DRAFT (సాధారణ పాఠకులకు కనిపించదు)</option>
                <option value="PUBLISHED">PUBLISHED (పబ్లిక్ కార్డ్ కనిపిస్తుంది)</option>
              </select>
            </div>

            {/* Submit indicators */}
            <div className="pt-4 flex items-center justify-end gap-3">
              <Link
                to="/admin/novels"
                className="text-gray-400 hover:text-gray-800 text-xs font-bold transition-colors"
              >
                Cancel
              </Link>
              <button
                id="novel-form-submit"
                type="submit"
                disabled={isSubmitting}
                className="bg-amber-600 hover:bg-amber-500 text-white font-extrabold px-6 py-2.5 rounded-lg text-xs cursor-pointer shadow-sm disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? 'Saving Novel...' : isEditMode ? 'Update Series profile' : 'Publish series profile'}
              </button>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
}
