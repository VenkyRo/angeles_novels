import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';

// Public pages imports
import Home from './pages/public/Home';
import Browse from './pages/public/Browse';
import NovelDetail from './pages/public/NovelDetail';
import ChapterRead from './pages/public/ChapterRead';
import Register from './pages/public/Register';
import Login from './pages/public/Login';
import Profile from './pages/public/Profile';
import Bookmarks from './pages/public/Bookmarks';
import Page404 from './pages/public/Page404';

// Admin pages imports
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminNovels from './pages/admin/AdminNovels';
import AdminNovelForm from './pages/admin/AdminNovelForm';
import AdminChapters from './pages/admin/AdminChapters';
import AdminChapterForm from './pages/admin/AdminChapterForm';
import AdminUsers from './pages/admin/AdminUsers';
import AdminComments from './pages/admin/AdminComments';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-[#FDFCF7] font-sans selection:bg-amber-500 selection:text-white text-slate-800">
          
          {/* Main Top Navigation Header */}
          <Header />

          {/* Core router body */}
          <main className="flex-1 flex flex-col">
            <Routes>
              {/* Public Readers Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/novels" element={<Browse />} />
              <Route path="/novels/:slug" element={<NovelDetail />} />
              <Route path="/read/:chapterId" element={<ChapterRead />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />

              {/* Protected Reader Routes */}
              <Route path="/profile" element={<Profile />} />
              <Route path="/bookmarks" element={<Bookmarks />} />

              {/* Secure Administrative Systems */}
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/novels" element={<AdminNovels />} />
              <Route path="/admin/novels/new" element={<AdminNovelForm />} />
              <Route path="/admin/novels/:novelId/edit" element={<AdminNovelForm />} />
              <Route path="/admin/novels/:novelId/chapters" element={<AdminChapters />} />
              <Route path="/admin/novels/:novelId/chapters/new" element={<AdminChapterForm />} />
              <Route path="/admin/novels/:novelId/chapters/:chapterId/edit" element={<AdminChapterForm />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/comments" element={<AdminComments />} />

              {/* Catch all 404 handler */}
              <Route path="*" element={<Page404 />} />
            </Routes>
          </main>

          {/* Persistent Footer */}
          <Footer />

          {/* Notifications rendering engine */}
          <ToastContainer />

        </div>
      </AuthProvider>
    </Router>
  );
}
