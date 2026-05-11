import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function Page(props: { params: Promise<{ id: string }> }) {

  const params  = await props.params;
  const olayId  = parseInt(params.id);

  if (isNaN(olayId)) {
    return <div className="p-20 text-white bg-[#060b14] min-h-screen">Geçersiz Vaka ID</div>;
  }

  const vaka = await prisma.olaylar.findUnique({
    where: { id: olayId },
    include: { 
  taniklar: true, 
  kanitlar: true, 
  supheli_olay_baglantisi: { include: { supheliler: true } } 
},
  });

  let aiData: any = null;
  try {
    const res = await fetch(`http://localhost:5000/analiz/${olayId}`, { cache: "no-store" });
    if (res.ok) aiData = await res.json();
  } catch {
    // Python servisi kapalı
  }

  if (!vaka) {
    return (
      <div className="min-h-screen bg-[#060b14] flex items-center justify-center text-slate-500 font-mono">
        Vaka #{olayId} bulunamadı.
      </div>
    );
  }

  const PRIORITY_STYLE: Record<string, string> = {
    Yüksek: "bg-red-500/15 text-red-400 border-red-500/30",
    Orta:   "bg-amber-500/15 text-amber-400 border-amber-500/30",
    Düşük:  "bg-slate-500/15 text-slate-400 border-slate-500/30",
  };

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>

      {/* scanline */}
      <div className="pointer-events-none fixed inset-0 z-50" style={{
        backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.07) 2px,rgba(0,0,0,.07) 4px)",
      }} />

      {/* HEADER */}
      <header className="border-b border-slate-800/80 px-8 py-5 flex items-center justify-between bg-[#060b14]/90 backdrop-blur sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <a href="/" className="text-slate-600 hover:text-amber-500 transition-colors text-xs font-black uppercase tracking-widest">← Geri</a>
          <span className="text-slate-800">|</span>
          <h1 className="text-sm font-black tracking-widest uppercase text-white">
            KRİMİNO<span className="text-amber-500">AI</span>
            <span className="text-slate-600 font-normal ml-2">· Vaka #{olayId}</span>
          </h1>
        </div>
        <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border ${PRIORITY_STYLE[vaka.oncelik_seviyesi as string] || PRIORITY_STYLE["Düşük"]}`}>
          {vaka.oncelik_seviyesi}
        </span>
      </header>

      <div className="max-w-6xl mx-auto px-8 py-10 space-y-8">

        {/* VAKA BAŞLIĞI */}
        <div className="border-l-4 border-amber-500 pl-8">
          <p className="text-[10px] text-amber-500 font-black uppercase tracking-[0.3em] mb-2">Aktif Vaka Dosyası</p>
          <h2 className="text-5xl font-black uppercase tracking-tight text-white leading-none">{vaka.olay_turu}</h2>
          <div className="flex items-center gap-6 mt-4 text-xs text-slate-500">
            <span>📍 {vaka.konum}</span>
            <span>🕐 {new Date(vaka.tarih_saat as Date).toLocaleString("tr-TR")}</span>
          </div>
          {vaka.aciklama && <p className="text-slate-400 mt-3 text-sm leading-relaxed max-w-2xl">{vaka.aciklama}</p>}
        </div>

        {/* ŞÜPHELİLER & TANIKLAR YAN YANA */}
        <div className="grid lg:grid-cols-2 gap-6">

         {/* ŞÜPHELİLER */}
<Section title="Şüpheliler" icon="👤" count={vaka.supheli_olay_baglantisi.length} accent="red">
  {vaka.supheli_olay_baglantisi.length === 0 ? (
    <Empty label="Şüpheli kaydı yok" />
  ) : (
    vaka.supheli_olay_baglantisi.map((baglanti: any, index: number) => {
      const s = baglanti.supheliler;
      if (!s) return null;

      // Hata aldığın yer burasıydı: key={s.id} yerine benzersiz bir key veriyoruz
      const uniqueKey = `supheli-${s.id}-${index}`;
      const skor = aiData?.supheliler?.[s.id]?.fail_skoru ?? s.fail_skoru ?? 0;

      return (
        <div key={uniqueKey} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 font-black text-xs flex-shrink-0">
              {s.ad ? s.ad[0] : "?"}{s.soyad ? s.soyad[0] : "?"}
            </div>
            <div>
              <p className="font-black text-white text-sm">{s.ad} {s.soyad}</p>
              {s.tc_no && <p className="text-[9px] text-slate-600 font-mono">TC: {s.tc_no}</p>}
              {s.sabika_kaydi && <p className="text-[9px] text-red-500 mt-0.5">⚠ {s.sabika_kaydi}</p>}
            </div>
          </div>
          {skor != null && (
            <div className="text-right flex-shrink-0">
              <div className="text-[9px] text-slate-600 uppercase tracking-widest">Fail Skoru</div>
              <div className={`text-2xl font-black ${skor > 70 ? "text-red-400" : skor > 40 ? "text-amber-400" : "text-emerald-400"}`}>
                %{typeof skor === "number" ? skor.toFixed(0) : skor}
              </div>
              <div className="w-16 h-1 bg-slate-800 rounded-full mt-1 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${skor > 70 ? "bg-red-400" : skor > 40 ? "bg-amber-400" : "bg-emerald-400"}`}
                  style={{ width: `${Math.min(skor, 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      );
    })
  )}
</Section>

          {/* TANIKLAR */}
          <Section title="Tanıklar" icon="👁" count={vaka.taniklar.length} accent="blue">
            {vaka.taniklar.length === 0 ? (
              <Empty label="Tanık kaydı yok" />
            ) : vaka.taniklar.map((t: any) => (
              <div key={t.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-black text-xs flex-shrink-0">
                    {t.ad[0]}
                  </div>
                  <p className="font-black text-white text-sm">{t.ad}</p>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed border-l-2 border-slate-800 pl-3 italic">"{t.ifade}"</p>
                {/* AI ifade analizi */}
                {aiData?.tanik_bulgulari && (
                  (() => {
                    const b = aiData.tanik_bulgulari.find((x: any) => x.tanik === t.ad);
                    return b?.bulgular?.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {b.bulgular.map((bul: string) => (
                          <span key={bul} className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded">
                            🔎 {bul}
                          </span>
                        ))}
                      </div>
                    ) : null;
                  })()
                )}
              </div>
            ))}
          </Section>
        </div>

        {/* KANITLAR */}
        <Section title="Kanıtlar" icon="🔍" count={vaka.kanitlar.length} accent="emerald">
          {vaka.kanitlar.length === 0 ? (
            <Empty label="Kanıt kaydı yok" />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {vaka.kanitlar.map((k: any) => (
                <div key={k.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-mono text-[9px] font-black flex-shrink-0">
                      {k.kanit_turu.slice(0,2).toUpperCase()}
                    </div>
                    <p className="font-black text-white text-xs">{k.kanit_turu}</p>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed">{k.aciklama}</p>
                  {k.dosya_yolu && <p className="text-[9px] text-emerald-500 mt-2 font-mono truncate">{k.dosya_yolu}</p>}
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* AI ANALİZ BLOĞU */}
        <div className="bg-slate-900/60 border border-amber-500/20 rounded-3xl p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 text-[120px] font-black text-amber-500/5 leading-none select-none pointer-events-none pr-6 pt-2">AI</div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 text-sm">🤖</div>
            <div>
              <h3 className="font-black text-white text-sm uppercase tracking-wider">Yapay Zeka Profil Analizi</h3>
              <p className="text-[9px] text-slate-600 font-mono">Python/Flask Analiz Motoru · Port 5000</p>
            </div>
            <div className={`ml-auto flex items-center gap-2 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border ${
              aiData ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border-red-500/20 text-red-400"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${aiData ? "bg-emerald-400 animate-pulse" : "bg-red-500"}`} />
              {aiData ? "Bağlı" : "Servis Kapalı"}
            </div>
          </div>

          {aiData ? (
            <div className="space-y-4">
              <blockquote className="text-slate-200 text-lg leading-relaxed border-l-4 border-amber-500 pl-6 italic">
                "{aiData.ai_prompt}"
              </blockquote>
              {aiData.istatistikler && (
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                    <p className="text-[9px] text-slate-600 uppercase tracking-widest">Gece Vaka Oranı</p>
                    <p className="text-2xl font-black text-amber-500 mt-1">{aiData.istatistikler.gece_vaka_orani}</p>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                    <p className="text-[9px] text-slate-600 uppercase tracking-widest">En Yoğun Saat</p>
                    <p className="text-2xl font-black text-amber-500 mt-1">{aiData.istatistikler.en_yogun_saat}:00</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-600 text-sm italic">Python analiz servisi çalışmıyor. <code className="text-amber-500/60">python AI.py</code> ile başlatın.</p>
          )}
        </div>

      </div>
    </div>
  );
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function Section({ title, icon, count, accent, children }: {
  title: string; icon: string; count: number; accent: "red"|"blue"|"emerald"; children: React.ReactNode
}) {
  const colors: Record<string, string> = {
    red:     "text-red-400 border-red-500/20",
    blue:    "text-blue-400 border-blue-500/20",
    emerald: "text-emerald-400 border-emerald-500/20",
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-base">{icon}</span>
        <h3 className={`font-black text-xs uppercase tracking-widest ${colors[accent].split(" ")[0]}`}>{title}</h3>
        <span className={`text-[9px] font-black border px-2 py-0.5 rounded font-mono ${colors[accent]}`}>{count}</span>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
function Empty({ label }: { label: string }) {
  return <p className="text-slate-700 text-xs font-mono py-4 text-center">— {label} —</p>;
}
