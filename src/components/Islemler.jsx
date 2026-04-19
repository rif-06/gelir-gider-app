import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import TransactionForm from './TransactionForm';

function paraFormat(tutar) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 0 }).format(tutar);
}

export default function Islemler({ tur, baslik }) {
  const [islemler, setIslemler]   = useState([]);
  const [kategoriler, setKat]     = useState([]);
  const [yukleniyor, setYuk]      = useState(true);
  const [duzenlenen, setDuz]      = useState(null);
  const [filtreTur, setFTur]      = useState(tur || '');
  const [filtreKat, setFKat]      = useState('');
  const [filtreAy, setFAy]        = useState('');
  const [silOnay, setSilOnay]     = useState(null);

  const yukle = async () => {
    setYuk(true);
    const filtre = {};
    if (filtreTur) filtre.tur      = filtreTur;
    if (filtreKat) filtre.kategori = filtreKat;
    if (filtreAy)  filtre.ay       = filtreAy;
    const data = await window.api.islemlerGetir(filtre);
    setIslemler(data);
    setYuk(false);
  };

  useEffect(() => { yukle(); }, [filtreTur, filtreKat, filtreAy]);

  useEffect(() => {
    window.api.kategorilerGetir(tur || undefined).then(setKat);
  }, [tur]);

  const sil = async (id) => {
    await window.api.islemSil(id);
    setSilOnay(null);
    yukle();
  };

  const guncellemeTamamlandi = () => {
    setDuz(null);
    yukle();
  };

  const toplam = islemler.reduce((t, i) => t + i.tutar, 0);

  return (
    <div>
      <div className="sayfa-baslik">
        <h2>{baslik}</h2>
        <span style={{ color: '#6B7280', fontSize: 13 }}>{islemler.length} işlem</span>
      </div>

      {/* Filtre bar */}
      <div className="filtre-bar">
        <input
          type="month"
          value={filtreAy}
          onChange={e => setFAy(e.target.value)}
          placeholder="Ay filtrele"
        />
        {!tur && (
          <select value={filtreTur} onChange={e => setFTur(e.target.value)}>
            <option value="">Tüm türler</option>
            <option value="gelir">Gelir</option>
            <option value="gider">Gider</option>
          </select>
        )}
        <select value={filtreKat} onChange={e => setFKat(e.target.value)}>
          <option value="">Tüm kategoriler</option>
          {kategoriler.map(k => (
            <option key={k.id} value={k.adi}>{k.adi}</option>
          ))}
        </select>
        <button className="btn btn-gri" onClick={() => { setFAy(''); setFTur(tur||''); setFKat(''); }}>
          Temizle
        </button>
      </div>

      {/* Tablo */}
      <div className="kart" style={{ padding: 0 }}>
        {yukleniyor ? (
          <div className="yukleniyor">⏳ Yükleniyor...</div>
        ) : islemler.length === 0 ? (
          <div className="bos-durum">
            <div className="bos-durum-ikon">📋</div>
            <div className="bos-durum-metin">İşlem bulunamadı</div>
          </div>
        ) : (
          <table className="tablo">
            <thead>
              <tr>
                <th>Tarih</th>
                <th>Tür</th>
                <th>Kategori</th>
                <th>Açıklama</th>
                <th style={{ textAlign: 'right' }}>Tutar</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {islemler.map(islem => (
                <tr key={islem.id}>
                  <td style={{ whiteSpace: 'nowrap', color: '#6B7280' }}>
                    {format(parseISO(islem.tarih), 'd MMM yyyy', { locale: tr })}
                  </td>
                  <td>
                    <span className={`rozet ${islem.tur}`}>
                      {islem.tur === 'gelir' ? '↑ Gelir' : '↓ Gider'}
                    </span>
                  </td>
                  <td>{islem.kategori}</td>
                  <td style={{ color: '#6B7280', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {islem.aciklama || '—'}
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 600,
                    color: islem.tur === 'gelir' ? '#10B981' : '#EF4444' }}>
                    {islem.tur === 'gelir' ? '+' : '-'}{paraFormat(islem.tutar)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-gri" style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => setDuz(islem)}>✏️</button>
                      <button className="btn btn-kirmizi" style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => setSilOnay(islem.id)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} style={{ padding: '12px', fontWeight: 600, borderTop: '2px solid #E5E7EB' }}>
                  Toplam
                </td>
                <td style={{ textAlign: 'right', padding: '12px', fontWeight: 700,
                  fontSize: 16, borderTop: '2px solid #E5E7EB',
                  color: tur === 'gelir' ? '#10B981' : tur === 'gider' ? '#EF4444' : '#374151' }}>
                  {paraFormat(toplam)}
                </td>
                <td style={{ borderTop: '2px solid #E5E7EB' }}></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* Düzenleme modalı */}
      {duzenlenen && (
        <TransactionForm
          mevcutIslem={duzenlenen}
          onKapat={() => setDuz(null)}
          onKaydet={guncellemeTamamlandi}
        />
      )}

      {/* Silme onayı */}
      {silOnay && (
        <div className="modal-arka">
          <div className="modal" style={{ width: 360 }}>
            <div className="modal-baslik">İşlemi Sil</div>
            <p style={{ color: '#6B7280', marginBottom: 20 }}>
              Bu işlemi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-gri" onClick={() => setSilOnay(null)}>İptal</button>
              <button className="btn btn-kirmizi" onClick={() => sil(silOnay)}>Evet, Sil</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
