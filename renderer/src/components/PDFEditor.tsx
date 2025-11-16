import { useState, useRef, useEffect, useCallback } from 'react';
import { FiFile, FiEye, FiEdit, FiSave, FiChevronLeft, FiChevronRight, FiRotateCcw, FiRotateCw, FiHelpCircle, FiClock } from 'react-icons/fi';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import Quill from 'quill';
import QuillTable from 'quill-table';
Quill.register('modules/table', QuillTable);
import { loadUnicodeFont } from '../utils/fontLoader';
import { parseHTMLToParagraphs, renderParagraphsToPDF } from '../utils/pdfTextRenderer';
import { HistoryManager } from '../utils/historyManager';
import { KeyboardShortcutManager } from '../utils/keyboardShortcuts';
import { addToFileHistory } from '../utils/fileHistory';
import KeyboardShortcutsModal from './KeyboardShortcutsModal';
import FileHistory from './FileHistory';
import LoadingSpinner from './LoadingSpinner';
import './PDFEditor.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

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

function PDFEditor() {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pdfLibDoc, setPdfLibDoc] = useState<PDFDocument | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageContents, setPageContents] = useState<{ [key: number]: string }>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [previewPdf, setPreviewPdf] = useState<any>(null);
  const [generatingPreview, setGeneratingPreview] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showFileHistory, setShowFileHistory] = useState(false);
  const historyManagerRef = useRef<HistoryManager>(new HistoryManager(50));
  const shortcutManagerRef = useRef<KeyboardShortcutManager>(new KeyboardShortcutManager());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quillRef = useRef<ReactQuill>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'align': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link'],
      ['clean']
    ],
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const loadPDF = useCallback(async (filePath?: string | File) => {
    if (!window.electronAPI) {
      showNotification('error', 'Electron API bulunamadı');
      return;
    }

    setLoading(true);
    try {
      let selectedPath: string | File | null = filePath || null;
      
      if (!selectedPath) {
        selectedPath = await window.electronAPI.selectFile({
          filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
        });
      }

      if (!selectedPath) {
        setLoading(false);
        return;
      }

      let arrayBuffer: ArrayBuffer;
      let fileName: string;
      if (selectedPath instanceof File) {
        arrayBuffer = await selectedPath.arrayBuffer();
        fileName = selectedPath.name;
      } else {
        const fileData = await window.electronAPI.readFile(selectedPath);
        arrayBuffer = new Uint8Array(fileData).buffer;
        fileName = selectedPath.split(/[/\\]/).pop() || 'document.pdf';
      }

      // Create copies to avoid detached buffer issues
      const bufferCopy = arrayBuffer.slice(0);
      const bufferCopy2 = arrayBuffer.slice(0);

      const loadingTask = pdfjsLib.getDocument({ data: bufferCopy });
      const pdf = await loadingTask.promise;
      
      setPdfDoc({ pdf, arrayBuffer: bufferCopy });
      setTotalPages(pdf.numPages);
      setCurrentPage(1);
      
      // Load PDF with pdf-lib for editing
      const pdfLibDocument = await PDFDocument.load(bufferCopy2);
      setPdfLibDoc(pdfLibDocument);
      
      // Extract text from each page separately
      await extractPageTexts(pdf);
      
      // Add to file history
      const path = typeof selectedPath === 'string' ? selectedPath : fileName;
      addToFileHistory({
        path: path,
        name: fileName,
        type: 'pdf',
      });
      
      // Clear history and push initial state
      historyManagerRef.current.clear();
      historyManagerRef.current.push(pageContents);
      
      showNotification('success', 'PDF başarıyla yüklendi!');
    } catch (error: any) {
      showNotification('error', 'PDF yüklenirken hata: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const extractPageTexts = async (pdf: any) => {
    const contents: { [key: number]: string } = {};
    
    // First, render all pages to PDF to get accurate page boundaries
    const tempPdfDoc = await PDFDocument.create();
    try {
      const fontkit = (await import('@pdf-lib/fontkit')).default;
      tempPdfDoc.registerFontkit(fontkit);
    } catch (error) {
      console.warn('Fontkit not available');
    }
    
    const pageWidth = 595;
    const pageHeight = 842;
    const margin = 43;
    
    // Extract text from each page and measure how much fits
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContentData = await page.getTextContent();
      
      // Get text items with their positions
      const textItems = textContentData.items.map((item: any) => ({
        str: item.str,
        y: item.transform ? item.transform[5] : 0, // Y position
        height: item.height || 12,
      }));
      
      // Sort by Y position (top to bottom)
      textItems.sort((a: any, b: any) => b.y - a.y);
      
      // Group text items by approximate line (similar Y positions)
      const lines: string[] = [];
      let currentLine: string[] = [];
      let lastY = -1;
      const lineThreshold = 5; // pixels
      
      for (const item of textItems) {
        if (lastY === -1 || Math.abs(item.y - lastY) > lineThreshold) {
          if (currentLine.length > 0) {
            lines.push(currentLine.join(' '));
            currentLine = [];
          }
          lastY = item.y;
        }
        if (item.str && item.str.trim()) {
          currentLine.push(item.str.trim());
        }
      }
      if (currentLine.length > 0) {
        lines.push(currentLine.join(' '));
      }
      
      // Convert to HTML
      const htmlContent = lines
        .filter(line => line.trim())
        .map(line => `<p>${line}</p>`)
        .join('');
      
      contents[pageNum] = htmlContent || '<p></p>';
    }
    
    setPageContents(contents);
  };

  const renderPage = async (pdf: any, pageNum: number) => {
    if (!canvasRef.current || !pdf) return;

    try {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      context.clearRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: context,
        viewport: viewport,
      }).promise;
    } catch (error) {
      console.error('Error rendering page:', error);
    }
  };

  const generatePreviewPDF = async () => {
    if (!pdfLibDoc || !pageContents || !pdfDoc || Object.keys(pageContents).length === 0) {
      console.warn('Cannot generate preview: missing data', { pdfLibDoc: !!pdfLibDoc, pageContents: Object.keys(pageContents).length, pdfDoc: !!pdfDoc });
      return null;
    }

    try {
      // Create a completely new PDF document for preview (don't modify original)
      const previewPdfDoc = await PDFDocument.create();
      
      // Register fontkit
      try {
        const fontkit = (await import('@pdf-lib/fontkit')).default;
        previewPdfDoc.registerFontkit(fontkit);
      } catch (error) {
        console.warn('Fontkit not available');
      }

      // Load Unicode fonts (regular, bold, italic)
      let customFont, boldFont, italicFont;
      try {
        const fontBytes = await loadUnicodeFont();
        customFont = await previewPdfDoc.embedFont(fontBytes);
        // For now, use same font for bold/italic (could load separate font files)
        boldFont = customFont;
        italicFont = customFont;
      } catch (error) {
        customFont = await previewPdfDoc.embedStandardFont(StandardFonts.Helvetica);
        boldFont = await previewPdfDoc.embedStandardFont(StandardFonts.HelveticaBold);
        italicFont = await previewPdfDoc.embedStandardFont(StandardFonts.HelveticaOblique);
      }

      const pageWidth = 595;
      const pageHeight = 842;
      const margin = 43; // Match editor padding (3rem ≈ 43pt)
      const maxWidth = pageWidth - (margin * 2);

      // Render each editor page's content separately
      // This ensures page boundaries match between editor and preview
      let totalRenderedPages = 0;
      
      for (let editorPageNum = 1; editorPageNum <= totalPages; editorPageNum++) {
        const content = pageContents[editorPageNum] || '<p></p>';
        const paragraphs = parseHTMLToParagraphs(content);

        // Start a new page for each editor page
        let currentPage = previewPdfDoc.addPage([pageWidth, pageHeight]);
        let yPosition = pageHeight - margin;
        totalRenderedPages++;
        
        for (let paraIndex = 0; paraIndex < paragraphs.length; paraIndex++) {
          const para = paragraphs[paraIndex];
          
          // Check if we need a new page before this paragraph
          const minSpaceNeeded = para.lineHeight + 10;
          if (yPosition < margin + minSpaceNeeded) {
            // Create new page if not last paragraph
            if (paraIndex < paragraphs.length - 1) {
              currentPage = previewPdfDoc.addPage([pageWidth, pageHeight]);
              yPosition = pageHeight - margin;
              totalRenderedPages++;
            } else {
              // Last paragraph doesn't fit, break to next editor page
              break;
            }
          }
          
          // Render this paragraph
          const result = renderParagraphsToPDF(
            [para],
            currentPage,
            customFont,
            boldFont,
            italicFont,
            pageWidth,
            pageHeight,
            margin,
            maxWidth,
            yPosition
          );
          
          yPosition = result.yPosition;
          
          // If paragraph didn't fit and we're not on last paragraph, move to next page
          if (result.needsNewPage && paraIndex < paragraphs.length - 1) {
            currentPage = previewPdfDoc.addPage([pageWidth, pageHeight]);
            yPosition = pageHeight - margin;
            totalRenderedPages++;
            
            // Retry rendering this paragraph on new page
            const retryResult = renderParagraphsToPDF(
              [para],
              currentPage,
              customFont,
              boldFont,
              italicFont,
              pageWidth,
              pageHeight,
              margin,
              maxWidth,
              yPosition
            );
            yPosition = retryResult.yPosition;
          }
        }
      }
      
      console.log(`Preview PDF: ${totalRenderedPages} pages rendered from ${totalPages} editor pages`);

      // Save and load for preview
      const finalBytes = await previewPdfDoc.save();
      const finalBuffer = new Uint8Array(finalBytes).buffer.slice(0);
      
      const loadingTask = pdfjsLib.getDocument({ data: finalBuffer });
      const previewPdf = await loadingTask.promise;
      
      // Update total pages if preview has different page count
      if (previewPdf.numPages !== totalPages) {
        console.log(`Page count mismatch: Editor has ${totalPages} pages, Preview has ${previewPdf.numPages} pages`);
        // Update total pages to match preview
        setTotalPages(previewPdf.numPages);
      }
      
      console.log('Preview PDF generated successfully', { pages: previewPdf.numPages });
      return { pdf: previewPdf, arrayBuffer: finalBuffer };
    } catch (error: any) {
      console.error('Error generating preview:', error);
      throw error;
    }
  };

  useEffect(() => {
    if (pdfDoc && currentPage && viewMode === 'preview') {
      if (previewPdf) {
        renderPage(previewPdf.pdf, currentPage);
      } else {
        renderPage(pdfDoc.pdf, currentPage);
      }
    }
  }, [pdfDoc, currentPage, viewMode, previewPdf]);

  // Generate preview when switching to preview mode
  useEffect(() => {
    if (viewMode === 'preview' && pdfDoc && Object.keys(pageContents).length > 0) {
      setGeneratingPreview(true);
      generatePreviewPDF().then(preview => {
        if (preview) {
          setPreviewPdf(preview);
          console.log('Preview set successfully');
        } else {
          console.warn('Preview generation returned null');
          showNotification('error', 'Önizleme oluşturulamadı');
        }
        setGeneratingPreview(false);
      }).catch((error: any) => {
        console.error('Preview generation error:', error);
        showNotification('error', 'Önizleme oluşturulurken hata: ' + (error?.message || 'Bilinmeyen hata'));
        setGeneratingPreview(false);
      });
    } else if (viewMode === 'edit') {
      // Reset preview when switching back to edit mode
      setPreviewPdf(null);
      setGeneratingPreview(false);
    }
  }, [viewMode, pdfDoc]);

  // Regenerate preview when content changes (debounced)
  useEffect(() => {
    if (viewMode === 'preview' && pdfDoc && Object.keys(pageContents).length > 0 && !generatingPreview) {
      const timer = setTimeout(() => {
        setGeneratingPreview(true);
        generatePreviewPDF().then(preview => {
          if (preview) {
            setPreviewPdf(preview);
          }
          setGeneratingPreview(false);
        }).catch(error => {
          console.error('Preview regeneration error:', error);
          setGeneratingPreview(false);
        });
      }, 800); // Debounce 800ms

      return () => clearTimeout(timer);
    }
  }, [pageContents]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || !pdfDoc) return;
    setCurrentPage(newPage);
    
    // Scroll to top of editor when page changes
    if (editorContainerRef.current && quillRef.current) {
      const editor = quillRef.current.getEditor();
      editor.setSelection(0);
      editor.root.scrollTop = 0;
    }
  };

  const handleContentChange = useCallback((content: string) => {
    setPageContents(prev => {
      const updated = {
        ...prev,
        [currentPage]: content
      };
      // Push to history after a short delay (debounce)
      setTimeout(() => {
        historyManagerRef.current.push(updated);
      }, 500);
      return updated;
    });
  }, [currentPage]);

  const handleUndo = useCallback(() => {
    const previousState = historyManagerRef.current.undo();
    if (previousState) {
      setPageContents(previousState);
    }
  }, []);

  const handleRedo = useCallback(() => {
    const nextState = historyManagerRef.current.redo();
    if (nextState) {
      setPageContents(nextState);
    }
  }, []);

  const savePDF = async () => {
    if (!pdfLibDoc || !window.electronAPI || Object.keys(pageContents).length === 0) {
      showNotification('error', 'Kaydedilecek içerik yok');
      return;
    }

    setSaving(true);
    try {
      // Register fontkit for Unicode support
      try {
        const fontkit = (await import('@pdf-lib/fontkit')).default;
        pdfLibDoc.registerFontkit(fontkit);
      } catch (error) {
        console.warn('Fontkit not available');
      }

      // Load Unicode fonts (regular, bold, italic)
      let customFont, boldFont, italicFont;
      try {
        const fontBytes = await loadUnicodeFont();
        customFont = await pdfLibDoc.embedFont(fontBytes);
        // For now, use same font for bold/italic (could load separate font files)
        boldFont = customFont;
        italicFont = customFont;
      } catch (error) {
        console.warn('Custom font not available, using standard font');
        customFont = await pdfLibDoc.embedStandardFont(StandardFonts.Helvetica);
        boldFont = await pdfLibDoc.embedStandardFont(StandardFonts.HelveticaBold);
        italicFont = await pdfLibDoc.embedStandardFont(StandardFonts.HelveticaOblique);
      }

      // Clear existing pages and recreate with edited content
      const pageCount = pdfLibDoc.getPageCount();
      for (let i = pageCount - 1; i >= 0; i--) {
        pdfLibDoc.removePage(i);
      }

      const pageWidth = 595;
      const pageHeight = 842;
      const margin = 43; // Match editor padding (3rem ≈ 43pt)
      const maxWidth = pageWidth - (margin * 2);

      // Render each editor page's content separately
      // This ensures page boundaries match between editor and saved PDF
      for (let editorPageNum = 1; editorPageNum <= totalPages; editorPageNum++) {
        const content = pageContents[editorPageNum] || '<p></p>';
        const paragraphs = parseHTMLToParagraphs(content);

        // Start a new page for each editor page
        let currentPage = pdfLibDoc.addPage([pageWidth, pageHeight]);
        let yPosition = pageHeight - margin;
        
        for (let paraIndex = 0; paraIndex < paragraphs.length; paraIndex++) {
          const para = paragraphs[paraIndex];
          
          // Check if we need a new page before this paragraph
          const minSpaceNeeded = para.lineHeight + 10;
          if (yPosition < margin + minSpaceNeeded) {
            // Create new page if not last paragraph
            if (paraIndex < paragraphs.length - 1) {
              currentPage = pdfLibDoc.addPage([pageWidth, pageHeight]);
              yPosition = pageHeight - margin;
            } else {
              // Last paragraph doesn't fit, break to next editor page
              break;
            }
          }
          
          // Render this paragraph
          const result = renderParagraphsToPDF(
            [para],
            currentPage,
            customFont,
            boldFont,
            italicFont,
            pageWidth,
            pageHeight,
            margin,
            maxWidth,
            yPosition
          );
          
          yPosition = result.yPosition;
          
          // If paragraph didn't fit and we're not on last paragraph, move to next page
          if (result.needsNewPage && paraIndex < paragraphs.length - 1) {
            currentPage = pdfLibDoc.addPage([pageWidth, pageHeight]);
            yPosition = pageHeight - margin;
            
            // Retry rendering this paragraph on new page
            const retryResult = renderParagraphsToPDF(
              [para],
              currentPage,
              customFont,
              boldFont,
              italicFont,
              pageWidth,
              pageHeight,
              margin,
              maxWidth,
              yPosition
            );
            yPosition = retryResult.yPosition;
          }
        }
      }

      const outputPath = await window.electronAPI.saveFile({
        filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
        defaultPath: 'edited.pdf',
      });

      if (!outputPath) {
        setSaving(false);
        return;
      }

      const pdfBytes = await pdfLibDoc.save();
      await window.electronAPI.writeFile(outputPath, new Uint8Array(pdfBytes));
      
      showNotification('success', 'PDF başarıyla kaydedildi!');
    } catch (error: any) {
      showNotification('error', 'PDF kaydedilirken hata: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Keyboard shortcuts setup
  useEffect(() => {
    const manager = shortcutManagerRef.current;
    
    manager.register({
      key: 'z',
      ctrl: true,
      action: handleUndo,
      description: 'Undo',
    });
    
    manager.register({
      key: 'y',
      ctrl: true,
      action: handleRedo,
      description: 'Redo',
    });
    
    manager.register({
      key: 'z',
      ctrl: true,
      shift: true,
      action: handleRedo,
      description: 'Redo',
    });
    
    manager.register({
      key: 's',
      ctrl: true,
      action: savePDF,
      description: 'Save PDF',
    });
    
    manager.register({
      key: 'o',
      ctrl: true,
      action: () => loadPDF(),
      description: 'Open PDF',
    });
    
    manager.register({
      key: '?',
      ctrl: true,
      action: () => setShowShortcutsModal(true),
      description: 'Keyboard Shortcuts',
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      manager.handleKeyDown(e);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo, savePDF, loadPDF]);

  // Auto-advance to next page when scrolling to bottom or typing at end
  useEffect(() => {
    if (viewMode === 'edit' && pdfDoc && quillRef.current && editorContainerRef.current) {
      const editor = quillRef.current.getEditor();
      const editorElement = editor.root;

      const handleScroll = () => {
        const scrollTop = editorElement.scrollTop;
        const scrollHeight = editorElement.scrollHeight;
        const clientHeight = editorElement.clientHeight;
        
        // If scrolled to bottom (within 50px) and not on last page
        if (scrollHeight - scrollTop - clientHeight < 50 && currentPage < totalPages) {
          handlePageChange(currentPage + 1);
        }
      };

      const handleKeyPress = (e: KeyboardEvent) => {
        const selection = editor.getSelection();
        const length = editor.getLength();
        
        // If at the end and pressing Enter or typing, check if should advance
        if (selection && selection.index >= length - 2 && currentPage < totalPages) {
          // Check if we're near the bottom of the editor
          const scrollTop = editorElement.scrollTop;
          const scrollHeight = editorElement.scrollHeight;
          const clientHeight = editorElement.clientHeight;
          
          if (scrollHeight - scrollTop - clientHeight < 100) {
            setTimeout(() => {
              handlePageChange(currentPage + 1);
              setTimeout(() => {
                if (quillRef.current) {
                  const newEditor = quillRef.current.getEditor();
                  newEditor.setSelection(0);
                  newEditor.focus();
                }
              }, 100);
            }, 100);
          }
        }
      };

      editorElement.addEventListener('scroll', handleScroll);
      editorElement.addEventListener('keydown', handleKeyPress);
      
      return () => {
        editorElement.removeEventListener('scroll', handleScroll);
        editorElement.removeEventListener('keydown', handleKeyPress);
      };
    }
  }, [viewMode, pdfDoc, currentPage, totalPages]);

  return (
    <div className="pdf-editor">
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}
      
      <div className="pdf-editor-toolbar">
        <div className="toolbar-left">
          <button 
            onClick={() => loadPDF()} 
            disabled={loading || saving}
            className="btn-primary"
            title="PDF Yükle (Ctrl+O)"
          >
            <FiFile /> {loading ? 'Yükleniyor...' : 'PDF Yükle'}
          </button>
          
          <button
            onClick={() => setShowFileHistory(!showFileHistory)}
            className="btn-secondary"
            title="Dosya Geçmişi"
          >
            <FiClock />
          </button>
          
          {pdfDoc && (
            <>
              <div className="toolbar-divider"></div>
              <button 
                onClick={handleUndo}
                disabled={!historyManagerRef.current.canUndo()}
                className="btn-secondary"
                title="Geri Al (Ctrl+Z)"
              >
                <FiRotateCcw />
              </button>
              <button 
                onClick={handleRedo}
                disabled={!historyManagerRef.current.canRedo()}
                className="btn-secondary"
                title="Yinele (Ctrl+Y)"
              >
                <FiRotateCw />
              </button>
              <div className="toolbar-divider"></div>
              <button 
                onClick={() => setViewMode(viewMode === 'edit' ? 'preview' : 'edit')}
                className="btn-secondary"
                disabled={generatingPreview}
                title={viewMode === 'edit' ? 'Önizleme' : 'Düzenle'}
              >
                {viewMode === 'edit' ? <FiEye /> : <FiEdit />}
                {generatingPreview ? 'Hazırlanıyor...' : (viewMode === 'edit' ? ' Önizleme' : ' Düzenle')}
              </button>
              <button 
                onClick={savePDF}
                disabled={saving || Object.keys(pageContents).length === 0}
                className="btn-success"
                title="Kaydet (Ctrl+S)"
              >
                <FiSave /> {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </>
          )}
          <button
            onClick={() => setShowShortcutsModal(true)}
            className="btn-secondary"
            title="Klavye Kısayolları (Ctrl+?)"
          >
            <FiHelpCircle />
          </button>
        </div>
        
        {pdfDoc && (
          <div className="page-controls">
            {viewMode === 'edit' && (
              <span className="page-info">
                Sayfa {currentPage} / {totalPages} - Düzenleniyor
              </span>
            )}
            {viewMode === 'preview' && (
              <>
                <button 
                  onClick={() => handlePageChange(currentPage - 1)} 
                  disabled={currentPage === 1}
                  className="btn-icon"
                  title="Önceki Sayfa"
                >
                  ◀
                </button>
                <span>
                  Sayfa {currentPage} / {totalPages}
                </span>
                <button 
                  onClick={() => handlePageChange(currentPage + 1)} 
                  disabled={currentPage === totalPages}
                  className="btn-icon"
                  title="Sonraki Sayfa"
                >
                  ▶
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="pdf-editor-content">
        {!pdfDoc ? (
          <div className="pdf-editor-placeholder">
            <div className="placeholder-content">
              <div className="placeholder-icon">📄</div>
              <h3>PDF Düzenleyici</h3>
              <p>PDF dosyası yüklemek için "PDF Yükle" butonuna tıklayın</p>
              <p className="placeholder-hint">PDF içeriğini Word editörü gibi düzenleyebilirsiniz</p>
            </div>
          </div>
        ) : viewMode === 'edit' ? (
          <div className="pdf-editor-edit" ref={editorContainerRef}>
            <div className="editor-page-header">
              <span className="page-badge">Sayfa {currentPage} / {totalPages}</span>
              {totalPages > 1 && (
                <div className="page-navigation">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)} 
                    disabled={currentPage === 1}
                    className="btn-page-nav"
                  >
                    ◀ Önceki Sayfa
                  </button>
                  <button 
                    onClick={() => handlePageChange(currentPage + 1)} 
                    disabled={currentPage === totalPages}
                    className="btn-page-nav"
                  >
                    Sonraki Sayfa ▶
                  </button>
                </div>
              )}
            </div>
            <div className="editor-wrapper">
              <ReactQuill
                ref={quillRef}
                theme="snow"
                value={pageContents[currentPage] || '<p></p>'}
                onChange={handleContentChange}
                modules={modules}
                placeholder={`Sayfa ${currentPage} içeriğini burada düzenleyin...`}
              />
            </div>
          </div>
        ) : (
          <div className="pdf-editor-preview">
            {generatingPreview && (
              <div className="preview-loading">
                <div className="loading-spinner"></div>
                <p>Önizleme hazırlanıyor...</p>
              </div>
            )}
            <div className="pdf-viewer">
              <canvas ref={canvasRef}></canvas>
            </div>
          </div>
        )}
      </div>
      
      {showFileHistory && (
        <div className="file-history-overlay" onClick={() => setShowFileHistory(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <FileHistory
              onSelectFile={(path) => {
                loadPDF(path);
                setShowFileHistory(false);
              }}
              onClose={() => setShowFileHistory(false)}
            />
          </div>
        </div>
      )}
      
      <KeyboardShortcutsModal
        isOpen={showShortcutsModal}
        onClose={() => setShowShortcutsModal(false)}
      />
    </div>
  );
}

export default PDFEditor;
