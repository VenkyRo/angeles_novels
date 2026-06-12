import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Users, Search, UserX, UserCheck, Trash2, ArrowLeft } from 'lucide-react';

interface UserItem {
  _id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isBanned: boolean;
  banReason?: string;
  createdAt: string;
}

export default function AdminUsers() {
  const { isAdmin, addToast } = useAuth();
  const navigate = useNavigate();

  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/admin/users', {
        params: { search }
      });
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      console.error('Failed to load user records list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
      return;
    }
    fetchUsers();
  }, [isAdmin, search]);

  const handleBanUser = async (userId: string, name: string) => {
    const reason = window.prompt(`BAN MEMBERSHIP:\nPlease input the reason for banning "${name}":`);
    if (reason === null) return; // cancelled
    if (!reason.trim()) {
      addToast('A reason must be provided to issue a ban.', 'error');
      return;
    }

    try {
      const res = await axios.patch(`/api/admin/users/${userId}/ban`, { banReason: reason.trim() });
      if (res.data.success) {
        addToast(`User "${name}" has been banned successfully.`, 'success');
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isBanned: true, banReason: reason.trim() } : u))
        );
      }
    } catch {
      addToast('Failed to issue ban.', 'error');
    }
  };

  const handleUnbanUser = async (userId: string, name: string) => {
    const doubleCheck = window.confirm(`UNBAN MEMBERSHIP:\nAre you sure you want to reinstate access permissions for "${name}"?`);
    if (!doubleCheck) return;

    try {
      const res = await axios.patch(`/api/admin/users/${userId}/unban`);
      if (res.data.success) {
        addToast(`User reinstated successfully.`, 'success');
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isBanned: false, banReason: undefined } : u))
        );
      }
    } catch {
      addToast('Failed to unban user.', 'error');
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    const tripleCheck = window.confirm(`⚠️ DESTRUCTIVE ACTIONS:\nAre you absolutely sure you want to permanently delete the profile of "${name}"?\n\nThis will permanently delete their account, bookmarks, and all comment threads. This cannot be undone.`);
    if (!tripleCheck) return;

    try {
      const res = await axios.delete(`/api/admin/users/${userId}`);
      if (res.data.success) {
        addToast(`User deleted.`, 'success');
        setUsers((prev) => prev.filter((u) => u._id !== userId));
      }
    } catch {
      addToast('Failed to delete user profile.', 'error');
    }
  };

  return (
    <div className="flex-1 bg-[#FDFCF7] text-gray-800 py-10 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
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
            <Users className="h-7 w-7 text-amber-600" />
            <span>Manage Registered Readers</span>
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm font-medium">Moderate member permissions, issue account bans, and inspect registration details</p>
        </div>

        {/* Search Controls */}
        <div className="bg-white border border-gray-100 p-4 rounded-xl mb-8 shadow-sm">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members by name or email..."
              className="w-full bg-[#FDFCF7] border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:border-amber-500 text-gray-800 placeholder-gray-400 shadow-sm font-medium"
            />
          </div>
        </div>

        {/* Listing table */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-amber-600 mx-auto mb-3"></div>
            <p className="text-gray-400 text-xs font-semibold">Retrieving secure member rosters...</p>
          </div>
        ) : users.length === 0 ? (
          <p className="text-gray-400 text-xs font-semibold italic py-10 text-center">No readers registered on the platform matching your query.</p>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-gray-50 text-gray-400 font-bold uppercase text-[10px] tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="p-4 pl-6">Reader Info</th>
                    <th className="p-4">Authorization</th>
                    <th className="p-4">Date Joined</th>
                    <th className="p-4">Ban Status Settings</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50/40 transition-colors">
                      <td className="p-4 pl-6">
                        <div>
                          <div className="font-extrabold text-gray-950 text-xs sm:text-sm">{u.name}</div>
                          <div className="text-gray-400 text-xs font-semibold mt-0.5">{u.email}</div>
                        </div>
                      </td>
                      <td className="p-4 text-xs">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          u.role === 'ADMIN' ? 'bg-amber-100 border border-amber-200 text-amber-900' : 'bg-gray-100 border border-gray-150 text-gray-500'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 font-semibold text-gray-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        {u.isBanned ? (
                          <div>
                            <span className="bg-red-50 text-red-600 border border-red-150 px-2.5 py-0.5 rounded-full text-[10px] font-bold inline-block">
                              Banned Account
                            </span>
                            {u.banReason && (
                              <p className="text-[10px] text-red-600/80 mt-1 italic max-w-xs truncate font-semibold">
                                Reason: "{u.banReason}"
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-emerald-700 font-bold text-xs">Active • No issues</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-3">
                          {/* Ban Action toggle */}
                          {u.role === 'ADMIN' ? (
                            <span className="text-[10px] text-gray-400 italic font-medium">Self protected admin</span>
                          ) : u.isBanned ? (
                            <button
                              id={`unban-btn-${u._id}`}
                              onClick={() => handleUnbanUser(u._id, u.name)}
                              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded text-xs font-extrabold font-sans cursor-pointer flex items-center gap-1 shadow-sm transition-colors"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              <span>Reactivate</span>
                            </button>
                          ) : (
                            <button
                              id={`ban-btn-${u._id}`}
                              onClick={() => handleBanUser(u._id, u.name)}
                              className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 px-3 py-1.5 rounded text-xs font-extrabold font-sans cursor-pointer flex items-center gap-1 shadow-sm transition-colors"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              <span>Ban member</span>
                            </button>
                          )}

                          {/* Delete Action button */}
                          {u.role !== 'ADMIN' && (
                            <button
                              id={`delete-user-btn-${u._id}`}
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg transition-colors cursor-pointer"
                              title="Delete member profile and records"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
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
