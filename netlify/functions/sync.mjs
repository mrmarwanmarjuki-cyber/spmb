import { createHash, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { JWT } from 'google-auth-library';
import { aggregate } from '../lib/aggregate.mjs';

const hash = (s) => createHash('sha256').update(s).digest();

async function ambilBaris(env) {
  // Mode 1 (disarankan bila key service account diblokir): Google Apps Script
  if (env.APPS_SCRIPT_URL) {
    const res = await fetch(`${env.APPS_SCRIPT_URL}?token=${encodeURIComponent(env.APPS_SCRIPT_TOKEN || '')}`);
    const teks = await res.text();
    let j; try { j = JSON.parse(teks); } catch { throw new Error('Apps Script tidak mengembalikan JSON (akses deployment belum "Siapa saja" atau URL salah)'); }
    if (!j.values) throw new Error(`Apps Script menolak: ${j.error || res.status}`);
    return j.values;
  }
  // Mode 2: service account
  const auth = new JWT({
    email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: (env.GOOGLE_PRIVATE_KEY || (() => { throw new Error('APPS_SCRIPT_URL belum terisi di Netlify (atau belum redeploy)'); })()).replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  const range = encodeURIComponent(env.SHEET_RANGE || 'Form Responses 1');
  const { data } = await auth.request({ url: `https://sheets.googleapis.com/v4/spreadsheets/${env.SHEET_ID}/values/${range}` });
  return data.values;
}

export default async (req) => {
  const env = process.env;
  const kirim = req.headers.get('x-admin-password') || '';
  if (!env.ADMIN_PASSWORD || !timingSafeEqual(hash(kirim), hash(encodeURIComponent(env.ADMIN_PASSWORD))))
    return Response.json({ error: 'Kata sandi admin salah' }, { status: 401 });
  try {
    const ringkasan = { ...aggregate(await ambilBaris(env)), disinkron: new Date().toISOString() };
    await getStore('ppdb').setJSON('ringkasan', ringkasan);
    return Response.json(ringkasan);
  } catch (e) {
    console.error(e.message);
    // Aman ditampilkan: hanya admin yang lolos kata sandi yang bisa sampai di sini
    return Response.json({ error: `Sinkronisasi gagal: ${e.message}` }, { status: 500 });
  }
};
export const config = { path: '/api/sync', method: 'POST', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
