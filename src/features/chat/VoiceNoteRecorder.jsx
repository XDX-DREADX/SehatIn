import { useState, useRef, useEffect } from 'react';
import { Mic, Square, X } from 'lucide-react';

/**
 * VoiceNoteRecorder — Records audio via MediaRecorder API and returns a Blob.
 */
export default function VoiceNoteRecorder({ onRecorded, disabled = false }) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      cancelledRef.current = false;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        if (!cancelledRef.current && chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          onRecorded?.(blob);
        }
        setRecording(false);
        setElapsed(0);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('[VoiceNoteRecorder] microphone error:', err.message);
      alert('Tidak dapat mengakses mikrofon. Pastikan izin mikrofon aktif.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    cancelledRef.current = true;
    stopRecording();
  };

  const mins = Math.floor(elapsed / 60);
  const secs = String(elapsed % 60).padStart(2, '0');

  if (recording) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5">
        <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
        <span className="font-mono text-xs font-medium text-red-700">
          {mins}:{secs}
        </span>
        <button
          type="button"
          onClick={cancelRecording}
          title="Batal"
          className="rounded-md p-1 text-neutral-500 hover:bg-surface hover:text-neutral-800"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={stopRecording}
          title="Kirim Voice Note"
          className="flex items-center gap-1 rounded-lg bg-sage-500 px-2 py-1 text-[11px] font-semibold text-white hover:bg-sage-600"
        >
          <Square className="h-3 w-3 fill-current" />
          Kirim
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={startRecording}
      title="Rekam Voice Note"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-neutral-600 transition-colors hover:bg-sage-50 hover:text-sage-700 disabled:opacity-40"
    >
      <Mic className="h-4 w-4" />
    </button>
  );
}
