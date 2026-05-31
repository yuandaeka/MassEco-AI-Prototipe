"use client";

import React, { useState, useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import {
  MapPin, Truck, Trash2, Users, AlertTriangle, CheckCircle,
  Clock, Download, Activity, Wind, CloudRain, Sun, BrainCircuit, Target,
  FileText, X, CheckCircle2, Megaphone
} from 'lucide-react';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const colors = {
  canvas: '#faf9f5',
  surfaceCard: '#efe9de',
  surfaceDark: '#181715',
  surfaceDarkElevated: '#252320',
  surfaceDarkSoft: '#1f1e1b',
  primary: '#cc785c',
  primaryHover: '#a9583e',
  ink: '#141413',
  body: '#3d3d3a',
  muted: '#6c6a64',
  mutedSoft: '#8e8b82',
  hairline: '#e6dfd8',
  onDark: '#faf9f5',
  onDarkSoft: '#a09d96',
  accentTeal: '#5db8a6',
  accentAmber: '#e8a55a',
  error: '#c64545'
};

// --- Types used in this file ---
type CompositionEntry = { name: string; value: number };
type Nudge = { title: string; desc: string; type?: string };
type ActionPlan = { eo: string[]; public: string[] };
type MapCoords = { top: string; left: string };

type EventType = {
  id: string;
  name: string;
  type: string;
  district: string;
  crowd: number;
  weather: string;
  temp: string;
  icon: React.ReactNode;
  composition: CompositionEntry[];
  peakTonnage: number;
  baselineTonnage: number;
  mapCoords: MapCoords;
  severity: string;
  archetype: string;
  nudges: Nudge[];
  actionPlan: ActionPlan;
};

// Deterministic seeded pseudo-random generator to avoid impure Math.random() during render
const hashStringToInt = (s: string) => {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
};

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function () {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const eventsDatabase = [
  {
    id: 'evt-01',
    name: "Synchronize Fest '26",
    type: "Festival Musik",
    district: "Kemayoran (Jakarta Pusat)",
    crowd: 45000,
    weather: "Cerah",
    temp: "32°C",
    icon: <Sun size={16} className="text-[#e8a55a]" />,
    composition: [{ name: 'Botol/Gelas PET', value: 60 }, { name: 'Kertas & Tisu', value: 20 }, { name: 'Sisa Makanan', value: 15 }, { name: 'Residu (Puntung)', value: 5 }],
    peakTonnage: 145,
    baselineTonnage: 40,
    mapCoords: { top: '30%', left: '48%' },
    severity: 'Kritis',
    archetype: "Anak Muda / Aktif Bergerak / Tersebar",
    nudges: [
      {
        title: "Terapkan Sistem Gelas Reusable & Deposit Ringan",
        desc: "Wajibkan tenant menggunakan gelas ramah lingkungan reusable dengan sistem deposit Rp 5.000 (tidak membebani pengunjung) yang dapat di-refund penuh di booth pengembalian.",
        type: "Regulasi Tenant"
      },
      {
        title: "Stasiun Botol Interaktif di Zona Transisi",
        desc: "Sediakan stasiun pengumpulan botol plastik interaktif dengan sistem poin/reward di area F&B dan zona transisi antar-panggung (bukan di area panggung utama yang padat demi keselamatan pengunjung).",
        type: "Fasilitas Publik"
      }
    ],
    actionPlan: {
      eo: [
        "Instruksikan tenant F&B untuk melepas dan mengumpulkan tutup botol PET secara terpisah saat transaksi untuk mempermudah pengepresan botol.",
        "Sediakan stasiun air minum gratis (Water Station) di area strategis untuk mendorong penggunaan tumbler pribadi.",
        "Kerahkan tim penyapu (Sweeper) untuk membersihkan area panggung utama secara cepat pada setiap jeda pergantian penampil.",
        "Tempatkan kantong sampah transparan berkapasitas besar khusus sampah daur ulang di area F&B untuk mempermudah pemilahan langsung."
      ],
      public: [
        "Bawa Tumbler Sendiri: Manfaatkan fasilitas water station gratis untuk mengurangi penggunaan botol plastik sekali pakai.",
        "Kosongkan dan Remas Botol: Buang sisa air terlebih dahulu, kemudian remas botol plastik hingga pipih sebelum dimasukkan ke tempat sampah daur ulang.",
        "Kelola Jas Hujan Sekali Pakai: Lipat kembali jas hujan ponco Anda untuk digunakan kembali atau buang di tempat sampah residu jika sudah rusak.",
        "Gunakan Asbak Portabel: Simpan puntung rokok dalam asbak saku/portabel pribadi dan buang ke tempat sampah residu."
      ]
    }
  },
  {
    id: 'evt-03',
    name: "Persija vs Persib",
    type: "Pertandingan Olahraga",
    district: "JIS (Jakarta Utara)",
    crowd: 80000,
    weather: "Berawan",
    temp: "30°C",
    icon: <Wind size={16} className="text-[#a09d96]" />,
    composition: [{ name: 'Plastik Kemasan', value: 45 }, { name: 'Kertas (Koran Alas)', value: 35 }, { name: 'Sisa Makanan', value: 20 }],
    peakTonnage: 190,
    baselineTonnage: 55,
    mapCoords: { top: '15%', left: '55%' },
    severity: 'Kritis',
    archetype: "Suporter / Berkelompok / Fanatik",
    nudges: [
      {
        title: "Imbauan Estafet Sampah via Layar Raksasa",
        desc: "Putar video ajakan kebersihan dari kapten kedua tim di layar raksasa stadion saat jeda babak pertama untuk menginspirasi suporter mengumpulkan sampah di area masing-masing.",
        type: "Mobilisasi Massa"
      },
      {
        title: "Optimalisasi Jalur Tempat Sampah di Koridor Keluar",
        desc: "Sediakan barisan tempat sampah kapasitas besar di sepanjang sisi luar koridor keluar dan plaza stadion (tidak di tengah jalur gerbang keluar utama untuk mencegah hambatan arus penonton).",
        type: "Manajemen Jalur"
      }
    ],
    actionPlan: {
      eo: [
        "Distribusikan kantong sampah besar (trash bag) berlabel khusus kepada koordinator suporter (Korwil) di setiap sektor tribun sebelum pertandingan dimulai.",
        "Siapkan pos pengumpulan sampah tambahan di area plaza luar gerbang keluar utama 15 menit sebelum pertandingan berakhir.",
        "Siarkan imbauan suara dari komentator stadion untuk mengingatkan penonton agar mengumpulkan koran alas duduk dan bungkus makanan sebelum meninggalkan tribun.",
        "Tempatkan armada truk sampah ekstra di area parkir bus dan kendaraan besar untuk mengantisipasi pembuangan sampah liar pasca-pertandingan."
      ],
      public: [
        "Kumpulkan Koran Alas Duduk: Lipat atau gulung kembali koran bekas yang Anda gunakan dan bawa ke tempat sampah terdekat di koridor keluar.",
        "Estafet Sampah Tertib: Bantu oper kantong sampah dari tengah deretan kursi ke lorong tangga terdekat saat jeda pertandingan agar mudah diangkut petugas.",
        "Jaga Keselamatan Bersama: Jangan sekali-kali melempar sampah atau botol plastik ke area lapangan maupun tribun lainnya.",
        "Bawa Pulang Sampah Bekal: Masukkan bungkus camilan pribadi ke dalam tas atau saku Anda terlebih dahulu jika tempat sampah di tribun penuh."
      ]
    }
  },
  {
    id: 'evt-02',
    name: "Festival Kuliner Jakarta",
    type: "Acara Kuliner",
    district: "Senayan (Jakarta Selatan)",
    crowd: 25000,
    weather: "Gerimis",
    temp: "28°C",
    icon: <CloudRain size={16} className="text-[#5db8a6]" />,
    composition: [{ name: 'Sisa Makanan (Organik)', value: 65 }, { name: 'Plastik (Mika/Gelas)', value: 25 }, { name: 'Tisu & Kertas', value: 10 }],
    peakTonnage: 85,
    baselineTonnage: 35,
    mapCoords: { top: '55%', left: '38%' },
    severity: 'Waspada',
    archetype: "Keluarga / Fokus di Meja / Volume Organik Tinggi",
    nudges: [
      {
        title: "Penyediaan Stasiun Organik di Meja Makan",
        desc: "Tempatkan tempat sampah khusus organik berkapasitas memadai dan berpenutup rapat di kedua ujung barisan meja makan komunal untuk menampung sisa makanan.",
        type: "Penempatan Taktis"
      },
      {
        title: "Edukasi Pemilahan Sampah Berpenjaga (Waste Ambassador)",
        desc: "Tugaskan fasilitator lingkungan berseragam di setiap stasiun pembuangan sampah untuk membantu dan mengedukasi pengunjung memilah sisa makanan (organik) dan kemasan plastik.",
        type: "Pengawasan Aktif"
      }
    ],
    actionPlan: {
      eo: [
        "Tugaskan kru kebersihan di area F&B untuk memisahkan kuah/cairan sisa makanan ke wadah penampungan khusus sebelum kemasannya dibuang.",
        "Wajibkan seluruh tenant menggunakan kemasan kertas ramah lingkungan (food grade) dan sediakan wadah silinder khusus untuk membuang tusuk sate secara aman.",
        "Jadwalkan pengosongan tempat sampah organik basah secara berkala setiap 2-3 jam guna mencegah timbulnya aroma kurang sedap di sekitar area meja makan.",
        "Sediakan fasilitas sanitasi air bersih terpusat bagi tenant yang berkomitmen menggunakan peralatan makan ramah lingkungan non-sekali pakai."
      ],
      public: [
        "Bijak Konsumsi Makanan: Pesan makanan sesuai porsi kemampuan Anda. Kurangi sisa makanan organik (Food Waste) demi meminimalkan emisi gas TPA.",
        "Tiriskan Cairan Makanan: Buang kuah sisa makanan ke saluran pembuangan khusus yang disediakan sebelum membuang wadah plastiknya.",
        "Kumpulkan Tusuk Sate dengan Aman: Buang tusuk sate bekas ke wadah tabung/silinder khusus agar tidak melukai petugas kebersihan atau merobek kantong sampah.",
        "Hemat Penggunaan Tisu: Gunakan tisu komersial secukupnya atau beralih ke saputangan kain pribadi untuk membersihkan sisa makanan."
      ]
    }
  }
];

const LogoMark = ({ className = "w-6 h-6" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 3C12 3 21 6.5 21 15C21 18.5 17 21 12 21C7 21 3 18.5 3 15C3 6.5 12 3 12 3Z" />
    <path d="M12 3V21" />
    <path d="M12 13H20.5" />
  </svg>
);

const ButtonPrimary: React.FC<{ children: React.ReactNode; onClick?: React.ButtonHTMLAttributes<HTMLButtonElement>['onClick']; className?: string; disabled?: boolean }> = ({ children, onClick, className = '', disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`font-sans text-[14px] font-medium h-10 px-5 rounded-[8px] transition-colors duration-200 flex items-center justify-center gap-2 outline-none
      ${disabled ? 'bg-[#e6dfd8] text-[#a09d96] cursor-not-allowed' : 'bg-[#cc785c] hover:bg-[#a9583e] text-white shadow-sm'} 
      ${className}`}
  >
    {children}
  </button>
);

const CategoryTab: React.FC<{ children: React.ReactNode; isActive?: boolean; onClick?: () => void; className?: string }> = ({ children, isActive, onClick, className = '' }) => (
  <button
    onClick={onClick}
    className={`font-sans text-[14px] font-medium px-[14px] py-[8px] rounded-[8px] transition-all duration-200 outline-none
      ${isActive
        ? 'bg-[#efe9de] text-[#141413] shadow-sm border border-[#e6dfd8]'
        : 'bg-transparent text-[#6c6a64] hover:text-[#141413] hover:bg-[#efe9de]/50 border border-transparent'}
      ${className}`}
  >
    {children}
  </button>
);

const MapWidget: React.FC<{ activeEvent: EventType; onEventSelect: (idx: number) => void }> = ({ activeEvent, onEventSelect }) => {
  return (
    <div className="bg-[#181715] rounded-[12px] p-6 flex flex-col h-full border border-[#252320] shadow-xl relative overflow-hidden group">
      <div className="flex justify-between items-start mb-4 z-20 relative">
        <div>
          <h3 className="font-serif text-[22px] tracking-[-0.02em] text-[#faf9f5]">Peta Titik Rawan Sampah</h3>
          <p className="font-sans text-[13px] text-[#a09d96] mt-1">Pemantauan Taktis: Propinsi DKI Jakarta</p>
        </div>
        <div className="bg-[#252320] text-[#faf9f5] text-[12px] font-sans px-3 py-1.5 rounded-[9999px] border border-[#3d3d3a] flex items-center gap-2 shadow-sm font-medium">
          <span className="w-2 h-2 rounded-full bg-[#cc785c] animate-pulse"></span> GIS Aktif
        </div>
      </div>

      <div className="flex-grow bg-[#141413] rounded-[8px] border border-[#252320] relative overflow-hidden flex items-center justify-center shadow-inner">
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-[30%] bg-gradient-to-b from-[#1a252c] to-[#141413]"></div>
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
            <path
              d="M 10 30 L 25 15 L 35 12 L 45 15 L 55 8 L 65 12 L 75 10 L 85 18 L 95 45 L 85 65 L 80 80 L 60 100 L 45 100 L 30 85 L 20 65 L 5 45 Z"
              fill="#1f1e1b" stroke="#3d3d3a" strokeWidth="0.6" strokeLinejoin="round"
            />
            <path d="M 45 15 Q 50 45 45 100" fill="none" stroke="#252320" strokeWidth="0.5" strokeDasharray="2 2" />
            <path d="M 25 40 Q 50 35 75 50" fill="none" stroke="#252320" strokeWidth="0.7" />
          </svg>
          <span className="absolute top-[8%] left-[10%] font-sans font-medium text-[10px] text-[#5db8a6]/40 tracking-widest uppercase">Teluk Jakarta</span>
          <span className="absolute top-[85%] left-[65%] font-sans font-medium text-[10px] text-[#a09d96]/30 tracking-widest uppercase">Jawa Barat</span>
        </div>

        <div className="absolute inset-0 grid grid-cols-8 grid-rows-6 gap-[1px] opacity-[0.03] pointer-events-none">
          {Array.from({ length: 48 }).map((_, i) => <div key={i} className="bg-[#faf9f5]"></div>)}
        </div>

        {eventsDatabase.map((evt, idx) => {
          const isActive = evt.id === activeEvent.id;
          const isCritical = evt.severity === 'Kritis';
          const glowColor = isCritical ? 'bg-[#cc785c]' : 'bg-[#e8a55a]';
          const textColor = isCritical ? 'text-[#cc785c]' : 'text-[#e8a55a]';
          const borderColor = isCritical ? 'border-[#cc785c]' : 'border-[#e8a55a]';

          return (
            <button
              key={evt.id}
              onClick={() => onEventSelect(idx)}
              className={`absolute transition-all duration-500 ease-in-out cursor-pointer group/pin ${isActive ? 'opacity-100 z-30' : 'opacity-60 z-10 hover:opacity-100'}`}
              style={{ top: evt.mapCoords.top, left: evt.mapCoords.left, transform: 'translate(-50%, -50%)' }}
            >
              {isActive && (
                <>
                  <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 ${glowColor} rounded-full blur-[25px] opacity-20 pointer-events-none`}></div>
                  <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border ${borderColor} animate-ping opacity-40 pointer-events-none`}></div>
                </>
              )}

              <div className="flex flex-col items-center relative">
                <div className={`relative flex items-center justify-center w-8 h-8 rounded-full transition-all ${isActive ? 'bg-[#181715] border ' + borderColor + ' shadow-[0_0_15px_rgba(204,120,92,0.4)] scale-110' : 'bg-[#1f1e1b] border border-[#3d3d3a] scale-100 hover:scale-105'}`}>
                  <MapPin className={`${isActive ? textColor : 'text-[#a09d96]'} transition-colors drop-shadow-md`} size={isActive ? 18 : 16} fill={isActive ? "currentColor" : "none"} />
                </div>

                <div className={`absolute top-full mt-2 whitespace-nowrap bg-[#252320]/95 backdrop-blur-sm border ${isActive ? borderColor : 'border-[#3d3d3a]'} rounded-[6px] px-3 py-1.5 shadow-lg flex flex-col items-center transition-all ${isActive ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 group-hover/pin:opacity-100 group-hover/pin:translate-y-0 pointer-events-none'}`}>
                  <span className="font-sans text-[12px] font-medium text-[#faf9f5]">{evt.district.split(' ')[0]}</span>
                  {isActive && <span className="font-sans text-[11px] font-medium text-[#cc785c] mt-0.5">Prediksi: {evt.peakTonnage} Ton</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const LogisticsWidget: React.FC<{ event: EventType }> = ({ event }) => {
  const reqTrucks = Math.ceil(event.peakTonnage / 5);
  const reqBins = Math.ceil(event.crowd / 400);
  const reqManHours = Math.ceil(event.crowd / 800) * 3;

  return (
    <div className="bg-[#efe9de] rounded-[12px] p-6 flex flex-col h-full border border-[#e6dfd8] shadow-sm">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="font-serif text-[22px] tracking-[-0.02em] text-[#141413]">Kebutuhan Logistik (DLH)</h3>
          <p className="font-sans text-[14px] text-[#6c6a64] mt-1">Rekomendasi persediaan alat & personel untuk lapangan</p>
        </div>
        <div className="bg-[#faf9f5] border border-[#e6dfd8] p-2 rounded-[8px] text-[#cc785c]">
          <Activity size={20} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 flex-grow">
        <div className="bg-[#faf9f5] rounded-[8px] p-4 border border-[#e6dfd8] flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2">
            <Truck size={16} className="text-[#5db8a6]" />
            <span className="font-sans text-[13px] font-medium text-[#6c6a64] uppercase tracking-wide">Truk Sampah</span>
          </div>
          <div className="font-serif text-[32px] tracking-[-0.02em] text-[#141413] leading-none mb-1">{reqTrucks} <span className="font-sans text-[14px] font-medium text-[#8e8b82] tracking-normal">Unit</span></div>
          <p className="font-sans text-[12px] text-[#cc785c] font-medium">Standby 4 jam sblm acara</p>
        </div>

        <div className="bg-[#faf9f5] rounded-[8px] p-4 border border-[#e6dfd8] flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2">
            <Trash2 size={16} className="text-[#e8a55a]" />
            <span className="font-sans text-[13px] font-medium text-[#6c6a64] uppercase tracking-wide">Tong Sampah</span>
          </div>
          <div className="font-serif text-[32px] tracking-[-0.02em] text-[#141413] leading-none mb-1">{reqBins} <span className="font-sans text-[14px] font-medium text-[#8e8b82] tracking-normal">Titik</span></div>
          <p className="font-sans text-[12px] text-[#8e8b82]">Wajib kapasitas besar (1000L)</p>
        </div>

        <div className="bg-[#faf9f5] rounded-[8px] p-4 border border-[#e6dfd8] col-span-2 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Users size={16} className="text-[#cc785c]" />
              <span className="font-sans text-[13px] font-medium text-[#6c6a64] uppercase tracking-wide">Tenaga Kebersihan</span>
            </div>
            <div className="font-serif text-[28px] tracking-[-0.02em] text-[#141413]">{reqManHours} <span className="font-sans text-[14px] font-medium text-[#8e8b82] tracking-normal">Jam Kerja Total</span></div>
          </div>
          <div className="text-right">
            <div className="inline-block bg-[#e8e0d2] text-[#141413] text-[12px] px-3 py-1 rounded-[9999px] font-medium mb-1 border border-[#e6dfd8]">
              Gunakan Sistem 3 Shift
            </div>
            <p className="font-sans text-[12px] text-[#8e8b82] mt-1">Selesai maksimal 6 jam post-event</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const PredictionChart: React.FC<{ event: EventType }> = ({ event }) => {
  const data = useMemo(() => {
    const points: Array<{ time: string; historic: number; predicted: number; actual: number | null }> = [];
    const times = ['12J Sblm', '8J Sblm', '4J Sblm', 'Mulai!', '4J Stlh', '8J Stlh', '12J Stlh', 'Selesai'];
    const multipliers = [0.1, 0.2, 0.5, 1.0, 0.8, 0.4, 0.2, 0.1];

    const seedBase = hashStringToInt(event.id);

    times.forEach((time, index) => {
      const mult = multipliers[index];
      const rand1 = mulberry32(seedBase + index)();
      const baselineVariance = Math.round(rand1 * 10 - 5);
      const predictedVal = Math.round(event.baselineTonnage + ((event.peakTonnage - event.baselineTonnage) * mult));

      const rand2 = mulberry32(seedBase + index + 1000)();
      points.push({
        time,
        historic: Math.round(event.baselineTonnage + (event.baselineTonnage * mult * 0.5) + baselineVariance),
        predicted: predictedVal,
        actual: index <= 3 ? Math.round(predictedVal * (0.9 + rand2 * 0.2)) : null
      } as { time: string; historic: number; predicted: number; actual: number | null });
    });
    return points;
  }, [event]);

  return (
    <div className="bg-[#181715] rounded-[12px] p-6 flex flex-col h-full border border-[#252320] shadow-lg">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="font-serif text-[22px] tracking-[-0.02em] text-[#faf9f5]">Grafik Lonjakan Sampah</h3>
          <p className="font-sans text-[13px] text-[#a09d96] mt-1">Wilayah: {event.district}</p>
        </div>
        <div className="bg-[#252320] px-3 py-1.5 rounded-[9999px] text-[12px] font-sans font-medium text-[#5db8a6] border border-[#3d3d3a] flex items-center gap-1.5">
          <CheckCircle size={14} /> AI Engine Aktif
        </div>
      </div>

      <div className="flex-grow min-h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#cc785c" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#cc785c" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#252320" vertical={false} />
            <XAxis dataKey="time" stroke="#6c6a64" tick={{ fill: '#a09d96', fontSize: 11, fontFamily: 'Inter, sans-serif' }} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke="#6c6a64" tick={{ fill: '#a09d96', fontSize: 11, fontFamily: 'Inter, sans-serif' }} tickLine={false} axisLine={false} />
            <RechartsTooltip
              contentStyle={{ backgroundColor: '#252320', borderColor: '#3d3d3a', borderRadius: '8px', color: '#faf9f5', fontFamily: 'Inter, sans-serif', fontSize: '13px', padding: '8px 12px' }}
              itemStyle={{ color: '#faf9f5', paddingBottom: '4px' }}
              labelStyle={{ color: '#a09d96', marginBottom: '8px', borderBottom: '1px solid #3d3d3a', paddingBottom: '4px' }}
            />
            <Area type="monotone" dataKey="historic" stroke="#6c6a64" fill="none" strokeDasharray="4 4" name="Normal Harian (Ton)" />
            <Area type="monotone" dataKey="predicted" stroke="#cc785c" strokeWidth={2} fillOpacity={1} fill="url(#colorPredicted)" name="Prediksi AI (Ton)" activeDot={{ r: 6, fill: '#cc785c', stroke: '#181715', strokeWidth: 2 }} />
            <Area type="monotone" dataKey="actual" stroke="#5db8a6" fill="none" strokeWidth={2} dot={{ r: 5, fill: '#181715', stroke: '#5db8a6', strokeWidth: 2 }} name="Laporan Live (Ton)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const InterventionEngine: React.FC<{ event: EventType; onOpenModal?: () => void }> = ({ event, onOpenModal }) => {
  const [activeTab, setActiveTab] = useState<string>('nudge');
  const chartColors = ['#cc785c', '#e8a55a', '#5db8a6', '#6c6a64'];

  return (
    <div className="bg-[#efe9de] rounded-[12px] p-6 flex flex-col h-full border border-[#e6dfd8] shadow-sm">
      <div className="flex justify-between items-start mb-5">
        <div>
          <h3 className="font-serif text-[22px] tracking-[-0.02em] text-[#141413] mb-1">Rencana Operasional</h3>
          <p className="font-sans text-[13px] text-[#6c6a64]">Pengunjung: <span className="font-medium text-[#cc785c]">{event.archetype}</span></p>
        </div>

        <div className="flex bg-[#e8e0d2] p-1 rounded-[10px] border border-[#e6dfd8]">
          <button
            onClick={() => setActiveTab('nudge')}
            className={`px-4 py-2 text-[13px] font-medium rounded-[8px] transition-all flex items-center gap-2 outline-none
              ${activeTab === 'nudge' ? 'bg-[#faf9f5] text-[#141413] shadow-sm border border-[#e6dfd8]' : 'text-[#6c6a64] hover:text-[#141413] border border-transparent'}`}
          >
            <BrainCircuit size={16} /> Langkah Konkret
          </button>
          <button
            onClick={() => setActiveTab('composition')}
            className={`px-4 py-2 text-[13px] font-medium rounded-[8px] transition-all outline-none
              ${activeTab === 'composition' ? 'bg-[#faf9f5] text-[#141413] shadow-sm border border-[#e6dfd8]' : 'text-[#6c6a64] hover:text-[#141413] border border-transparent'}`}
          >
            Jenis Sampah
          </button>
        </div>
      </div>

      <div className="flex-grow flex flex-col justify-between">
        {activeTab === 'composition' ? (
          <div className="w-full h-[180px] mt-4 animate-in fade-in duration-300">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={event.composition} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={140} tick={{ fill: '#3d3d3a', fontSize: 13, fontFamily: 'Inter, sans-serif', fontWeight: 500 }} axisLine={false} tickLine={false} />
                <RechartsTooltip
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: '#181715', borderColor: '#252320', borderRadius: '8px', color: '#faf9f5', fontSize: '13px', padding: '8px 12px' }}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={(value: any) => [`${value}%`, 'Volume Acara']}
                />
                <Bar 
                  dataKey="value" 
                  radius={[0, 4, 4, 0]} 
                  barSize={28} 
                  label={{ 
                    position: 'right', 
                    fill: '#6c6a64', 
                    fontSize: 13, 
                    fontWeight: 500, 
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter: (val: any) => `${val}%` 
                  }}
                >
                  {event.composition.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 pt-4 border-t border-[#e6dfd8] text-center text-[12px] text-[#6c6a64] font-medium uppercase tracking-wide">
              Banyak didominasi oleh: <span className="text-[#cc785c]">{event.composition[0].name}</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full justify-between animate-in fade-in duration-300">
            {/* List Panduan Singkat */}
            <div className="flex flex-col gap-3">
              {event.nudges.map((nudge, idx) => (
                <div key={idx} className="bg-[#faf9f5] border-l-[4px] border-l-[#cc785c] border-y border-r border-y-[#e6dfd8] border-r-[#e6dfd8] rounded-r-[8px] p-4 shadow-sm relative hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="text-[14px] font-medium text-[#141413] flex items-center gap-2">
                      <Target size={16} className="text-[#cc785c]" /> {nudge.title}
                    </h4>
                  </div>
                  <p className="text-[13px] text-[#3d3d3a] leading-relaxed">
                    {nudge.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* TOMBOL POP-UP BESAR (FOKUS UTAMA) */}
            <button
              onClick={onOpenModal}
              className="mt-6 w-full bg-[#181715] hover:bg-[#252320] text-[#faf9f5] py-3.5 px-4 rounded-[8px] font-medium text-[14px] transition-all flex items-center justify-center gap-2 shadow-md outline-none"
            >
              <FileText size={18} className="text-[#cc785c]" />
              Buka Dokumen Rencana Operasional Lengkap
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const EightWeekPlanModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-[#141413]/80 backdrop-blur-sm" onClick={onClose}></div>

      <div className="bg-[#faf9f5] w-full max-w-4xl max-h-[90vh] rounded-[12px] shadow-2xl relative overflow-y-auto p-6">
        <div className="flex justify-between items-start mb-4">
          <h2 className="font-serif text-[20px] text-[#141413]">8-Week Tactical MVP Plan</h2>
          <button onClick={onClose} className="text-sm bg-[#efe9de] px-3 py-1 rounded-md">Close</button>
        </div>

        <div className="prose max-w-none text-[13px] text-[#3d3d3a] leading-relaxed">
          <p className="mb-2">Team: 1 CBO (Psychology), 1 AI (Python/XGBoost/LSTM), 1 Full‑stack (FastAPI/React/PostGIS), 1 Business, 1 UI/UX. Core infra: Docker, Postgres+PostGIS, Mapbox/Leaflet.</p>

          <h3 className="text-[15px] font-medium mt-4">Week 1 — Stakeholder & Data Access</h3>
          <ul>
            <li>Execute kickoff with DLH Ops & GIS; sign Cooperation Letter and confirm POC venue.</li>
            <li>Obtain BMKG API key and Polda/PTSP contact or permit metadata export (endpoint or CSV webhook).</li>
            <li>CBO & Business prepare MOU; repo skeleton and data inventory created by engineers.</li>
            <li><strong>Key Deliverable:</strong> Signed Cooperation Letter, BMKG & Polda/PTSP access credentials.</li>
          </ul>

          <h3 className="text-[15px] font-medium mt-3">Week 2 — Field Scoping & Instrumentation</h3>
          <ul>
            <li>Site mapping with DLH: capture bin GPS, choke points, and vendor density; export GeoJSON.</li>
            <li>Run manual audit during a small event to collect labeled waste counts and crowd estimates.</li>
            <li>Provision Postgres/PostGIS and test BMKG sample fetches.</li>
            <li><strong>Key Deliverable:</strong> Geo‑referenced field dataset (CSV + GeoJSON) loaded into PostGIS.</li>
          </ul>

          <h3 className="text-[15px] font-medium mt-3">Week 3 — ETL & Labeling</h3>
          <ul>
            <li>Implement Python ETL: normalize DLH logs, join BMKG and permit metadata, spatial joins to bins.</li>
            <li>Define target labels (peakTonnage, volume class) and produce versioned train/val/test splits.</li>
            <li><strong>Key Deliverable:</strong> Reproducible labeled dataset and data quality report.</li>
          </ul>

          <h3 className="text-[15px] font-medium mt-3">Week 4 — Baseline Models & Explainability</h3>
          <ul>
            <li>Train XGBoost for tabular prediction and LSTM for short‑term time‑series; perform CV and hyperparameter tuning.</li>
            <li>Generate SHAP explanations and package model artifacts with metadata.</li>
            <li><strong>Key Deliverable:</strong> Trained models + evaluation report and feature explainability.</li>
          </ul>

          <h3 className="text-[15px] font-medium mt-3">Week 5 — API & Frontend Prototype</h3>
          <ul>
            <li>Implement FastAPI endpoints (/predict, /simulate); integrate BMKG live calls with caching.</li>
            <li>Build React map UI (Mapbox/Leaflet) with Recharts and simulator sliders calling /simulate.</li>
            <li><strong>Key Deliverable:</strong> End‑to‑end demo: frontend → /predict returns visualized predictions.</li>
          </ul>

          <h3 className="text-[15px] font-medium mt-3">Week 6 — Ops, Monitoring & UX</h3>
          <ul>
            <li>Containerize API, add health checks and basic monitoring; add model version headers and metrics.</li>
            <li>Refine field UI, add PDF export, and prepare SOPs for DLH operators.</li>
            <li><strong>Key Deliverable:</strong> Docker image + operational dashboard + exportable field report.</li>
          </ul>

          <h3 className="text-[15px] font-medium mt-3">Week 7 — Pilot Execution</h3>
          <ul>
            <li>Run live pilot at approved event: ingest live crowd estimate, BMKG nowcast, deliver predictions to DLH.</li>
            <li>Collect ground truth tonnage and operational KPIs (response time, overflow incidents).</li>
            <li><strong>Key Deliverable:</strong> Pilot report with prediction vs actual and operational outcomes.</li>
          </ul>

          <h3 className="text-[15px] font-medium mt-3">Week 8 — Handover & Scale</h3>
          <ul>
            <li>Retrain with pilot data, finalize runbook, OpenAPI spec, and Docker images; prepare scale proposal.</li>
            <li>Conduct knowledge transfer and secure DLH signoff for multi‑venue rollout.</li>
            <li><strong>Key Deliverable:</strong> Handoff bundle and DLH agreement for 3‑venue rollout schedule.</li>
          </ul>

          <p className="mt-4">Technology summary: Python (pandas, geopandas), XGBoost, LSTM (PyTorch/Keras), FastAPI, React.js, Mapbox/Leaflet, Postgres+PostGIS, Docker. Field integrations: BMKG API (weather), Polda/PTSP permit metadata (API or CSV webhook).</p>
        </div>
      </div>
    </div>
  );
};

const ActionPlanModal: React.FC<{ isOpen: boolean; onClose: () => void; event: EventType }> = ({ isOpen, onClose, event }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop Gelap */}
      <div
        className="absolute inset-0 bg-[#141413]/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Container Kertas (Modal Content) */}
      <div className="bg-[#faf9f5] w-full max-w-5xl max-h-[90vh] rounded-[16px] shadow-2xl relative flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">

        {/* Header Modal */}
        <div className="flex justify-between items-center p-6 border-b border-[#e6dfd8] bg-[#faf9f5]">
          <div>
            <h2 className="font-serif text-[28px] tracking-[-0.02em] text-[#141413] flex items-center gap-3">
              <FileText className="text-[#cc785c]" size={28} />
              Rencana Operasional & Mitigasi Taktis
            </h2>
            <p className="font-sans text-[15px] text-[#6c6a64] mt-1">
              Dokumen Panduan Khusus untuk: <strong className="text-[#3d3d3a]">{event.name}</strong> ({event.district})
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#efe9de] hover:bg-[#e8e0d2] text-[#3d3d3a] flex items-center justify-center transition-colors outline-none"
          >
            <X size={20} />
          </button>
        </div>

        {/* Isi Berita / Konten 2 Kolom (EO vs Masyarakat) */}
        <div className="flex-grow overflow-y-auto p-6 md:p-8 flex flex-col md:flex-row gap-8 bg-[#faf9f5]">

          {/* Kolom Kiri: Event Organizer (Gelap / Teknis) */}
          <div className="flex-1 bg-[#181715] text-[#faf9f5] rounded-[12px] p-6 border border-[#252320]">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#3d3d3a]">
              <div className="w-10 h-10 rounded-full bg-[#cc785c]/20 text-[#cc785c] flex items-center justify-center">
                <Users size={20} />
              </div>
              <div>
                <h3 className="font-serif text-[22px] tracking-[-0.01em]">SOP Penyelenggara (EO)</h3>
                <p className="font-sans text-[13px] text-[#a09d96]">Tindakan wajib untuk panitia lapangan</p>
              </div>
            </div>

            <ul className="space-y-5">
              {event.actionPlan.eo.map((plan, idx) => (
                <li key={idx} className="flex gap-4 items-start">
                  <CheckCircle2 size={18} className="text-[#cc785c] mt-0.5 flex-shrink-0" />
                  <span className="font-sans text-[14.5px] leading-relaxed text-[#d4d4d4]">{plan}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom Kanan: Masyarakat Umum (Terang / Edukatif) */}
          <div className="flex-1 bg-[#efe9de] text-[#141413] rounded-[12px] p-6 border border-[#e6dfd8]">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#d1c9bd]">
              <div className="w-10 h-10 rounded-full bg-[#e8a55a]/20 text-[#a9583e] flex items-center justify-center">
                <Megaphone size={20} />
              </div>
              <div>
                <h3 className="font-serif text-[22px] tracking-[-0.01em]">Panduan Pengunjung</h3>
                <p className="font-sans text-[13px] text-[#6c6a64]">Kampanye edukasi untuk masyarakat (Sosmed & Venue)</p>
              </div>
            </div>

            <ul className="space-y-5">
              {event.actionPlan.public.map((plan, idx) => {
                // Memisahkan Judul dan Deskripsi dari teks (contoh: "Bawa Tumbler: Kurangi botol")
                const splitIndex = plan.indexOf(':');
                const title = splitIndex > -1 ? plan.substring(0, splitIndex + 1) : '';
                const desc = splitIndex > -1 ? plan.substring(splitIndex + 1) : plan;

                return (
                  <li key={idx} className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-[#faf9f5] flex items-center justify-center flex-shrink-0 mt-0.5 border border-[#e6dfd8] text-[#e8a55a] font-bold text-[12px]">
                      {idx + 1}
                    </div>
                    <span className="font-sans text-[14.5px] leading-relaxed text-[#3d3d3a]">
                      {title && <strong className="text-[#141413]">{title}</strong>} {desc}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

        </div>

        {/* Footer Modal */}
        <div className="p-6 border-t border-[#e6dfd8] bg-[#faf9f5] flex justify-end gap-3">
          <ButtonPrimary onClick={onClose}>Mengerti, Tutup Dokumen</ButtonPrimary>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [activeEventIndex, setActiveEventIndex] = useState(0);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false); // State untuk Pop-up
  const [isPlan8ModalOpen, setIsPlan8ModalOpen] = useState(false);

  const activeEvent = eventsDatabase[activeEventIndex];

  return (
    <div className="min-h-screen bg-[#faf9f5] font-sans text-[#3d3d3a] selection:bg-[#cc785c]/20 flex flex-col pb-12 relative">

      {/* Top Navigation */}
      <header className="h-16 border-b border-[#e6dfd8] bg-[#faf9f5] flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <LogoMark className="text-[#cc785c] w-7 h-7" />
          <span className="font-serif text-[22px] tracking-[-0.02em] text-[#141413] mt-1">MassEco AI</span>
          <div className="h-4 w-[1px] bg-[#e6dfd8] mx-2 hidden sm:block"></div>
          <span className="text-[#6c6a64] text-[13px] font-medium hidden sm:block">
            Ops Center DKI Jakarta
          </span>
        </div>
        <div className="flex items-center gap-5">
          <div className="hidden sm:flex items-center gap-2 text-[13px] font-medium text-[#6c6a64]">
            <Clock size={16} /> {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setIsPlan8ModalOpen(true)} className="hidden md:inline-block bg-[#efe9de] hover:bg-[#e8e0d2] text-[#3d3d3a] px-3 py-1 rounded-md text-[13px] font-medium">8-Week Plan</button>
            <div className="w-9 h-9 rounded-full bg-[#181715] text-[#faf9f5] flex items-center justify-center text-[13px] font-medium cursor-pointer shadow-sm">
              DLH
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-6 lg:p-8 max-w-[1280px] mx-auto w-full flex flex-col gap-8">

        {/* Section Header & Selector */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="max-w-xl">
            <h1 className="font-serif text-[36px] tracking-[-0.02em] text-[#141413] leading-tight mb-3">Prakiraan Dampak Acara Besar</h1>
            <p className="font-sans text-[16px] text-[#6c6a64] leading-relaxed">
              Pilih jadwal acara di bawah ini untuk melihat prediksi sebaran sampah dan mencetak dokumen pedoman intervensi bagi penyelenggara acara.
            </p>
          </div>

          <div className="flex bg-[#efe9de] p-1.5 rounded-[12px] border border-[#e6dfd8] w-full md:w-auto overflow-x-auto shadow-sm hide-scrollbar">
            {eventsDatabase.map((evt, idx) => (
              <CategoryTab
                key={evt.id}
                isActive={activeEventIndex === idx}
                onClick={() => setActiveEventIndex(idx)}
                className="whitespace-nowrap flex-1 md:flex-none text-center"
              >
                {evt.name}
              </CategoryTab>
            ))}
          </div>
        </div>

        {/* Highlight Banner */}
        <div className="bg-[#faf9f5] border border-[#e6dfd8] rounded-[12px] p-5 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-5 w-full">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-sm flex-shrink-0 ${activeEvent.severity === 'Kritis' ? 'bg-[#c64545]' : 'bg-[#e8a55a]'}`}>
              <AlertTriangle size={24} />
            </div>
            <div className="flex-grow">
              <div className="flex flex-wrap items-center gap-3 mb-1.5">
                <h2 className="font-serif text-[24px] tracking-[-0.02em] text-[#141413] leading-none">{activeEvent.name}</h2>
                <span className={`text-[11px] font-medium px-2.5 py-1 rounded-[9999px] uppercase tracking-wider ${activeEvent.severity === 'Kritis' ? 'bg-[#c64545]/10 text-[#c64545] border border-[#c64545]/20' : 'bg-[#e8a55a]/10 text-[#a9583e] border border-[#e8a55a]/20'
                  }`}>
                  Status AI: {activeEvent.severity}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-[#6c6a64] font-medium mt-2">
                <span className="flex items-center gap-2"><MapPin size={16} className="text-[#141413]" /> {activeEvent.district}</span>
                <span className="flex items-center gap-2"><Users size={16} className="text-[#141413]" /> {activeEvent.crowd.toLocaleString('id-ID')} Orang</span>
                <span className="flex items-center gap-2">{activeEvent.icon} {activeEvent.weather} ({activeEvent.temp})</span>
              </div>
            </div>
          </div>
          <div className="flex-shrink-0 w-full md:w-auto">
            <ButtonPrimary className="w-full md:w-auto" onClick={() => setIsPlanModalOpen(true)}>
              <Download size={16} /> Unduh Laporan PDF
            </ButtonPrimary>
          </div>
        </div>

        {/* Dashboard Grid 2 Kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="flex-grow min-h-[400px]">
              <MapWidget activeEvent={activeEvent} onEventSelect={setActiveEventIndex} />
            </div>
            <div className="h-auto">
              <LogisticsWidget event={activeEvent} />
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="h-[320px]">
              <PredictionChart event={activeEvent} />
            </div>
            <div className="flex-grow min-h-[350px]">
              <InterventionEngine
                event={activeEvent}
                onOpenModal={() => setIsPlanModalOpen(true)} // TOMBOL POP-UP DIPANGGIL DISINI
              />
            </div>
          </div>
        </div>
      </main>

      {/* RENDER MODAL POP-UP DISINI */}
      <ActionPlanModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        event={activeEvent}
      />

      <EightWeekPlanModal isOpen={isPlan8ModalOpen} onClose={() => setIsPlan8ModalOpen(false)} />

      {/* Hide Scrollbar Style */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}