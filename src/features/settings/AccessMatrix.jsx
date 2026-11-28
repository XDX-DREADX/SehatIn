import { Check, Minus } from 'lucide-react';

const MATRIX_ROWS = [
  {
    feature: 'Dashboard & Analitik',
    admin: true,
    doctor: true,
    kesiswaan: true,
    wali: false,
    tu: false,
  },
  {
    feature: 'Kelola Kunjungan Santri (Data Pasien)',
    admin: true,
    doctor: true,
    kesiswaan: false,
    wali: false,
    tu: false,
  },
  {
    feature: 'Ubah Stok & Tambah Obat (Data Obat)',
    admin: true,
    doctor: true,
    kesiswaan: false,
    wali: false,
    tu: false,
  },
  {
    feature: 'Live Chat & Open Question',
    admin: true,
    doctor: true,
    kesiswaan: false,
    wali: false,
    tu: false,
  },
  {
    feature: 'End Summary & Tutup Sesi Konsultasi',
    admin: false,
    doctor: true,
    kesiswaan: false,
    wali: false,
    tu: false,
  },
  {
    feature: 'Ajukan Izin Pulang (Tahap 1)',
    admin: false,
    doctor: true,
    kesiswaan: false,
    wali: false,
    tu: false,
  },
  {
    feature: 'Persetujuan Wali Kelas (Tahap 2 - Tautan)',
    admin: false,
    doctor: false,
    kesiswaan: false,
    wali: true,
    tu: false,
  },
  {
    feature: 'Persetujuan Kesiswaan (Tahap 3)',
    admin: false,
    doctor: false,
    kesiswaan: true,
    wali: false,
    tu: false,
  },
  {
    feature: 'Cetak Surat Izin TU (Tahap 4 - Tautan)',
    admin: false,
    doctor: false,
    kesiswaan: false,
    wali: false,
    tu: true,
  },
];

function CellIcon({ allowed }) {
  return allowed ? (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-status-online-bg text-status-online">
      <Check className="h-3 w-3" />
    </span>
  ) : (
    <Minus className="mx-auto h-3.5 w-3.5 text-neutral-300" />
  );
}

export default function AccessMatrix() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
      <h2 className="font-serif text-lg font-semibold text-neutral-900">
        Matriks Hak Akses (RBAC)
      </h2>
      <p className="mt-1 text-xs text-neutral-500">
        Ringkasan wewenang setiap peran pada sistem SehatIn.
      </p>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              <th className="pb-3 pr-4">Fitur / Aksi</th>
              <th className="px-2 pb-3 text-center">Admin UKS</th>
              <th className="px-2 pb-3 text-center">Dokter</th>
              <th className="px-2 pb-3 text-center">Kesiswaan</th>
              <th className="px-2 pb-3 text-center">Wali Kelas</th>
              <th className="pl-2 pb-3 text-center">Tata Usaha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {MATRIX_ROWS.map((row) => (
              <tr key={row.feature}>
                <td className="py-3 pr-4 font-medium text-neutral-800">{row.feature}</td>
                <td className="px-2 py-3 text-center"><CellIcon allowed={row.admin} /></td>
                <td className="px-2 py-3 text-center"><CellIcon allowed={row.doctor} /></td>
                <td className="px-2 py-3 text-center"><CellIcon allowed={row.kesiswaan} /></td>
                <td className="px-2 py-3 text-center"><CellIcon allowed={row.wali} /></td>
                <td className="pl-2 py-3 text-center"><CellIcon allowed={row.tu} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
