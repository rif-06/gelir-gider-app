# 💼 Gelir & Gider Takip Uygulaması

Electron + React + SQLite ile geliştirilmiş masaüstü bütçe takip uygulaması.

## 🚀 Kurulum ve Çalıştırma

### 1. Gereksinimler
- [Node.js 18+](https://nodejs.org) — LTS sürümünü indirin
- VS Code (isteğe bağlı)

### 2. Bağımlılıkları Kur
```bash
npm install
```

### 3. Geliştirme Modunda Çalıştır
```bash
npm run dev
```

> Bu komut hem Vite dev sunucusunu hem de Electron penceresini aynı anda başlatır.

### 4. Üretim için Paketle (.exe)
```bash
npm run build
```

---

## 📁 Proje Yapısı

```
gelir-gider-app/
├── main.js          ← Electron ana süreç + SQLite veritabanı
├── preload.js       ← Güvenli IPC köprüsü
├── index.html       ← HTML giriş noktası
├── vite.config.js   ← Vite yapılandırması
├── src/
│   ├── main.jsx     ← React başlangıcı
│   ├── App.jsx      ← Ana uygulama + navigasyon
│   ├── index.css    ← Tüm stiller
│   └── components/
│       ├── Dashboard.jsx       ← Özet + grafikler
│       ├── Islemler.jsx        ← İşlem listesi + filtreler
│       └── TransactionForm.jsx ← Ekle/düzenle formu
└── README.md
```

---

## 🗄️ Veritabanı Şeması

Veriler `%APPDATA%/gelir-gider-app/veriler.db` dosyasına kaydedilir.

### `islemler` tablosu
| Alan       | Tür     | Açıklama                    |
|------------|---------|------------------------------|
| id         | INTEGER | Otomatik artan birincil anahtar |
| tarih      | TEXT    | ISO tarih (2024-01-15)       |
| tur        | TEXT    | 'gelir' veya 'gider'         |
| kategori   | TEXT    | Kategori adı                 |
| aciklama   | TEXT    | İsteğe bağlı açıklama        |
| tutar      | REAL    | Pozitif sayı (TL)            |
| olusturma  | TEXT    | Otomatik zaman damgası       |

### `kategoriler` tablosu
| Alan | Tür     | Açıklama                |
|------|---------|--------------------------|
| id   | INTEGER | Birincil anahtar         |
| adi  | TEXT    | Kategori adı (benzersiz) |
| tur  | TEXT    | 'gelir' veya 'gider'     |

---

## ✨ Özellikler

- 📊 Aylık özet dashboard (gelir, gider, net bakiye)
- 📈 Son 6 aylık trend grafiği (çizgi grafik)
- 🍕 Kategori dağılımı grafikleri (pasta + çubuk)
- ➕ Gelir/gider ekleme, düzenleme, silme
- 🔍 Ay, tür ve kategoriye göre filtreleme
- 💾 Veriler SQLite'da yerel olarak saklanır
- 🖥️ Windows/Mac/Linux masaüstü uygulaması

---

## 🔧 VS Code ile Geliştirme

Önerilen uzantılar:
- **ES7+ React/Redux/React-Native snippets**
- **ESLint**
- **Prettier**

Hata ayıklama için `npm run dev` çalışırken Electron penceresinde `Ctrl+Shift+I` ile DevTools'u açabilirsiniz.
