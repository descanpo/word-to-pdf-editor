import { useState, useRef, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import Quill from 'quill';
import QuillTable from 'quill-table';
Quill.register('modules/table', QuillTable);
import mammoth from 'mammoth';
import * as docx from 'docx';
import { htmlToDocxElements } from '../utils/htmlToDocx';
import './WordEditor.css';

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

function WordEditor() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const quillRef = useRef<ReactQuill>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'align': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'image'],
      ['table'],
      ['clean']
    ],
  };

  const loadWord = async () => {
    if (!window.electronAPI) {
      alert('Electron API bulunamadı');
      return;
    }

    setLoading(true);
    try {
      const filePath = await window.electronAPI.selectFile({
        filters: [{ name: 'Word Documents', extensions: ['docx', 'doc'] }],
      });

      if (!filePath) {
        setLoading(false);
        return;
      }

      let arrayBuffer: ArrayBuffer;
      if (filePath instanceof File) {
        arrayBuffer = await filePath.arrayBuffer();
      } else {
        const fileData = await window.electronAPI.readFile(filePath);
        arrayBuffer = new Uint8Array(fileData).buffer;
      }

      // Word'ü HTML'e dönüştür
      const result = await mammoth.convertToHtml({ arrayBuffer });
      setContent(result.value);
      
      // Estimate page count based on content length
      // Average: ~500 words per page, ~50 characters per word
      const textLength = result.value.replace(/<[^>]*>/g, '').length;
      const estimatedPages = Math.max(1, Math.ceil(textLength / 2500));
      setTotalPages(estimatedPages);
      setCurrentPage(1);
    } catch (error: any) {
      alert('Word dosyası yüklenirken hata: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const saveWord = async () => {
    if (!window.electronAPI || !content) {
      alert('Kaydedilecek içerik yok');
      return;
    }

    try {
      const outputPath = await window.electronAPI.saveFile({
        filters: [{ name: 'Word Documents', extensions: ['docx'] }],
        defaultPath: 'edited.docx',
      });

      if (!outputPath) return;

      // HTML'i Word belgesine dönüştür - formatting korunarak
      const docxElements = htmlToDocxElements(content);
      
      const doc = new docx.Document({
        sections: [
          {
            properties: {
              page: {
                margin: {
                  top: 1440, // 1 inch in twips
                  right: 1440,
                  bottom: 1440,
                  left: 1440,
                },
              },
            },
            children: docxElements.length > 0 ? docxElements : [
              new docx.Paragraph({
                children: [new docx.TextRun('Boş belge')],
              }),
            ],
          },
        ],
      });

      // Tarayıcı uyumlu: toBlob kullan (toBuffer tarayıcıda çalışmaz)
      const blob = await docx.Packer.toBlob(doc);
      const arrayBuffer = await blob.arrayBuffer();
      await window.electronAPI.writeFile(outputPath, new Uint8Array(arrayBuffer));
      alert('Word belgesi başarıyla kaydedildi!');
    } catch (error: any) {
      alert('Word belgesi kaydedilirken hata: ' + error.message);
    }
  };

  // Update page number based on scroll position
  useEffect(() => {
    const updatePageNumber = () => {
      if (!editorRef.current || !content) return;
      
      const editor = editorRef.current.querySelector('.ql-editor');
      if (!editor) return;
      
      const scrollTop = editor.scrollTop;
      const scrollHeight = editor.scrollHeight;
      const clientHeight = editor.clientHeight;
      
      // Estimate page based on scroll position
      const scrollPercentage = scrollTop / (scrollHeight - clientHeight);
      const estimatedPage = Math.max(1, Math.min(totalPages, Math.ceil(scrollPercentage * totalPages) || 1));
      
      setCurrentPage(estimatedPage);
    };

    const editor = editorRef.current?.querySelector('.ql-editor');
    if (editor) {
      editor.addEventListener('scroll', updatePageNumber);
      updatePageNumber();
      
      return () => {
        editor.removeEventListener('scroll', updatePageNumber);
      };
    }
  }, [content, totalPages]);

  // Update page count when content changes
  useEffect(() => {
    if (content) {
      const textLength = content.replace(/<[^>]*>/g, '').length;
      const estimatedPages = Math.max(1, Math.ceil(textLength / 2500));
      setTotalPages(estimatedPages);
    }
  }, [content]);

  return (
    <div className="word-editor">
      <div className="word-editor-toolbar">
        <div className="toolbar-left">
          <button onClick={loadWord} disabled={loading} className="btn-primary">
            {loading ? '⏳ Yükleniyor...' : '📄 Word Yükle'}
          </button>
          <button onClick={saveWord} disabled={!content} className="btn-success">
            💾 Kaydet
          </button>
        </div>
        {content && (
          <div className="page-info">
            Sayfa {currentPage} / {totalPages}
          </div>
        )}
      </div>
      <div className="word-editor-content" ref={editorRef}>
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={content}
          onChange={setContent}
          modules={modules}
          placeholder="Word belgesi yüklemek için 'Word Yükle' butonuna tıklayın veya buraya yazmaya başlayın..."
        />
      </div>
    </div>
  );
}

export default WordEditor;

