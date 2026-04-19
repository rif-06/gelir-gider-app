import { useState, useEffect } from 'react';
import { format } from 'date-fns';

export default function TransactionForm({ mevcutIslem, onKapat, onKaydet }) {
  const [form, setForm] = useState({
    tarih:     mevcutIslem?.tarih    || format(new Date(), 'yyyy-MM-dd'),
    tur:       mevcutIslem?.tur      || 'gider',
    kategori:  mevcutIslem?.kategori || '',
    aciklama:  mevcutIslem?.aciklama || '',
    tutar:     mevcutIslem?.tutar    || '',
  });
  const [kategoriler, setKat] = useState([]);
  const [hata, setHata]       = useState('');
  const [kaydediyor, setKaydediyor] = useState(false);

  useEffect(() => {
    window.api.kategorilerGetir(form.tur).then(k => {
      setKat(k);
      if (!mevcutIslem) setForm(f => ({ ...f, kategori: k[0]?.adi || '' }));
    });
  }, [form.tur]);

  const degistir = (alan, deger) => {
    setForm(f => ({ ...f, [alan]: deger }));
    setHata('');
  };

  const kaydet = async () => {
    // Doğrulama
    if (!form.tarih)    return setHata('Tarih gerekli');
    if (!form.kategori) return setHata('Kategori seçin');
    if (!form.tutar || isNaN(+form.tutar) || +form.tutar <= 0)
      return setHata('Geçerli bir tutar girin');

    setKaydediyor(true);
    try {
      const veri = { ...form, tutar: parseFloat(form.tutar) };
      if (mevcutIslem) {
        await window.api.islemGuncelle({ id: mevcutIslem.id, ...veri });
      } else {
        await window.api.islemEkle(veri);
      }
      onKaydet();
    } catch (e) {
      setHata('Kayıt sırasında hata oluştu: ' + e.message);
    } finally {
      setKaydediyor(false);
    }
  };

  return (
    <div className="modal-arka" onClick={e => e.target === e.currentTarget && onKapat()}>
      <div className="modal">
        <div className="modal-baslik">
          <span>{mevcutIslem ? '✏️ İşlemi Düzenle' : '＋ Yeni İşlem Ekle'}</span>
          <button className="modal-kapat" onClick={onKapat}>×</button>
        </div>

        <div className="form-grid">
          {/* Tür seçimi */}
          <div className="form-alan tam">
            <label>İşlem Türü</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['gelir', 'gider'].map(t => (
                <button
                  key={t}
                  onClick={() => degistir('tur', t)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    border: `2px solid ${form.tur === t ? (t === 'gelir' ? '#10B981' : '#EF4444') : '#E5E7EB'}`,
                    borderRadius: 8,
                    background: form.tur === t ? (t === 'gelir' ? '#D1FAE5' : '#FEE2E2') : '#fff',
                    color: form.tur === t ? (t === 'gelir' ? '#065F46' : '#991B1B') : '#6B7280',
                    fontWeight: form.tur === t ? 600 : 400,
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  {t === 'gelir' ? '↑ Gelir' : '↓ Gider'}
                </button>
              ))}
            </div>
          </div>

          {/* Tutar */}
          <div className="form-alan">
            <label>Tutar (₺)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={form.tutar}
              onChange={e => degistir('tutar', e.target.value)}
              style={{ fontSize: 18, fontWeight: 700 }}
            />
          </div>

          {/* Tarih */}
          <div className="form-alan">
            <label>Tarih</label>
            <input
              type="date"
              value={form.tarih}
              onChange={e => degistir('tarih', e.target.value)}
            />
          </div>

          {/* Kategori */}
          <div className="form-alan tam">
            <label>Kategori</label>
            <select
              value={form.kategori}
              onChange={e => degistir('kategori', e.target.value)}
            >
              {kategoriler.map(k => (
                <option key={k.id} value={k.adi}>{k.adi}</option>
              ))}
            </select>
          </div>

          {/* Açıklama */}
          <div className="form-alan tam">
            <label>Açıklama (isteğe bağlı)</label>
            <input
              type="text"
              placeholder="Ör: Haziran maaşı, elektrik faturası..."
              value={form.aciklama}
              onChange={e => degistir('aciklama', e.target.value)}
            />
          </div>
        </div>

        {hata && (
          <p style={{ color: '#EF4444', fontSize: 13, marginTop: 12, padding: '8px 12px',
            background: '#FEE2E2', borderRadius: 6 }}>
            ⚠️ {hata}
          </p>
        )}

        <div className="form-aksiyonlar">
          <button className="btn btn-gri" onClick={onKapat}>İptal</button>
          <button
            className={`btn ${form.tur === 'gelir' ? 'btn-yesil' : 'btn-kirmizi'}`}
            onClick={kaydet}
            disabled={kaydediyor}
          >
            {kaydediyor ? '⏳ Kaydediliyor...' : (mevcutIslem ? '✓ Güncelle' : '+ Ekle')}
          </button>
        </div>
      </div>
    </div>
  );
}
