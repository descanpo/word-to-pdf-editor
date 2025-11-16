// Unicode font yükleme yardımcı fonksiyonu
// Noto Sans fontunu CDN'den veya lokal dosyadan yükler (Türkçe karakter desteği için)

export async function loadUnicodeFont(): Promise<ArrayBuffer> {
  // Önce lokal dosyadan yüklemeyi dene
  try {
    const localFontPath = '/assets/NotoSans-Regular.ttf';
    console.log('Lokal font yükleniyor:', localFontPath);
    const localResponse = await fetch(localFontPath);
    
    if (localResponse.ok) {
      const arrayBuffer = await localResponse.arrayBuffer();
      console.log('Lokal font başarıyla yüklendi, boyut:', arrayBuffer.byteLength);
      return arrayBuffer;
    }
  } catch (error) {
    console.warn('Lokal font yüklenemedi:', error);
  }

  // Birden fazla CDN denemesi (sadece TTF formatı - pdf-lib TTF bekliyor)
  const fontUrls = [
    'https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/notosans/NotoSans-Regular.ttf',
    'https://github.com/google/fonts/raw/main/ofl/notosans/NotoSans-Regular.ttf',
    'https://raw.githubusercontent.com/google/fonts/main/ofl/notosans/NotoSans-Regular.ttf',
  ];

  for (const fontUrl of fontUrls) {
    try {
      console.log('Font CDN\'den yükleniyor:', fontUrl);
      const response = await fetch(fontUrl, {
        mode: 'cors',
        cache: 'default',
      });
      
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        console.log('Font başarıyla yüklendi, boyut:', arrayBuffer.byteLength);
        return arrayBuffer;
      } else {
        console.warn('Font yüklenemedi, status:', response.status, fontUrl);
      }
    } catch (error) {
      console.warn('Font yükleme hatası:', error, fontUrl);
      continue;
    }
  }
  
  throw new Error('Tüm font kaynaklarından yükleme başarısız oldu. İnternet bağlantınızı kontrol edin veya font dosyasını manuel olarak ekleyin.');
}

// Alternatif: Base64 encoded Noto Sans (küçük bir subset)
// Bu daha güvenilir ama dosya boyutu büyük olabilir
export const NOTO_SANS_BASE64 = '';

