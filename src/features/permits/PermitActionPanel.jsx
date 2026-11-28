import { useState } from 'react';
import { CheckCircle2, RotateCcw, Printer, Copy, Check, Loader2, Info } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '@/lib/supabase/hooks/useAuth';
import { PERMIT_STATUS_LABELS } from '@/utils/constants';

/**
 * PermitActionPanel — Contextual approval/print controls based on active stage and role.
 * Supports both authenticated roles (kesiswaan, dokter, admin_uks, wali_kelas, tu) and direct access actors
 * (wali_kelas, tu) on PermitDirectAccessPage.
 */
export default function PermitActionPanel({
  permit,
  directActor = null, // 'wali_kelas' | 'tu' | null
  hasPrinted = false,
  onUpdated,
  onOpenPrint,
}) {
  const { user, role } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!permit) return null;

  const effectiveRole = directActor || role;
  const status = permit.status;

  const canWaliAct = effectiveRole === 'wali_kelas' && status === 'pending_wali';
  const canKesiswaanAct = effectiveRole === 'kesiswaan' && status === 'pending_kesiswaan';
  const canTuAct = effectiveRole === 'tu' && status === 'pending_tu';
  const canAct = canWaliAct || canKesiswaanAct || canTuAct;

  const handleTransition = async (nextStatus) => {
    setProcessing(true);
    try {
      const updates = {
        status: nextStatus,
        updated_at: new Date().toISOString(),
      };

      if (canWaliAct && user?.id) updates.approved_by_wali = user.id;
      if (canKesiswaanAct && user?.id) updates.approved_by_kesiswaan = user.id;
      if (canTuAct && user?.id) updates.printed_by_tu = user.id;

      const { error } = await supabase
        .from('return_permits')
        .update(updates)
        .eq('id', permit.id);

      if (error) throw error;
      onUpdated?.();
    } catch (err) {
      console.error('[PermitActionPanel] transition error:', err.message);
      alert('Gagal memperbarui status izin: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleCopyDirectLink = () => {
    const url = `${window.location.origin}/perizinan/akses/${permit.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (canAct) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage-200 bg-sage-50/70 p-4">
        <div className="text-xs text-sage-900">
          <p className="font-semibold">Menunggu tindakan Anda</p>
          <p className="mt-0.5 text-sage-700">
            {canWaliAct && 'Tinjau pengajuan dokter, lalu setujui untuk diteruskan ke Kesiswaan.'}
            {canKesiswaanAct && 'Setujui izin pulang ini agar Tata Usaha dapat mencetak surat resmi.'}
            {canTuAct &&
              (hasPrinted
                ? 'Surat telah dicetak. Tekan konfirmasi untuk menandai siswa siap pulang.'
                : 'Cetak surat terlebih dahulu, lalu tekan konfirmasi bahwa surat telah dicetak dan siswa siap pulang.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(canWaliAct || canKesiswaanAct) && (
            <>
              <button
                type="button"
                disabled={processing}
                onClick={() => handleTransition('rejected')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-surface px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Kembalikan
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() =>
                  handleTransition(canWaliAct ? 'pending_kesiswaan' : 'pending_tu')
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:opacity-50"
              >
                {processing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Setujui &amp; Lanjutkan
              </button>
            </>
          )}

          {canTuAct && (
            <>
              <button
                type="button"
                disabled={processing}
                onClick={() => onOpenPrint?.()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-canvas disabled:opacity-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Pratinjau &amp; Cetak Surat
              </button>
              <button
                type="button"
                disabled={processing || !hasPrinted}
                title={!hasPrinted ? 'Cetak surat terlebih dahulu' : undefined}
                onClick={() => {
                  if (
                    window.confirm(
                      'Konfirmasi bahwa surat izin pulang telah dicetak dan siswa siap pulang?'
                    )
                  ) {
                    handleTransition('approved');
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Konfirmasi: Surat Dicetak &amp; Siswa Siap Pulang
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-canvas/70 px-4 py-3 text-xs text-neutral-600">
      <div className="flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0 text-neutral-400" />
        <span>
          {status === 'approved'
            ? 'Proses perizinan telah selesai. Surat izin siap dicetak / diarsipkan.'
            : status === 'rejected'
              ? 'Pengajuan izin ini telah dikembalikan.'
              : `${PERMIT_STATUS_LABELS[status] || status}. Peran Anda tidak memiliki tindakan di tahap ini.`}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {(status === 'pending_wali' || status === 'pending_tu') && !directActor && (
          <button
            type="button"
            onClick={handleCopyDirectLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-sage-50"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-status-online" />
                Tautan Disalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Salin Tautan Akses
              </>
            )}
          </button>
        )}

        {status === 'approved' && (
          <button
            type="button"
            onClick={onOpenPrint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-sage-50"
          >
            <Printer className="h-3.5 w-3.5" />
            Lihat / Cetak Surat
          </button>
        )}
      </div>
    </div>
  );
}
