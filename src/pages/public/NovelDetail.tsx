import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Eye, ThumbsUp, Calendar, Clock, ChevronRight, BookMarked, User } from 'lucide-react';

interface ChapterItem {
  _id: string;
  chapterNumber: number;
  title: string;
  publishStatus: 'DRAFT' | 'PUBLISHED';
  publishedAt: string | null;
  views: number;
  likedBy: string[];
}

interface NovelDetails {
  _id: string;
  title: string;
  author: string;
  category: string;
  shortSummary: string;
  description: string;
  coverImageUrl: string;
  novelStatus: 'ONGOING' | 'COMPLETED';
  publishStatus: 'DRAFT' | 'PUBLISHED';
  totalViews: number;
  totalLikes: number;
  chaptersCount: number;
  chapters: ChapterItem[];
  createdAt: string;
  updatedAt: string;
}

export default function NovelDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { isAdmin } = useAuth();
  
  const [novel, setNovel] = useState<NovelDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchNovelDetails = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const res = await axios.get(`/api/novels/${slug}`);
        if (res.data.success) {
          setNovel(res.data.novel);
        }
      } catch (err: any) {
        console.error('Novel Detail Load Error:', err);
        setErrorMsg(err.response?.data?.message || 'Could not load novel details.');
      } finally {
        setLoading(false);
      }
    };
    fetchNovelDetails();
  }, [slug, isAdmin]);

  if (loading) {
    return (
      <div className="flex-1 bg-[#FDFCF7] flex flex-col items-center justify-center py-24 gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-655"></div>
        <p className="text-gray-500 text-sm font-semibold">Expanding Telugu universe...</p>
      </div>
    );
  }

  if (errorMsg || !novel) {
    return (
      <div className="flex-1 bg-[#FDFCF7] py-20 px-4 text-center">
        <div className="max-w-md mx-auto bg-white border border-gray-100 p-10 rounded-xl shadow-sm">
          <p className="text-red-500 font-bold mb-4">Error Page</p>
          <p className="text-gray-500 text-sm mb-6 leading-relaxed">{errorMsg || 'This novel could not be found.'}</p>
          <Link
            to="/novels"
            className="inline-block bg-amber-600 hover:bg-amber-500 text-white font-bold px-6 py-2.5 rounded-lg text-xs leading-none transition-colors"
          >
            Back to Browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#FDFCF7] text-gray-850 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-8 font-medium">
          <Link to="/" className="hover:text-gray-600">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link to="/novels" className="hover:text-gray-600">Novels</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-gray-800 max-w-[150px] truncate">{novel.title}</span>
        </div>

        {/* Title Detail Header Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          
          {/* Card Cover image */}
          <div className="flex justify-center md:justify-start">
            <div className="aspect-[3/4] w-64 md:w-full rounded-xl overflow-hidden bg-white shadow-lg border border-gray-100/80 relative">
              <img
                src={novel.coverImageUrl || '/placeholder-cover.jpg'}
                alt={novel.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/uploads/placeholder-cover.jpg';
                }}
              />
              {novel.publishStatus === 'DRAFT' && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
                  <span className="bg-red-600 text-white text-xs px-3.5 py-1.5 rounded-md font-bold tracking-wider">
                    DRAFT NOVEL
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Details segment */}
          <div className="md:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3.5 mb-4">
                <span className="text-xs font-bold text-amber-700 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-md uppercase tracking-wide">
                  {novel.category}
                </span>
                <span className={`text-xs font-bold px-3 py-1 rounded-md ${
                  novel.novelStatus === 'ONGOING' 
                    ? 'bg-sky-500/10 text-sky-700 border border-sky-500/20' 
                    : 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
                }`}>
                  {novel.novelStatus}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-950 tracking-tight mb-2 leading-tight">
                {novel.title}
              </h1>
              
              <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-6 font-semibold">
                <User className="h-4 w-4 text-gray-405" />
                <span>By {novel.author}</span>
              </div>

              <h3 className="font-bold text-xs uppercase tracking-wider text-gray-450 mb-2">Short Summary</h3>
              <p className="text-gray-600 text-sm sm:text-md leading-relaxed mb-6 italic font-medium">
                "{novel.shortSummary}"
              </p>

              <h3 className="font-bold text-xs uppercase tracking-wider text-gray-455 mb-2">Full Description</h3>
              <div className="text-gray-600 text-sm sm:text-md leading-relaxed whitespace-pre-wrap font-medium mb-8">
                {novel.description}
              </div>
            </div>

            {/* Micro counters box */}
            <div className="grid grid-cols-3 gap-4 border-t border-b border-gray-100 py-4 mb-2">
              <div className="text-center md:text-left">
                <div className="text-xs text-gray-400 font-bold uppercase mb-1">Chapters</div>
                <div className="text-sm font-extrabold text-gray-900 flex items-center justify-center md:justify-start gap-1">
                  <BookOpen className="h-4 w-4 text-amber-600" />
                  <span>{novel.chaptersCount}</span>
                </div>
              </div>
              <div className="text-center md:text-left border-l border-r border-gray-100">
                <div className="text-xs text-gray-400 font-bold uppercase mb-1">Total Views</div>
                <div className="text-sm font-extrabold text-gray-900 flex items-center justify-center md:justify-start gap-1">
                  <Eye className="h-4 w-4 text-gray-400" />
                  <span>{novel.totalViews}</span>
                </div>
              </div>
              <div className="text-center md:text-left">
                <div className="text-xs text-gray-400 font-bold uppercase mb-1">Total Likes</div>
                <div className="text-sm font-extrabold text-gray-900 flex items-center justify-center md:justify-start gap-1">
                  <ThumbsUp className="h-4 w-4 text-rose-500" />
                  <span>{novel.totalLikes}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Chapters list layout */}
        <div className="bg-white border border-gray-100 rounded-xl p-6 sm:p-8 mt-12 shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-gray-950 flex items-center gap-2">
              <BookMarked className="h-5 w-5 text-amber-600" />
              <span>Available Chapter List</span>
            </h2>
            <span className="text-xs text-gray-400 font-bold">{novel.chaptersCount} episodes published</span>
          </div>

          {novel.chapters.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">
              No published chapters available for this series. Check back soon.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {novel.chapters.map((ch) => (
                <div key={ch._id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 group">
                  <div className="flex items-start gap-3">
                    <span className="bg-[#FDFCF7] border border-gray-150 text-amber-700 rounded-md py-1.5 px-2.5 text-xs font-black">
                      Ch. {ch.chapterNumber}
                    </span>
                    <div>
                      <Link to={`/read/${ch._id}`} className="hover:text-amber-600 font-extrabold text-gray-900 text-sm sm:text-base mb-1 block transition-colors leading-tight">
                        {ch.title}
                      </Link>
                      
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-400 font-medium">
                        {ch.publishedAt && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>{new Date(ch.publishedAt).toLocaleDateString()}</span>
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5" />
                          <span>{ch.views} views</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="h-3.5 w-3.5 text-gray-405" />
                          <span>{ch.likedBy?.length || 0} likes</span>
                        </span>
                        
                        {ch.publishStatus === 'DRAFT' && (
                          <span className="bg-rose-50 border border-rose-200 text-rose-600 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wide">
                            ADMIN DRAFT
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    id={`read-chapter-btn-${ch.chapterNumber}`}
                    to={`/read/${ch._id}`}
                    className="self-start sm:self-center bg-[#FDFCF7] hover:bg-amber-600 border border-gray-200 text-gray-700 hover:text-white py-1.5 px-5 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                  >
                    <span>Read</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
