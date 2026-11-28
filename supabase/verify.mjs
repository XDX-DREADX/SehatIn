// Verifikasi koneksi web ↔ Supabase: node supabase/verify.mjs
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])
);

const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

const anon = await sb.from('doctors').select('profile_id, is_online, profiles(full_name)');
console.log(`[anon] doctors: ${anon.data?.length ?? 0} baris`, anon.error ?? '');
anon.data?.forEach((d) => console.log(`   - ${d.profiles?.full_name ?? '(profil tidak terbaca)'} ${d.is_online ? '● online' : '○ offline'}`));

const { data, error } = await sb.auth.signInWithPassword({
  email: 'admin.uks@smancmbbs.sch.id',
  password: 'TanyaKepsek',
});
console.log('[auth] login admin.uks:', error ? `GAGAL — ${error.message}` : `OK (${data.user.id})`);

if (!error) {
  for (const t of ['profiles', 'medicines', 'students', 'visits']) {
    const r = await sb.from(t).select('*', { count: 'exact', head: true });
    console.log(`[authed] ${t}: ${r.count ?? 0} baris`, r.error ?? '');
  }
  for (const b of ['chat-attachments', 'avatars']) {
    const { error: bErr } = await sb.storage.from(b).list('', { limit: 1 });
    console.log(`[storage] bucket ${b}: ${bErr ? `GAGAL (${bErr.message})` : 'OK (tersedia)'}`);
  }
  const { data: stats, error: sErr } = await sb.rpc('get_public_stats');
  console.log('[rpc] get_public_stats:', sErr ? `belum tersedia (${sErr.message})` : JSON.stringify(stats));
  await sb.auth.signOut();
}
