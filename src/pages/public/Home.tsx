import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, MapPin, Eye, ThumbsUp, Calendar, BookOpen, Sparkles, Flame, ChevronRight } from 'lucide-react';

interface NovelCardProps {
  _id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  shortSummary: string;
  coverImageUrl: string;
  totalViews: number;
  totalLikes?: number;
  chaptersCount: number;
  updatedAt: string;
}

export default function Home() {
  const [latestNovels, setLatestNovels] = useState<NovelCardProps[]>([]);
  const [popularNovels, setPopularNovels] = useState<NovelCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const categories = [
    { name: 'Romance (ప్రణయం)', value: 'Romance', color: 'from-pink-500 to-rose-600' },
    { name: 'Thriller (ఉత్కంఠ)', value: 'Thriller', color: 'from-purple-600 to-indigo-700' },
    { name: 'Mythology (పౌరాణికం)', value: 'Mythology', color: 'from-amber-500 to-orange-600' },
    { name: 'Suspense (నిగూఢం)', value: 'Suspense', color: 'from-slate-700 to-slate-900' },
    { name: 'Social (సామాజిక)', value: 'Social', color: 'from-emerald-500 to-teal-600' }
  ];

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const res = await axios.get('/api/novels');
        if (res.data.success) {
          const all = res.data.novels as NovelCardProps[];
          
          // Latest: sorted by updatedAt (already from API)
          setLatestNovels(all.slice(0, 4));

          // Popular: sort by views on client side as backup
          const sortedByViews = [...all].sort((a, b) => b.totalViews - a.totalViews);
          setPopularNovels(sortedByViews.slice(0, 4));
        }
      } catch (err) {
        console.error('Home Page Data fetch issue:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/novels?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="flex-1 bg-[#FDFCF7]">
      {/* Hero Banner Section */}
      <section className="relative bg-[#1A1A1B] text-white overflow-hidden border-b border-amber-900/20">
        {/* Abstract background gradient overlays */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-950/20 via-transparent to-transparent pointer-events-none"></div>
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-stone-800/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-semibold mb-6 animate-pulse">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Discover Original Telugu Novel Series</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-6 font-sans">
            తెలుగు నవలల అద్భుత ప్రపంచం <br />
            <span className="text-amber-500 font-sans font-black">Novel Threads</span>
          </h1>
          
          <p className="max-w-2xl text-base sm:text-lg text-slate-300 mb-8 sm:mb-10 font-medium">
            Browse and read captivating serialized novels written by native Telugu voices. Discover immersive stories, bookmark your favorites, and engage in comments.
          </p>

          {/* Search Trigger Form */}
          <form onSubmit={handleSearch} className="w-full max-w-xl flex items-center bg-white/5 backdrop-blur-md border border-white/10 rounded-full p-1.5 shadow-2xl focus-within:border-amber-500/50 transition-colors">
            <div className="flex-1 flex items-center px-4 gap-2">
              <Search className="h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by novel title, author, or keywords..."
                className="w-full bg-transparent text-white placeholder-gray-450 py-2 focus:outline-none text-sm outline-none font-medium"
              />
            </div>
            <button
              id="hero-search-btn"
              type="submit"
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-7 py-2 rounded-full transition-colors text-sm cursor-pointer shadow-md"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Category Shelf */}
      <section className="bg-white/50 backdrop-blur-sm py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 mb-8 flex items-center gap-2">
            <span className="h-5 w-1 bg-amber-500 rounded"></span>
            <span>Browse by Category</span>
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.value}
                to={`/novels?category=${cat.value}`}
                className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${cat.color} p-5 group hover:shadow-lg hover:-translate-y-0.5 transition-all aspect-video flex flex-col justify-end`}
              >
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors pointer-events-none"></div>
                <span className="text-white font-bold tracking-tight text-sm sm:text-md relative z-10 block group-hover:translate-x-1 transition-transform">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Listings Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-600"></div>
              <p className="text-gray-500 text-sm font-semibold">Loading amazing Telugu novels...</p>
            </div>
          ) : (
            <div className="space-y-16">
              
              {/* Popular Novels */}
              <div>
                <div className="flex justify-between items-end mb-8 border-b border-gray-200/60 pb-4">
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                    <Flame className="h-5 w-5 text-orange-500 animate-pulse" />
                    <span>Popular Telugu Novels</span>
                  </h2>
                  <Link to="/novels?sort=popular" className="text-amber-600 hover:text-amber-700 text-sm font-bold flex items-center gap-1 group">
                    <span>View All</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>

                {popularNovels.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-500 shadow-sm">
                    No novels published yet. Check back soon!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {popularNovels.map((novel) => (
                      <NovelCard key={novel._id} {...novel} />
                    ))}
                  </div>
                )}
              </div>

              {/* Latest Series Updates */}
              <div>
                <div className="flex justify-between items-end mb-8 border-b border-gray-200/60 pb-4">
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-amber-600" />
                    <span>Latest Update Highlights</span>
                  </h2>
                  <Link to="/novels?sort=latest" className="text-amber-600 hover:text-amber-700 text-sm font-bold flex items-center gap-1 group">
                    <span>View All</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>

                {latestNovels.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-500 shadow-sm">
                    No updates available today.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {latestNovels.map((novel) => (
                      <NovelCard key={novel._id} {...novel} />
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// Single Card Element
function NovelCard(novel: NovelCardProps) {
  return (
    <div id={`novel-card-${novel.slug}`} className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group h-full novel-card-hover">
      {/* Novel Cover */}
      <Link to={`/novels/${novel.slug}`} className="aspect-[3/4] relative overflow-hidden block bg-gray-100">
        <img
          src={novel.coverImageUrl || '/uploads/placeholder-cover.jpg'}
          alt={novel.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/uploads/placeholder-cover.jpg';
          }}
        />
        <div className="absolute top-3 left-3 bg-[#1A1A1B] text-amber-400 px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase border border-amber-900/40 shadow-lg">
          {novel.category}
        </div>
      </Link>

      {/* Novel Details */}
      <div className="p-5 flex-1 flex flex-col justify-between bg-white text-gray-800">
        <div>
          <Link to={`/novels/${novel.slug}`} className="hover:text-amber-600 transition-colors">
            <h3 className="font-extrabold text-gray-950 text-md sm:text-base mb-1 leading-snug line-clamp-1">
              {novel.title}
            </h3>
          </Link>
          <p className="text-gray-500 text-xs font-semibold mb-3">By {novel.author}</p>
          <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-4 line-clamp-2">
            {novel.shortSummary}
          </p>
        </div>

        <div>
          {/* Metadata counts */}
          <div className="flex items-center justify-between text-[11px] text-gray-400 border-t border-gray-100 pt-3 mt-auto font-medium">
            <span className="flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-amber-600" />
              <span className="text-gray-600">{novel.chaptersCount} Chapters</span>
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5 text-gray-400" />
              <span className="text-gray-600">{novel.totalViews} views</span>
            </span>
          </div>

          <Link
            id={`open-novel-btn-${novel.slug}`}
            to={`/novels/${novel.slug}`}
            className="w-full text-center block mt-4 bg-amber-600 hover:bg-amber-500 text-white py-2 rounded-lg text-xs font-bold leading-none cursor-pointer transition-colors shadow-sm"
          >
            Open Novel
          </Link>
        </div>
      </div>
    </div>
  );
}
