# Word PDF Editor - Geliştirici Rehberi

## Kod Standartları

### TypeScript

- Strict mode aktif
- Tüm fonksiyonlar tip tanımlı
- Interface'ler export edilir
- Any kullanımından kaçınılır (mümkün olduğunca)

### React

- Functional components kullanılır
- Hooks tercih edilir (useState, useEffect, useCallback, useMemo)
- Props interface'leri tanımlanır
- Component'ler tek sorumluluk prensibine uyar

### CSS

- CSS Variables kullanılır (tema desteği için)
- BEM metodolojisi önerilir (opsiyonel)
- Mobile-first yaklaşım
- Responsive breakpoints: 480px, 768px, 1024px

### Dosya İsimlendirme

- Components: PascalCase (`PDFEditor.tsx`)
- Utilities: camelCase (`historyManager.ts`)
- CSS: kebab-case (`PDFEditor.css`)
- Constants: UPPER_SNAKE_CASE

## Component Yapısı

### Component Şablonu

```typescript
import { useState, useEffect } from 'react';
import './ComponentName.css';

interface ComponentNameProps {
  // Props tanımları
}

function ComponentName({ prop1, prop2 }: ComponentNameProps) {
  // State
  const [state, setState] = useState<Type>(initialValue);

  // Effects
  useEffect(() => {
    // Effect logic
    return () => {
      // Cleanup
    };
  }, [dependencies]);

  // Handlers
  const handleAction = () => {
    // Handler logic
  };

  // Render
  return (
    <div className="component-name">
      {/* JSX */}
    </div>
  );
}

export default ComponentName;
```

### Component Organizasyonu

```
components/
├── ComponentName.tsx      # Component logic
├── ComponentName.css      # Component styles
└── ComponentName.test.tsx # Tests (opsiyonel)
```

## State Management

### Local State

- `useState` küçük component state'leri için
- `useReducer` karmaşık state logic için

### Global State

- `ThemeContext` tema yönetimi için
- `localStorage` kalıcı veri için (dosya geçmişi)

### State Patterns

```typescript
// Good: Typed state
const [count, setCount] = useState<number>(0);

// Good: Object state
const [user, setUser] = useState<User | null>(null);

// Good: Callback for complex updates
setState(prev => ({ ...prev, newValue }));
```

## Yeni Özellik Ekleme

### 1. Utility Fonksiyonu Ekleme

```typescript
// utils/newFeature.ts
export interface NewFeatureConfig {
  // Config interface
}

export function newFeatureFunction(config: NewFeatureConfig): ReturnType {
  // Implementation
}
```

### 2. Component Ekleme

1. `renderer/src/components/NewComponent.tsx` oluştur
2. `renderer/src/components/NewComponent.css` oluştur
3. Gerekli import'ları ekle
4. Parent component'e entegre et

### 3. Özellik Entegrasyonu

1. State yönetimi ekle
2. Event handler'ları ekle
3. UI güncellemeleri yap
4. Test et

### Örnek: Yeni Toolbar Butonu Ekleme

```typescript
// PDFEditor.tsx içinde
const handleNewFeature = () => {
  // Feature logic
};

// Toolbar'da
<button 
  onClick={handleNewFeature}
  className="btn-secondary"
  title="Yeni Özellik"
>
  <FiIcon /> Yeni Özellik
</button>
```

## Debugging İpuçları

### React DevTools

- Component tree inceleme
- Props ve state kontrolü
- Performance profiling

### Electron DevTools

- Main process: `console.log` kullan
- Renderer process: Browser DevTools
- Network tab: API çağrılarını izle

### Yaygın Hatalar

1. **Detached ArrayBuffer:**
   - Çözüm: `.slice(0)` kullan

2. **Memory Leaks:**
   - useEffect cleanup fonksiyonları ekle
   - Event listener'ları temizle

3. **State Update Warnings:**
   - useEffect dependency array'ini kontrol et
   - useCallback/useMemo kullan

## Pull Request Süreci

### Branch Naming

- `feature/feature-name`
- `fix/bug-description`
- `docs/documentation-update`

### Commit Messages

- Format: `type: description`
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`

### PR Checklist

- [ ] Kod standartlarına uygun
- [ ] TypeScript hataları yok
- [ ] Linter hataları yok
- [ ] Test edildi
- [ ] Dokümantasyon güncellendi (gerekirse)

## Best Practices

### Performance

- Büyük listeler için virtual scrolling
- Gereksiz re-render'ları önle (React.memo)
- Debounce/throttle kullan (input, scroll events)

### Accessibility

- Semantic HTML kullan
- ARIA attributes ekle
- Keyboard navigation desteği

### Code Quality

- DRY (Don't Repeat Yourself)
- SOLID principles
- Clean code principles
- Meaningful variable names

### Error Handling

```typescript
// Good: Try-catch with user feedback
try {
  await riskyOperation();
  showNotification('success', 'İşlem başarılı');
} catch (error: any) {
  console.error('Error:', error);
  showNotification('error', 'Hata: ' + error.message);
}
```

## Testing

### Unit Tests (Gelecek)

- Jest + React Testing Library
- Utility fonksiyonları için
- Component render testleri

### Integration Tests (Gelecek)

- Electron test framework
- End-to-end senaryolar

## Dependencies Yönetimi

### Yeni Paket Ekleme

```bash
npm install package-name
npm install -D @types/package-name  # Type definitions için
```

### Paket Güncelleme

```bash
npm update
npm audit fix  # Güvenlik güncellemeleri
```

### Önemli Paketler

- `pdf-lib`: PDF oluşturma/düzenleme
- `pdfjs-dist`: PDF okuma/görüntüleme
- `docx`: Word oluşturma
- `mammoth`: Word → HTML
- `react-quill`: WYSIWYG editör
- `quill-table`: Tablo desteği

---

**Son Güncelleme:** 2024

