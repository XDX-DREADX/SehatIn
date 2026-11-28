/**
 * Validate the login form fields.
 * Returns an object { field: errorMessage } or empty object if valid.
 */
export function validateLogin(nipUsername, password) {
  const errors = {};
  if (!nipUsername || nipUsername.trim().length === 0) {
    errors.nipUsername = 'NIP / Username wajib diisi.';
  }
  if (!password || password.length < 6) {
    errors.password = 'Kata sandi minimal 6 karakter.';
  }
  return errors;
}

/**
 * Validate the End Summary Modal fields (doctor closing a consultation).
 * Maps to consultations.summary_meds and consultations.summary_treatment.
 */
export function validateEndSummary(summaryMeds, summaryTreatment) {
  const errors = {};
  if (!summaryMeds || summaryMeds.trim().length === 0) {
    errors.summaryMeds = 'Saran pemberian obat wajib diisi.';
  }
  if (!summaryTreatment || summaryTreatment.trim().length === 0) {
    errors.summaryTreatment = 'Saran perlakuan wajib diisi.';
  }
  return errors;
}

/**
 * Validate visit creation form.
 * Maps to visits table columns.
 */
export function validateVisitForm(data) {
  const errors = {};
  if (!data.student_id) errors.student_id = 'Santri wajib dipilih.';
  if (!data.symptoms?.trim()) errors.symptoms = 'Gejala / keluhan wajib diisi.';
  return errors;
}

/**
 * Validate the return permit creation form.
 * Maps to return_permits table columns.
 */
export function validatePermitForm(data) {
  const errors = {};
  if (!data.visit_id) errors.visit_id = 'Kunjungan pasien wajib dipilih.';
  if (!data.medical_reason?.trim()) errors.medical_reason = 'Alasan medis wajib diisi.';
  if (!data.return_date) errors.return_date = 'Tanggal pulang wajib dipilih.';
  if (!data.pickup_person?.trim()) errors.pickup_person = 'Nama penjemput wajib diisi.';
  if (!data.parent_phone?.trim()) errors.parent_phone = 'Nomor telepon orang tua / wali wajib diisi.';
  return errors;
}
