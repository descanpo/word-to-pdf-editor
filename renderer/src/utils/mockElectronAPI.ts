// Tarayıcıda test için mock Electron API
// Bu dosya sadece tarayıcı ortamında kullanılır

export function setupMockElectronAPI() {
  if (typeof window !== 'undefined' && !window.electronAPI) {
    console.log('🔧 Mock Electron API aktif (tarayıcı modu)');
    
    window.electronAPI = {
      selectFile: async (options?: { filters?: any[] }) => {
        // Tarayıcıda file input kullan
        return new Promise((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          const accept = options?.filters?.[0]?.extensions
            ?.map(ext => ext === '*' ? '*/*' : `.${ext}`)
            .join(',') || '*/*';
          input.accept = accept;
          input.onchange = (e: any) => {
            const file = e.target.files?.[0];
            if (file) {
              // File object'i döndür (tarayıcı modunda)
              resolve(file as any);
            } else {
              resolve(null);
            }
          };
          input.click();
        });
      },
      
      saveFile: async (options?: { filters?: any[], defaultPath?: string }) => {
        // Tarayıcıda download link kullan
        const fileName = options?.defaultPath || 'output';
        return fileName;
      },
      
      readFile: async (filePath: string | File) => {
        // Tarayıcıda File object'ten okuma
        if (filePath instanceof File) {
          const arrayBuffer = await filePath.arrayBuffer();
          return Array.from(new Uint8Array(arrayBuffer));
        }
        throw new Error('Tarayıcı modunda File object bekleniyor');
      },
      
      writeFile: async (filePath: string, data: Uint8Array) => {
        // Tarayıcıda download olarak kaydet
        const blob = new Blob([data]);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filePath.split('/').pop() || 'output';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return true;
      },
    };
  }
}

