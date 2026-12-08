import React, { useState } from 'react';
import { X, Shield, UserCheck } from 'lucide-react';
import { User, UserRole } from '../types';
import { api } from '../api';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  currentUser: User | null;
  onAuthenticated: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  users,
  currentUser,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'switch' | 'register'>('switch');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleQuickSwitch = async (user: User) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.login({ email: user.email });
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Switch failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.register({ name, email, role });
      onAuthenticated(res.user);
      setName('');
      setEmail('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
      <div className="aurora-card rounded-3xl w-full max-w-lg p-6 space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[var(--bg-elevated)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-xl aurora-ai-pill">
            <Shield className="w-5 h-5 text-[#42BDEB]" />
          </div>
          <div>
            <h3 className="text-lg font-bold">VEYORAK Role & Identity Hub</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Switch prototype roles or register a new persisted account
            </p>
          </div>
        </div>

        <div className="flex gap-2 p-1 rounded-xl aurora-surface">
          <button
            onClick={() => setMode('switch')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'switch' ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-muted)]'
            }`}
          >
            Role Switcher (Demo Accounts)
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              mode === 'register' ? 'bg-[var(--bg-card)] shadow-xs' : 'text-[var(--text-muted)]'
            }`}
          >
            Register New Account
          </button>
        </div>

        {error && (
          <div className="text-xs p-3 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20">
            {error}
          </div>
        )}

        {mode === 'switch' ? (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {users.map((u) => {
              const active = currentUser?.id === u.id;
              return (
                <button
                  key={u.id}
                  disabled={loading}
                  onClick={() => handleQuickSwitch(u)}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition cursor-pointer ${
                    active
                      ? 'border-[#42BDEB] bg-[#42BDEB]/10'
                      : 'border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <span>{u.name}</span>
                      <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-[#A66BFA]/15 text-[#A66BFA] font-bold">
                        {u.role}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">{u.email}</div>
                  </div>
                  {active && <UserCheck className="w-4 h-4 text-[#42DCC5]" />}
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Desai"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl aurora-surface text-sm focus:outline-none focus:ring-2 focus:ring-[#42BDEB]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Email Address</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl aurora-surface text-sm focus:outline-none focus:ring-2 focus:ring-[#42BDEB]"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">Portal Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl aurora-surface text-sm focus:outline-none"
              >
                <option value="customer">Customer</option>
                <option value="owner">Business Owner</option>
                <option value="mall_manager">Mall Manager</option>
                <option value="staff">Staff Member</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl aurora-cta font-semibold text-sm cursor-pointer"
            >
              {loading ? 'Creating account...' : 'Create Persisted Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
