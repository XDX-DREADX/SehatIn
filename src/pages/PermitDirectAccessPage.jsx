import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import AuthCapsuleNav from '@/components/layout/AuthCapsuleNav';
import PermitDetailCard from '@/features/permits/PermitDetailCard';
import PermitActionPanel from '@/features/permits/PermitActionPanel';
import PermitPrintView from '@/features/permits/PermitPrintView';

/**
 * PermitDirectAccessPage — accessed via /perizinan/akses/:token
 * Allows Wali Kelas (when pending_wali) and Tata Usaha (when pending_tu)
 * to review, approve, or print the return permit via direct link.
 */
export default function PermitDirectAccessPage() {
  const { token } = useParams();
  const [permit, setPermit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [printOpen, setPrintOpen] = useState(false);
  const [printedIds, setPrintedIds] = useState([]);

  const loadPermit = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const { data, error: fetchErr } = await supabase
        .from('return_permits')
        .select(`
          *,
          doctor:doctor_id(full_name, signature_url),
          wali_approver:approved_by_wali(full_name, signature_url),
          kesiswaan_approver:approved_by_kesiswaan(full_name, signature_url),
          tu_printer:printed_by_tu(full_name),
          visit:visit_id(
            id, symptoms, status, check_in_time,
            students(
              nis, full_name, class_name, dorm_room, parent_contact, wali_kelas_id,
              wali_kelas:wali_kelas_id(full_name, signature_url)
            )
          )
        `)
        .eq('id', token)
        .single();

      if (fetchErr) throw fetchErr;
      setPermit(data);
    } catch (err) {
      setError(err.message || 'Data perizinan tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadPermit();
  }, [loadPermit]);

  const directActor =
    permit?.status === 'pending_wali'
      ? 'wali_kelas'
      : permit?.status === 'pending_tu'
        ? 'tu'
        : null;

  return (
    <div className="min-h-screen bg-transparent px-4 pt-24 pb-12 sm:px-6 lg:px-8">
      <AuthCapsuleNav />

      <div className="mx-auto max-w-4xl">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
              TAUTAN AKSES LANGSUNG ·{' '}
              {directActor === 'wali_kelas'
                ? 'WALI KELAS'
                : directActor === 'tu'
                  ? 'TATA USAHA'
                  : 'ARSIP IZIN'}
            </p>
            <h1 className="mt-1 font-serif text-2xl font-semibold text-neutral-900">
              Persetujuan Izin Pulang Santri
            </h1>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-700 hover:text-sage-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Ke Halaman Login
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-border bg-surface">
            <Loader2 className="h-6 w-6 animate-spin text-sage-500" />
          </div>
        ) : error ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          <PermitDetailCard
            permit={permit}
            actionSlot={
              <PermitActionPanel
                permit={permit}
                directActor={directActor}
                hasPrinted={printedIds.includes(permit?.id)}
                onUpdated={loadPermit}
                onOpenPrint={() => setPrintOpen(true)}
              />
            }
          />
        )}
      </div>

      <PermitPrintView
        permit={printOpen ? permit : null}
        onClose={() => setPrintOpen(false)}
        onPrinted={() => {
          if (permit?.id) {
            setPrintedIds((prev) =>
              prev.includes(permit.id) ? prev : [...prev, permit.id]
            );
          }
        }}
      />
    </div>
  );
}
