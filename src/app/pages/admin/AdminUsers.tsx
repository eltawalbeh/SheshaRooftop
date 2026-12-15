import { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  UserPlus, Pencil, Trash2, Shield, User, Eye, EyeOff,
  AlertCircle, CheckCircle, X, Lock
} from 'lucide-react';

interface AdminUser {
  username: string;
  displayName: string;
  role: 'superadmin' | 'editor';
  createdAt: string;
  lastLogin: string | null;
}

interface UserForm {
  username: string;
  displayName: string;
  password: string;
  role: 'editor' | 'superadmin';
}

const EMPTY_FORM: UserForm = {
  username: '', displayName: '', password: '', role: 'editor',
};

export function AdminUsers() {
  const { adminFetch, currentUser } = useAdminAuth();

  const [users, setUsers]         = useState<AdminUser[]>([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [form, setForm]           = useState<UserForm>(EMPTY_FORM);
  const [showPass, setShowPass]   = useState(false);
  const [saving, setSaving]       = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting]   = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminFetch('/admin/users');
      const data = await res.json();
      console.log('Load users response:', res.status, data);
      if (!res.ok) throw new Error(data.error || data.message || `Failed to load users (HTTP ${res.status})`);
      setUsers(data.users || []);
    } catch (e: any) {
      console.error('Load users error:', e);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  function openCreate() {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setShowPass(false);
    setShowModal(true);
  }

  function openEdit(user: AdminUser) {
    setEditingUser(user);
    setForm({ username: user.username, displayName: user.displayName, password: '', role: user.role });
    setFormError('');
    setShowPass(false);
    setShowModal(true);
  }

  async function handleSave() {
    setFormError('');
    if (!form.username.trim()) { setFormError('Username is required.'); return; }
    if (!editingUser && !form.password.trim()) { setFormError('Password is required for new users.'); return; }
    if (form.password && form.password.length < 8) { setFormError('Password must be at least 8 characters.'); return; }

    setSaving(true);
    try {
      const body: any = {
        displayName: form.displayName || form.username,
        role: form.role,
      };
      if (!editingUser) {
        body.username = form.username.trim().toLowerCase().replace(/\s+/g, '_');
        body.password = form.password;
      }
      if (form.password && editingUser) {
        body.password = form.password;
      }

      const res = editingUser
        ? await adminFetch(`/admin/users/${encodeURIComponent(editingUser.username)}`, { method: 'PUT', body: JSON.stringify(body) })
        : await adminFetch('/admin/users', { method: 'POST', body: JSON.stringify(body) });

      const data = await res.json();
      console.log('Save user response:', res.status, data);
      if (!res.ok) throw new Error(data.error || data.message || `Failed to save user (HTTP ${res.status})`);
      setSuccess(editingUser ? 'User updated successfully.' : 'User created successfully.');
      setShowModal(false);
      fetchUsers();
      setTimeout(() => setSuccess(''), 4000);
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminFetch(`/admin/users/${encodeURIComponent(deleteTarget.username)}`, { method: 'DELETE' });
      const data = await res.json();
      console.log('Delete user response:', res.status, data);
      if (!res.ok) throw new Error(data.error || data.message || `Failed to delete user (HTTP ${res.status})`);
      setSuccess('User deleted successfully.');
      setDeleteTarget(null);
      fetchUsers();
      setTimeout(() => setSuccess(''), 4000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setDeleting(false);
    }
  }

  function formatDate(iso: string | null) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  if (currentUser?.role !== 'superadmin') {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Lock size={48} className="text-gray-300 mb-4" />
        <h2 className="text-lg font-semibold text-gray-600 mb-2">Access Restricted</h2>
        <p className="text-sm text-gray-400">Only super admins can manage users.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">User Management</h2>
          <p className="text-sm text-gray-400 mt-0.5">Manage who can access the admin dashboard</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-[#D32F2F] hover:bg-[#B71C1C] text-white rounded-lg text-sm font-semibold transition-colors"
        >
          <UserPlus size={16} />
          Add User
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          <AlertCircle size={16} className="shrink-0" />
          {error}
          <button onClick={() => setError('')} className="ml-auto"><X size={14} /></button>
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 rounded-lg px-4 py-3 text-sm">
          <CheckCircle size={16} className="shrink-0" />
          {success}
        </div>
      )}

      {/* Superadmin info card */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <Shield size={20} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Primary Super Admin</p>
            <p className="text-xs text-amber-700 mt-1">
              The main super admin account (set via environment variables) cannot be created, edited, or deleted here.
              Its credentials are managed in your server's <code className="bg-amber-100 px-1 rounded">ADMIN_USERNAME</code> and{' '}
              <code className="bg-amber-100 px-1 rounded">ADMIN_PASSWORD</code> environment variables.
            </p>
          </div>
        </div>
      </div>

      {/* Users table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <svg className="animate-spin h-7 w-7 text-[#D32F2F]" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <User size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No additional users yet</p>
          <p className="text-gray-400 text-sm mt-1">Click "Add User" to grant dashboard access to someone.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Username</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Created</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Last Login</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(user => (
                  <tr key={user.username} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#D32F2F]/10 flex items-center justify-center shrink-0">
                          <span className="text-[#D32F2F] text-xs font-bold uppercase">
                            {(user.displayName || user.username).charAt(0)}
                          </span>
                        </div>
                        <span className="font-medium text-gray-800">{user.displayName || user.username}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-500 font-mono text-xs">{user.username}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                        ${user.role === 'superadmin'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'}`}>
                        {user.role === 'superadmin' ? <Shield size={11} /> : <User size={11} />}
                        {user.role === 'superadmin' ? 'Super Admin' : 'Editor'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-400 text-xs">{formatDate(user.createdAt)}</td>
                    <td className="px-5 py-4 text-gray-400 text-xs">{formatDate(user.lastLogin)}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => openEdit(user)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(user)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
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

      {/* Role descriptions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={16} className="text-purple-600" />
            <span className="font-semibold text-gray-700 text-sm">Super Admin</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">Full access — can manage content, settings, and other users. Equivalent to root access.</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-2">
            <User size={16} className="text-blue-600" />
            <span className="font-semibold text-gray-700 text-sm">Editor</span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">Can create and edit packages, articles, team members and settings. Cannot manage users.</p>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h3 className="font-bold text-gray-800">
                {editingUser ? `Edit — ${editingUser.displayName}` : 'Add New User'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {formError && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
                  <AlertCircle size={15} className="shrink-0" />
                  {formError}
                </div>
              )}

              {/* Username — only on create */}
              {!editingUser && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Username <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                    placeholder="e.g. john_doe"
                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/20"
                    autoComplete="off"
                  />
                  <p className="text-xs text-gray-400 mt-1">Lowercase letters, numbers and underscores only.</p>
                </div>
              )}

              {/* Display Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={form.displayName}
                  onChange={e => setForm(p => ({ ...p, displayName: e.target.value }))}
                  placeholder="e.g. John Doe"
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/20"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Role</label>
                <select
                  value={form.role}
                  onChange={e => setForm(p => ({ ...p, role: e.target.value as UserForm['role'] }))}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#D32F2F] text-gray-700"
                >
                  <option value="editor">Editor — can manage content</option>
                  <option value="superadmin">Super Admin — full access</option>
                </select>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  {editingUser ? 'New Password (leave blank to keep current)' : 'Password'}{' '}
                  {!editingUser && <span className="text-red-500">*</span>}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    placeholder={editingUser ? '••••••••' : 'Min. 8 characters'}
                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 pr-10 text-sm focus:outline-none focus:border-[#D32F2F] focus:ring-2 focus:ring-[#D32F2F]/20"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-3 px-6 py-5 border-t border-gray-100">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 bg-[#D32F2F] hover:bg-[#B71C1C] text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving…' : editingUser ? 'Save Changes' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <Trash2 size={18} className="text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-800">Delete User</h3>
                <p className="text-xs text-gray-400">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-gray-800">{deleteTarget.displayName || deleteTarget.username}</span>?
              They will lose all dashboard access immediately.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}