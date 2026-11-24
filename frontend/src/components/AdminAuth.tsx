import { FormEvent, useState } from 'react';
import { LockKeyhole, Mail, ArrowLeft, Leaf } from 'lucide-react';
import { api } from '@/lib/api';

type Props = {
  onBack: () => void;
  onLogin: () => void;
};

export function AdminAuth({ onBack, onLogin }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const normalizedEmail = email.trim().toLowerCase();
    if (password.length < 12) {
      setError('Password must be at least 12 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await api<{ authenticated: boolean }>('auth/login', {
        method: 'POST',
        body: { email: normalizedEmail, password },
      });
      onLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-leaf-50/50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-leaf-100 shadow-xl p-7 sm:p-9">
        <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-leaf-600 hover:text-leaf-800 mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to website
        </button>
        <div className="flex items-center gap-3 mb-7">
          <img src="/maahin-roots-nursery-badge.png" alt="Maahin Roots Nursery" className="w-14 h-14 object-contain rounded-full" />
          <div>
            <h1 className="font-display text-2xl font-700 text-leaf-900">Admin access</h1>
            <p className="text-sm text-leaf-500">Manage Maahin Roots Nursery</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="block text-xs font-700 text-leaf-700 mb-1.5">Admin email</span>
            <span className="relative block"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-leaf-400" /><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="w-full pl-10 pr-3 py-3 border border-leaf-200 rounded-xl text-sm text-leaf-900 focus:outline-none focus:ring-2 focus:ring-leaf-400" /></span>
          </label>
          <label className="block">
            <span className="block text-xs font-700 text-leaf-700 mb-1.5">Password</span>
            <span className="relative block"><LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-leaf-400" /><input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength={12} required placeholder="At least 12 characters" className="w-full pl-10 pr-3 py-3 border border-leaf-200 rounded-xl text-sm text-leaf-900 focus:outline-none focus:ring-2 focus:ring-leaf-400" /></span>
          </label>
          {error && <p className="p-3 rounded-lg bg-coral-50 text-coral-700 text-sm">{error}</p>}
          <button disabled={submitting} className="w-full py-3.5 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 disabled:opacity-50 text-white font-600 rounded-xl flex items-center justify-center gap-2">
            <Leaf className="w-4 h-4" /> {submitting ? 'Please wait…' : 'Sign in to admin'}
          </button>
        </form>
      </div>
    </div>
  );
}
