/* Klien Supabase untuk halaman masuk dan portal. Sesi disimpan di sessionStorage (hilang saat tab ditutup),
   bukan localStorage. Ini tampilan; pengamanan data ada di RLS basis data dan Supabase Auth. */
(() => {
  const C = window.AKLAP_CONFIG || {};
  const siap = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(C.supabaseUrl || '') && /^(sb_publishable_|eyJ)/.test(C.supabaseKey || '');
  window.AKLAP_SIAP = siap;
  if (!siap || !window.supabase || !window.supabase.createClient) { window.akSupabase = null; return; }
  /* Kunci lama berbentuk JWT: hanya peran anon yang boleh. service_role di frontend berarti RLS dilewati. */
  const peranJwt = (k) => { try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; } catch (e) { return null; } };
  if (/^sb_secret_/.test(C.supabaseKey) || (/^eyJ/.test(C.supabaseKey) && peranJwt(C.supabaseKey) !== 'anon')) { window.akSupabase = null; window.AKLAP_SIAP = false; console.error('Kunci rahasia tidak boleh dipakai di frontend.'); return; }
  const simpan = (() => { try { const s = window.sessionStorage; s.setItem('ak-uji', '1'); s.removeItem('ak-uji'); return s; } catch (e) { return undefined; } })();
  window.akSupabase = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, {
    auth: { storage: simpan, storageKey: 'aklapedia-sesi', persistSession: !!simpan, autoRefreshToken: true, detectSessionInUrl: false }
  });
})();
