// Klien Supabase tiruan untuk uji tampilan. Auth ditiru di memori (kode OTP ke "kotak keluar"), tetapi setiap
// query data dijalankan di PostgreSQL uji (PGlite) dengan migration dan RLS Aklapedia yang sebenarnya, sebagai peran authenticated.
const id = (s) => '"' + String(s).replace(/"/g, '""') + '"';

export function buatPalsu(S, opsi = {}) {
  // Akun, password, dan kode dibagi semua klien (seperti server Auth); sesi dan pendengar milik satu klien (satu tab).
  S.authPalsu ||= { kotak: [], pw: new Map(), kode: new Map() };
  const st = { ...S.authPalsu, sesi: null, cb: [], minPw: opsi.minPw || 8 };
  const err = (message, status = 400) => ({ message, status });
  const kodeBaru = () => String(Math.floor(100000 + Math.random() * 900000));
  const userDari = async (email) => (await S.db.query('select id, email from auth.users where email = $1', [email])).rows[0];
  const sebagai = (fn) => S.sebagai(st.sesi ? { id: st.sesi.uid, sid: st.sesi.sid } : null, fn);
  const jalan = async (fn) => { try { return { data: await sebagai(fn), error: null }; } catch (e) { return { data: null, error: err(e.message, 403) }; } };

  class Query {
    constructor(t) { this.t = t; this.w = []; this.p = []; this.o = ''; this.l = ''; this.cols = '*'; this.ins = null; this.hapus = false; }
    select(c, o = {}) { if (this.ins) { this.balik = c; return this; } this.cols = c.split(',').map((x) => id(x.trim())).join(', '); this.hitung = o.count === 'exact' && o.head; return this; }
    in(c, vs) { const a = vs.map((v) => { this.p.push(v); return '$' + this.p.length; }); this.w.push(`${id(c)} in (${a.join(', ') || 'null'})`); return this; }
    single() { this.satu = true; return this; }
    eq(c, v) { this.p.push(v); this.w.push(`${id(c)} = $${this.p.length}`); return this; }
    is(c, v) { this.w.push(`${id(c)} is ${v === null ? 'null' : v ? 'true' : 'false'}`); return this; }
    order(c, o = {}) { this.o = ` order by ${id(c)} ${o.ascending === false ? 'desc' : 'asc'}`; return this; }
    range(a, b) { this.l = ` limit ${b - a + 1} offset ${a}`; return this; }
    limit(n) { this.l = ` limit ${n}`; return this; }
    insert(obj) { this.ins = obj; return this; }
    delete() { this.hapus = true; return this; }
    update(obj) { this.upd = obj; return this; }
    then(ok, no) { return this.run().then(ok, no); }
    async run() {
      if (this.hapus) {
        if (!this.w.length) return { data: null, error: err('DELETE requires a WHERE clause', 400) };
        return jalan((tx) => tx.query(`delete from public.${id(this.t)} where ${this.w.join(' and ')}`, this.p).then(() => null));
      }
      if (this.upd) {
        if (!this.w.length) return { data: null, error: err('UPDATE requires a WHERE clause', 400) };
        const k = Object.keys(this.upd), n = this.p.length;
        return jalan((tx) => tx.query(`update public.${id(this.t)} set ${k.map((x, i) => `${id(x)} = $${n + i + 1}`).join(', ')} where ${this.w.join(' and ')}`, [...this.p, ...k.map((x) => this.upd[x])]).then(() => null));
      }
      if (this.ins) {
        // Satu objek atau larik objek; kolom larik dan objek dikirim sebagai parameter apa adanya (pg mengubah larik JS menjadi array PostgreSQL, objek ke JSON).
        const daftar = Array.isArray(this.ins) ? this.ins : [this.ins], k = [...new Set(daftar.flatMap((o) => Object.keys(o)))], p = [];
        const nilai = daftar.map((o) => '(' + k.map((x) => { const v = o[x] === undefined ? null : o[x]; p.push(v !== null && typeof v === 'object' && !Array.isArray(v) ? JSON.stringify(v) : v); return '$' + p.length; }).join(', ') + ')').join(', ');
        const balik = this.balik ? ' returning ' + this.balik.split(',').map((x) => id(x.trim())).join(', ') : '';
        const r = await jalan((tx) => tx.query(`insert into public.${id(this.t)} (${k.map(id).join(', ')}) values ${nilai}${balik}`, p).then((x) => (balik ? x.rows : null)));
        if (r.error || !balik) return r;
        return { data: this.satu ? r.data[0] : r.data, error: null };
      }
      if (this.hitung) {
        const r = await jalan(async (tx) => (await tx.query(`select count(*)::int n from public.${id(this.t)}${this.w.length ? ' where ' + this.w.join(' and ') : ''}`, this.p)).rows[0].n);
        return { data: null, count: r.data, error: r.error };
      }
      return jalan(async (tx) => (await tx.query(`select ${this.cols} from public.${id(this.t)}${this.w.length ? ' where ' + this.w.join(' and ') : ''}${this.o}${this.l}`, this.p)).rows.map((r) => {
        for (const [k, v] of Object.entries(r)) if (v instanceof Date) r[k] = v.toISOString().slice(0, 10);
        return r;
      }));
    }
  }

  const auth = {
    async getUser() { if (!st.sesi) return { data: { user: null }, error: err('no session', 401) }; return { data: { user: { id: st.sesi.uid, email: st.sesi.email } }, error: null }; },
    async signInWithPassword({ email, password }) {
      const u = await userDari(String(email).toLowerCase());
      if (!u || st.pw.get(u.id) !== password) return { data: {}, error: err('Invalid login credentials', 400) };
      st.sesi = { uid: u.id, email: u.email, sid: await S.sesi(u.id) }; return { data: {}, error: null };
    },
    async signInWithOtp({ email, options = {} }) {
      email = String(email).trim().toLowerCase();
      const h = (await S.db.query('select public.hook_before_user_created($1::jsonb) r', [JSON.stringify({ user: { email } })])).rows[0].r;
      if (h.error) return { data: {}, error: err(h.error.message, 403) };
      let u = await userDari(email);
      if (!u) { if (!options.shouldCreateUser) return { data: {}, error: err('Signups not allowed for otp', 422) }; await S.daftar(email); u = await userDari(email); }
      const k = kodeBaru(); st.kode.set(email, { k, tipe: 'email' }); st.kotak.push({ ke: email, kode: k, jenis: 'otp' });
      return { data: {}, error: null };
    },
    async resetPasswordForEmail(email) {
      email = String(email).trim().toLowerCase();
      const u = await userDari(email);
      if (u) { const k = kodeBaru(); st.kode.set(email, { k, tipe: 'recovery' }); st.kotak.push({ ke: email, kode: k, jenis: 'recovery' }); }
      return { data: {}, error: null };
    },
    async verifyOtp({ email, token, type }) {
      const c = st.kode.get(email);
      if (!c || c.k !== token || c.tipe !== type) return { data: {}, error: err('Token has expired or is invalid', 403) };
      st.kode.delete(email);
      const u = await userDari(email);
      st.sesi = { uid: u.id, email, sid: await S.sesi(u.id) }; return { data: {}, error: null };
    },
    async updateUser({ password }) {
      if (!st.sesi) return { data: {}, error: err('Auth session missing!', 401) };
      if ([...password].length < st.minPw) return { data: {}, error: err(`Password should be at least ${st.minPw} characters.`, 422) };
      st.pw.set(st.sesi.uid, password); await S.setPassword(st.sesi.uid); return { data: {}, error: null };
    },
    async signOut({ scope = 'global' } = {}) {
      if (st.sesi) {
        if (scope === 'global') await S.db.query('delete from auth.sessions where user_id = $1', [st.sesi.uid]);
        else await S.db.query('delete from auth.sessions where id = $1', [st.sesi.sid]);
      }
      st.sesi = null; st.cb.forEach((f) => f('SIGNED_OUT', null)); return { error: null };
    },
    onAuthStateChange(f) { st.cb.push(f); return { data: { subscription: { unsubscribe() {} } } }; }
  };
  const klien = {
    auth,
    from: (t) => new Query(t),
    async rpc(nama, args = {}) {
      const k = Object.keys(args);
      const r = await jalan(async (tx) => (await tx.query(`select * from public.${id(nama)}(${k.map((x, i) => `${id(x)} => $${i + 1}`).join(', ')})`, k.map((x) => args[x]))).rows);
      if (r.error) return r;
      // Fungsi skalar (mis. jsonb) dikembalikan sebagai nilainya, seperti PostgREST.
      if (r.data.length === 1 && Object.keys(r.data[0]).length === 1 && nama in r.data[0]) return { data: r.data[0][nama], error: null };
      if (nama === 'status_akun' || nama === 'atur_status_akun') return { data: r.data[0] ? r.data[0][nama] : null, error: null };
      return r;
    }
  };
  return { klien, st };
}
