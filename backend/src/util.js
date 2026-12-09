const { HttpError } = require('./auth');

/** Bungkus handler async agar error diteruskan ke middleware error. */
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function id(v, name = 'id') {
  const n = parseInt(v, 10);
  if (!Number.isFinite(n) || n <= 0) throw new HttpError(400, `${name} tidak valid`);
  return n;
}

function optId(v) {
  if (v === null || v === undefined || v === '' || v === 'null') return null;
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function str(v, { max = 10000, required = false, name = 'field' } = {}) {
  if (v === null || v === undefined) {
    if (required) throw new HttpError(400, `${name} wajib diisi`);
    return null;
  }
  const s = String(v).trim();
  if (required && !s) throw new HttpError(400, `${name} wajib diisi`);
  return s.slice(0, max);
}

function oneOf(v, list, def) {
  return list.includes(v) ? v : def;
}

function bool(v) {
  return v === true || v === 'true' || v === 1 || v === '1';
}

function forbid(msg = 'Anda tidak memiliki akses untuk tindakan ini') {
  throw new HttpError(403, msg);
}

function notFound(msg = 'Data tidak ditemukan') {
  throw new HttpError(404, msg);
}

function bad(msg) {
  throw new HttpError(400, msg);
}

/**
 * Lampiran inject hanya boleh menunjuk ke file unggahan internal atau alamat http(s).
 * Mencegah URL seperti "javascript:" (mis. dari skenario impor) dijalankan di browser peserta.
 */
function cleanAttachments(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((a) => a && typeof a.url === 'string' && (/^\/api\/uploads\/[a-f0-9]{32}\.[a-z0-9]{2,5}$/.test(a.url) || /^https?:\/\//i.test(a.url)))
    .slice(0, 10)
    .map((a) => ({ name: String(a.name || 'Lampiran').slice(0, 200), url: a.url, mime: String(a.mime || '').slice(0, 100), size: Number(a.size) || null }));
}

module.exports = { ah, id, optId, str, oneOf, bool, forbid, notFound, bad, HttpError, cleanAttachments };
