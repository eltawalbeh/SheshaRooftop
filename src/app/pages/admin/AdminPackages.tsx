import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Plus, Edit, Trash2, Search, Eye, EyeOff, Star, Upload } from 'lucide-react';
import { EmojiFlag } from '../../components/EmojiFlag';

export function AdminPackages() {
  const { adminFetch } = useAdminAuth();
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  async function fetchPackages() {
    setLoading(true);
    try {
      const res = await adminFetch('/admin/packages');
      const data = await res.json();
      setPackages(data.packages || []);
    } catch (e) {
      console.log('Fetch packages error:', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchPackages(); }, []);

  async function handleToggleActive(pkg: any) {
    try {
      const res = await adminFetch(`/admin/packages/${pkg.id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_active: !pkg.is_active }),
      });
      if (res.ok) {
        setPackages(prev => prev.map(p => p.id === pkg.id ? { ...p, is_active: !p.is_active } : p));
        showToast(`Package ${!pkg.is_active ? 'activated' : 'deactivated'}.`);
      }
    } catch (e) {
      console.log('Toggle active error:', e);
    }
  }

  async function handleToggleFeatured(pkg: any) {
    try {
      const res = await adminFetch(`/admin/packages/${pkg.id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_featured: !pkg.is_featured }),
      });
      if (res.ok) {
        setPackages(prev => prev.map(p => p.id === pkg.id ? { ...p, is_featured: !p.is_featured } : p));
        showToast(`Package ${!pkg.is_featured ? 'featured' : 'unfeatured'}.`);
      }
    } catch (e) {
      console.log('Toggle featured error:', e);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this package? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      const res = await adminFetch(`/admin/packages/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPackages(prev => prev.filter(p => p.id !== id));
        showToast('Package deleted successfully.');
      }
    } catch (e) {
      console.log('Delete error:', e);
    } finally {
      setDeletingId(null);
    }
  }

  const filtered = packages.filter(p =>
    p.title_en?.toLowerCase().includes(search.toLowerCase()) ||
    p.title_ar?.includes(search) ||
    p.destination_en?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-800 text-white px-4 py-2 rounded-lg text-sm shadow-lg">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Travel Packages</h2>
          <p className="text-sm text-gray-500">{packages.length} packages total</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/packages/bulk-import"
            className="flex items-center gap-2 border border-gray-200 text-gray-700 hover:bg-gray-50 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors w-fit"
          >
            <Upload size={16} /> Bulk Import
          </Link>
          <Link
            to="/admin/packages/new"
            className="flex items-center gap-2 bg-[#D32F2F] hover:bg-[#B71C1C] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors w-fit"
          >
            <Plus size={16} /> Add New Package
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search packages..."
          className="w-full sm:max-w-xs pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#D32F2F]/20 focus:border-[#D32F2F]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <svg className="animate-spin h-6 w-6 text-[#D32F2F]" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-sm">{search ? 'No packages match your search.' : 'No packages yet. Add your first package!'}</p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Package</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Destination</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Price</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Duration</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Featured</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(pkg => (
                    <tr key={pkg.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-lg bg-cover bg-center shrink-0"
                            style={{ backgroundImage: `url(${pkg.cover_image_url})` }}
                          />
                          <div>
                            <p className="font-medium text-gray-800 line-clamp-1">{pkg.title_en}</p>
                            <p className="text-xs text-gray-400 line-clamp-1">{pkg.title_ar}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600"><EmojiFlag emoji={pkg.flag} className="me-1" />{pkg.destination_en}</td>
                      <td className="px-4 py-3 font-medium text-gray-800">{pkg.price?.toLocaleString()} SAR</td>
                      <td className="px-4 py-3 text-gray-600">{pkg.duration_days} days</td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleActive(pkg)}
                          className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                            pkg.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}
                        >
                          {pkg.is_active ? <Eye size={12} /> : <EyeOff size={12} />}
                          {pkg.is_active ? 'Active' : 'Draft'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleToggleFeatured(pkg)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            pkg.is_featured ? 'text-amber-500 bg-amber-50 hover:bg-amber-100' : 'text-gray-300 hover:text-amber-400 hover:bg-amber-50'
                          }`}
                        >
                          <Star size={16} fill={pkg.is_featured ? 'currentColor' : 'none'} />
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/admin/packages/${pkg.id}/edit`}
                            className="p-2 text-gray-400 hover:text-[#D32F2F] hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Edit size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(pkg.id)}
                            disabled={deletingId === pkg.id}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="md:hidden divide-y divide-gray-100">
              {filtered.map(pkg => (
                <div key={pkg.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-14 h-14 rounded-xl bg-cover bg-center shrink-0"
                      style={{ backgroundImage: `url(${pkg.cover_image_url})` }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 truncate">{pkg.title_en}</p>
                      <p className="text-sm text-gray-500"><EmojiFlag emoji={pkg.flag} className="me-1" />{pkg.destination_en}</p>
                      <p className="text-sm font-semibold text-[#D32F2F] mt-1">{pkg.price?.toLocaleString()} SAR · {pkg.duration_days}d</p>
                    </div>
                    <div className="flex gap-1">
                      <Link to={`/admin/packages/${pkg.id}/edit`} className="p-2 text-gray-400 hover:text-[#D32F2F] rounded-lg">
                        <Edit size={16} />
                      </Link>
                      <button onClick={() => handleDelete(pkg.id)} className="p-2 text-gray-400 hover:text-red-600 rounded-lg">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleToggleActive(pkg)}
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${pkg.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {pkg.is_active ? 'Active' : 'Draft'}
                    </button>
                    <button
                      onClick={() => handleToggleFeatured(pkg)}
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${pkg.is_featured ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}
                    >
                      {pkg.is_featured ? '★ Featured' : '☆ Feature'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}