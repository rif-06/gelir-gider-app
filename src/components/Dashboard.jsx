import { useState, useEffect } from 'react';
import { format, subMonths, addMonths, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import {
  LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell, Tooltip,
  XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer
} from 'recharts';

const RENKLER = ['#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899','#14B8A6','#F97316'];

function paraFormat(tutar) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 0 }).format(tutar);
}

export default function Dashboard() {
  const [aktifAy, setAktifAy] = useState(format(new Date(), 'yyyy-MM'));
  const [ozet, setOzet]       = useState({ gelir: 0, gider: 0, bakiye: 0, gelirAdet: 0, giderAdet: 0 });
  const [trend, setTrend]     = useState([]);
  const [gelirDag, setGelirDag] = useState([]);
  const [giderDag, setGiderDag] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  const ayMetni = () => {
    const [yil, ay] = aktifAy.split('-');
    return format(new Date(+yil, +ay - 1), 'MMMM yyyy', { locale: tr });
  };

  const oncekiAy = () => setAktifAy(format(subMonths(parseISO(aktifAy + '-01'), 1), 'yyyy-MM'));
  const sonrakiAy = () => {
    const yeni = format(addMonths(parseISO(aktifAy + '-01'), 1), 'yyyy-MM');
    if (yeni <= format(new Date(), 'yyyy-MM')) setAktifAy(yeni);
  };

  useEffect(() => {
    setYukleniyor(true);
    Promise.all([
      window.api.ozetGetir(aktifAy),
      window.api.trendGetir(),
      window.api.kategoriDagilim({ ay: aktifAy, tur: 'gelir' }),
      window.api.kategoriDagilim({ ay: aktifAy, tur: 'gider' }),
    ]).then(([o, t, gd, gdr]) => {
      setOzet(o);
      setTrend(t.map(r => ({
        ...r,
        ayEtiketi: format(parseISO(r.ay + '-01'), 'MMM', { locale: tr })
      })));
      setGelirDag(gd);
      setGiderDag(gdr);
    }).finally(() => setYukleniyor(false));
  }, [aktifAy]);

  if (yukleniyor) return <div className="yukleniyor">⏳ Yükleniyor...</div>;

  return (
    <div>
      {/* Başlık & ay seçici */}
      <div className="sayfa-baslik">
        <h2>Dashboard</h2>
        <div className="ay-secici">
          <button onClick={oncekiAy}>‹</button>
          <span className="ay-metin">{ayMetni()}</span>
          <button onClick={sonrakiAy}>›</button>
        </div>
      </div>

      {/* Özet kartlar */}
      <div className="ozet-grid">
        <div className="ozet-kart">
          <div className="ozet-ikon gelir">💰</div>
          <div>
            <div className="ozet-etiket">Toplam Gelir</div>
            <div className="ozet-tutar gelir">{paraFormat(ozet.gelir)}</div>
            <div className="ozet-alt">{ozet.gelirAdet} işlem</div>
          </div>
        </div>
        <div className="ozet-kart">
          <div className="ozet-ikon gider">💸</div>
          <div>
            <div className="ozet-etiket">Toplam Gider</div>
            <div className="ozet-tutar gider">{paraFormat(ozet.gider)}</div>
            <div className="ozet-alt">{ozet.giderAdet} işlem</div>
          </div>
        </div>
        <div className="ozet-kart">
          <div className="ozet-ikon bakiye">⚖️</div>
          <div>
            <div className="ozet-etiket">Net Bakiye</div>
            <div className={`ozet-tutar ${ozet.bakiye >= 0 ? 'pozitif' : 'negatif'}`}>
              {paraFormat(ozet.bakiye)}
            </div>
            <div className="ozet-alt">{ozet.bakiye >= 0 ? 'Karda' : 'Zararda'}</div>
          </div>
        </div>
      </div>

      {/* Trend grafiği */}
      {trend.length > 0 && (
        <div className="kart">
          <div className="kart-baslik">📈 Aylık Gelir/Gider Trendi</div>
          <ResponsiveContainer width="100%" height={320}>
  <BarChart data={trend} margin={{ top: 10, right: 30, left: 10, bottom: 5 }} barCategoryGap="30%">
    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
    <XAxis
      dataKey="ayEtiketi"
      tick={{ fontSize: 13, fontWeight: 600, fill: '#374151' }}
      axisLine={false}
      tickLine={false}
    />
    <YAxis
      tick={{ fontSize: 12, fill: '#6B7280' }}
      tickFormatter={v => '₺' + (v >= 1000 ? (v/1000).toFixed(0)+'K' : v)}
      axisLine={false}
      tickLine={false}
      width={65}
    />
    <Tooltip
      formatter={(v, name) => [paraFormat(v), name]}
      contentStyle={{
        borderRadius: 10,
        border: 'none',
        boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
        fontSize: 13,
      }}
      cursor={{ fill: 'rgba(0,0,0,0.04)' }}
    />
    <Legend
      wrapperStyle={{ paddingTop: 12, fontSize: 13, fontWeight: 600 }}
      iconType="circle"
      iconSize={10}
    />
    <Bar dataKey="gelir" name="Gelir" fill="#10B981" radius={[6,6,0,0]} maxBarSize={48} />
    <Bar dataKey="gider" name="Gider" fill="#EF4444" radius={[6,6,0,0]} maxBarSize={48} />
  </BarChart>
</ResponsiveContainer>
        </div>
      )}

      {/* Kategori grafikleri */}
      <div className="grafik-grid">
        {/* Gider dağılımı pasta */}
        {giderDag.length > 0 && (
          <div className="kart">
            <div className="kart-baslik">🍕 Gider Kategorileri</div>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={giderDag}
                  dataKey="toplam"
                  nameKey="kategori"
                  cx="50%" cy="50%"
                  outerRadius={90}
                  label={({ kategori, percent }) => `${kategori} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={false}
                >
                  {giderDag.map((_, i) => (
                    <Cell key={i} fill={RENKLER[i % RENKLER.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => paraFormat(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Gelir dağılımı çubuk */}
        {gelirDag.length > 0 && (
          <div className="kart">
            <div className="kart-baslik">📊 Gelir Kaynakları</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={gelirDag} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => (v/1000).toFixed(0)+'K'} />
                <YAxis type="category" dataKey="kategori" tick={{ fontSize: 11 }} width={90} />
                <Tooltip formatter={(v) => paraFormat(v)} />
                <Bar dataKey="toplam" name="Toplam" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Boş ay mesajı */}
      {ozet.gelir === 0 && ozet.gider === 0 && (
        <div className="bos-durum">
          <div className="bos-durum-ikon">📭</div>
          <div className="bos-durum-metin">Bu ay henüz işlem yok. Sol alttaki "Yeni İşlem" butonuyla başlayın.</div>
        </div>
      )}
    </div>
  );
}
