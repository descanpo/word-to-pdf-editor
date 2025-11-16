# Word PDF Editor - Teknik Dokümantasyon

## Mimari Genel Bakış

Word PDF Editor, Electron tabanlı bir masaüstü uygulamasıdır. Modern web teknolojileri (React, TypeScript) kullanılarak geliştirilmiştir.

### Teknoloji Stack

- **Framework:** Electron 28.x
- **Frontend:** React 18.x + TypeScript 5.x
- **Build Tool:** Vite 5.x
- **PDF İşlemleri:** pdf-lib, pdfjs-dist
- **Word İşlemleri:** docx, mammoth
- **Editör:** ReactQuill (Quill.js)
- **Styling:** CSS Variables, Modern CSS

### Proje Yapısı

```
word-to-pdf/
├── main/                 # Electron main process
│   ├── main.ts          # Ana Electron process
│   └── preload.ts       # Preload script
├── renderer/            # React uygulaması
│   ├── src/
│   │   ├── components/  # React bileşenleri
│   │   ├── contexts/    # React Context'ler
│   │   ├── utils/       # Yardımcı fonksiyonlar
│   │   └── styles/      # CSS dosyaları
│   └── public/          # Statik dosyalar
├── docs/                # Dokümantasyon
└── dist-electron/       # Build çıktısı
```

## Veri Akışı

### PDF Düzenleme Akışı

1. **Yükleme:**
   - Kullanıcı PDF dosyası seçer
   - `pdfjsLib.getDocument()` ile PDF okunur
   - `PDFDocument.load()` ile pdf-lib'e yüklenir
   - Her sayfadan metin çıkarılır (`extractPageTexts`)

2. **Düzenleme:**
   - Her sayfa içeriği `pageContents` state'inde tutulur
   - ReactQuill ile kullanıcı düzenleme yapar
   - Değişiklikler `handleContentChange` ile state'e yazılır
   - History manager değişiklikleri takip eder

3. **Önizleme:**
   - `generatePreviewPDF` fonksiyonu çağrılır
   - HTML içerik `parseHTMLToParagraphs` ile parse edilir
   - `renderParagraphsToPDF` ile PDF'e render edilir
   - Yeni PDF `pdfjsLib` ile yüklenip canvas'a çizilir

4. **Kaydetme:**
   - `savePDF` fonksiyonu çağrılır
   - Aynı render mantığı kullanılır
   - `pdfLibDoc.save()` ile byte array oluşturulur
   - Electron API ile dosyaya yazılır

### Word Düzenleme Akışı

1. **Yükleme:**
   - Word dosyası seçilir
   - `mammoth.convertToHtml()` ile HTML'e dönüştürülür
   - ReactQuill'e yüklenir

2. **Düzenleme:**
   - Quill editörü ile düzenleme yapılır
   - HTML içerik state'te tutulur

3. **Kaydetme:**
   - `htmlToDocxElements` ile HTML DOCX elementlerine dönüştürülür
   - `docx.Packer.toBlob()` ile blob oluşturulur
   - Electron API ile dosyaya yazılır

## API Referansı

### Electron API

Uygulama, `preload.ts` üzerinden güvenli bir API sağlar:

```typescript
window.electronAPI = {
  selectFile(options?: { filters?: any[] }): Promise<string | File | null>
  saveFile(options?: { filters?: any[], defaultPath?: string }): Promise<string | null>
  readFile(filePath: string | File): Promise<number[]>
  writeFile(filePath: string, data: Uint8Array): Promise<boolean>
}
```

### Utility Fonksiyonları

#### `historyManager.ts`

```typescript
class HistoryManager {
  push(state: any): void
  undo(): any | null
  redo(): any | null
  canUndo(): boolean
  canRedo(): boolean
  clear(): void
}
```

#### `keyboardShortcuts.ts`

```typescript
class KeyboardShortcutManager {
  register(shortcut: KeyboardShortcut): void
  unregister(key: string): void
  handleKeyDown(event: KeyboardEvent): boolean
  enable(): void
  disable(): void
}
```

#### `fileHistory.ts`

```typescript
function getFileHistory(): FileHistoryItem[]
function addToFileHistory(item: Omit<FileHistoryItem, 'id' | 'timestamp'>): void
function removeFromFileHistory(id: string): void
function clearFileHistory(): void
function getRecentFiles(count?: number): FileHistoryItem[]
```

#### `pdfTextRenderer.ts`

```typescript
function parseHTMLToParagraphs(html: string): Paragraph[]
function renderParagraphsToPDF(
  paragraphs: Paragraph[],
  page: PDFPage,
  font: PDFFont,
  boldFont: PDFFont | null,
  italicFont: PDFFont | null,
  pageWidth: number,
  pageHeight: number,
  margin: number,
  maxWidth: number,
  startY: number
): { yPosition: number; needsNewPage: boolean }
```

## Geliştirme Ortamı Kurulumu

### Gereksinimler

- Node.js 18+ 
- npm veya yarn
- Git (opsiyonel)

### Kurulum

```bash
# Projeyi klonlayın
git clone [repository-url]
cd word-to-pdf

# Bağımlılıkları yükleyin
npm install

# Geliştirme modunda çalıştırın
npm run electron:dev
```

### Build

```bash
# Production build
npm run electron:build

# Sadece Electron main process build
npm run build:electron

# Sadece renderer build
npm run build
```

## Build ve Deployment Süreci

### Electron Builder Yapılandırması

`package.json` içinde `build` bölümü:

```json
{
  "build": {
    "appId": "com.wordtopdf.app",
    "productName": "Word PDF Editor",
    "win": {
      "target": [{
        "target": "portable",
        "arch": ["x64"]
      }]
    }
  }
}
```

### Build Adımları

1. TypeScript derleme: `tsc`
2. Renderer build: `vite build`
3. Electron build: `electron-builder`
4. Çıktı: `release/` klasöründe portable exe

## Test Stratejisi

### Manuel Test Senaryoları

1. **PDF Düzenleme:**
   - PDF yükleme
   - Metin düzenleme
   - Formatlama (kalın, italik, renk)
   - Sayfa geçişi
   - Önizleme
   - Kaydetme

2. **Word Düzenleme:**
   - Word yükleme
   - İçerik düzenleme
   - Formatlama korunması
   - Kaydetme

3. **Dönüştürme:**
   - Word → PDF
   - PDF → Word

4. **Özellikler:**
   - Undo/Redo
   - Klavye kısayolları
   - Dosya geçmişi
   - Dark/Light mode

### Performans Testleri

- Büyük dosyalar (50MB+)
- Çok sayfalı PDF'ler (100+ sayfa)
- Uzun düzenleme oturumları
- Bellek kullanımı

## Güvenlik

### Electron Güvenlik Best Practices

1. **Context Isolation:** Aktif
2. **Node Integration:** Devre dışı (renderer process)
3. **Preload Script:** Güvenli API exposure
4. **CSP:** Content Security Policy uygulanmalı

### Dosya İşlemleri

- Tüm dosya işlemleri main process üzerinden yapılır
- Kullanıcı onayı gerektirir
- Path validation yapılır

## Performans Optimizasyonları

### Uygulanan Optimizasyonlar

1. **Lazy Loading:** Büyük bileşenler için
2. **Debouncing:** History push işlemleri
3. **Memoization:** React.memo, useMemo
4. **ArrayBuffer Slicing:** Detached buffer hatalarını önlemek için

### Gelecek Optimizasyonlar

- Virtual scrolling (uzun belgeler için)
- Web Workers (PDF işleme için)
- IndexedDB (büyük dosyalar için)

## Hata Yönetimi

### Hata Türleri

1. **Dosya Okuma/Yazma Hataları:** Try-catch ile yakalanır
2. **PDF İşleme Hataları:** pdfjs ve pdf-lib hataları
3. **Font Yükleme Hataları:** Fallback mekanizması
4. **ArrayBuffer Hataları:** Slicing ile çözüldü

### Loglama

- Console.log: Geliştirme modunda
- Error boundaries: React hataları için
- User notifications: Kullanıcıya gösterilen hatalar

---

**Son Güncelleme:** 2024

