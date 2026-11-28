import { CheckCheck } from 'lucide-react';
import { getInitials } from '@/utils/formatters';
import VoiceNotePlayer from './VoiceNotePlayer';

function isAudioUrl(url = '') {
  return /\.(webm|mp3|ogg|wav|m4a)(\?|$)/i.test(url) || url.includes('voice-');
}

/**
 * MessageBubble — Renders text, inline image, or voice note in chat stream.
 */
export default function MessageBubble({ msg, isOwn }) {
  const senderName = msg.sender?.full_name || 'Petugas';
  const timeStr = msg.created_at
    ? new Date(msg.created_at).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const hasMedia = Boolean(msg.media_url);
  const isAudio = hasMedia && isAudioUrl(msg.media_url);

  return (
    <div className={`flex items-end gap-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
      {!isOwn && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-100 text-[10px] font-semibold text-sage-700">
          {getInitials(senderName)}
        </div>
      )}

      <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
            isOwn
              ? 'rounded-br-sm bg-sage-500 text-white'
              : 'rounded-bl-sm border border-border bg-surface text-neutral-800'
          }`}
        >
          {hasMedia && isAudio && (
            <VoiceNotePlayer src={msg.media_url} isOwn={isOwn} />
          )}

          {hasMedia && !isAudio && (
            <a
              href={msg.media_url}
              target="_blank"
              rel="noreferrer"
              className="mb-2 block overflow-hidden rounded-xl"
            >
              <img
                src={msg.media_url}
                alt="Lampiran kondisi pasien"
                className="max-h-56 w-full rounded-xl object-cover"
              />
            </a>
          )}

          {msg.message && <p className="whitespace-pre-wrap text-xs sm:text-sm">{msg.message}</p>}
        </div>

        <div className="mt-1 flex items-center gap-1 px-1 text-[10px] tabular-nums text-neutral-400">
          <span>{timeStr}</span>
          {isOwn && <CheckCheck className="h-3 w-3 text-sage-500" />}
        </div>
      </div>
    </div>
  );
}
