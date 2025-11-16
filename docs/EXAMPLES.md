# Word PDF Editor - Örnekler ve Senaryolar

## Yaygın Kullanım Senaryoları

### Senaryo 1: Word Belgesini PDF'e Dönüştürme

**Durum:** Bir Word belgesini PDF formatına dönüştürmek istiyorsunuz.

**Adımlar:**
1. Uygulamayı açın
2. "Dönüştürücü" sekmesine gidin
3. "Word → PDF" seçeneğini seçin
4. "Dosya Seç ve Dönüştür" butonuna tıklayın
5. Word dosyanızı seçin
6. Kaydetmek istediğiniz konumu seçin
7. Dönüştürme tamamlandığında başarı mesajı görünecektir

**Beklenen Sonuç:** Word belgesi PDF formatına dönüştürülür, formatlamalar korunur.

### Senaryo 2: PDF Düzenleme ve Kaydetme

**Durum:** Mevcut bir PDF dosyasında metin düzenlemeleri yapmak istiyorsunuz.

**Adımlar:**
1. "Düzenleyici" sekmesine gidin
2. "PDF Yükle" butonuna tıklayın
3. PDF dosyanızı seçin
4. Editörde metinleri düzenleyin:
   - Metin seçin ve değiştirin
   - Formatlama uygulayın (kalın, italik, renk)
   - Hizalama ayarlayın
5. "Önizleme" butonuna tıklayarak değişiklikleri kontrol edin
6. "Kaydet" butonuna tıklayın
7. Yeni dosya adı ve konumu seçin

**Beklenen Sonuç:** Düzenlenmiş PDF yeni bir dosya olarak kaydedilir, orijinal dosya değişmez.

### Senaryo 3: Word Belgesi Düzenleme

**Durum:** Word belgesinde içerik ve formatlama değişiklikleri yapmak istiyorsunuz.

**Adımlar:**
1. "Düzenleyici" sekmesinde "Word Yükle" butonuna tıklayın
2. Word dosyanızı seçin
3. Editörde düzenlemeler yapın:
   - Metin ekleyin/çıkarın
   - Başlıklar ekleyin
   - Listeler oluşturun
   - Tablolar ekleyin
   - Görseller ekleyin
4. "Kaydet" butonuna tıklayın
5. Dosya adı ve konumu seçin

**Beklenen Sonuç:** Düzenlenmiş Word belgesi kaydedilir, tüm formatlamalar korunur.

## Kod Örnekleri

### Utility Fonksiyonu Kullanımı

#### History Manager

```typescript
import { HistoryManager } from '../utils/historyManager';

const historyManager = new HistoryManager(50);

// State'i history'ye ekle
historyManager.push(currentState);

// Geri al
const previousState = historyManager.undo();
if (previousState) {
  setState(previousState);
}

// Yinele
const nextState = historyManager.redo();
if (nextState) {
  setState(nextState);
}
```

#### Keyboard Shortcuts

```typescript
import { KeyboardShortcutManager } from '../utils/keyboardShortcuts';

const shortcutManager = new KeyboardShortcutManager();

shortcutManager.register({
  key: 's',
  ctrl: true,
  action: () => {
    handleSave();
  },
  description: 'Save',
});

// Event listener
document.addEventListener('keydown', (e) => {
  shortcutManager.handleKeyDown(e);
});
```

#### File History

```typescript
import { addToFileHistory, getFileHistory } from '../utils/fileHistory';

// Dosya açıldığında
addToFileHistory({
  path: filePath,
  name: fileName,
  type: 'pdf',
});

// Geçmişi oku
const history = getFileHistory();
const recentFiles = getRecentFiles(5);
```

### PDF İşlemleri

#### PDF Yükleme

```typescript
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';

// PDF yükleme
const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
const pdf = await loadingTask.promise;

// pdf-lib ile düzenleme için
const pdfDoc = await PDFDocument.load(arrayBuffer);
```

#### PDF'e Metin Ekleme

```typescript
import { parseHTMLToParagraphs, renderParagraphsToPDF } from '../utils/pdfTextRenderer';

const paragraphs = parseHTMLToParagraphs(htmlContent);
const page = pdfDoc.addPage([595, 842]);

const result = renderParagraphsToPDF(
  paragraphs,
  page,
  font,
  boldFont,
  italicFont,
  595, // pageWidth
  842, // pageHeight
  43,  // margin
  509, // maxWidth
  799  // startY
);
```

### Word İşlemleri

#### Word Yükleme

```typescript
import mammoth from 'mammoth';

const result = await mammoth.convertToHtml({ arrayBuffer });
const html = result.value;
```

#### Word Kaydetme

```typescript
import * as docx from 'docx';
import { htmlToDocxElements } from '../utils/htmlToDocx';

const elements = htmlToDocxElements(html);
const doc = new docx.Document({
  sections: [{
    children: elements,
  }],
});

const blob = await docx.Packer.toBlob(doc);
const arrayBuffer = await blob.arrayBuffer();
```

## Best Practices

### Performance

```typescript
// Good: Debounced history push
const handleContentChange = useCallback((content: string) => {
  setPageContents(prev => {
    const updated = { ...prev, [currentPage]: content };
    setTimeout(() => {
      historyManagerRef.current.push(updated);
    }, 500); // Debounce
    return updated;
  });
}, [currentPage]);

// Good: Memoized expensive calculations
const processedData = useMemo(() => {
  return expensiveCalculation(rawData);
}, [rawData]);
```

### Error Handling

```typescript
// Good: Comprehensive error handling
try {
  await riskyOperation();
  showNotification('success', 'İşlem başarılı');
} catch (error: any) {
  console.error('Operation failed:', error);
  showNotification('error', `Hata: ${error.message || 'Bilinmeyen hata'}`);
  // Fallback action
}
```

### State Management

```typescript
// Good: Typed state with proper updates
const [pageContents, setPageContents] = useState<{ [key: number]: string }>({});

// Update single page
setPageContents(prev => ({
  ...prev,
  [currentPage]: newContent
}));

// Update multiple pages
setPageContents(prev => ({
  ...1: 'content1',
  ...2: 'content2',
  ...prev
}));
```

### Component Patterns

```typescript
// Good: Custom hook for reusable logic
function useFileHistory() {
  const [history, setHistory] = useState<FileHistoryItem[]>([]);
  
  useEffect(() => {
    setHistory(getFileHistory());
  }, []);
  
  const addFile = useCallback((item: Omit<FileHistoryItem, 'id' | 'timestamp'>) => {
    addToFileHistory(item);
    setHistory(getFileHistory());
  }, []);
  
  return { history, addFile };
}
```

## Performance Optimizasyon Örnekleri

### Lazy Loading

```typescript
// Lazy load heavy components
const HeavyComponent = lazy(() => import('./HeavyComponent'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <HeavyComponent />
    </Suspense>
  );
}
```

### Virtual Scrolling (Gelecek)

```typescript
// For long documents
import { useVirtualizer } from '@tanstack/react-virtual';

const virtualizer = useVirtualizer({
  count: items.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 50,
});
```

### Debouncing

```typescript
// Debounce search input
const [searchTerm, setSearchTerm] = useState('');
const debouncedSearch = useMemo(
  () => debounce((term: string) => {
    performSearch(term);
  }, 300),
  []
);

useEffect(() => {
  debouncedSearch(searchTerm);
}, [searchTerm, debouncedSearch]);
```

---

**Son Güncelleme:** 2024

