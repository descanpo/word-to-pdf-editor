# Word PDF Editor

Modern, kullanıcı dostu Word ve PDF dönüştürme ve düzenleme masaüstü uygulaması. Word benzeri düzenleme deneyimi sunar.

## ✨ Özellikler

### Temel Özellikler
- ✅ **Word to PDF Dönüştürme** - Word belgelerini PDF formatına dönüştürme
- ✅ **PDF to Word Dönüştürme** - PDF dosyalarını Word formatına dönüştürme
- ✅ **PDF Düzenleme** - Word editörü gibi PDF düzenleme (metin, formatlama, sayfa yönetimi)
- ✅ **Word Düzenleme** - Tam özellikli WYSIWYG editör (başlıklar, listeler, tablolar, görseller)
- ✅ **Portable Exe** - Kurulum gerektirmez, taşınabilir

### Gelişmiş Özellikler
- 🎨 **Dark/Light Mode** - Modern tema sistemi
- ↩️ **Undo/Redo** - 50 adıma kadar geri alma/yineleme
- ⌨️ **Klavye Kısayolları** - Hızlı erişim için kapsamlı kısayol desteği
- 📁 **Dosya Geçmişi** - Son açılan 10 dosyaya hızlı erişim
- 📊 **Tablo Düzenleme** - Tablo ekleme, düzenleme, satır/sütun yönetimi
- 🎯 **Şekil Ekleme** - Temel şekiller (dikdörtgen, daire, çizgi, ok)
- 💬 **Yorum Sistemi** - Metin üzerine yorum ve not ekleme
- 📱 **Responsive Tasarım** - Tüm ekran boyutlarına uyumlu

### Modern UI/UX
- 🎨 Glassmorphism efektleri
- ✨ Yumuşak animasyonlar ve geçişler
- 🎯 Gelişmiş buton tasarımları
- 🔔 Toast bildirimleri
- ⚡ Loading spinner'ları
- 🎭 Icon sistemi (react-icons)

## 🚀 Hızlı Başlangıç

### Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme modunda çalıştır
npm run electron:dev

# Production build
npm run electron:build
```

Build çıktısı `release/` klasöründe portable exe olarak oluşturulur.

## 🛠️ Teknolojiler

### Core
- **Electron 28.x** - Masaüstü uygulama framework
- **React 18.x** - UI framework
- **TypeScript 5.x** - Type-safe JavaScript
- **Vite 5.x** - Build tool ve dev server

### PDF İşlemleri
- **pdf-lib** - PDF oluşturma ve düzenleme
- **pdfjs-dist** - PDF okuma ve görüntüleme
- **@pdf-lib/fontkit** - Unicode font desteği

### Word İşlemleri
- **docx** - Word belgesi oluşturma
- **mammoth** - Word → HTML dönüştürme

### Editör
- **react-quill** - WYSIWYG rich text editör
- **quill-table** - Tablo düzenleme desteği

### UI/UX
- **react-icons** - Icon seti
- **react-hotkeys-hook** - Klavye kısayolu yönetimi
- Modern CSS (Variables, Animations, Glassmorphism)

## 📚 Dokümantasyon

Kapsamlı dokümantasyon için aşağıdaki dosyalara bakın:

- **[Kullanıcı Kılavuzu](docs/USER_GUIDE.md)** - Kurulum, kullanım, klavye kısayolları, sorun giderme
- **[Teknik Dokümantasyon](docs/TECHNICAL.md)** - Mimari, API referansı, geliştirme ortamı
- **[Geliştirici Rehberi](docs/DEVELOPER_GUIDE.md)** - Kod standartları, component yapısı, best practices
- **[Örnekler ve Senaryolar](docs/EXAMPLES.md)** - Kullanım senaryoları, kod örnekleri

## ⌨️ Klavye Kısayolları

| Kısayol | Açıklama |
|---------|----------|
| `Ctrl+O` | Dosya Aç |
| `Ctrl+S` | Kaydet |
| `Ctrl+Z` | Geri Al |
| `Ctrl+Y` / `Ctrl+Shift+Z` | Yinele |
| `Ctrl+B` | Kalın |
| `Ctrl+I` | İtalik |
| `Ctrl+U` | Altı Çizili |
| `Ctrl+?` | Klavye Kısayolları |

Tüm kısayollar için uygulama içinde `Ctrl+?` tuşlarına basın.

## 🎨 Unicode Font Desteği

Türkçe karakterlerin (ş, ğ, ü, ö, ç, ı, İ) PDF'de doğru görünmesi için Unicode font gereklidir.

### Font Yükleme

1. [Noto Sans Regular TTF](https://fonts.google.com/noto/specimen/Noto+Sans) fontunu indirin
2. `renderer/public/assets/NotoSans-Regular.ttf` konumuna koyun
3. Uygulama otomatik olarak lokal fontu kullanacaktır

**Not:** Font dosyası yoksa, uygulama CDN'den yüklemeyi deneyecektir. CDN erişilemezse, Türkçe karakterler ASCII'ye dönüştürülecektir (ş→s, ğ→g, vb.).

## 📋 Proje Yapısı

```
word-to-pdf/
├── main/                 # Electron main process
│   ├── main.ts
│   └── preload.ts
├── renderer/            # React uygulaması
│   ├── src/
│   │   ├── components/  # React bileşenleri
│   │   ├── contexts/    # React Context'ler
│   │   ├── utils/       # Yardımcı fonksiyonlar
│   │   └── styles/      # CSS dosyaları
│   └── public/          # Statik dosyalar
├── docs/               # Dokümantasyon
└── release/            # Build çıktısı
```

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'feat: Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

### Kod Standartları

- TypeScript strict mode
- Functional React components
- CSS Variables kullanımı
- Mobile-first responsive design

Detaylar için [Geliştirici Rehberi](docs/DEVELOPER_GUIDE.md) dosyasına bakın.

## 📝 Lisans

MIT License - Detaylar için `LICENSE` dosyasına bakın.

## 🙏 Teşekkürler

Bu proje aşağıdaki açık kaynak kütüphaneleri kullanmaktadır:
- [Electron](https://www.electronjs.org/)
- [React](https://react.dev/)
- [pdf-lib](https://pdf-lib.js.org/)
- [Quill](https://quilljs.com/)
- Ve diğerleri...

---

**Son Güncelleme:** 2024

