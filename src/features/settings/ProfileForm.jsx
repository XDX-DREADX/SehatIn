import { useState, useRef, useEffect } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { supabase } from '@/lib/supabase/client';
import { uploadAvatar } from '@/lib/supabase/storage';
import { getInitials } from '@/utils/formatters';
import { ROLE_LABELS } from '@/utils/constants';

/**
 * ProfileForm — Edit full_name, nip_username, and upload avatar to Supabase Storage.
 */
export default function ProfileForm() {
  const { user, profile, refreshProfile } = useAuth();
  const fileRef = useRef(null);

  const [fullName, setFullName] = useState('');
  const [nipUsername, setNipUsername] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setNipUsername(profile.nip_username || '');
    }
  }, [profile]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    setUploading(true);
    setFeedback({ type: '', message: '' });
    try {
      const publicUrl = await uploadAvatar(user.id, file);
      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      setFeedback({ type: 'success', message: 'Foto profil berhasil diperbarui.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal mengunggah foto.' });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user?.id) return;
    setSaving(true);
    setFeedback({ type: '', message: '' });
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          nip_username: nipUsername.trim(),
        })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      setFeedback({ type: 'success', message: 'Profil berhasil disimpan.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Gagal menyimpan profil.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
      {/* Avatar Row */}
      <div className="flex items-center gap-4">
        {profile?.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.full_name}
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sage-100 font-serif text-lg font-semibold text-sage-700">
            {getInitials(profile?.full_name)}
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarUpload}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-canvas px-4 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-sage-50 disabled:opacity-50"
        >
          {uploading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Unggah foto
        </button>
      </div>

      {feedback.message && (
        <div
          className={`mt-5 flex items-center gap-2 rounded-xl border p-3 text-xs ${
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

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-500">
              Nama lengkap
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-sage-500 focus:bg-surface focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-500">
              NIP / Username
            </label>
            <input
              type="text"
              required
              value={nipUsername}
              onChange={(e) => setNipUsername(e.target.value)}
              className="w-full rounded-xl border border-border bg-canvas/50 px-3.5 py-2.5 text-sm tabular-nums text-neutral-900 focus:border-sage-500 focus:bg-surface focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-500">
              Email
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full cursor-not-allowed rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-neutral-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-500">
              Peran
            </label>
            <input
              type="text"
              disabled
              value={ROLE_LABELS[profile?.role] || ''}
              className="w-full cursor-not-allowed rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-neutral-500"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sage-600 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Simpan Profil
          </button>
        </div>
      </form>
    </div>
  );
}
