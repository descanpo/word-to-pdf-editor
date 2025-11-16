import mammoth from 'mammoth';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as docx from 'docx';
import fontkit from '@pdf-lib/fontkit';
import * as pdfjsLib from 'pdfjs-dist';
import { loadUnicodeFont } from './fontLoader';
import { transliterateTurkish, hasTurkishCharacters } from './textUtils';
import { parseHTML, TextBlock } from './htmlParser';

declare global {
  interface Window {
    electronAPI?: {
      selectFile: (options?: { filters?: any[] }) => Promise<string | File | null>;
      saveFile: (options?: { filters?: any[], defaultPath?: string }) => Promise<string | null>;
      readFile: (filePath: string | File) => Promise<number[]>;
      writeFile: (filePath: string, data: Uint8Array) => Promise<boolean>;
    };
  }
}

export async function convertWordToPdf() {
  if (!window.electronAPI) {
    throw new Error('Electron API bulunamadı');
  }

  // Word dosyası seç
  const inputPath = await window.electronAPI.selectFile({
    filters: [
      { name: 'Word Documents', extensions: ['docx', 'doc'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (!inputPath) {
    throw new Error('Dosya seçilmedi');
  }

  // Dosyayı oku
  let arrayBuffer: ArrayBuffer;
  
  // Tarayıcı modunda File object kullan
  if (typeof File !== 'undefined' && inputPath instanceof File) {
    arrayBuffer = await inputPath.arrayBuffer();
  } else {
    // Electron modunda dosya yolundan oku
    const fileData = await window.electronAPI.readFile(inputPath);
    arrayBuffer = new Uint8Array(fileData).buffer;
  }

  // Word'ü HTML'e dönüştür - sayfa yapısını korumak için style mapping
  const result = await mammoth.convertToHtml(
    { arrayBuffer },
    {
      styleMap: [
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
        "p[style-name='Heading 4'] => h4:fresh",
        "p[style-name='Heading 5'] => h5:fresh",
        "p[style-name='Heading 6'] => h6:fresh",
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Subtitle'] => h2:fresh",
      ],
      includeDefaultStyleMap: true,
    }
  );
  const html = result.value;

  // HTML'i PDF'e dönüştür
  const pdfDoc = await PDFDocument.create();
  
  // Fontkit'i kaydet (Unicode font desteği için)
  try {
    pdfDoc.registerFontkit(fontkit);
    console.log('Fontkit başarıyla kaydedildi');
  } catch (error) {
    console.error('Fontkit kaydedilemedi:', error);
    throw new Error('Fontkit kaydedilemedi. Unicode font desteği çalışmayacak.');
  }
  
  // Unicode font yükle
  let customFont;
  let useTransliteration = false;
  
  try {
    console.log('Unicode font yükleniyor...');
    const fontBytes = await loadUnicodeFont();
    customFont = await pdfDoc.embedFont(fontBytes);
    console.log('Unicode font başarıyla embed edildi');
  } catch (error) {
    console.error('Unicode font yüklenemedi:', error);
    // Font yüklenemezse transliteration kullan
    console.warn('Font yüklenemedi, Türkçe karakterler ASCII\'ye dönüştürülecek');
    useTransliteration = true;
    
    // Standart font kullan (Unicode desteklemez ama en azından çalışır)
    try {
      customFont = await pdfDoc.embedStandardFont(StandardFonts.Helvetica);
    } catch (embedError) {
      throw new Error('Font yüklenemedi ve standart font da embed edilemedi.');
    }
  }
  
  // HTML'i parse et ve yapılandırılmış bloklara dönüştür
  const blocks = parseHTML(html);
  
  // Font yüklenemediyse Türkçe karakterleri ASCII'ye dönüştür
  if (useTransliteration) {
    blocks.forEach(block => {
      if (hasTurkishCharacters(block.text)) {
        block.text = transliterateTurkish(block.text);
      }
    });
  }

  // PDF sayfa ayarları
  const pageWidth = 595; // A4 genişlik
  const pageHeight = 842; // A4 yükseklik
  const margin = 50;
  const maxWidth = pageWidth - (margin * 2);
  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let yPosition = pageHeight - margin;
  const baseLineHeight = 16;
  const paragraphSpacing = 8;
  const headingSpacing = 12;

  // Her bloğu işle
  for (const block of blocks) {
    // Sayfa sonu kontrolü
    if (yPosition < margin + 50) {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      yPosition = pageHeight - margin;
    }

    let fontSize = 12;
    let lineHeight = baseLineHeight;
    let spacing = paragraphSpacing;
    
    // Blok tipine göre ayarları belirle
    if (block.type === 'heading') {
      const level = block.level || 1;
      fontSize = 24 - (level * 2); // H1: 22, H2: 20, H3: 18, vb.
      lineHeight = fontSize + 4;
      spacing = headingSpacing;
    } else if (block.type === 'list') {
      fontSize = 12;
      lineHeight = baseLineHeight;
      spacing = 4;
    }

    // Metni satırlara böl (word wrap)
    const words = block.text.split(' ');
    let currentLine = '';
    
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      
      // Satır genişliği kontrolü (daha doğru hesaplama)
      // Ortalama karakter genişliği: fontSize * 0.5 (monospace değil, değişken genişlik)
      const avgCharWidth = fontSize * 0.5;
      const estimatedWidth = testLine.length * avgCharWidth;
      
      // Maksimum karakter sayısı kontrolü (daha güvenilir)
      const maxChars = Math.floor(maxWidth / avgCharWidth);
      
      if (currentLine && (estimatedWidth > maxWidth || testLine.length > maxChars)) {
        // Mevcut satırı ekle
        try {
          currentPage.drawText(currentLine, {
            x: margin,
            y: yPosition,
            size: fontSize,
            font: customFont,
            color: rgb(0, 0, 0),
          });
        } catch (error: any) {
          console.error('Metin çizilirken hata:', error);
        }
        yPosition -= lineHeight;
        currentLine = word;
        
        // Sayfa sonu kontrolü
        if (yPosition < margin + 50) {
          currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
          yPosition = pageHeight - margin;
        }
      } else {
        currentLine = testLine;
      }
    }
    
    // Kalan satırı ekle
    if (currentLine) {
      try {
        currentPage.drawText(currentLine, {
          x: margin,
          y: yPosition,
          size: fontSize,
          font: customFont,
          color: rgb(0, 0, 0),
        });
      } catch (error: any) {
        console.error('Metin çizilirken hata:', error);
      }
      yPosition -= lineHeight;
    }
    
    // Bloklar arası boşluk
    yPosition -= spacing;
  }

  const pdfBytes = await pdfDoc.save();

  // PDF'i kaydet
  const defaultFileName = typeof inputPath === 'string' 
    ? inputPath.replace(/\.(docx?)$/i, '.pdf')
    : (inputPath.name?.replace(/\.(docx?)$/i, '.pdf') || 'output.pdf');
  
  const outputPath = await window.electronAPI.saveFile({
    filters: [
      { name: 'PDF Files', extensions: ['pdf'] },
    ],
    defaultPath: defaultFileName,
  });

  if (!outputPath) {
    throw new Error('Kayıt konumu seçilmedi');
  }

  // Dosyayı kaydet
  await window.electronAPI.writeFile(outputPath, pdfBytes);
}

export async function convertPdfToWord() {
  if (!window.electronAPI) {
    throw new Error('Electron API bulunamadı');
  }

  // PDF dosyası seç
  const inputPath = await window.electronAPI.selectFile({
    filters: [
      { name: 'PDF Files', extensions: ['pdf'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (!inputPath) {
    throw new Error('Dosya seçilmedi');
  }

  // PDF'i oku ve metni çıkar
  let arrayBuffer: ArrayBuffer;
  
  // Tarayıcı modunda File object kullan
  if (typeof File !== 'undefined' && inputPath instanceof File) {
    arrayBuffer = await inputPath.arrayBuffer();
  } else {
    // Electron modunda dosya yolundan oku
    const fileData = await window.electronAPI.readFile(inputPath);
    arrayBuffer = new Uint8Array(fileData).buffer;
  }
  
  // PDF.js ile metin çıkarma
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDocument = await loadingTask.promise;
  const numPages = pdfDocument.numPages;
  
  let textContent = '';
  
  // Her sayfadan metni çıkar
  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const textContentData = await page.getTextContent();
    
    // Metin öğelerini birleştir
    const pageText = textContentData.items
      .map((item: any) => item.str)
      .join(' ');
    
    textContent += pageText + '\n\n';
  }

  // Word belgesi oluştur
  const doc = new docx.Document({
    sections: [
      {
        properties: {},
        children: [
          new docx.Paragraph({
            children: [
              new docx.TextRun({
                text: textContent || 'PDF içeriği buraya gelecek',
              }),
            ],
          }),
        ],
      },
    ],
  });

  // Word belgesini kaydet
  const defaultFileName = typeof inputPath === 'string'
    ? inputPath.replace(/\.pdf$/i, '.docx')
    : (inputPath.name?.replace(/\.pdf$/i, '.docx') || 'output.docx');
  
  const outputPath = await window.electronAPI.saveFile({
    filters: [
      { name: 'Word Documents', extensions: ['docx'] },
    ],
    defaultPath: defaultFileName,
  });

  if (!outputPath) {
    throw new Error('Kayıt konumu seçilmedi');
  }

  // Tarayıcı uyumlu: toBlob kullan (toBuffer tarayıcıda çalışmaz)
  const blob = await docx.Packer.toBlob(doc);
  const docxBuffer = await blob.arrayBuffer();
  await window.electronAPI.writeFile(outputPath, new Uint8Array(docxBuffer));
}

