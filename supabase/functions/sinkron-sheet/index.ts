// Edge Function "sinkron-sheet": meneruskan isian tindak lanjut baru ke Google Sheet lewat Apps Script.
//
// Dipanggil oleh Database Webhook (INSERT pada public.tindak_lanjut) dengan header x-aklap-webhook berisi WEBHOOK_SECRET.
// Body {"type":"ULANG"} mengirim ulang paling banyak 50 baris yang belum tersinkron (sinkron_sheet_at kosong).
//
// Rahasia (Supabase Dashboard > Edge Functions > Secrets), tidak pernah di repositori atau frontend:
//   WEBHOOK_SECRET     acak panjang, sama dengan header di Database Webhook
//   APPS_SCRIPT_URL    URL /exec aplikasi web Apps Script
//   APPS_SCRIPT_TOKEN  sama dengan Script Property AKLAP_TOKEN di Apps Script
// SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY disediakan otomatis oleh Supabase untuk Edge Function.
// Deploy: supabase functions deploy sinkron-sheet --no-verify-jwt   (keamanan lewat WEBHOOK_SECRET; lihat docs/APPS-SCRIPT.md)
// Status: ditulis dan diperiksa tipenya secara manual, BELUM diuji terhadap Supabase atau Apps Script sungguhan.

const env = (k: string) => Deno.env.get(k) ?? "";
const URL_SB = env("SUPABASE_URL");
const KUNCI = env("SUPABASE_SERVICE_ROLE_KEY");
const H = { apikey: KUNCI, Authorization: `Bearer ${KUNCI}`, "Content-Type": "application/json" };

const samaPersis = (a: string, b: string) => {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let beda = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) beda |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return beda === 0 && x.length > 0;
};
const balas = (status: number, isi: unknown) => new Response(JSON.stringify(isi), { status, headers: { "Content-Type": "application/json" } });

type Baris = { id: number; user_id: string; id_baris: string; kode_satker: string; posisi_data: string; dokumen: string | null; uraian: string | null;
  nilai: number | null; catatan_penelaah: string | null; status: string; penjelasan: string; created_at: string; sinkron_sheet_at: string | null };

async function rest(jalur: string, init: RequestInit = {}) {
  const r = await fetch(`${URL_SB}/rest/v1/${jalur}`, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  if (!r.ok) throw new Error(`REST ${r.status}`);
  return r.status === 204 ? null : r.json();
}

async function kirim(b: Baris) {
  const [satker] = await rest(`satker?select=nama_satker,wilayah&kode_satker=eq.${encodeURIComponent(b.kode_satker)}`);
  const [prof] = await rest(`profiles?select=email&id=eq.${encodeURIComponent(b.user_id)}`);
  const r = await fetch(env("APPS_SCRIPT_URL"), {
    method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      versi: 2, token: env("APPS_SCRIPT_TOKEN"), id: b.id, waktu: b.created_at, kode_satker: b.kode_satker,
      nama_satker: satker?.nama_satker ?? "", wilayah: satker?.wilayah ?? "", id_baris: b.id_baris, dokumen: b.dokumen ?? "",
      uraian: b.uraian ?? "", nilai: b.nilai, catatan: b.catatan_penelaah ?? "", status: b.status, penjelasan: b.penjelasan,
      email: prof?.email ?? "", posisi_data: b.posisi_data
    })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw new Error("Apps Script menolak: " + (j.pesan ?? r.status));
  await rest(`tindak_lanjut?id=eq.${b.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ sinkron_sheet_at: new Date().toISOString() }) });
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return balas(405, { ok: false });
  if (!samaPersis(req.headers.get("x-aklap-webhook") ?? "", env("WEBHOOK_SECRET"))) return balas(401, { ok: false });
  if (!URL_SB || !KUNCI || !env("APPS_SCRIPT_URL") || !env("APPS_SCRIPT_TOKEN")) return balas(500, { ok: false, pesan: "Rahasia belum lengkap" });
  let isi: { type?: string; table?: string; record?: { id?: number } } = {};
  try { isi = await req.json(); } catch { return balas(400, { ok: false }); }
  const ids: number[] = [];
  if (isi.type === "ULANG") {
    const r: { id: number }[] = await rest("tindak_lanjut?select=id&sinkron_sheet_at=is.null&order=id.asc&limit=50");
    ids.push(...r.map((x) => x.id));
  } else if (isi.type === "INSERT" && isi.table === "tindak_lanjut" && Number.isInteger(isi.record?.id)) {
    ids.push(isi.record!.id!);
  } else return balas(400, { ok: false });
  let berhasil = 0;
  const gagal: number[] = [];
  for (const id of ids) {
    // Baris dibaca ulang dari basis data; isi webhook hanya dipakai sebagai id.
    const [b]: Baris[] = await rest(`tindak_lanjut?select=*&id=eq.${id}`);
    if (!b || b.sinkron_sheet_at) continue;
    try { await kirim(b); berhasil++; } catch (e) { gagal.push(id); console.error("sinkron gagal", id, String(e)); }
  }
  return balas(gagal.length ? 502 : 200, { ok: !gagal.length, berhasil, gagal });
});
