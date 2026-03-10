'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { User } from '@/types';
import { ShieldCheck, User as UserIcon, Settings, Mail, X, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function PeoplePage() {
  const { user: currentUser } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{id: number, name: string} | null>(null);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'member', password: 'password123' });
  const [newRole, setNewRole] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    console.log('[PeoplePage] currentUser:', currentUser);
    // Basic protection on exactly who can see this page
    if (currentUser?.role && currentUser.role !== 'admin' && currentUser.role !== 'manager') {
      router.replace('/dashboard');
      return;
    }

    const fetchUsers = async () => {
      try {
        const { data } = await api.get('/users');
        setUsers(data.data || data);
      } catch (error) {
        console.error('Failed to fetch users', error);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      fetchUsers();
    }
  }, [currentUser, router]);

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-error/10 text-error border-error/20';
      case 'manager':
        return 'bg-warning/10 text-warning-dark border-warning/20';
      default:
        return 'bg-info/10 text-info border-info/20';
    }
  };

  const handleUpdateRole = async () => {
    if (!editingUser || !newRole) return;
    setUpdating(true);
    try {
      await api.put(`/users/${editingUser.id}/role`, { role: newRole });
      toast.success('User role updated successfully');
      setUsers((prev) => prev.map(u => u.id === editingUser.id ? { ...u, role: newRole as User['role'] } : u));
      setEditingUser(null);
    } catch {
      toast.error('Failed to update user role');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteUser = (userId: number, userName: string) => {
    console.log('[PeoplePage] handleDeleteUser called for:', userName);
    if (currentUser?.id === userId) {
      toast.error('You cannot delete your own account.');
      return;
    }
    if (currentUser?.role !== 'admin') {
      toast.error('Only administrators can delete users.');
      return;
    }
    setUserToDelete({ id: userId, name: userName });
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    setUpdating(true);
    try {
      console.log('[PeoplePage] Reality Check: Sending DELETE for', userToDelete.name);
      await api.delete(`/users/${userToDelete.id}`);
      toast.success(`${userToDelete.name} has been removed.`);
      setUsers((prev) => prev.filter(u => u.id !== userToDelete.id));
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
    } catch (err: any) {
      console.error('[PeoplePage] Delete API Error:', err);
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setUpdating(false);
    }
  };

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const { data } = await api.post('/users', inviteForm);
      toast.success('User invited/created successfully');
      setUsers(prev => [...prev, data.user]);
      setIsInviteModalOpen(false);
      setInviteForm({ name: '', email: '', role: 'member', password: 'password123' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mb-4" />
        <p className="text-secondary font-medium">Loading workspace members...</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight mb-2">People & Roles</h1>
          <p className="text-secondary font-medium text-sm">Manage workspace access and adjust user permissions.</p>
        </div>
        <button 
          onClick={() => setIsInviteModalOpen(true)}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-all shadow-sm"
        >
          <ShieldCheck className="w-4 h-4" />
          Invite User
        </button>
      </div>

      <div className="bg-white rounded-[32px] border border-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border bg-muted/20">
          <h2 className="text-lg font-semibold text-foreground">Active Members ({users.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase">Member</th>
                <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase">Contact</th>
                <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase text-center">Role</th>
                <th className="px-6 py-4 text-xs font-semibold text-secondary uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="size-10 rounded-xl bg-primary/10 border border-primary/20 flex flex-shrink-0 items-center justify-center text-primary font-semibold">
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{u.name}</p>
                        {currentUser?.id === u.id && (
                          <span className="text-[11px] font-medium text-success capitalize bg-success/10 px-2 py-0.5 rounded border border-success/20 inline-block mt-1">You</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-sm font-medium text-secondary">
                      <Mail className="size-4" />
                      {u.email}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium capitalize border ${getRoleColor(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right space-x-1 relative z-20">
                    <button 
                      type="button"
                      onClick={(e) => { 
                        e.stopPropagation();
                        console.log('[PeoplePage] Edit clicked for:', u.name);
                        if (currentUser?.role !== 'admin' && currentUser?.role !== 'manager') {
                           toast.error('Insufficient permissions.');
                           return;
                        }
                        setEditingUser(u); 
                        setNewRole(u.role); 
                      }}
                      className="p-2 text-secondary hover:text-primary hover:bg-primary/5 rounded-lg transition-colors inline-block focus:outline-none relative z-30"
                      title="Edit Permissions"
                    >
                      <Settings className="size-5 pointer-events-none" />
                    </button>
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('[PeoplePage] Trash clicked for:', u.name);
                        handleDeleteUser(u.id, u.name);
                      }}
                      className="p-2 text-secondary hover:text-error hover:bg-error/5 rounded-lg transition-colors inline-block focus:outline-none relative z-30"
                      title="Delete User"
                    >
                      <Trash2 className="size-5 pointer-events-none" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite User Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in zoom-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-md shadow-2xl overflow-hidden border border-border">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
              <h3 className="text-xl font-semibold text-foreground tracking-tight">Invite New Member</h3>
              <button 
                onClick={() => setIsInviteModalOpen(false)} 
                className="p-2 text-secondary hover:text-foreground hover:bg-muted rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleInviteUser} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-secondary ml-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={inviteForm.name}
                  onChange={e => setInviteForm({...inviteForm, name: e.target.value})}
                  className="w-full px-4 py-3 rounded-2xl border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="e.g. John Doe"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-secondary ml-1">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={inviteForm.email}
                  onChange={e => setInviteForm({...inviteForm, email: e.target.value})}
                  className="w-full px-4 py-3 rounded-2xl border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="john@example.com"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-secondary ml-1">Initial Password</label>
                <input 
                  type="text" 
                  required
                  value={inviteForm.password}
                  onChange={e => setInviteForm({...inviteForm, password: e.target.value})}
                  className="w-full px-4 py-3 rounded-2xl border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-secondary ml-1 block">Role Access</label>
                <div className="flex gap-2">
                  {['admin', 'manager', 'member'].map((roleOpt) => (
                    <label 
                      key={roleOpt}
                      className={`flex-1 flex flex-col items-center justify-center p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 ${inviteForm.role === roleOpt ? 'border-primary bg-primary/5 text-primary' : 'border-border bg-white text-secondary hover:border-primary/30'} `}
                    >
                      <input 
                        type="radio" 
                        name="inviteRole" 
                        value={roleOpt} 
                        checked={inviteForm.role === roleOpt}
                        onChange={(e) => setInviteForm({...inviteForm, role: e.target.value})}
                        className="sr-only" 
                      />
                      <span className="font-bold text-[10px] capitalize">{roleOpt}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border mt-4">
                <button 
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)} 
                  className="w-1/2 py-3.5 border border-border text-secondary font-bold rounded-[20px] hover:bg-muted transition text-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={updating}
                  className="w-1/2 py-3.5 bg-primary text-white font-bold rounded-[20px] hover:bg-primary-hover transition shadow-md shadow-primary/20 disabled:opacity-50 text-sm"
                >
                  {updating ? 'Inviting...' : 'Send Invite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in zoom-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-md shadow-2xl overflow-hidden border border-border">
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
              <h3 className="text-xl font-semibold text-foreground tracking-tight">Edit &apos;{editingUser.name}&apos;</h3>
              <button 
                onClick={() => setEditingUser(null)} 
                className="p-2 text-secondary hover:text-foreground hover:bg-muted rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-secondary ml-1 block">Role Access</label>
                <div className="flex gap-3">
                  {['admin', 'manager', 'member'].map((roleOpt) => (
                    <label 
                      key={roleOpt}
                      className={`flex-1 flex flex-col items-center justify-center p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${newRole === roleOpt ? 'border-primary bg-primary/5 text-primary shadow-sm shadow-primary/10' : 'border-border bg-white text-secondary hover:border-primary/30'} `}
                    >
                      <input 
                        type="radio" 
                        name="role" 
                        value={roleOpt} 
                        checked={newRole === roleOpt}
                        onChange={(e) => setNewRole(e.target.value)}
                        className="sr-only" 
                      />
                      <span className="font-bold text-sm capitalize">{roleOpt}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border">
                <button 
                  onClick={() => setEditingUser(null)} 
                  className="w-1/2 py-3.5 border border-border text-secondary font-bold rounded-[20px] hover:bg-muted transition"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleUpdateRole}
                  disabled={updating || newRole === editingUser.role}
                  className="w-1/2 py-3.5 bg-primary text-white font-bold rounded-[20px] hover:bg-primary-hover transition shadow-md shadow-primary/20 disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && userToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-[32px] w-full max-w-sm shadow-2xl overflow-hidden border border-error/20 p-8 text-center">
            <div className="size-16 rounded-2xl bg-error/10 flex items-center justify-center text-error mx-auto mb-6">
              <Trash2 className="size-8" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Delete User?</h3>
            <p className="text-secondary text-sm mb-8">
              Are you sure you want to delete <b>{userToDelete.name}</b>? This action is permanent and cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setUserToDelete(null);
                }} 
                className="flex-1 py-3 text-secondary font-bold rounded-2xl hover:bg-muted transition-colors border border-border"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                disabled={updating}
                className="flex-1 py-3 bg-error text-white font-bold rounded-2xl hover:bg-error/90 transition-all shadow-lg shadow-error/20 disabled:opacity-50"
              >
                {updating ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
