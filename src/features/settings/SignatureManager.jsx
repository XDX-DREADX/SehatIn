import { useRef, useState } from 'react';
import { PenTool, Eraser, Upload, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/hooks/useAuth';

const MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

/**
 * SignatureManager — Allows Dokter, Wali Kelas, and Kesiswaan to draw or upload
 * their digital signature, stored in the `signatures` bucket and linked on `profiles.signature_url`.
 */
export default function SignatureManager() {
  const { user, profile, refreshProfile } = useAuth();
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [hasStroke, setHasStroke] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasStroke(true);
    setMessage({ type: '', text: '' });
  };

  const handlePointerMove = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    setMessage({ type: '', text: '' });
  };

  const uploadAndSaveSignature = async (blob, contentType, ext) => {
    if (!user?.id) return;
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const path = `${user.id}/signature-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('signatures')
        .upload(path, blob, { upsert: true, contentType });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('signatures')
        .getPublicUrl(path);

      const signatureUrl = urlData?.publicUrl;
      if (!signatureUrl) {
        throw new Error('Gagal mendapatkan URL publik tanda tangan.');
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ signature_url: signatureUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      await refreshProfile?.();
      setMessage({
        type: 'success',
        text: 'Tanda tangan digital berhasil disimpan dan akan tampil pada surat izin pulang.',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.message || 'Gagal menyimpan tanda tangan digital.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCanvas = () => {
    if (!hasStroke) {
      setMessage({
        type: 'error',
        text: 'Silakan goreskan tanda tangan pada kanvas terlebih dahulu.',
      });
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setMessage({ type: 'error', text: 'Gagal mengonversi gambar tanda tangan.' });
          return;
        }
        uploadAndSaveSignature(blob, 'image/png', 'png');
      },
      'image/png'
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setMessage({
        type: 'error',
        text: 'Format file tidak didukung. Gunakan PNG, JPG, atau WEBP.',
      });
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setMessage({
        type: 'error',
        text: 'Ukuran file maksimal 2 MB.',
      });
      return;
    }

    const ext = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/webp' ? 'webp' : 'png';
    uploadAndSaveSignature(file, file.type, ext);
  };

  return (
    <div className="mt-5 rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-neutral-900">
            <PenTool className="h-4 w-4 text-sage-600" />
            Tanda Tangan Digital
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Digunakan secara otomatis pada dokumen cetak Surat Izin Pulang Santri.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-canvas px-3.5 py-2 text-xs font-medium text-neutral-700 transition-colors hover:bg-sage-50 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Unggah Gambar (PNG/JPG)
          </button>
        </div>
      </div>

      {/* Current Signature Preview */}
      {profile?.signature_url && (
        <div className="mt-4 rounded-xl border border-sage-200 bg-sage-50/50 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sage-700">
            Tanda Tangan Aktif Saat Ini
          </p>
          <div className="mt-2 flex h-20 items-center justify-center rounded-lg border border-border bg-white p-2">
            <img
              src={profile.signature_url}
              alt="Tanda tangan digital aktif"
              crossOrigin="anonymous"
              className="h-16 max-w-full object-contain"
            />
          </div>
        </div>
      )}

      {/* Drawing Canvas */}
      <div className="mt-4">
        <label className="mb-1.5 block text-xs font-medium text-neutral-700">
          Gambar Tanda Tangan Baru
        </label>
        <div className="overflow-hidden rounded-xl border border-dashed border-neutral-300 bg-white">
          <canvas
            ref={canvasRef}
            width={520}
            height={160}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="h-40 w-full touch-none cursor-crosshair"
          />
        </div>
        <p className="mt-1.5 text-[11px] text-neutral-400">
          Goreskan tanda tangan di area putih di atas menggunakan mouse atau layar sentuh.
        </p>
      </div>

      {message.text && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            message.type === 'success'
              ? 'border-sage-200 bg-sage-50 text-sage-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-medium text-neutral-600 hover:bg-canvas disabled:opacity-50"
        >
          <Eraser className="h-3.5 w-3.5" />
          Bersihkan
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleSaveCanvas}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-50"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Simpan Tanda Tangan
        </button>
      </div>
    </div>
  );
}
