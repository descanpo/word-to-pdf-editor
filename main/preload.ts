import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  selectFile: (options?: { filters?: any[] }) => 
    ipcRenderer.invoke('select-file', options),
  saveFile: (options?: { filters?: any[], defaultPath?: string }) => 
    ipcRenderer.invoke('save-file', options),
  readFile: (filePath: string) => 
    ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath: string, data: Uint8Array) => 
    ipcRenderer.invoke('write-file', filePath, data),
});

