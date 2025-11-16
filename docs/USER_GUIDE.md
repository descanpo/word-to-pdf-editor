# Word PDF Editor - Kullanıcı Kılavuzu

## İçindekiler

1. [Kurulum](#kurulum)
2. [Temel Kullanım](#temel-kullanım)
3. [Gelişmiş Özellikler](#gelişmiş-özellikler)
4. [Klavye Kısayolları](#klavye-kısayolları)
5. [Sorun Giderme](#sorun-giderme)
6. [SSS](#sss)

## Kurulum

### Sistem Gereksinimleri

- Windows 10 veya üzeri
- En az 100 MB boş disk alanı
- İnternet bağlantısı (font yükleme için)

### Kurulum Adımları

1. Uygulama portable (taşınabilir) bir exe dosyasıdır, kurulum gerektirmez
2. İndirilen `.exe` dosyasını istediğiniz konuma kopyalayın
3. Çift tıklayarak uygulamayı başlatın

**Not:** İlk çalıştırmada Windows Defender veya antivirüs uyarısı alabilirsiniz. Bu normaldir, "Yine de çalıştır" seçeneğini seçin.

## Temel Kullanım

### Dosya Dönüştürme

#### Word'den PDF'e Dönüştürme

1. Ana ekranda "Dönüştürücü" sekmesine gidin
2. "Word → PDF" seçeneğini seçin
3. "Dosya Seç ve Dönüştür" butonuna tıklayın
4. Dönüştürmek istediğiniz Word dosyasını seçin
5. Kaydetmek istediğiniz konumu seçin
6. Dönüştürme tamamlandığında başarı mesajı görünecektir

#### PDF'den Word'e Dönüştürme

1. "Dönüştürücü" sekmesinde "PDF → Word" seçeneğini seçin
2. "Dosya Seç ve Dönüştür" butonuna tıklayın
3. Dönüştürmek istediğiniz PDF dosyasını seçin
4. Kaydetmek istediğiniz konumu seçin

**Not:** PDF'den Word'e dönüştürmede bazı formatlamalar kaybolabilir.

### PDF Düzenleme

1. "Düzenleyici" sekmesine gidin
2. "PDF Yükle" butonuna tıklayın
3. Düzenlemek istediğiniz PDF dosyasını seçin
4. Editör açıldığında:
   - Metin düzenleme: Quill editörü kullanarak Word gibi düzenleyebilirsiniz
   - Formatlama: Kalın, italik, renk, hizalama seçenekleri mevcuttur
   - Sayfa geçişi: Sayfa numaralarına tıklayarak sayfalar arası geçiş yapabilirsiniz
5. Değişiklikleri görmek için "Önizleme" butonuna tıklayın
6. "Kaydet" butonuna tıklayarak düzenlenmiş PDF'i kaydedin

### Word Düzenleme

1. "Düzenleyici" sekmesinde "Word Yükle" butonuna tıklayın
2. Düzenlemek istediğiniz Word dosyasını seçin
3. Quill editörü ile içeriği düzenleyin:
   - Başlıklar, paragraflar, listeler
   - Formatlama (kalın, italik, renk)
   - Tablolar
   - Görseller
4. "Kaydet" butonuna tıklayarak değişiklikleri kaydedin

## Gelişmiş Özellikler

### Undo/Redo (Geri Al/Yinele)

- **Geri Al:** `Ctrl+Z` veya toolbar'daki geri al butonu
- **Yinele:** `Ctrl+Y` veya `Ctrl+Shift+Z` veya toolbar'daki yinele butonu
- Maksimum 50 adım geri alabilirsiniz

### Dosya Geçmişi

- Son açılan 10 dosya otomatik olarak kaydedilir
- Toolbar'daki saat ikonuna tıklayarak dosya geçmişine erişebilirsiniz
- Dosya geçmişinden hızlıca dosya açabilirsiniz
- Geçmişi temizlemek için "Tümünü Temizle" butonunu kullanın

### Tablo Düzenleme

- Quill editöründe tablo eklemek için toolbar'daki tablo butonunu kullanın
- Tablo ekleme, satır/sütun ekleme/silme, hücre birleştirme desteklenir
- Tablolar PDF ve Word'e doğru şekilde aktarılır

### Klavye Kısayolları

Detaylı kısayol listesi için `Ctrl+?` tuşlarına basın veya toolbar'daki yardım butonuna tıklayın.

## Klavye Kısayolları

### Genel Kısayollar

| Kısayol | Açıklama |
|---------|----------|
| `Ctrl+O` | Dosya Aç |
| `Ctrl+S` | Kaydet |
| `Ctrl+Z` | Geri Al |
| `Ctrl+Y` / `Ctrl+Shift+Z` | Yinele |
| `Ctrl+?` | Klavye Kısayolları |

### Metin Formatlama

| Kısayol | Açıklama |
|---------|----------|
| `Ctrl+B` | Kalın |
| `Ctrl+I` | İtalik |
| `Ctrl+U` | Altı Çizili |

### Sayfa Geçişi

| Kısayol | Açıklama |
|---------|----------|
| `Page Up` | Önceki Sayfa |
| `Page Down` | Sonraki Sayfa |

## Sorun Giderme

### PDF Yüklenirken Hata

**Hata:** "Cannot perform Construct on a detached ArrayBuffer"

**Çözüm:** Bu hata genellikle düzeltilmiştir. Hala görüyorsanız:
1. Uygulamayı kapatıp yeniden açın
2. PDF dosyasının bozuk olmadığından emin olun
3. Farklı bir PDF dosyası deneyin

### Türkçe Karakterler Görünmüyor

**Sorun:** PDF'de Türkçe karakterler (ş, ğ, ü, ö, ç, ı, İ) düzgün görünmüyor

**Çözüm:**
1. İnternet bağlantınızı kontrol edin (font CDN'den yükleniyor)
2. Alternatif olarak, `renderer/public/assets/` klasörüne `NotoSans-Regular.ttf` fontunu ekleyin
3. Font dosyası yoksa, Türkçe karakterler otomatik olarak ASCII'ye dönüştürülecektir

### Önizleme Çalışmıyor

**Sorun:** PDF düzenledikten sonra önizleme orijinal dosyayı gösteriyor

**Çözüm:**
1. İçerik değişikliklerinden sonra birkaç saniye bekleyin
2. "Önizleme" butonuna tekrar tıklayın
3. Sayfa geçişi yaparak önizlemeyi yenileyin

### Dosya Kaydedilemiyor

**Sorun:** "Electron API bulunamadı" hatası

**Çözüm:**
1. Uygulamanın Electron modunda çalıştığından emin olun
2. Tarayıcıda test ediyorsanız, Electron uygulamasını kullanın
3. Uygulamayı yeniden başlatın

## SSS

### S: Hangi dosya formatları destekleniyor?

**C:** 
- Word: `.docx`, `.doc`
- PDF: `.pdf`

### S: PDF düzenleme sırasında orijinal dosya değişiyor mu?

**C:** Hayır, orijinal dosya değişmez. Düzenlenmiş versiyonu yeni bir dosya olarak kaydedersiniz.

### S: Büyük dosyalar yüklenebilir mi?

**C:** Evet, ancak çok büyük dosyalar (100MB+) performans sorunlarına neden olabilir. Önerilen maksimum dosya boyutu 50MB'dir.

### S: Offline çalışıyor mu?

**C:** Evet, temel özellikler offline çalışır. Ancak Unicode font yükleme için ilk kullanımda internet bağlantısı gerekebilir.

### S: Birden fazla dosya aynı anda düzenlenebilir mi?

**C:** Hayır, şu anda tek seferde bir dosya düzenlenebilir. Yeni dosya açmak için mevcut dosyayı kapatmanız gerekir.

### S: Otomatik kaydetme var mı?

**C:** Şu anda otomatik kaydetme yoktur. Değişikliklerinizi kaybetmemek için düzenli olarak "Kaydet" butonuna tıklayın.

### S: Dark mode nasıl açılır?

**C:** Sağ üst köşedeki tema değiştirme butonuna tıklayın. Varsayılan olarak dark mode aktiftir.

### S: Klavye kısayolları çalışmıyor

**C:** 
1. Editörün odakta olduğundan emin olun
2. `Ctrl+?` ile kısayol listesini kontrol edin
3. Tarayıcı eklentileri kısayolları engelleyebilir

## Destek

Sorun yaşıyorsanız veya önerileriniz varsa:
- GitHub Issues: [Proje sayfası]
- E-posta: [İletişim bilgisi]

---

**Son Güncelleme:** 2024

