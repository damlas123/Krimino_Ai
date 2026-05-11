import pandas as pd
import numpy as np
import json
from sqlalchemy import create_engine
import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS

# ==========================================
# 1. AYARLAR VE VERİTABANI BAĞLANTISI
# ==========================================
DB_CONFIG = {
    "host": "localhost",
    "database": "postgres",
    "user": "postgres",
    "password": "damla123",
    "port": "5432"
}

def get_db_engine():
    uri = f"postgresql://{DB_CONFIG['user']}:{DB_CONFIG['password']}@{DB_CONFIG['host']}:{DB_CONFIG['port']}/{DB_CONFIG['database']}"
    return create_engine(uri)

# ==========================================
# 2. FONKSİYONLAR (Analiz Motoru)
# ==========================================
def veri_yukle_canli(olay_id=None):
    try:
        engine = get_db_engine()
        olay_sorgu    = f"SELECT * FROM olaylar WHERE id = {olay_id}" if olay_id else "SELECT * FROM olaylar"
        tanik_sorgu   = f"SELECT * FROM taniklar WHERE olay_id = {olay_id}" if olay_id else "SELECT * FROM taniklar"
        supheli_sorgu = f"""
            SELECT s.* FROM supheliler s
            JOIN supheli_olay_baglantisi b ON s.id = b.supheli_id
            WHERE b.olay_id = {olay_id}
        """ if olay_id else "SELECT * FROM supheliler"
        kanit_sorgu   = f"SELECT * FROM kanitlar WHERE olay_id = {olay_id}" if olay_id else "SELECT * FROM kanitlar"

        data = {
            'olaylar':    pd.read_sql(olay_sorgu,    engine),
            'taniklar':   pd.read_sql(tanik_sorgu,   engine),
            'supheliler': pd.read_sql(supheli_sorgu, engine),
            'kanitlar':   pd.read_sql(kanit_sorgu,   engine),
        }
        return data
    except Exception as e:
        print(f"Veri yükleme hatası: {e}")
        return None
def suc_istatistikleri_hesapla(olaylar_df):
    if olaylar_df.empty:
        return {}
    olaylar_df = olaylar_df.copy()
    olaylar_df['saat'] = pd.to_datetime(olaylar_df['tarih_saat']).dt.hour
    saatler = olaylar_df['saat'].to_numpy()
    gece_suclari = np.sum((saatler >= 22) | (saatler <= 5))
    gece_orani = (gece_suclari / len(saatler)) * 100 if len(saatler) > 0 else 0
    return {
        "gece_vaka_orani": f"%{gece_orani:.2f}",
        "en_yogun_saat": int(olaylar_df['saat'].mode()[0]) if not olaylar_df['saat'].mode().empty else 0
    }


def fail_skoru_hesapla(supheli_row, taniklar_df, kanitlar_df):
    """
    Her şüpheli için 0-100 arası AI fail skoru üretir.
    Kriterler:
      - Sabıka kaydı varsa +40 puan
      - Tanık ifadesinde şüpheli adı geçiyorsa +25 puan (her tanık için)
      - Kanıt sayısına göre +5 puan (maks 20)
      - Rastgele gürültü ±5 (gerçekçilik için)
    """
    skor = 0

    # Sabıka kaydı
    sabika = str(supheli_row.get('sabika_kaydi', '') or '')
    if sabika.strip() and sabika.lower() not in ['none', 'nan', '']:
        skor += 40

    # Tanık ifadelerinde isim geçiyor mu?
    ad   = str(supheli_row.get('ad', '')).lower()
    soyad = str(supheli_row.get('soyad', '')).lower()
    if not taniklar_df.empty:
        for _, t in taniklar_df.iterrows():
            ifade = str(t.get('ifade', '')).lower()
            if ad in ifade or soyad in ifade:
                skor += 25
                break  # bir kere bulduk yeter

    # Kanıt sayısı
    kanit_sayisi = len(kanitlar_df) if not kanitlar_df.empty else 0
    skor += min(kanit_sayisi * 5, 20)

    # Küçük rastgele varyasyon (deterministik: şüpheli id bazlı)
    seed = int(supheli_row.get('id', 0))
    np.random.seed(seed)
    gurultu = int(np.random.randint(-5, 6))
    skor += gurultu

    return max(0, min(100, skor))


def ifade_analiz_et(tanik_df):
    if tanik_df.empty:
        return []
    kritik_kelimeler = ['siyah', 'kask', 'plaka', 'silah', 'bıçak', 'kaçtı', 'koştu', 'maske', 'eldiven']
    ozetler = []
    for _, row in tanik_df.iterrows():
        ifade = str(row.get('ifade', '')).lower()
        bulunanlar = [k for k in kritik_kelimeler if k in ifade]
        ozetler.append({
            "tanik": row.get('ad'),
            "bulgular": bulunanlar
        })
    return ozetler


def final_ai_prompt_hazirla(olay_id, df_dict):
    try:
        olaylar_df = df_dict['olaylar'].reset_index(drop=True)
        if olaylar_df.empty:
            return "Bu vakaya ait olay verisi bulunamadı."
        
        olay = olaylar_df.iloc[0]  # zaten olay_id'ye göre filtrelenmiş geliyor
        supheli_sayisi = len(df_dict['supheliler'])
        tanik_sayisi   = len(df_dict['taniklar'])
        kanit_sayisi   = len(df_dict['kanitlar'])

        # Gece mi gündüz mü
        saat = pd.to_datetime(olay['tarih_saat']).hour
        zaman = "gece" if (saat >= 22 or saat <= 5) else "gündüz" if 6 <= saat <= 18 else "akşam"

        # Yüksek riskli şüpheli var mı
        risk_uyari = ""
        if not df_dict['supheliler'].empty and 'risk_skoru' in df_dict['supheliler'].columns:
            yuksek = df_dict['supheliler'][df_dict['supheliler']['risk_skoru'].astype(float) > 70]
            if not yuksek.empty:
                isimler = ", ".join(f"{r['ad']} {r['soyad']}" for _, r in yuksek.iterrows())
                risk_uyari = f" ⚠ Yüksek riskli şüpheli: {isimler}."

        prompt = (
            f"Vaka #{olay_id} · {olay['olay_turu']} — {olay['konum']} bölgesinde "
            f"saat {saat:02d}:00'da ({zaman}) gerçekleşti. "
            f"Dosyada {supheli_sayisi} şüpheli, {tanik_sayisi} tanık ifadesi ve {kanit_sayisi} fiziksel kanıt mevcut."
            f"{risk_uyari}"
        )
        return prompt
    except Exception as e:
        return f"Prompt hazırlanamadı: {e}"


def kadir_icin_analiz_servisi(olay_id):
    df = veri_yukle_canli(olay_id)
    if df is None or df['olaylar'].empty:
        return {"status": "error", "message": "Veri bulunamadı."}

    istatistikler   = suc_istatistikleri_hesapla(df['olaylar'])
    tanik_bulgulari = ifade_analiz_et(df['taniklar'])
    ai_prompt       = final_ai_prompt_hazirla(olay_id, df)

    # Her şüpheli için fail skoru hesapla
    supheli_skorlari = {}
    for _, s in df['supheliler'].iterrows():
        skr = fail_skoru_hesapla(s, df['taniklar'], df['kanitlar'])
        supheli_skorlari[int(s['id'])] = {
            "ad": f"{s['ad']} {s['soyad']}",
            "fail_skoru": skr
        }

    return {
        "status": "success",
        "olay_id": olay_id,
        "istatistikler": istatistikler,
        "tanik_bulgulari": tanik_bulgulari,
        "supheliler": supheli_skorlari,
        "ai_prompt": ai_prompt
    }

# ==========================================
# 3. API VE ÇALIŞTIRMA
# ==========================================
app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return "Analiz Motoru Aktif! Port 5000 üzerinden çalışıyor."

@app.route('/analiz/<int:olay_id>', methods=['GET'])
def analiz_api(olay_id):
    sonuc = kadir_icin_analiz_servisi(olay_id)
    status_code = 200 if sonuc["status"] == "success" else 404
    return jsonify(sonuc), status_code

if __name__ == "__main__":
    print("Analiz motoru başlatılıyor... Port: 5000")
    app.run(debug=True, port=5000)
