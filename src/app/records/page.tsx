"use client";
import { useState, useEffect } from "react";

type Olay = { id: number; olay_turu: string; aciklama: string; konum: string; tarih_saat: string; oncelik_seviyesi: string };
type Supheli = {
  id: number; ad: string; soyad: string; tc_no?: string; risk_skoru?: number;
  supheli_olay_baglantisi: { olay_id: number; rol: string; olaylar?: { olay_turu: string } }[];
};
type Tanik = { id: number; ad: string; soyad: string; ifade?: string; iletisim_bilgisi?: string; olay_id?: number };
type Kanit = { id: number; kanit_turu: string; aciklama?: string; dosya_yolu?: string; olay_id?: number };
type Tab = "vaka" | "supheli" | "tanik" | "kanit";

const PRIORITY_STYLE: Record<string, string> = {
  Yüksek: "bg-red-500/15 text-red-400 border-red-500/30",
  Orta: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Düşük: "bg-slate-500/15 text-slate-400 border-slate-500/30",
};

export default function Home() {
  const [tab, setTab] = useState<Tab>("vaka");
  const [olaylar, setOlaylar] = useState<Olay[]>([]);
  const [supheliler, setSupheliler] = useState<Supheli[]>([]);
  const [taniklar, setTaniklar] = useState<Tanik[]>([]);
  const [kanitlar, setKanitlar] = useState<Kanit[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const [vakaForm, setVakaForm] = useState({ olay_turu: "", konum: "", oncelik_seviyesi: "Orta", aciklama: "" });
  const [supheliForm, setSupheliForm] = useState({ ad: "", soyad: "", tc_no: "", cinsiyet: "", olay_id: "", rol: "Şüpheli" });
  const [tanikForm, setTanikForm] = useState({ ad: "", soyad: "", ifade: "", iletisim_bilgisi: "", olay_id: "" });
  const [kanitForm, setKanitForm] = useState({ kanit_turu: "", aciklama: "", dosya_yolu: "", olay_id: "" });

  const fetchAll = async () => {
    const [o, s, t, k] = await Promise.all([
      fetch("/api/olaylar").then(r => r.json()),
      fetch("/api/supheliler").then(r => r.json()),
      fetch("/api/taniklar").then(r => r.json()),
      fetch("/api/kanitlar").then(r => r.json()),
    ]);
    setOlaylar(Array.isArray(o) ? o : []);
    setSupheliler(Array.isArray(s) ? s : []);
    setTaniklar(Array.isArray(t) ? t : []);
    setKanitlar(Array.isArray(k) ? k : []);
  };

  useEffect(() => { fetchAll(); }, []);

  const notify = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };

  const submit = async (url: string, body: Record<string, string>) => {
    const opsiyonel = ["dosya_yolu", "tc_no", "cinsiyet", "iletisim_bilgisi", "aciklama", "rol"];
    const bos = Object.entries(body).filter(([k, v]) => !opsiyonel.includes(k) && !v);
    if (bos.length > 0) {
      notify("⚠ Zorunlu alanları doldurun");
      return;
    }
    setLoading(true);
    await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    await fetchAll();
    setLoading(false);
    notify("✔ Kayıt eklendi");
  };

  const del = async (url: string) => {
    await fetch(url, { method: "DELETE" });
    await fetchAll();
    notify("🗑 Silindi");
  };

  const TABS = [
    { id: "vaka" as Tab, label: "Vakalar", icon: "⚠", count: olaylar.length },
    { id: "supheli" as Tab, label: "Şüpheliler", icon: "👤", count: supheliler.length },
    { id: "tanik" as Tab, label: "Tanıklar", icon: "👁", count: taniklar.length },
    { id: "kanit" as Tab, label: "Kanıtlar", icon: "🔍", count: kanitlar.length },
  ];

  const base = "w-full bg-slate-950 border border-slate-800 focus:border-amber-500/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-700 outline-none transition-colors";

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
      <div className="pointer-events-none fixed inset-0 z-50" style={{ backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.08) 2px,rgba(0,0,0,.08) 4px)" }} />

      {/* HEADER */}
      <header className="border-b border-slate-800/80 px-8 py-5 flex items-center justify-between backdrop-blur-sm sticky top-0 z-40 bg-[#060b14]/90">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-amber-500 rounded flex items-center justify-center font-black text-slate-900 text-sm">K</div>
          <div>
            <h1 className="text-lg font-black tracking-[0.15em] uppercase text-white">KRİMİNO<span className="text-amber-500">AI</span></h1>
            <p className="text-[9px] text-slate-600 tracking-[0.3em] uppercase">Suç Analiz Platformu v2.0</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {msg && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-4 py-2 rounded-lg">{msg}</div>}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-slate-500 tracking-widest uppercase">Sistem Aktif</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* STATS */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {TABS.map(t => (
            <div key={t.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5">
              <div className="text-2xl mb-1">{t.icon}</div>
              <div className="text-3xl font-black text-white">{t.count}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">{t.label}</div>
            </div>
          ))}
        </div>

        {/* TAB NAV */}
        <div className="flex gap-1 mb-6 bg-slate-900/50 p-1 rounded-2xl border border-slate-800 w-fit">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === t.id ? "bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/20" : "text-slate-500 hover:text-slate-300"}`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* FORM PANELİ */}
          <div className="lg:col-span-2">
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sticky top-28">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-6">
                ✚ {tab === "vaka" ? "Yeni Vaka" : tab === "supheli" ? "Şüpheli Ekle" : tab === "tanik" ? "Tanık Ekle" : "Kanıt Ekle"}
              </h2>

              {/* VAKA FORMU */}
              {tab === "vaka" && (
                <div className="space-y-3">
                  <input className={base} placeholder="Olay Türü" value={vakaForm.olay_turu} onChange={e => setVakaForm(f => ({ ...f, olay_turu: e.target.value }))} />
                  <input className={base} placeholder="Konum" value={vakaForm.konum} onChange={e => setVakaForm(f => ({ ...f, konum: e.target.value }))} />
                  <textarea className={`${base} resize-none`} placeholder="Açıklama" rows={3} value={vakaForm.aciklama} onChange={e => setVakaForm(f => ({ ...f, aciklama: e.target.value }))} />
                  <select className={base} value={vakaForm.oncelik_seviyesi} onChange={e => setVakaForm(f => ({ ...f, oncelik_seviyesi: e.target.value }))}>
                    {["Düşük", "Orta", "Yüksek"].map(o => <option key={o}>{o}</option>)}
                  </select>
                  <Btn loading={loading} onClick={() => {
                    submit("/api/olaylar", vakaForm);
                    setVakaForm({ olay_turu: "", konum: "", oncelik_seviyesi: "Orta", aciklama: "" });
                  }} />
                </div>
              )}

              {/* ŞÜPHELİ FORMU */}
              {tab === "supheli" && (
                <div className="space-y-3">
                  <OlaySelect olaylar={olaylar} value={supheliForm.olay_id} onChange={v => setSupheliForm(f => ({ ...f, olay_id: v }))} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className={base} placeholder="Ad" value={supheliForm.ad} onChange={e => setSupheliForm(f => ({ ...f, ad: e.target.value }))} />
                    <input className={base} placeholder="Soyad" value={supheliForm.soyad} onChange={e => setSupheliForm(f => ({ ...f, soyad: e.target.value }))} />
                  </div>
                  <input className={base} placeholder="TC No (opsiyonel)" value={supheliForm.tc_no} onChange={e => setSupheliForm(f => ({ ...f, tc_no: e.target.value }))} />
                  <select className={base} value={supheliForm.cinsiyet} onChange={e => setSupheliForm(f => ({ ...f, cinsiyet: e.target.value }))}>
                    <option value="">— Cinsiyet —</option>
                    <option value="Erkek">Erkek</option>
                    <option value="Kadın">Kadın</option>
                    <option value="Diğer">Diğer</option>
                  </select>
                  <input className={base} placeholder="Rol (Şüpheli, Organizatör...)" value={supheliForm.rol} onChange={e => setSupheliForm(f => ({ ...f, rol: e.target.value }))} />
                  <Btn loading={loading} onClick={() => {
                    submit("/api/supheliler", supheliForm);
                    setSupheliForm({ ad: "", soyad: "", tc_no: "", cinsiyet: "", olay_id: supheliForm.olay_id, rol: "Şüpheli" });
                  }} />
                </div>
              )}

              {/* TANIK FORMU */}
              {tab === "tanik" && (
                <div className="space-y-3">
                  <OlaySelect olaylar={olaylar} value={tanikForm.olay_id} onChange={v => setTanikForm(f => ({ ...f, olay_id: v }))} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className={base} placeholder="Ad" value={tanikForm.ad} onChange={e => setTanikForm(f => ({ ...f, ad: e.target.value }))} />
                    <input className={base} placeholder="Soyad" value={tanikForm.soyad} onChange={e => setTanikForm(f => ({ ...f, soyad: e.target.value }))} />
                  </div>
                  <input className={base} placeholder="İletişim (opsiyonel)" value={tanikForm.iletisim_bilgisi} onChange={e => setTanikForm(f => ({ ...f, iletisim_bilgisi: e.target.value }))} />
                  <textarea className={`${base} resize-none`} placeholder="İfade" rows={4} value={tanikForm.ifade} onChange={e => setTanikForm(f => ({ ...f, ifade: e.target.value }))} />
                  <Btn loading={loading} onClick={() => {
                    submit("/api/taniklar", tanikForm);
                    setTanikForm({ ad: "", soyad: "", ifade: "", iletisim_bilgisi: "", olay_id: tanikForm.olay_id });
                  }} />
                </div>
              )}

              {/* KANIT FORMU */}
              {tab === "kanit" && (
                <div className="space-y-3">
                  <OlaySelect olaylar={olaylar} value={kanitForm.olay_id} onChange={v => setKanitForm(f => ({ ...f, olay_id: v }))} />
                  <input className={base} placeholder="Kanıt Türü (Parmak izi, Video...)" value={kanitForm.kanit_turu} onChange={e => setKanitForm(f => ({ ...f, kanit_turu: e.target.value }))} />
                  <textarea className={`${base} resize-none`} placeholder="Açıklama" rows={3} value={kanitForm.aciklama} onChange={e => setKanitForm(f => ({ ...f, aciklama: e.target.value }))} />
                  <input className={base} placeholder="Dosya Yolu (opsiyonel)" value={kanitForm.dosya_yolu} onChange={e => setKanitForm(f => ({ ...f, dosya_yolu: e.target.value }))} />
                  <Btn loading={loading} onClick={() => {
                    submit("/api/kanitlar", kanitForm);
                    setKanitForm({ kanit_turu: "", aciklama: "", dosya_yolu: "", olay_id: kanitForm.olay_id });
                  }} />
                </div>
              )}
            </div>
          </div>

          {/* LİSTE PANELİ */}
          <div className="lg:col-span-3 space-y-3">

            {/* VAKA LİSTESİ */}
            {tab === "vaka" && olaylar.map(o => (
              <div key={o.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/30 transition-all group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-[10px] font-black text-amber-500 font-mono">#{o.id}</span>
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${PRIORITY_STYLE[o.oncelik_seviyesi] || PRIORITY_STYLE["Düşük"]}`}>{o.oncelik_seviyesi}</span>
                    </div>
                    <p className="font-black text-white text-sm">{o.olay_turu}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{o.konum}</p>
                    {o.aciklama && <p className="text-xs text-slate-600 mt-1 line-clamp-2">{o.aciklama}</p>}
                    <p className="text-[9px] text-slate-700 mt-2 font-mono">{new Date(o.tarih_saat).toLocaleString("tr-TR")}</p>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <a href={`/records/analiz/${o.id}`} className="bg-amber-500 hover:bg-amber-400 text-slate-900 text-[10px] font-black px-3 py-2 rounded-lg transition-all whitespace-nowrap">ANALİZ ET 🤖</a>
                    <button onClick={() => del(`/api/olaylar/${o.id}`)} className="bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black px-3 py-2 rounded-lg transition-all">SİL</button>
                  </div>
                </div>
              </div>
            ))}

            {/* ŞÜPHELİ LİSTESİ */}
            {tab === "supheli" && supheliler.map(s => {
              const bagliVakalar = s.supheli_olay_baglantisi || [];
              return (
                <div key={s.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-red-500/20 transition-all group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 font-black text-sm">
                        {s.ad[0]}{s.soyad[0]}
                      </div>
                      <div>
                        <p className="font-black text-white">{s.ad} {s.soyad}</p>
                        <p className="text-[10px] text-slate-500 font-mono">TC: {s.tc_no || "—"}</p>
                        {bagliVakalar.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {bagliVakalar.map((b: any, i: number) => (
                              <span key={i} className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                                Vaka #{b.olay_id} · {b.rol}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {s.risk_skoru != null && (
                        <div className="text-right">
                          <div className="text-[9px] text-slate-600 uppercase tracking-widest">Risk Skoru</div>
                          <div className={`text-2xl font-black ${Number(s.risk_skoru) > 70 ? "text-red-400" : Number(s.risk_skoru) > 40 ? "text-amber-400" : "text-emerald-400"}`}>
                            {Number(s.risk_skoru).toFixed(0)}
                          </div>
                        </div>
                      )}
                      <button onClick={() => del(`/api/supheliler/${s.id}`)} className="opacity-0 group-hover:opacity-100 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black px-3 py-2 rounded-lg transition-all">SİL</button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* TANIK LİSTESİ */}
            {tab === "tanik" && taniklar.map(t => (
              <div key={t.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-blue-500/20 transition-all group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-black text-sm flex-shrink-0">
                      {t.ad[0]}
                    </div>
                    <div>
                      <p className="font-black text-white">{t.ad} {t.soyad}
                        {t.olay_id && <span className="text-[10px] text-slate-600 font-mono ml-2">· Vaka #{t.olay_id}</span>}
                      </p>
                      {t.iletisim_bilgisi && <p className="text-[10px] text-slate-500 mt-0.5">📞 {t.iletisim_bilgisi}</p>}
                      {t.ifade && <p className="text-xs text-slate-400 mt-1 leading-relaxed italic">"{t.ifade}"</p>}
                    </div>
                  </div>
                  <button onClick={() => del(`/api/taniklar/${t.id}`)} className="opacity-0 group-hover:opacity-100 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black px-3 py-2 rounded-lg transition-all flex-shrink-0">SİL</button>
                </div>
              </div>
            ))}

            {/* KANIT LİSTESİ */}
            {tab === "kanit" && kanitlar.map(k => (
              <div key={k.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-emerald-500/20 transition-all group">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-mono text-[9px] font-black flex-shrink-0">
                      {k.kanit_turu.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-black text-white text-sm">{k.kanit_turu}
                        {k.olay_id && <span className="text-[10px] text-slate-600 font-mono ml-2">· Vaka #{k.olay_id}</span>}
                      </p>
                      {k.aciklama && <p className="text-xs text-slate-400 mt-1">{k.aciklama}</p>}
                      {k.dosya_yolu && <p className="text-[9px] text-emerald-500 mt-1 font-mono">{k.dosya_yolu}</p>}
                    </div>
                  </div>
                  <button onClick={() => del(`/api/kanitlar/${k.id}`)} className="opacity-0 group-hover:opacity-100 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black px-3 py-2 rounded-lg transition-all flex-shrink-0">SİL</button>
                </div>
              </div>
            ))}

            {/* BOŞ DURUM */}
            {((tab === "vaka" && !olaylar.length) || (tab === "supheli" && !supheliler.length) ||
              (tab === "tanik" && !taniklar.length) || (tab === "kanit" && !kanitlar.length)) && (
                <div className="text-center py-20 text-slate-700">
                  <div className="text-5xl mb-4">📂</div>
                  <p className="font-black uppercase tracking-widest text-sm">Kayıt Bulunamadı</p>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Btn({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} disabled={loading}
      className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-900 font-black text-xs uppercase tracking-widest py-4 rounded-xl transition-all mt-2">
      {loading ? "KAYDEDİLİYOR..." : "KAYDET"}
    </button>
  );
}

function OlaySelect({ olaylar, value, onChange }: { olaylar: Olay[]; value: string; onChange: (v: string) => void }) {
  return (
    <select
      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors"
      value={value} onChange={e => onChange(e.target.value)}>
      <option value="">— Vaka Seçin —</option>
      {olaylar.map(o => <option key={o.id} value={o.id}>#{o.id} · {o.olay_turu}</option>)}
    </select>
  );
}
