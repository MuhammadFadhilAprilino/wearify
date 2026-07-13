export function generateCode(prefix, total, date = new Date()) {
  return `${prefix}/${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(Number(total) + 1).padStart(4, '0')}`;
}
