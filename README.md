# Krimino-AI: Yapay Zeka Destekli Suç Analizi ve Tahminleme Platformu

Krimino-AI, modern kriminoloji yöntemlerini yapay zeka ve veri bilimi teknolojileriyle birleştiren bir **Karar Destek Sistemi**dir. Karmaşık olay yeri verilerini, tanık ifadelerini ve tarihsel suç kayıtlarını analiz ederek soruşturma süreçlerini dijitalleştirmeyi ve optimize etmeyi hedefler.

## 
Bu proje, Sakarya Üniversitesi Bilgisayar Mühendisliği bölümü kapsamında geliştirilmiştir. Geleneksel soruşturma süreçlerindeki zaman kaybını ve hata payını azaltmak amacıyla; Doğal Dil İşleme (NLP) ve kural tabanlı yapay zeka algoritmalarını kullanır.

### Temel Özellikler
- **Vaka Yönetimi:** Olayların, konum ve öncelik seviyeleriyle birlikte merkezi bir sistemde kaydı.
- **Fail Profilleme:** Şüphelilerin geçmiş kayıtları ve mevcut kanıtlar üzerinden yapay zeka ile risk skorlaması.
- **NLP Destekli Analiz:** Tanık ifadelerinin analiz edilerek somut bulgulara dönüştürülmesi.
- **Görsel İstatistikler:** Suçun işlenme saatleri ve yoğunluk analizlerinin grafiksel sunumu.

## 🛠 Teknik Mimari

Proje, modern bir full-stack mimari üzerine inşa edilmiştir:

- **Frontend:** [Next.js](https://nextjs.org/) (App Router, Tailwind CSS)
- **Backend (ORM):** [Prisma](https://www.prisma.io/) (PostgreSQL bağlantısı için)
- **AI Engine:** [Python / Flask](https://flask.palletsprojects.com/) (Veri analitiği ve skorlama motoru)
- **Veritabanı:** [PostgreSQL](https://www.postgresql.org/)
- **Veri Analizi:** Pandas, NumPy, SQLAlchemy



##  Dosya Yapısı

```text
├── src/app/             # Next.js frontend sayfaları ve rotaları
├── prisma/              # Veritabanı şeması (schema.prisma)
├── AI.py                # Python/Flask Analiz Motoru
├── .env                 # Veritabanı ve API bağlantı bilgileri
└── package.json         # Bağımlılık yönetimi