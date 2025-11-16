import { useState } from 'react';
import PDFEditor from './PDFEditor';
import WordEditor from './WordEditor';
import './Editor.css';

function Editor() {
  const [fileType, setFileType] = useState<'pdf' | 'word'>('pdf');

  return (
    <div className="editor">
      <div className="editor-header">
        <h2>Dosya Düzenleyici</h2>
        <div className="file-type-selector">
          <button
            className={fileType === 'pdf' ? 'active' : ''}
            onClick={() => setFileType('pdf')}
          >
            PDF Düzenle
          </button>
          <button
            className={fileType === 'word' ? 'active' : ''}
            onClick={() => setFileType('word')}
          >
            Word Düzenle
          </button>
        </div>
      </div>
      <div className="editor-content">
        {fileType === 'pdf' ? <PDFEditor /> : <WordEditor />}
      </div>
    </div>
  );
}

export default Editor;

