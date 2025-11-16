import './LoadingSpinner.css';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  text?: string;
  fullScreen?: boolean;
}

function LoadingSpinner({ size = 'medium', text, fullScreen = false }: LoadingSpinnerProps) {
  const sizeMap = {
    small: '20px',
    medium: '40px',
    large: '60px',
  };

  const spinner = (
    <div className={`loading-spinner ${fullScreen ? 'fullscreen' : ''}`}>
      <div
        className="spinner"
        style={{
          width: sizeMap[size],
          height: sizeMap[size],
        }}
      />
      {text && <p className="loading-text">{text}</p>}
    </div>
  );

  return spinner;
}

export default LoadingSpinner;

