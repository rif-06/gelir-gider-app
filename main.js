const { app, BrowserWindow, ipcMain } = require('electron');
const path  = require('path');
const fs    = require('fs');

let db, SQL, mainWindow, dbPath;

async function initDatabase() {
  const initSqlJs = require('sql.js');
  SQL   = await initSqlJs();
  dbPath = path.join(app.getPath('userData'), 'veriler.db');

  if (fs.existsSync(dbPath)) {
    db = new SQL.Database(fs.readFileSync(dbPath));
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS islemler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tarih TEXT NOT NULL, tur TEXT NOT NULL,
      kategori TEXT NOT NULL, aciklama TEXT,
      tutar REAL NOT NULL,
      olusturma TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS kategoriler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      adi TEXT NOT NULL UNIQUE, tur TEXT NOT NULL
    );
  `);

  const katEkle = db.prepare("INSERT OR IGNORE INTO kategoriler (adi, tur) VALUES (?, ?)");
  [['Maaş','gelir'],['Serbest Çalışma','gelir'],['Kira Geliri','gelir'],
   ['Yatırım','gelir'],['Diğer Gelir','gelir'],['Kira','gider'],
   ['Market','gider'],['Faturalar','gider'],['Ulaşım','gider'],
   ['Sağlık','gider'],['Eğlence','gider'],['Eğitim','gider'],
   ['Giyim','gider'],['Yemek','gider'],['Diğer Gider','gider']
  ].forEach(([a,t]) => katEkle.run([a,t]));
  katEkle.free();
  kaydet();
}

function kaydet() {
  fs.writeFileSync(dbPath, Buffer.from(db.export()));
}

function rows(sql, params=[]) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const out = [];
  while (stmt.step()) out.push(stmt.getAsObject());
  stmt.free();
  return out;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200, height: 800, minWidth: 900, minHeight: 600,
    webPreferences: { preload: path.join(__dirname,'preload.js'), contextIsolation:true, nodeIntegration:false },
    title: 'Gelir & Gider Takip',
  });
  // Geliştirme modu kontrolü: paketlenmemiş (dev) durumda Vite sunucusunu kullan.
  // Bu, Windows'ta NODE_ENV ayarlamak zorunda kalmadan düzgün çalışır.
  const isDev = !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname,'dist','index.html'));
  }
}

ipcMain.handle('islemler:getir', (_,f={}) => {
  let q='SELECT * FROM islemler WHERE 1=1'; const p=[];
  if(f.ay)        { q+=" AND strftime('%Y-%m', tarih)=?"; p.push(f.ay); }
  if(f.tur)       { q+=' AND tur=?';       p.push(f.tur); }
  if(f.kategori)  { q+=' AND kategori=?';  p.push(f.kategori); }
  return rows(q+' ORDER BY tarih DESC, id DESC', p);
});

ipcMain.handle('islemler:ekle', (_,i) => {
  db.run('INSERT INTO islemler(tarih,tur,kategori,aciklama,tutar) VALUES(?,?,?,?,?)',
    [i.tarih,i.tur,i.kategori,i.aciklama||'',i.tutar]);
  kaydet(); return {basari:true};
});

ipcMain.handle('islemler:guncelle', (_,i) => {
  db.run('UPDATE islemler SET tarih=?,tur=?,kategori=?,aciklama=?,tutar=? WHERE id=?',
    [i.tarih,i.tur,i.kategori,i.aciklama||'',i.tutar,i.id]);
  kaydet(); return {basari:true};
});

ipcMain.handle('islemler:sil', (_,id) => {
  db.run('DELETE FROM islemler WHERE id=?',[id]); kaydet(); return {basari:true};
});

ipcMain.handle('ozet:getir', (_,ay) => {
  const s = rows("SELECT tur,SUM(tutar) AS toplam,COUNT(*) AS adet FROM islemler WHERE strftime('%Y-%m',tarih)=? GROUP BY tur",[ay]);
  const g=s.find(r=>r.tur==='gelir'), d=s.find(r=>r.tur==='gider');
  const gelir=g?.toplam||0, gider=d?.toplam||0;
  return {gelir,gider,bakiye:gelir-gider,gelirAdet:g?.adet||0,giderAdet:d?.adet||0};
});

ipcMain.handle('kategori:dagilim', (_,{ay,tur}) =>
  rows("SELECT kategori,SUM(tutar) AS toplam FROM islemler WHERE strftime('%Y-%m',tarih)=? AND tur=? GROUP BY kategori ORDER BY toplam DESC",[ay,tur])
);

ipcMain.handle('trend:getir', () =>
  rows("SELECT strftime('%Y-%m',tarih) AS ay, SUM(CASE WHEN tur='gelir' THEN tutar ELSE 0 END) AS gelir, SUM(CASE WHEN tur='gider' THEN tutar ELSE 0 END) AS gider FROM islemler GROUP BY ay ORDER BY ay DESC LIMIT 6").reverse()
);

ipcMain.handle('kategoriler:getir', (_,tur) =>
  tur ? rows('SELECT * FROM kategoriler WHERE tur=? ORDER BY adi',[tur])
      : rows('SELECT * FROM kategoriler ORDER BY tur,adi')
);

app.whenReady().then(async () => {
  await initDatabase();
  createWindow();
  app.on('activate', () => { if(!BrowserWindow.getAllWindows().length) createWindow(); });
});

app.on('window-all-closed', () => { if(process.platform!=='darwin') app.quit(); });
