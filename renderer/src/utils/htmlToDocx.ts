import * as docx from 'docx';

interface ParsedElement {
  type: 'paragraph' | 'heading' | 'list' | 'table';
  content: any;
}

export function htmlToDocxElements(html: string): docx.ISectionOptions['children'] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const elements: docx.ISectionOptions['children'] = [];

  function parseNode(node: Node): docx.Paragraph | docx.Table | null {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (!text) return null;
      return new docx.Paragraph({
        children: [new docx.TextRun(text)],
      });
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const element = node as Element;

    // Headings
    if (/^H[1-6]$/.test(element.tagName)) {
      const level = parseInt(element.tagName.charAt(1));
      const text = element.textContent || '';
      const runs = parseInlineStyles(element);
      
      return new docx.Paragraph({
        heading: `Heading${level}` as any,
        children: runs.length > 0 ? runs : [new docx.TextRun(text)],
      });
    }

    // Paragraphs
    if (element.tagName === 'P') {
      const runs = parseInlineStyles(element);
      if (runs.length === 0 && !element.textContent?.trim()) return null;
      
      return new docx.Paragraph({
        children: runs.length > 0 ? runs : [new docx.TextRun(element.textContent || '')],
      });
    }

    // Lists
    if (element.tagName === 'UL' || element.tagName === 'OL') {
      const listItems: docx.Paragraph[] = [];
      element.querySelectorAll('li').forEach(li => {
        const runs = parseInlineStyles(li);
        listItems.push(new docx.Paragraph({
          bullet: {
            level: 0,
          },
          children: runs.length > 0 ? runs : [new docx.TextRun(li.textContent || '')],
        }));
      });
      return listItems[0] || null;
    }

    // List items
    if (element.tagName === 'LI') {
      const runs = parseInlineStyles(element);
      return new docx.Paragraph({
        bullet: {
          level: 0,
        },
        children: runs.length > 0 ? runs : [new docx.TextRun(element.textContent || '')],
      });
    }

    // Tables
    if (element.tagName === 'TABLE') {
      return parseTable(element);
    }

    // Divs - treat as paragraphs
    if (element.tagName === 'DIV') {
      const runs = parseInlineStyles(element);
      if (runs.length === 0 && !element.textContent?.trim()) return null;
      return new docx.Paragraph({
        children: runs.length > 0 ? runs : [new docx.TextRun(element.textContent || '')],
      });
    }

    return null;
  }

  function parseInlineStyles(element: Element): docx.TextRun[] {
    const runs: docx.TextRun[] = [];
    
    // Simple recursive function to parse text nodes
    function processNode(node: Node, parentStyles: any = {}) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent?.trim();
        if (text) {
          runs.push(new docx.TextRun({ text, ...parentStyles }));
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as Element;
        const styles = { ...parentStyles };
        
        // Apply styles based on tag
        if (el.tagName === 'STRONG' || el.tagName === 'B') styles.bold = true;
        if (el.tagName === 'EM' || el.tagName === 'I') styles.italics = true;
        if (el.tagName === 'U') styles.underline = {};
        if (el.tagName === 'S' || el.tagName === 'STRIKE') styles.strike = true;
        
        // Handle links
        if (el.tagName === 'A') {
          const href = el.getAttribute('href');
          const text = el.textContent || '';
          if (text) {
            runs.push(new docx.TextRun({
              text,
              link: href ? { url: href } : undefined,
              ...styles,
            }));
          }
        } else {
          // Process children
          Array.from(el.childNodes).forEach(child => processNode(child, styles));
        }
      }
    }
    
    Array.from(element.childNodes).forEach(node => processNode(node));
    
    return runs.length > 0 ? runs : [new docx.TextRun({ text: element.textContent || '' })];
  }

  function parseTable(table: Element): docx.Table | null {
    const rows: docx.TableRow[] = [];
    table.querySelectorAll('tr').forEach(tr => {
      const cells: docx.TableCell[] = [];
      tr.querySelectorAll('td, th').forEach(cell => {
        const runs = parseInlineStyles(cell);
        cells.push(new docx.TableCell({
          children: [
            new docx.Paragraph({
              children: runs.length > 0 ? runs : [new docx.TextRun(cell.textContent || '')],
            }),
          ],
        }));
      });
      if (cells.length > 0) {
        rows.push(new docx.TableRow({ children: cells }));
      }
    });

    if (rows.length === 0) return null;
    return new docx.Table({
      rows,
    });
  }

  // Process body children
  const body = doc.body;
  const children = Array.from(body.children);
  
  for (const element of children) {
    // Skip script and style tags
    if (element.tagName === 'SCRIPT' || element.tagName === 'STYLE') {
      continue;
    }
    
    // Skip if already processed as child
    if (element.parentElement && element.parentElement !== body) {
      const parentTag = element.parentElement.tagName;
      if (parentTag === 'UL' || parentTag === 'OL' || parentTag === 'TABLE') {
        continue;
      }
    }

    const parsed = parseNode(element);
    if (parsed) {
      if (Array.isArray(parsed)) {
        elements.push(...parsed);
      } else {
        elements.push(parsed);
      }
    }
  }

  // If no elements found, create a paragraph from body text
  if (elements.length === 0) {
    const text = body.textContent?.trim();
    if (text) {
      elements.push(new docx.Paragraph({
        children: [new docx.TextRun(text)],
      }));
    }
  }

  return elements;
}

