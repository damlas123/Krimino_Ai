"use client";
import { useState, useEffect } from "react";

// ─── TYPES ───────────────────────────────────────────────────────────────────
type Olay = {
  id: number;
  olay_turu: string;
  aciklama: string;
  konum: string;
  tarih_saat: string;
  oncelik_seviyesi: string;
};
type Supheli = { id: number; ad: string; soyad: string; tc_no?: string; sabika_kaydi?: string; fail_skoru?: number; olayId: number };
type Tanik    = { id: number; ad: string; ifade: string; olayId: number };
type Kanit    = { id: number; kanit_turu: string; aciklama: string; dosya_yolu?: string; olayId: number };

type Tab = "vaka" | "supheli" | "tanik" | "kanit";

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const PRIORITY_STYLE: Record<string, string> = {
  Yüksek: "bg-red-500/15 text-red-400 border-red-500/30",
  Orta:   "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Düşük:  "bg-slate-500/15 text-slate-400 border-slate-500/30",
};

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function Home() {
  const [tab, setTab] = useState<Tab>("vaka");
  const [olaylar,    setOlaylar]    = useState<Olay[]>([]);
  const [supheliler, setSupheliler] = useState<Supheli[]>([]);
  const [taniklar,   setTaniklar]   = useState<Tanik[]>([]);
  const [kanitlar,   setKanitlar]   = useState<Kanit[]>([]);
  const [loading,    setLoading]    = useState(false);
  const [msg,        setMsg]        = useState("");

  // form states
  const [vakаForm,     setVakaForm]     = useState({ olay_turu: "", konum: "", oncelik_seviyesi: "Orta", aciklama: "" });
  const [supheliForm,  setSupheliForm]  = useState({ ad: "", soyad: "", tc_no: "", sabika_kaydi: "", olayId: "" });
  const [tanikForm,    setTanikForm]    = useState({ ad: "", ifade: "", olayId: "" });
  const [kanitForm,    setKanitForm]    = useState({ kanit_turu: "", aciklama: "", dosya_yolu: "", olayId: "" });

  const fetchAll = async () => {
    const [o, s, t, k] = await Promise.all([
      fetch("/api/olaylar").then(r => r.json()),
      fetch("/api/supheliler").then(r => r.json()),
      fetch("/api/taniklar").then(r => r.json()),
      fetch("/api/kanitlar").then(r => r.json()),
    ]);
    setOlaylar(o);
    setSupheliler(s);
    setTaniklar(t);
    setKanitlar(k);
  };

  useEffect(() => { fetchAll(); }, []);

  const notify = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };

  const submit = async (url: string, body: Record<string, string>) => {
  const bosAlanlar = Object.entries(body).filter(([key, val]) =>
    !["dosya_yolu", "tc_no", "cinsiyet", "iletisim_bilgisi", "aciklama", "rol"].includes(key) && !val
  );
  if (bosAlanlar.length > 0) {
    notify("⚠ Zorunlu alanları doldurun");
    return;
  }
  setLoading(true);
  await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  await fetchAll();
  setLoading(false);
  notify("✔ Kayıt eklendi");
};

  const deleteRecord = async (url: string) => {
    await fetch(url, { method: "DELETE" });
    await fetchAll();
    notify("🗑 Silindi");
  };

  // ── TABS CONFIG ──
  const TABS: { id: Tab; label: string; icon: string; count: number }[] = [
    { id: "vaka",    label: "Vakalar",    icon: "⚠",  count: olaylar.length    },
    { id: "supheli", label: "Şüpheliler", icon: "👤", count: supheliler.length },
    { id: "tanik",   label: "Tanıklar",   icon: "👁", count: taniklar.length   },
    { id: "kanit",   label: "Kanıtlar",   icon: "🔍", count: kanitlar.length   },
  ];

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100 font-sans" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
      {/* scanline overlay */}
      <div className="pointer-events-none fixed inset-0 z-50" style={{
        backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.08) 2px,rgba(0,0,0,.08) 4px)",
      }} />

      {/* ── HEADER ── */}
      <header className="border-b border-slate-800/80 px-8 py-5 flex items-center justify-between backdrop-blur-sm sticky top-0 z-40 bg-[#060b14]/90">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center font-black text-slate-900 text-sm">K</div>
          <div>
            <h1 className="text-lg font-black tracking-[0.15em] uppercase text-white">KRİMİNO<span className="text-amber-500">AI</span></h1>
            <p className="text-[9px] text-slate-600 tracking-[0.3em] uppercase">Suç Analiz Platformu v2.0</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {msg && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-4 py-2 rounded-lg animate-pulse">
              {msg}
            </div>
          )}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-slate-500 tracking-widest uppercase">Sistem Aktif</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 py-8">

        {/* ── STATS ROW ── */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {TABS.map(t => (
            <div key={t.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
              <div className="text-2xl mb-1">{t.icon}</div>
              <div className="text-3xl font-black text-white">{t.count}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">{t.label}</div>
            </div>
          ))}
        </div>

        {/* ── TAB NAV ── */}
        <div className="flex gap-1 mb-6 bg-slate-900/50 p-1 rounded-2xl border border-slate-800 w-fit">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                tab === t.id
                  ? "bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/20"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">

          {/* ── FORM PANEL ── */}
          <div className="lg:col-span-2">
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sticky top-28">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-6">
                ✚ {tab === "vaka" ? "Yeni Vaka" : tab === "supheli" ? "Şüpheli Ekle" : tab === "tanik" ? "Tanık Ekle" : "Kanıt Ekle"}
              </h2>

              {/* VAKA FORMU */}
              {tab === "vaka" && (
                <div className="space-y-3">
                  <Input placeholder="Olay Türü (Soygun, Cinayet...)" value={vakаForm.olay_turu} onChange={v => setVakaForm(f => ({...f, olay_turu: v}))} />
                  <Input placeholder="Konum" value={vakаForm.konum} onChange={v => setVakaForm(f => ({...f, konum: v}))} />
                  <Textarea placeholder="Açıklama" value={vakаForm.aciklama} onChange={v => setVakaForm(f => ({...f, aciklama: v}))} />
                  <Select value={vakаForm.oncelik_seviyesi} onChange={v => setVakaForm(f => ({...f, oncelik_seviyesi: v}))} options={["Düşük","Orta","Yüksek"]} />
                  <SubmitBtn loading={loading} onClick={() => submit("/api/olaylar", vakаForm)} />
                </div>
              )}

              {/* ŞÜPHELİ FORMU */}
              {tab === "supheli" && (
                <div className="space-y-3">
                  <OlaySelect olaylar={olaylar} value={supheliForm.olayId} onChange={v => setSupheliForm(f => ({...f, olayId: v}))} />
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="Ad" value={supheliForm.ad} onChange={v => setSupheliForm(f => ({...f, ad: v}))} />
                    <Input placeholder="Soyad" value={supheliForm.soyad} onChange={v => setSupheliForm(f => ({...f, soyad: v}))} />
                  </div>
                  <Input placeholder="TC No (opsiyonel)" value={supheliForm.tc_no} onChange={v => setSupheliForm(f => ({...f, tc_no: v}))} />
                  <Textarea placeholder="Sabıka Kaydı" value={supheliForm.sabika_kaydi} onChange={v => setSupheliForm(f => ({...f, sabika_kaydi: v}))} />
                  <SubmitBtn loading={loading} onClick={() => submit("/api/supheliler", supheliForm)} />
                </div>
              )}

              {/* TANIK FORMU */}
              {tab === "tanik" && (
                <div className="space-y-3">
                  <OlaySelect olaylar={olaylar} value={tanikForm.olayId} onChange={v => setTanikForm(f => ({...f, olayId: v}))} />
                  <Input placeholder="Tanık Adı" value={tanikForm.ad} onChange={v => setTanikForm(f => ({...f, ad: v}))} />
                  <Textarea placeholder="İfade" value={tanikForm.ifade} onChange={v => setTanikForm(f => ({...f, ifade: v}))} rows={5} />
                  <SubmitBtn loading={loading} onClick={() => submit("/api/taniklar", tanikForm)} />
                </div>
              )}

              {/* KANIT FORMU */}
              {tab === "kanit" && (
                <div className="space-y-3">
                  <OlaySelect olaylar={olaylar} value={kanitForm.olayId} onChange={v => setKanitForm(f => ({...f, olayId: v}))} />
                  <Input placeholder="Kanıt Türü (Parmak izi, Video...)" value={kanitForm.kanit_turu} onChange={v => setKanitForm(f => ({...f, kanit_turu: v}))} />
                  <Textarea placeholder="Açıklama" value={kanitForm.aciklama} onChange={v => setKanitForm(f => ({...f, aciklama: v}))} />
                  <Input placeholder="Dosya Yolu (opsiyonel)" value={kanitForm.dosya_yolu} onChange={v => setKanitForm(f => ({...f, dosya_yolu: v}))} />
                  <SubmitBtn loading={loading} onClick={() => submit("/api/kanitlar", kanitForm)} />
                </div>
              )}
            </div>
          </div>

          {/* ── LIST PANEL ── */}
          <div className="lg:col-span-3 space-y-3">

            {/* VAKA LİSTESİ */}
            {tab === "vaka" && olaylar.map(o => (
              <div key={o.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/30 transition-all group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-[10px] font-black text-amber-500 font-mono">#{o.id}</span>
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${PRIORITY_STYLE[o.oncelik_seviyesi] || PRIORITY_STYLE["Düşük"]}`}>
                        {o.oncelik_seviyesi}
                      </span>
                    </div>
                    <p className="font-black text-white text-sm">{o.olay_turu}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{o.konum}</p>
                    {o.aciklama && <p className="text-xs text-slate-600 mt-1 line-clamp-2">{o.aciklama}</p>}
                    <p className="text-[9px] text-slate-700 mt-2 font-mono">{new Date(o.tarih_saat).toLocaleString("tr-TR")}</p>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a
                      href={`/records/analiz/${o.id}`}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-900 text-[10px] font-black px-3 py-2 rounded-lg transition-all whitespace-nowrap"
                    >
                      ANALİZ ET 🤖
                    </a>
                    <button
                      onClick={() => deleteRecord(`/api/olaylar/${o.id}`)}
                      className="bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black px-3 py-2 rounded-lg transition-all"
                    >
                      SİL
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* ŞÜPHELİ LİSTESİ */}
            {tab === "supheli" && supheliler.map(s => (
              <div key={s.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-red-500/20 transition-all group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 font-black text-sm">
                      {s.ad[0]}{s.soyad[0]}
                    </div>
                    <div>
                      <p className="font-black text-white">{s.ad} {s.soyad}</p>
                      <p className="text-[10px] text-slate-500 font-mono">TC: {s.tc_no || "—"} · Vaka #{s.olayId}</p>
                      {s.sabika_kaydi && <p className="text-[10px] text-red-400 mt-0.5">⚠ {s.sabika_kaydi}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {s.fail_skoru != null && (
                      <div className="text-right">
                        <div className="text-xs text-slate-500 font-mono">Fail Skoru</div>
                        <div className={`text-xl font-black ${s.fail_skoru > 70 ? "text-red-400" : s.fail_skoru > 40 ? "text-amber-400" : "text-emerald-400"}`}>
                          %{s.fail_skoru}
                        </div>
                      </div>
                    )}
                    <button
                      onClick={() => deleteRecord(`/api/supheliler/${s.id}`)}
                      className="opacity-0 group-hover:opacity-100 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black px-3 py-2 rounded-lg transition-all"
                    >
                      SİL
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* TANIK LİSTESİ */}
            {tab === "tanik" && taniklar.map(t => (
              <div key={t.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-blue-500/20 transition-all group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-black text-sm flex-shrink-0">
                      {t.ad[0]}
                    </div>
                    <div>
                      <p className="font-black text-white">{t.ad} <span className="text-[10px] text-slate-600 font-mono">· Vaka #{t.olayId}</span></p>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">"{t.ifade}"</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteRecord(`/api/taniklar/${t.id}`)}
                    className="opacity-0 group-hover:opacity-100 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black px-3 py-2 rounded-lg transition-all flex-shrink-0"
                  >
                    SİL
                  </button>
                </div>
              </div>
            ))}

            {/* KANIT LİSTESİ */}
            {tab === "kanit" && kanitlar.map(k => (
              <div key={k.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-emerald-500/20 transition-all group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-mono text-xs font-black flex-shrink-0">
                      {k.kanit_turu.slice(0,2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-black text-white">{k.kanit_turu} <span className="text-[10px] text-slate-600 font-mono">· Vaka #{k.olayId}</span></p>
                      <p className="text-xs text-slate-400 mt-1">{k.aciklama}</p>
                      {k.dosya_yolu && <p className="text-[10px] text-emerald-500 mt-1 font-mono">{k.dosya_yolu}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteRecord(`/api/kanitlar/${k.id}`)}
                    className="opacity-0 group-hover:opacity-100 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black px-3 py-2 rounded-lg transition-all flex-shrink-0"
                  >
                    SİL
                  </button>
                </div>
              </div>
            ))}

            {/* EMPTY STATE */}
            {(
              (tab === "vaka"    && olaylar.length    === 0) ||
              (tab === "supheli" && supheliler.length === 0) ||
              (tab === "tanik"   && taniklar.length   === 0) ||
              (tab === "kanit"   && kanitlar.length   === 0)
            ) && (
              <div className="text-center py-20 text-slate-700">
                <div className="text-5xl mb-4">📂</div>
                <p className="font-black uppercase tracking-widest text-sm">Kayıt Bulunamadı</p>
                <p className="text-xs mt-1">Sol formu kullanarak ekleyin</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── REUSABLE MICRO COMPONENTS ────────────────────────────────────────────────
const baseInput = "w-full bg-slate-950 border border-slate-800 focus:border-amber-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-700 outline-none transition-colors font-mono";

function Input({ placeholder, value, onChange }: { placeholder: string; value: string; onChange: (v: string) => void }) {
  return <input className={baseInput} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />;
}
function Textarea({ placeholder, value, onChange, rows = 3 }: { placeholder: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return <textarea className={`${baseInput} resize-none`} placeholder={placeholder} value={value} rows={rows} onChange={e => onChange(e.target.value)} />;
}
function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select className={baseInput} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
function OlaySelect({ olaylar, value, onChange }: { olaylar: Olay[]; value: string; onChange: (v: string) => void }) {
  return (
    <select className={baseInput} value={value} onChange={e => onChange(e.target.value)}>
      <option value="">— Vaka Seçin —</option>
      {olaylar.map(o => <option key={o.id} value={o.id}>#{o.id} {o.olay_turu}</option>)}
    </select>
  );
}
function SubmitBtn({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-900 font-black text-xs uppercase tracking-widest py-4 rounded-xl transition-all mt-2"
    >
      {loading ? "KAYDEDİLİYOR..." : "KAYDET"}
    </button>
  );
}
