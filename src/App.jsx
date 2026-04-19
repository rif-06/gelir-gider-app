import { useState } from 'react';
import Dashboard from './components/Dashboard';
import Islemler from './components/Islemler';
import TransactionForm from './components/TransactionForm';

const NAV = [
  { id: 'dashboard', etiket: 'Dashboard',  ikon: '📊' },
  { id: 'gelirler',  etiket: 'Gelirler',   ikon: '💰' },
  { id: 'giderler',  etiket: 'Giderler',   ikon: '💸' },
  { id: 'tumIslemler', etiket: 'Tüm İşlemler', ikon: '📋' },
];

export default function App() {
  const [aktifSayfa, setAktifSayfa] = useState('dashboard');
  const [modalAcik, setModalAcik]   = useState(false);
  const [yenileme, setYenileme]     = useState(0);

  const islemEklendi = () => {
    setModalAcik(false);
    setYenileme(y => y + 1);
  };

  return (
    <div className="layout">
      {/* Kenar çubuğu */}
      <aside className="kenar-cubugu">
        <div className="logo">
          <span className="logo-ikon">💼</span>
          Bütçe Takip
        </div>

        <nav className="nav">
          {NAV.map(item => (
            <button
              key={item.id}
              className={`nav-item ${aktifSayfa === item.id ? 'aktif' : ''}`}
              onClick={() => setAktifSayfa(item.id)}
            >
              <span className="nav-ikon">{item.ikon}</span>
              {item.etiket}
            </button>
          ))}
        </nav>

        <div style={{ padding: '16px 20px', borderTop: '1px solid #374151' }}>
          <button
            className="btn btn-yesil"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => setModalAcik(true)}
          >
            ＋ Yeni İşlem
          </button>
        </div>
      </aside>

      {/* Ana içerik */}
      <main className="icerik">
        {aktifSayfa === 'dashboard' && <Dashboard key={yenileme} />}
        {aktifSayfa === 'gelirler'  && <Islemler key={yenileme} tur="gelir" baslik="Gelirler" />}
        {aktifSayfa === 'giderler'  && <Islemler key={yenileme} tur="gider" baslik="Giderler" />}
        {aktifSayfa === 'tumIslemler' && <Islemler key={yenileme} baslik="Tüm İşlemler" />}
      </main>

      {/* Yeni işlem modal */}
      {modalAcik && (
        <TransactionForm
          onKapat={() => setModalAcik(false)}
          onKaydet={islemEklendi}
        />
      )}
    </div>
  );
}
