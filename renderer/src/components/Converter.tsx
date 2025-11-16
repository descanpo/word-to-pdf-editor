import { useState } from 'react';
import { convertWordToPdf, convertPdfToWord } from '../utils/converter';
import './Converter.css';

type ConversionType = 'word-to-pdf' | 'pdf-to-word';

function Converter() {
  const [conversionType, setConversionType] = useState<ConversionType>('word-to-pdf');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleConvert = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (conversionType === 'word-to-pdf') {
        await convertWordToPdf();
        setSuccess('Word dosyası PDF\'e başarıyla dönüştürüldü!');
      } else {
        await convertPdfToWord();
        setSuccess('PDF dosyası Word\'e başarıyla dönüştürüldü!');
      }
    } catch (err: any) {
      setError(err.message || 'Dönüştürme sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="converter">
      <div className="converter-card">
        <h2>Dosya Dönüştürücü</h2>
        
        <div className="conversion-type">
          <label>
            <input
              type="radio"
              value="word-to-pdf"
              checked={conversionType === 'word-to-pdf'}
              onChange={(e) => setConversionType(e.target.value as ConversionType)}
            />
            Word → PDF
          </label>
          <label>
            <input
              type="radio"
              value="pdf-to-word"
              checked={conversionType === 'pdf-to-word'}
              onChange={(e) => setConversionType(e.target.value as ConversionType)}
            />
            PDF → Word
          </label>
        </div>

        <button
          className="convert-button"
          onClick={handleConvert}
          disabled={loading}
        >
          {loading ? 'Dönüştürülüyor...' : 'Dosya Seç ve Dönüştür'}
        </button>

        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}
      </div>
    </div>
  );
}

export default Converter;

