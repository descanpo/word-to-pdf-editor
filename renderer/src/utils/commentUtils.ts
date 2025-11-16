export interface Comment {
  id: string;
  text: string;
  author?: string;
  timestamp: number;
  position: {
    page: number;
    x: number;
    y: number;
  };
  selectedText?: string;
  resolved?: boolean;
}

export function createComment(
  text: string,
  page: number,
  x: number,
  y: number,
  selectedText?: string,
  author?: string
): Comment {
  return {
    id: Math.random().toString(36).substring(7),
    text,
    author: author || 'User',
    timestamp: Date.now(),
    position: { page, x, y },
    selectedText,
    resolved: false,
  };
}

export function formatCommentDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return 'Az önce';
  if (minutes < 60) return `${minutes} dakika önce`;
  if (hours < 24) return `${hours} saat önce`;
  if (days < 7) return `${days} gün önce`;
  
  return date.toLocaleDateString('tr-TR');
}

