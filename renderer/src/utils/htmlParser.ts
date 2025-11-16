// HTML'i parse edip yapılandırılmış içeriğe dönüştürme

export interface TextBlock {
  text: string;
  type: 'paragraph' | 'heading' | 'list' | 'break';
  level?: number; // heading seviyesi veya list seviyesi
  isBold?: boolean;
  isItalic?: boolean;
}

export function parseHTML(html: string): TextBlock[] {
  const blocks: TextBlock[] = [];
  
  // HTML'i normalize et - satır sonlarını koru
  let normalizedHtml = html
    .replace(/<br\s*\/?>/gi, '<BREAK>')
    .replace(/<\/p>/gi, '</p><BREAK>')
    .replace(/<\/div>/gi, '</div><BREAK>')
    .replace(/<\/h([1-6])>/gi, '</h$1><BREAK><BREAK>')
    .replace(/<\/li>/gi, '</li><BREAK>')
    .replace(/<\/ul>|<\/ol>/gi, '<BREAK>');
  
  // Tüm HTML içeriğini sırayla işle
  const allMatches: Array<{ type: string; text: string; level?: number; index: number }> = [];
  
  // Başlıkları bul
  const headingRegex = /<h([1-6])[^>]*>(.*?)<\/h[1-6]>/gis;
  let match;
  while ((match = headingRegex.exec(normalizedHtml)) !== null) {
    allMatches.push({
      type: 'heading',
      text: extractText(match[2]),
      level: parseInt(match[1]),
      index: match.index,
    });
  }
  
  // Paragrafları bul
  const paragraphRegex = /<p[^>]*>(.*?)<\/p>/gis;
  paragraphRegex.lastIndex = 0;
  while ((match = paragraphRegex.exec(normalizedHtml)) !== null) {
    allMatches.push({
      type: 'paragraph',
      text: extractText(match[1]),
      index: match.index,
    });
  }
  
  // Listeleri bul
  const listItemRegex = /<li[^>]*>(.*?)<\/li>/gis;
  listItemRegex.lastIndex = 0;
  while ((match = listItemRegex.exec(normalizedHtml)) !== null) {
    allMatches.push({
      type: 'list',
      text: extractText(match[1]),
      index: match.index,
    });
  }
  
  // Div'leri bul (paragraf olarak işle)
  const divRegex = /<div[^>]*>(.*?)<\/div>/gis;
  divRegex.lastIndex = 0;
  while ((match = divRegex.exec(normalizedHtml)) !== null) {
    const text = extractText(match[1]);
    if (text.trim() && !allMatches.some(m => m.index === match.index)) {
      allMatches.push({
        type: 'paragraph',
        text: text,
        index: match.index,
      });
    }
  }
  
  // Index'e göre sırala
  allMatches.sort((a, b) => a.index - b.index);
  
  // Blokları oluştur
  allMatches.forEach(match => {
    if (match.text.trim()) {
      if (match.type === 'heading') {
        blocks.push({
          text: match.text.trim(),
          type: 'heading',
          level: match.level,
        });
      } else if (match.type === 'list') {
        blocks.push({
          text: '• ' + match.text.trim(),
          type: 'list',
        });
      } else {
        blocks.push({
          text: match.text.trim(),
          type: 'paragraph',
        });
      }
    }
  });
  
  // Eğer hiç blok bulunamadıysa, tüm HTML'den metin çıkar
  if (blocks.length === 0) {
    const text = extractText(normalizedHtml.replace(/<BREAK>/g, '\n'));
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    lines.forEach(line => {
      if (line.trim()) {
        blocks.push({
          text: line.trim(),
          type: 'paragraph',
        });
      }
    });
  }
  
  return blocks;
}

function extractText(html: string): string {
  // HTML etiketlerini kaldır ve entity'leri decode et
  return html
    .replace(/<[^>]*>/g, '') // HTML etiketlerini kaldır
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/\s+/g, ' ') // Çoklu boşlukları tek boşluğa çevir
    .trim();
}

