// Unicode karakterleri ASCII'ye dönüştürme yardımcı fonksiyonları
// Font yüklenemezse fallback olarak kullanılır

export function transliterateTurkish(text: string): string {
  const turkishMap: { [key: string]: string } = {
    'İ': 'I',
    'ı': 'i',
    'Ş': 'S',
    'ş': 's',
    'Ğ': 'G',
    'ğ': 'g',
    'Ü': 'U',
    'ü': 'u',
    'Ö': 'O',
    'ö': 'o',
    'Ç': 'C',
    'ç': 'c',
  };

  return text.replace(/[İıŞşĞğÜüÖöÇç]/g, (char) => turkishMap[char] || char);
}

export function hasTurkishCharacters(text: string): boolean {
  return /[İıŞşĞğÜüÖöÇç]/.test(text);
}

