import { useState, useRef, useEffect } from 'react';
import { Image as ImageIcon, Send, Loader2, CheckCircle2, MessageSquare, AlertCircle, X } from 'lucide-react';
import { getInitials } from '@/utils/formatters';
import { useRealtimeChat } from './useRealtimeChat';
import { uploadChatImage, uploadVoiceNote } from '@/lib/supabase/storage';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import MessageBubble from './MessageBubble';
import VoiceNoteRecorder from './VoiceNoteRecorder';

/**
 * ChatArea — Center pane for Realtime Live Chat with Image & Voice Note uploads.
 */
export default function ChatArea({
  consultation,
  canSendMessage,
  canCloseConsultation,
  onOpenEndSummary,
}) {
  const { user } = useAuth();
  const { messages, loading, sendMessage } = useRealtimeChat(consultation?.id);

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setUploadError('');
  }, [consultation?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, consultation?.id]);

  if (!consultation) {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center p-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-100 text-sage-600">
          <MessageSquare className="h-6 w-6" />
        </div>
        <p className="mt-3 font-serif text-base font-semibold text-neutral-800">
          Pilih Sesi Konsultasi
        </p>
        <p className="mt-1 max-w-xs text-xs text-neutral-400">
          Pilih salah satu sesi di panel kiri untuk melihat percakapan real-time, tanda vital, dan ringkasan dokter.
        </p>
      </div>
    );
  }

  const student = consultation.visit?.students;
  const doctorName = consultation.doctor?.full_name || 'Dokter Mitra';
  const isActive = consultation.status === 'active';
  const shortCode = `${consultation.open_question ? 'OQ' : 'LC'}-${consultation.id
    .slice(0, 4)
    .toUpperCase()}`;

  const handleSendText = async (e) => {
    e.preventDefault();
    if (!text.trim() || !user?.id || sending) return;

    setSending(true);
    try {
      await sendMessage({
        message: text.trim(),
        senderId: user.id,
      });
      setText('');
    } catch (err) {
      console.error('[ChatArea] send text error:', err.message);
    } finally {
      setSending(false);
    }
  };

  const formatUploadError = (err, kind) => {
    const msg = err?.message || '';
    if (msg.toLowerCase().includes('bucket') || err?.statusCode === '404') {
      return `Gagal mengunggah ${kind}: bucket Storage "chat-attachments" belum tersedia di Supabase. Jalankan migration v1.2 di Supabase SQL Editor.`;
    }
    if (msg.toLowerCase().includes('row-level security') || err?.statusCode === '403') {
      return `Gagal mengunggah ${kind}: akses ditolak oleh kebijakan RLS Storage bucket "chat-attachments".`;
    }
    return `Gagal mengunggah ${kind}: ${msg || 'terjadi kesalahan.'}`;
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    setUploading(true);
    setUploadError('');
    try {
      const publicUrl = await uploadChatImage(consultation.id, file);
      await sendMessage({
        message: text.trim() || null,
        mediaUrl: publicUrl,
        senderId: user.id,
      });
      setText('');
    } catch (err) {
      console.error('[ChatArea] image upload error:', err.message);
      setUploadError(formatUploadError(err, 'gambar'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleVoiceRecorded = async (blob) => {
    if (!user?.id) return;
    setUploading(true);
    setUploadError('');
    try {
      const publicUrl = await uploadVoiceNote(consultation.id, blob);
      await sendMessage({
        message: null,
        mediaUrl: publicUrl,
        senderId: user.id,
      });
    } catch (err) {
      console.error('[ChatArea] voice upload error:', err.message);
      setUploadError(formatUploadError(err, 'voice note'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex h-full min-h-[520px] flex-col">
      {/* Chat Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-100 text-xs font-semibold text-sage-700">
            {getInitials(student?.full_name)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-neutral-900">
                {student?.full_name || 'Santri'}
              </p>
              <span className="font-mono text-xs text-neutral-400">{shortCode}</span>
            </div>
            <p className="text-[11px] text-neutral-500">{doctorName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
              isActive
                ? 'bg-status-online-bg text-status-online'
                : 'bg-canvas text-neutral-500'
            }`}
          >
            {isActive && <span className="h-1.5 w-1.5 rounded-full bg-status-online" />}
            {isActive ? 'Live' : 'Selesai'}
          </span>

          {isActive && canCloseConsultation && (
            <button
              type="button"
              onClick={onOpenEndSummary}
              className="inline-flex items-center gap-1 rounded-xl bg-sage-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sage-600"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Akhiri Sesi
            </button>
          )}
        </div>
      </div>

      {/* Open Question Initial Prompt Banner */}
      {consultation.open_question && (
        <div className="border-b border-border bg-sage-50/60 px-5 py-2.5 text-xs text-sage-900">
          <span className="font-semibold">Open Question: </span>
          {consultation.open_question}
        </div>
      )}

      {/* Message Stream */}
      <div className="flex-1 space-y-4 overflow-y-auto bg-canvas/35 p-5">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-sage-500" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-neutral-400">
            Belum ada pesan. Mulai percakapan di bawah.
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              msg={msg}
              isOwn={msg.sender_id === user?.id}
            />
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Closed Summary Banner or Input Composer */}
      {!isActive ? (
        <div className="border-t border-border bg-sage-50/70 p-4 text-xs text-neutral-700">
          <p className="font-semibold text-sage-800">
            Sesi Konsultasi Telah Ditutup oleh Dokter
          </p>
          <p className="mt-1">
            <span className="font-medium">Saran Obat:</span>{' '}
            {consultation.summary_meds || '—'}
          </p>
          <p className="mt-0.5">
            <span className="font-medium">Saran Perlakuan:</span>{' '}
            {consultation.summary_treatment || '—'}
          </p>
        </div>
      ) : (
        <div className="border-t border-border bg-surface p-3.5">
          {uploadError && (
            <div className="mb-2.5 flex items-start justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{uploadError}</span>
              </div>
              <button
                type="button"
                onClick={() => setUploadError('')}
                className="rounded p-0.5 text-red-500 hover:bg-red-200/40"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <form onSubmit={handleSendText} className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={!canSendMessage || uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Unggah Gambar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-neutral-600 transition-colors hover:bg-sage-50 hover:text-sage-700 disabled:opacity-40"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImageIcon className="h-4 w-4" />
              )}
            </button>

            <input
              type="text"
              disabled={!canSendMessage || uploading}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                canSendMessage
                  ? 'Tulis pesan...'
                  : 'Mode pantau — hanya Admin UKS & Dokter dapat mengirim pesan'
              }
              className="flex-1 rounded-xl border border-border bg-canvas/50 px-3.5 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-sage-500 focus:bg-surface focus:outline-none sm:text-sm"
            />

            <VoiceNoteRecorder
              disabled={!canSendMessage || uploading}
              onRecorded={handleVoiceRecorded}
            />

            <button
              type="submit"
              disabled={!canSendMessage || !text.trim() || sending || uploading}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-500 text-white transition-colors hover:bg-sage-600 disabled:opacity-40"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>

          <p className="mt-2 text-[11px] text-neutral-400">
            Sesi hanya dapat diakhiri oleh dokter melalui End Summary.
          </p>
        </div>
      )}
    </div>
  );
}
