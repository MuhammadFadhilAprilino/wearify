const STORE_TIMEZONE_OFFSET = '+07:00';

// Menghasilkan ekspresi SQL untuk waktu toko saat ini agar tidak mengikuti timezone default MySQL/host.
export function currentStoreDateTimeSql() {
  return `DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR)`;
}

// Mengubah angka menjadi string dua digit untuk format tanggal dan waktu.
function pad(value) {
  return String(value).padStart(2, '0');
}

// Mengubah Date JavaScript menjadi format DATETIME MySQL tanpa suffix timezone.
function formatDateObject(value) {
  return [
    value.getFullYear(),
    pad(value.getMonth() + 1),
    pad(value.getDate()),
  ].join('-') + ` ${[
    pad(value.getHours()),
    pad(value.getMinutes()),
    pad(value.getSeconds()),
  ].join(':')}`;
}

// Menormalkan nilai tanggal database menjadi string lokal agar frontend tidak menggeser jam lagi.
export function formatDatabaseDateTime(value) {
  if (!value) return value;
  if (value instanceof Date) return formatDateObject(value);
  return String(value).replace('T', ' ').replace(/\.\d+Z?$/, '').replace(/Z$/, '');
}

// Menyediakan offset toko untuk konfigurasi atau debugging timezone.
export function getStoreTimezoneOffset() {
  return STORE_TIMEZONE_OFFSET;
}
