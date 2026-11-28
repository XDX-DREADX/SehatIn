import { useRef, useMemo } from 'react';
import { X, Printer, ShieldCheck } from 'lucide-react';
import AnimatedModal from '@/components/ui/AnimatedModal';
import { formatShortDate } from '@/utils/formatters';

/**
 * Generates a deterministic 13x13 QR-style matrix SVG from a permit ID.
 */
function DigitalQrMatrix({ seed = '' }) {
  const cells = useMemo(() => {
    const size = 13;
    const grid = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
          const border = r === 0 || r === 4 || c === 0 || c === 4;
          const center = r === 2 && c === 2;
          grid[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 5);
    drawFinder(size - 5, 0);

    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 6 && c < 6;
        const inTopRight = r < 6 && c >= size - 6;
        const inBottomLeft = r >= size - 6 && c < 6;
        if (inTopLeft || inTopRight || inBottomLeft) continue;

        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        grid[r][c] = (hash >>> 0) % 3 !== 0;
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 13 13"
      className="h-16 w-16 rounded border border-neutral-300 bg-white p-1 text-neutral-900"
      aria-label="QR Code Verifikasi Digital"
    >
      {cells.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="currentColor" />
          ) : null
        )
      )}
    </svg>
  );
}

/**
 * DigitalSealStamp: Official UKS SehatIn vector stamp.
 */
function DigitalSealStamp() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-20 w-20 -rotate-12 text-sage-700 opacity-85 select-none"
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
      <text
        x="60"
        y="36"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.4"
        fill="currentColor"
      >
        UNIT KESEHATAN
      </text>
      <text
        x="60"
        y="64"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        letterSpacing="1.2"
        fill="currentColor"
      >
        SehatIn
      </text>
      <text
        x="60"
        y="83"
        textAnchor="middle"
        fontSize="7.5"
        fontWeight="700"
        letterSpacing="1.1"
        fill="currentColor"
      >
        VERIFIED DIGITAL
      </text>
    </svg>
  );
}

function SignatureSlot({ title, name, signatureUrl, signed }) {
  return (
    <div className="flex h-full flex-col items-center justify-between text-center">
      <p className="text-[11px] font-medium text-neutral-500">{title}</p>

      <div className="my-2 flex h-16 w-full items-center justify-center">
        {signed && signatureUrl ? (
          <img
            src={signatureUrl}
            alt={`Tanda tangan ${title}`}
            crossOrigin="anonymous"
            className="mx-auto h-14 max-w-[140px] object-contain"
          />
        ) : signed ? (
          <p
            className="text-lg font-bold italic text-sage-800"
            style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive" }}
          >
            {(name || title).split(' ').slice(0, 2).join(' ')}
          </p>
        ) : (
          <p className="text-[11px] italic text-neutral-400">Belum ditandatangani</p>
        )}
      </div>

      <div className="w-full border-t border-neutral-400 pt-1.5 min-h-[3.25rem]">
        <p className="text-[11px] font-semibold leading-snug text-neutral-900">
          {name || (signed ? title : '')}
        </p>
        <p className="mt-0.5 text-[10px] text-sage-700">
          {signed ? 'Ditandatangani secara digital' : '\u00A0'}
        </p>
      </div>
    </div>
  );
}

/**
 * PermitPrintView: Official printable return permit letter for Tata Usaha
 * with Digital Artificial Sign (QR Code, vector seal, and dynamic signatures for
 * Dokter UKS, Wali Kelas, and Kesiswaan).
 * Uses bounded viewport Flexbox layout (max-h-[90vh] flex flex-col overflow-hidden)
 * with sticky header & footer and scrollable document body.
 * Always rendered in light paper styling via `.force-light`.
 */
export default function PermitPrintView({ permit, onClose, onPrinted }) {
  const lastPermitRef = useRef(permit);
  if (permit) lastPermitRef.current = permit;
  const activePermit = permit || lastPermitRef.current;

  const student = activePermit?.visit?.students;
  const waliProfile = activePermit?.wali_approver || student?.wali_kelas;
  const contactPhone = activePermit?.parent_phone || student?.parent_contact || '';
  const shortCode = activePermit ? `IZN-${activePermit.id.slice(0, 6).toUpperCase()}` : '';
  const digitalHash = activePermit
    ? `SIG-${activePermit.id.replace(/-/g, '').slice(0, 12).toUpperCase()}`
    : '';
  const signedAt = activePermit?.updated_at
    ? new Date(activePermit.updated_at).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const handlePrint = () => {
    window.print();
    onPrinted?.();
  };

  return (
    <AnimatedModal
      open={Boolean(permit)}
      onClose={onClose}
      overlayClassName="print-modal-overlay py-4 print:static print:block print:bg-white print:p-0"
      className="force-light print-modal-panel flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-2xl print:block print:max-h-none print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:shadow-none"
    >
      {activePermit && (
        <>
          {/* Sticky Modal Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-border bg-canvas/70 px-6 py-3.5 print:hidden">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                Pratinjau Cetak Surat Izin · {shortCode}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau"
              className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-surface hover:text-neutral-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Document Body */}
          <div className="print-modal-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-7 print:overflow-visible print:p-0">
            <div
              id="printable-permit-letter"
              className="print-letter-sheet rounded-xl border border-border bg-white p-6 text-neutral-900 sm:p-8 print:rounded-none print:border-0"
            >
              <div className="border-b-2 border-neutral-800 pb-4 text-center">
                <h2 className="font-serif text-xl font-bold tracking-wide">
                  UNIT KESEHATAN SISWA (SehatIn)
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  SURAT KETERANGAN IZIN PULANG SAKIT · NO: {shortCode}
                </p>
              </div>

              <div className="mt-6 space-y-4 text-sm leading-relaxed">
                <p>
                  Berdasarkan pemeriksaan medis dan persetujuan berjenjang (Dokter UKS, Wali Kelas,
                  dan Kesiswaan), dengan ini diberikan izin pulang kepada siswa:
                </p>

                <table className="w-full text-xs">
                  <tbody className="divide-y divide-border/60">
                    <tr>
                      <td className="w-40 py-2 text-neutral-500">Nama Siswa</td>
                      <td className="py-2 font-semibold">: {student?.full_name || ''}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-neutral-500">NIS / Kelas / Kamar</td>
                      <td className="py-2">
                        : {student?.nis || ''} · {student?.class_name || ''} ·{' '}
                        {student?.dorm_room || ''}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 text-neutral-500">Alasan Medis</td>
                      <td className="py-2">: {activePermit.medical_reason}</td>
                    </tr>
                    <tr>
                      <td className="py-2 text-neutral-500">Tanggal Pulang</td>
                      <td className="py-2">
                        : {activePermit.return_date ? formatShortDate(activePermit.return_date) : ''}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 text-neutral-500">Estimasi Kembali</td>
                      <td className="py-2">
                        : {activePermit.est_back_date ? formatShortDate(activePermit.est_back_date) : ''}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 text-neutral-500">Penjemput / Kontak Ortu</td>
                      <td className="py-2">
                        : {activePermit.pickup_person || ''} ({contactPhone})
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 3 Aligned Approver Signatures (Dokter UKS, Wali Kelas, Kesiswaan) */}
              <div className="mt-8 grid grid-cols-3 items-end gap-5 text-center text-xs">
                <SignatureSlot
                  title="Dokter UKS"
                  name={activePermit.doctor?.full_name || 'Dokter Mitra'}
                  signatureUrl={activePermit.doctor?.signature_url}
                  signed={true}
                />
                <SignatureSlot
                  title="Wali Kelas"
                  name={waliProfile?.full_name || 'Wali Kelas'}
                  signatureUrl={waliProfile?.signature_url}
                  signed={Boolean(activePermit.approved_by_wali)}
                />
                <SignatureSlot
                  title="Kesiswaan"
                  name={activePermit.kesiswaan_approver?.full_name || 'Kesiswaan'}
                  signatureUrl={activePermit.kesiswaan_approver?.signature_url}
                  signed={Boolean(activePermit.approved_by_kesiswaan)}
                />
              </div>

              {/* Digital Artificial Sign Verification Block */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sage-200 bg-sage-50/70 px-4 py-3">
                <div className="flex items-center gap-3.5">
                  <DigitalQrMatrix seed={activePermit.id} />
                  <div className="text-[11px] leading-relaxed text-neutral-700">
                    <div className="flex items-center gap-1.5 font-semibold text-sage-800">
                      <ShieldCheck className="h-3.5 w-3.5 text-sage-600" />
                      <span>Tanda Tangan Digital Otomatis (Digital Artificial Sign)</span>
                    </div>
                    <p className="mt-0.5 text-neutral-500">
                      Dokumen ini diterbitkan dan disahkan secara elektronik oleh sistem SehatIn.
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-neutral-600">
                      ID Verifikasi: {digitalHash} · {signedAt} WIB
                    </p>
                  </div>
                </div>

                <DigitalSealStamp />
              </div>

              {(activePermit.tu_printer?.full_name ||
                activePermit.status === 'pending_tu' ||
                activePermit.status === 'approved') && (
                <p className="mt-3 text-right text-[10px] text-neutral-500">
                  Dicetak oleh Tata Usaha: {activePermit.tu_printer?.full_name || 'Petugas TU'} (tanpa tanda tangan)
                </p>
              )}
            </div>
          </div>

          {/* Sticky Modal Footer */}
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-border bg-canvas/70 px-6 py-3.5 print:hidden">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-medium text-neutral-600 transition-colors hover:bg-canvas"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sage-500 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-sage-600"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak Surat (Print)
            </button>
          </div>
        </>
      )}
    </AnimatedModal>
  );
}
