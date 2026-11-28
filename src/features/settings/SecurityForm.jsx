import { useState } from 'react';
import { Eye, EyeOff, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { updatePassword } from '@/lib/supabase/auth';

/**
 * SecurityForm — Change user password via Supabase Auth.
 */
export default function SecurityForm() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setFeedback({ type: 'error', message: 'Kata sandi baru minimal 6 karakter.' });
      return;
    }
    if (password !== confirm) {
      setFeedback({ type: 'error', message: 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      await updatePassword(password);
      setPassword('');
      setConfirm('');
      setFeedback({ type: 'success', message: 'Kata sandi berhasil diperbarui.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal memperbarui kata sandi.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <h2 className="font-serif text-lg font-semibold text-neutral-900">
        Keamanan Akun
      </h2>
      <p className="mt-1 text-xs text-neutral-500">
        Perbarui kata sandi akun Anda secara berkala untuk menjaga keamanan data medis santri.
      </p>

      {feedback.message && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs ${
            feedback.type === 'success'
              ? 'border-sage-200 bg-sage-50 text-sage-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 max-w-md space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">
            Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 pr-10 text-sm focus:border-sage-500 focus:bg-surface focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">
            Konfirmasi Kata Sandi Baru
          </label>
          <input
            type={showPass ? 'text' : 'password'}
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Ulangi kata sandi baru"
            className="w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm focus:border-sage-500 focus:bg-surface focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Perbarui Kata Sandi
        </button>
      </form>
    </div>
  );
}
