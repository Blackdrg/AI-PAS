"use client";
import React, { useState, useEffect } from 'react';
import { useToast } from '@/context/ToastContext';
import { UserAvatar, StatusDot } from './Charts';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState('staff');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createEmail, setCreateEmail] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createRole, setCreateRole] = useState('staff');
  const toast = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('http://localhost:5000/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        setUsers(users.filter((user: User) => user._id !== userId));
        toast.show('User deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handleToggleActive = async (userId: string, isActive: boolean) => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: !isActive }),
      });
      if (response.ok) {
        setUsers(users.map((user: User) =>
          user._id === userId ? { ...user, isActive: !isActive } : user
        ));
        toast.show(`User ${!isActive ? 'activated' : 'deactivated'}`);
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role);
  };

  const handleUpdateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch(`http://localhost:5000/api/admin/users/${editingUser._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ name: editName, email: editEmail, role: editRole }),
      });
      if (res.ok) {
        await fetchUsers();
        setEditingUser(null);
        toast.show('User updated successfully');
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to update user');
      }
    } catch (err) {
      console.error('Error updating user:', err);
      alert('Error updating user');
    }
  };

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('admin_token');
      const body: any = {
        name: createName,
        email: createEmail,
        role: createRole,
      };
      if (createPassword && createPassword.trim() !== '') body.password = createPassword;
      const res = await fetch('http://localhost:5000/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        await fetchUsers();
        setShowCreateForm(false);
        setCreateName(''); setCreateEmail(''); setCreatePassword(''); setCreateRole('staff');
        if (data.generatedPassword) {
          try { await navigator.clipboard.writeText(data.generatedPassword); } catch (e) { /* ignore */ }
          toast.show(`User created. Password copied to clipboard`, 'Copy', async () => {
            try { await navigator.clipboard.writeText(data.generatedPassword); toast.show('Copied'); } catch (e) { toast.show('Copy failed'); }
          });
        } else {
          toast.show('User created successfully');
        }
      } else {
        alert(data.message || 'Failed to create user');
      }
    } catch (err) {
      console.error('Error creating user:', err);
      alert('Error creating user');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-[#F1F5F9]">User Management</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-[#3B82F6] text-white rounded-md hover:bg-[#2563EB] transition-colors"
        >
          Add New User
        </button>
      </div>

      <div className="bg-[#1E293B] shadow overflow-hidden sm:rounded-2xl border border-[#334155] backdrop-blur-md relative" style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.15)', background: 'rgba(30, 41, 59, 0.8)' }}>
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
          style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)"/%3E%3C/svg%3E")',
          }}
        />
        <ul className="divide-y divide-[#334155]">
          {users.map((user: User) => (
            <li key={user._id} className="px-6 py-4 hover:bg-[#334155] transition-all duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <UserAvatar name={user.name} size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-[#F1F5F9]">{user.name}</p>
                      <StatusDot status={user.isActive ? 'online' : 'offline'} size="sm" />
                    </div>
                    <p className="text-sm text-[#94A3B8]">{user.email}</p>
                  </div>
                  <span className={`ml-4 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.role === 'admin' ? 'bg-[#7F1D1D] text-[#F87171]' :
                    user.role === 'business_owner' ? 'bg-[#1E3A8A] text-[#60A5FA]' :
                    'bg-[#064E3B] text-[#34D399]'
                  }`}>
                    {user.role}
                  </span>
                  <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.isActive ? 'bg-[#064E3B] text-[#10B981]' : 'bg-[#7F1D1D] text-[#EF4444]'
                  }`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleToggleActive(user._id, user.isActive)}
                    className={`px-3 py-1 rounded text-sm transition-colors ${
                      user.isActive
                        ? 'bg-[#7F1D1D] text-[#F87171] hover:bg-[#991B1B]'
                        : 'bg-[#064E3B] text-[#34D399] hover:bg-[#065F46]'
                    }`}
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleEditUser(user)}
                    className="px-3 py-1 bg-[#1E3A8A] text-[#60A5FA] rounded text-sm hover:bg-[#1E40AF] transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteUser(user._id)}
                    className="px-3 py-1 bg-[#7F1D1D] text-[#F87171] rounded text-sm hover:bg-[#991B1B] transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {editingUser && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-[#334155] w-96 shadow-lg rounded-md bg-[#1E293B]">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-[#F1F5F9] mb-4">Edit User</h3>
              <form className="space-y-4" onSubmit={handleUpdateUser}>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8]">Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-1 block w-full bg-[#0F172A] border-[#334155] rounded-md shadow-sm p-2 border text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8]">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="mt-1 block w-full bg-[#0F172A] border-[#334155] rounded-md shadow-sm p-2 border text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8]">Role</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="mt-1 block w-full bg-[#0F172A] border-[#334155] rounded-md shadow-sm p-2 border text-[#F1F5F9]"
                  >
                    <option value="staff">Staff</option>
                    <option value="business_owner">Business Owner</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className="px-4 py-2 bg-[#334155] text-[#F1F5F9] rounded hover:bg-[#475569] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#3B82F6] text-white rounded hover:bg-[#2563EB] transition-colors"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border border-[#334155] w-96 shadow-lg rounded-md bg-[#1E293B]">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-[#F1F5F9] mb-4">Create New User</h3>
              <form className="space-y-4" onSubmit={handleCreateUser}>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8]">Name</label>
                  <input
                    type="text"
                    required
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    className="mt-1 block w-full bg-[#0F172A] border-[#334155] rounded-md shadow-sm p-2 border text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8]">Email</label>
                  <input
                    type="email"
                    required
                    value={createEmail}
                    onChange={(e) => setCreateEmail(e.target.value)}
                    className="mt-1 block w-full bg-[#0F172A] border-[#334155] rounded-md shadow-sm p-2 border text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8]">Password</label>
                  <input
                    type="password"
                    placeholder="Leave blank to auto-generate"
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    className="mt-1 block w-full bg-[#0F172A] border-[#334155] rounded-md shadow-sm p-2 border text-[#F1F5F9]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#94A3B8]">Role</label>
                  <select
                    value={createRole}
                    onChange={(e) => setCreateRole(e.target.value)}
                    className="mt-1 block w-full bg-[#0F172A] border-[#334155] rounded-md shadow-sm p-2 border text-[#F1F5F9]"
                  >
                    <option value="staff">Staff</option>
                    <option value="business_owner">Business Owner</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-2 bg-[#334155] text-[#F1F5F9] rounded hover:bg-[#475569] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#3B82F6] text-white rounded hover:bg-[#2563EB] transition-colors"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
