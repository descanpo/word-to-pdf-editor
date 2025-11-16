import { PDFPage, rgb, PDFFont, PDFDocument } from 'pdf-lib';

interface TextRun {
  text: string;
  fontSize: number;
  color: { r: number; g: number; b: number };
  bold: boolean;
  italic: boolean;
}

interface Paragraph {
  runs: TextRun[];
  alignment: 'left' | 'center' | 'right' | 'justify';
  fontSize: number;
  lineHeight: number;
}

export function parseHTMLToParagraphs(html: string): Paragraph[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const elements = Array.from(doc.querySelectorAll('p, h1, h2, h3, h4, h5, h6'));
  const paragraphs: Paragraph[] = [];

  for (const element of elements) {
    const tagName = element.tagName.toLowerCase();
    let baseFontSize = 12;
    let lineHeight = 16;
    let alignment: 'left' | 'center' | 'right' | 'justify' = 'left';

    // Check for alignment
    const style = element.getAttribute('style') || '';
    if (style.includes('text-align: center') || element.classList.contains('ql-align-center')) {
      alignment = 'center';
    } else if (style.includes('text-align: right') || element.classList.contains('ql-align-right')) {
      alignment = 'right';
    } else if (style.includes('text-align: justify') || element.classList.contains('ql-align-justify')) {
      alignment = 'justify';
    }

    if (tagName.startsWith('h')) {
      const level = parseInt(tagName.charAt(1)) || 1;
      baseFontSize = 22 - (level * 2);
      lineHeight = baseFontSize + 4;
    } else {
      // Match editor font size (1rem ≈ 16pt)
      baseFontSize = 16;
      lineHeight = 22; // Match line-height 1.8
    }

    // Parse inline formatting
    const runs = parseInlineRuns(element, baseFontSize);
    
    if (runs.length > 0) {
      paragraphs.push({
        runs,
        alignment,
        fontSize: baseFontSize,
        lineHeight,
      });
    }
  }

  return paragraphs;
}

function parseInlineRuns(element: Element, baseFontSize: number): TextRun[] {
  const runs: TextRun[] = [];
  
  function processNode(node: Node, inheritedStyles: { bold?: boolean; italic?: boolean; color?: string; fontSize?: number } = {}) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || '';
      // Keep text even if it's just whitespace (for proper spacing)
      if (text.length > 0) {
        const color = parseColor(inheritedStyles.color || '#000000');
        runs.push({
          text: text,
          fontSize: inheritedStyles.fontSize || baseFontSize,
          color,
          bold: inheritedStyles.bold || false,
          italic: inheritedStyles.italic || false,
        });
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      const styles = { ...inheritedStyles };
      
      // Apply styles based on tag
      if (el.tagName === 'STRONG' || el.tagName === 'B') {
        styles.bold = true;
      }
      if (el.tagName === 'EM' || el.tagName === 'I') {
        styles.italic = true;
      }
      
      // Check for color in style attribute or Quill classes
      const styleAttr = el.getAttribute('style') || '';
      const classList = Array.from(el.classList);
      
      // Check style attribute for color
      const colorMatch = styleAttr.match(/color:\s*([^;]+)/);
      if (colorMatch) {
        styles.color = colorMatch[1].trim();
      }
      
      // Check Quill color classes (ql-color-*)
      if (!styles.color) {
        const colorClass = classList.find(cls => cls.startsWith('ql-color-'));
        if (colorClass) {
          // Extract color from class name (e.g., ql-color-red, ql-color-#ff0000)
          const colorValue = colorClass.replace('ql-color-', '');
          if (colorValue.startsWith('#')) {
            styles.color = colorValue;
          } else {
            // Named color, convert to hex if possible
            styles.color = colorValue;
          }
        }
      }
      
      // Check for background color
      const bgColorMatch = styleAttr.match(/background-color:\s*([^;]+)/);
      if (bgColorMatch) {
        // Background color is separate, we could use it for highlighting
      }
      
      // Check Quill background color classes (ql-bg-*)
      const bgClass = classList.find(cls => cls.startsWith('ql-bg-'));
      if (bgClass) {
        // Background color class found
      }
      
      // Check for font size in style
      const fontSizeMatch = styleAttr.match(/font-size:\s*([^;]+)/);
      if (fontSizeMatch) {
        const sizeStr = fontSizeMatch[1].trim();
        const sizeMatch = sizeStr.match(/(\d+(?:\.\d+)?)/);
        if (sizeMatch) {
          const size = parseFloat(sizeMatch[1]);
          // Convert px to points (assuming px, adjust if needed)
          styles.fontSize = size;
        }
      }
      
      // Process children
      Array.from(el.childNodes).forEach(child => processNode(child, styles));
    }
  }
  
  Array.from(element.childNodes).forEach(node => processNode(node));
  
  return runs.length > 0 ? runs : [];
}

function parseColor(colorStr: string): { r: number; g: number; b: number } {
  // Remove whitespace
  colorStr = colorStr.trim();
  
  // Handle hex colors
  if (colorStr.startsWith('#')) {
    const hex = colorStr.substring(1);
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16) / 255;
      const g = parseInt(hex[1] + hex[1], 16) / 255;
      const b = parseInt(hex[2] + hex[2], 16) / 255;
      return { r, g, b };
    } else if (hex.length === 6) {
      const r = parseInt(hex.substring(0, 2), 16) / 255;
      const g = parseInt(hex.substring(2, 4), 16) / 255;
      const b = parseInt(hex.substring(4, 6), 16) / 255;
      return { r, g, b };
    }
  }
  
  // Handle rgb() colors
  const rgbMatch = colorStr.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1]) / 255,
      g: parseInt(rgbMatch[2]) / 255,
      b: parseInt(rgbMatch[3]) / 255,
    };
  }
  
  // Handle rgba() colors
  const rgbaMatch = colorStr.match(/rgba\((\d+),\s*(\d+),\s*(\d+),\s*[\d.]+\)/);
  if (rgbaMatch) {
    return {
      r: parseInt(rgbaMatch[1]) / 255,
      g: parseInt(rgbaMatch[2]) / 255,
      b: parseInt(rgbaMatch[3]) / 255,
    };
  }
  
  // Named colors (extended set including Quill defaults)
  const namedColors: { [key: string]: { r: number; g: number; b: number } } = {
    'black': { r: 0, g: 0, b: 0 },
    'white': { r: 1, g: 1, b: 1 },
    'red': { r: 1, g: 0, b: 0 },
    'green': { r: 0, g: 0.5, b: 0 },
    'blue': { r: 0, g: 0, b: 1 },
    'yellow': { r: 1, g: 1, b: 0 },
    'cyan': { r: 0, g: 1, b: 1 },
    'magenta': { r: 1, g: 0, b: 1 },
    'orange': { r: 1, g: 0.65, b: 0 },
    'purple': { r: 0.5, g: 0, b: 0.5 },
    'pink': { r: 1, g: 0.75, b: 0.8 },
    'brown': { r: 0.65, g: 0.16, b: 0.16 },
    'gray': { r: 0.5, g: 0.5, b: 0.5 },
    'grey': { r: 0.5, g: 0.5, b: 0.5 },
  };
  
  const lowerColor = colorStr.toLowerCase();
  if (namedColors[lowerColor]) {
    return namedColors[lowerColor];
  }
  
  // Try to parse as hex if it looks like a hex color without #
  if (/^[0-9a-f]{6}$/i.test(colorStr)) {
    const r = parseInt(colorStr.substring(0, 2), 16) / 255;
    const g = parseInt(colorStr.substring(2, 4), 16) / 255;
    const b = parseInt(colorStr.substring(4, 6), 16) / 255;
    return { r, g, b };
  }
  
  // Default to black
  return { r: 0, g: 0, b: 0 };
}

export function renderParagraphsToPDF(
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
): { yPosition: number; needsNewPage: boolean } {
  let yPosition = startY;
  let currentPage = page;
  let needsNewPage = false;

  for (const para of paragraphs) {
    // Check if we need a new page before starting this paragraph
    // Need at least one line height + paragraph spacing
    const minSpaceNeeded = para.lineHeight + 10;
    if (yPosition < margin + minSpaceNeeded) {
      needsNewPage = true;
      break;
    }

    // Group runs by line (word wrap)
    const lines: TextRun[][] = [];
    let currentLine: TextRun[] = [];
    let currentLineWidth = 0;

    for (const run of para.runs) {
      const words = run.text.split(' ');
      
      for (const word of words) {
        const wordWidth = estimateTextWidth(word, run.fontSize);
        const spaceWidth = estimateTextWidth(' ', run.fontSize);
        
        if (currentLineWidth + wordWidth > maxWidth && currentLine.length > 0) {
          // Start new line
          lines.push([...currentLine]);
          currentLine = [];
          currentLineWidth = 0;
        }
        
        // Add word to current line
        if (currentLine.length > 0 && currentLine[currentLine.length - 1].text.endsWith(' ')) {
          // Add space before word
          currentLineWidth += spaceWidth;
        }
        
        currentLine.push({
          ...run,
          text: (currentLine.length > 0 ? ' ' : '') + word,
        });
        currentLineWidth += wordWidth;
      }
    }
    
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }

    // Draw each line, checking page breaks
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex];
      
      // Check if we need a new page before drawing this line
      if (yPosition < margin + para.lineHeight) {
        needsNewPage = true;
        break;
      }

      let xPosition = margin;
      let currentX = margin;

      // Calculate line width for alignment
      let totalLineWidth = 0;
      for (const run of line) {
        totalLineWidth += estimateTextWidth(run.text, run.fontSize);
      }

      if (para.alignment === 'center') {
        xPosition = (pageWidth - totalLineWidth) / 2;
        currentX = xPosition;
      } else if (para.alignment === 'right') {
        xPosition = pageWidth - margin - totalLineWidth;
        currentX = xPosition;
      }

      // Draw each run in the line
      for (const run of line) {
        const runFont = (run.bold && boldFont) ? boldFont : (run.italic && italicFont) ? italicFont : font;
        
        currentPage.drawText(run.text, {
          x: currentX,
          y: yPosition,
          size: run.fontSize,
          font: runFont,
          color: rgb(run.color.r, run.color.g, run.color.b),
        });
        
        currentX += estimateTextWidth(run.text, run.fontSize);
      }

      yPosition -= para.lineHeight;
    }

    // Add paragraph spacing only if we didn't break to a new page
    if (!needsNewPage && yPosition >= margin + 10) {
      yPosition -= 10; // Paragraph spacing
    }
  }

  return { yPosition, needsNewPage };
}

function estimateTextWidth(text: string, fontSize: number): number {
  // More accurate estimation: average character width varies by font
  // For proportional fonts, use 0.55-0.6 multiplier
  // Account for spaces and special characters
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === ' ') {
      width += fontSize * 0.3;
    } else if (char === 'i' || char === 'l' || char === 'I' || char === '|') {
      width += fontSize * 0.3;
    } else if (char === 'm' || char === 'w' || char === 'M' || char === 'W') {
      width += fontSize * 0.9;
    } else {
      width += fontSize * 0.6;
    }
  }
  return width;
}

