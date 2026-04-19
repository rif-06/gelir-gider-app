const { contextBridge, ipcRenderer } = require('electron');

// Güvenli API köprüsü — renderer process sadece bu fonksiyonlara erişebilir
contextBridge.exposeInMainWorld('api', {
  // İşlemler
  islemlerGetir:  (filtre)   => ipcRenderer.invoke('islemler:getir', filtre),
  islemEkle:      (islem)    => ipcRenderer.invoke('islemler:ekle', islem),
  islemGuncelle:  (islem)    => ipcRenderer.invoke('islemler:guncelle', islem),
  islemSil:       (id)       => ipcRenderer.invoke('islemler:sil', id),

  // Özet ve grafikler
  ozetGetir:          (ay)       => ipcRenderer.invoke('ozet:getir', ay),
  kategoriDagilim:    (params)   => ipcRenderer.invoke('kategori:dagilim', params),
  trendGetir:         ()         => ipcRenderer.invoke('trend:getir'),
  kategorilerGetir:   (tur)      => ipcRenderer.invoke('kategoriler:getir', tur),
});
