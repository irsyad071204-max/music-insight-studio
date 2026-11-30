import { useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import axios from 'axios';
import {
  Music2,
  TrendingUp,
  Activity,
  Disc3,
  Sparkles,
  Download,
  Printer,
  Search,
  SlidersHorizontal,
  RotateCcw,
  Clock,
  Flame,
  Globe,
  Sun,
  Moon,
  Headphones,
  X,
  ArrowUpDown,
  Award,
  Users,
  MapPin,
  Disc,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  BarChart3,
  RefreshCw,
  WifiOff,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  Legend,
  Cell,
  ReferenceLine,
  LabelList,
} from 'recharts';
import type {
  CharacteristicsData,
  InsightsData,
  OverviewKPIs,
  ScatterPoint,
  TrackItem,
} from './types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
const CHART_COLORS = ['#6366f1', '#10b981', '#0ea5e9', '#f59e0b', '#ec4899', '#8b5cf6'];

const COVER_PALETTES: Record<string, string> = {
  Pop: 'from-indigo-600 via-purple-600 to-pink-500',
  Indie: 'from-emerald-600 via-teal-600 to-cyan-500',
  Rock: 'from-rose-600 via-red-600 to-amber-500',
  'R&B': 'from-violet-600 via-fuchsia-600 to-indigo-500',
  'Hip-Hop': 'from-amber-500 via-orange-600 to-rose-600',
  Electronic: 'from-sky-500 via-blue-600 to-indigo-600',
};

const QUICK_PRESETS = [
  {
    label: 'Semua Katalog',
    market: 'all',
    generation: 'all',
    era: 'all',
    genre: 'all',
    minPop: 0,
    search: '',
  },
  {
    label: '🇮🇩 Gen Z Hits ID',
    market: 'Indonesia',
    generation: 'Gen Z',
    era: 'all',
    genre: 'all',
    minPop: 90,
    search: '',
  },
  {
    label: '🎸 Throwback Klasik',
    market: 'all',
    generation: 'all',
    era: 'Throwback (<2018)',
    genre: 'all',
    minPop: 0,
    search: '',
  },
  {
    label: '🌧️ Galau Akustik',
    market: 'all',
    generation: 'all',
    era: 'all',
    genre: 'all',
    minPop: 0,
    search: 'Galau',
  },
  {
    label: '⚡ Viral Upbeat',
    market: 'all',
    generation: 'all',
    era: 'all',
    genre: 'all',
    minPop: 90,
    search: 'Upbeat',
  },
];

function getInitials(name: string): string {
  const letterWords = name
    .replace(/[^a-zA-Z\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (letterWords.length === 0) return 'MS';
  if (letterWords.length === 1) return letterWords[0].slice(0, 2).toUpperCase();
  return (letterWords[0][0] + letterWords[1][0]).toUpperCase();
}

function getAudioSignature(track: TrackItem): string {
  if (track.acousticness >= 0.65 && track.energy < 0.5) return 'Akustik Intim & Emosional';
  if (track.danceability >= 0.75 && track.energy >= 0.72) return 'Ritme Tinggi & Dancefloor Ready';
  if (track.energy >= 0.78) return 'Distorsi & Energi Maksimal';
  if (track.valence >= 0.65) return 'Nuansa Cerah & Optimis';
  return 'Atmosfer Santai & Kontemplatif';
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [genres, setGenres] = useState<string[]>([]);
  const [generations, setGenerations] = useState<string[]>([]);
  const [eras, setEras] = useState<string[]>([]);

  const [activePreset, setActivePreset] = useState<string>('Semua Katalog');
  const [selectedMarket, setSelectedMarket] = useState<string>('all');
  const [selectedGeneration, setSelectedGeneration] = useState<string>('all');
  const [selectedEra, setSelectedEra] = useState<string>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [minPopularity, setMinPopularity] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('popularity');

  const [overview, setOverview] = useState<OverviewKPIs | null>(null);
  const [characteristics, setCharacteristics] = useState<CharacteristicsData | null>(null);
  const [insightsData, setInsightsData] = useState<InsightsData | null>(null);
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<TrackItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [apiConnected, setApiConnected] = useState<boolean>(false);
  const [retryTick, setRetryTick] = useState<number>(0);

  const loadFilterOptions = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/filters`, { timeout: 6000 });
      setGenres(res.data.genres || []);
      setGenerations(res.data.generations || ['Gen Z', 'Cross-Gen', 'Millennial']);
      setEras(res.data.eras || []);
    } catch {
      // Ditangani oleh fetchDashboardData
    }
  }, []);

  useEffect(() => {
    loadFilterOptions();
  }, [loadFilterOptions, retryTick]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number> = {
        min_popularity: minPopularity,
      };
      if (selectedMarket !== 'all') params.market = selectedMarket;
      if (selectedGeneration !== 'all') params.generation = selectedGeneration;
      if (selectedEra !== 'all') params.era = selectedEra;
      if (selectedGenre !== 'all') params.genre = selectedGenre;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const [ovRes, charRes, insRes, trkRes] = await Promise.all([
        axios.get(`${API_BASE}/overview`, { params, timeout: 8000 }),
        axios.get(`${API_BASE}/characteristics`, { params, timeout: 8000 }),
        axios.get(`${API_BASE}/insights`, { params, timeout: 8000 }),
        axios.get(`${API_BASE}/tracks`, {
          params: { ...params, sort_by: sortBy, limit: 200 },
          timeout: 8000,
        }),
      ]);

      setOverview(ovRes.data);
      setCharacteristics(charRes.data);
      setInsightsData(insRes.data);
      setTracks(trkRes.data);
      setApiConnected(true);
    } catch {
      setApiConnected(false);
      setError(
        `Koneksi ke backend (${API_BASE}) belum aktif. Pastikan server FastAPI di port 8000 berjalan.`
      );
    } finally {
      setLoading(false);
    }
  }, [
    selectedMarket,
    selectedGeneration,
    selectedEra,
    selectedGenre,
    minPopularity,
    searchQuery,
    sortBy,
    retryTick,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboardData();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchDashboardData]);

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    setActivePreset(preset.label);
    setSelectedMarket(preset.market);
    setSelectedGeneration(preset.generation);
    setSelectedEra(preset.era);
    setSelectedGenre(preset.genre);
    setMinPopularity(preset.minPop);
    setSearchQuery(preset.search);
  };

  const handleResetFilters = () => {
    applyPreset(QUICK_PRESETS[0]);
    setSortBy('popularity');
  };

  const handleExportCSV = () => {
    const url = new URL(`${API_BASE}/tracks/export`);
    if (selectedMarket !== 'all') url.searchParams.append('market', selectedMarket);
    if (selectedGeneration !== 'all') url.searchParams.append('generation', selectedGeneration);
    if (selectedEra !== 'all') url.searchParams.append('era', selectedEra);
    if (selectedGenre !== 'all') url.searchParams.append('genre', selectedGenre);
    if (minPopularity > 0) url.searchParams.append('min_popularity', String(minPopularity));
    if (searchQuery.trim()) url.searchParams.append('search', searchQuery.trim());
    window.open(url.toString(), '_blank');
  };

  const selectedTrackIndex = useMemo(() => {
    if (!selectedTrack) return -1;
    return tracks.findIndex((t) => t.track_id === selectedTrack.track_id);
  }, [selectedTrack, tracks]);

  const handleNavigateTrack = useCallback(
    (direction: 'prev' | 'next') => {
      if (selectedTrackIndex === -1 || tracks.length === 0) return;
      if (direction === 'prev') {
        const prevIdx = (selectedTrackIndex - 1 + tracks.length) % tracks.length;
        setSelectedTrack(tracks[prevIdx]);
      } else {
        const nextIdx = (selectedTrackIndex + 1) % tracks.length;
        setSelectedTrack(tracks[nextIdx]);
      }
    },
    [selectedTrackIndex, tracks]
  );

  useEffect(() => {
    if (!selectedTrack) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTrack(null);
      if (e.key === 'ArrowLeft') handleNavigateTrack('prev');
      if (e.key === 'ArrowRight') handleNavigateTrack('next');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTrack, handleNavigateTrack]);

  const selectedTrackRadar = useMemo(() => {
    if (!selectedTrack || !characteristics) return [];
    const lookup: Record<string, number> = {
      Danceability: Math.round(selectedTrack.danceability * 100),
      Energy: Math.round(selectedTrack.energy * 100),
      'Valence (Mood)': Math.round(selectedTrack.valence * 100),
      Acousticness: Math.round(selectedTrack.acousticness * 100),
    };
    return characteristics.radar.map((item) => ({
      feature: item.feature,
      track_val: lookup[item.feature] ?? 0,
      benchmark_val: item.top_hits_avg,
    }));
  }, [selectedTrack, characteristics]);

  const correlationDomainMax = useMemo(() => {
    const vals = (insightsData?.correlations || []).map((c) => Math.abs(c.correlation));
    const peak = vals.length ? Math.max(...vals) : 0.25;
    return Math.max(0.25, Math.ceil((peak + 0.08) * 20) / 20);
  }, [insightsData]);

  const cardSurface = darkMode
    ? 'bg-slate-900/80 border-slate-800/90 shadow-lg shadow-black/25'
    : 'bg-white border-slate-200/90 shadow-sm';

  const gridStroke = darkMode ? '#1e293b' : '#e2e8f0';
  const tickFill = darkMode ? '#94a3b8' : '#475569';
  const tooltipStyle = {
    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
    borderColor: darkMode ? '#334155' : '#e2e8f0',
    borderRadius: '12px',
    fontSize: '12px',
    color: darkMode ? '#f8fafc' : '#0f172a',
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans pb-12 tabular-nums ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Top Executive Navbar — Single-Row Desktop Alignment */}
      <header
        className={`sticky top-0 z-30 backdrop-blur-xl border-b transition-colors print:static ${
          darkMode
            ? 'bg-slate-950/92 border-slate-800/90'
            : 'bg-white/95 border-slate-200/90'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Brand & Live Status */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-emerald-400 shadow-lg shadow-indigo-500/25 shrink-0">
              <Music2 className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <h1 className="text-base xl:text-lg font-extrabold tracking-tight truncate">
                  Gen-Z & Multi-Gen Music Insight Studio
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 whitespace-nowrap shrink-0">
                  {overview ? `${overview.total_tracks} Tracks` : 'Memuat...'}
                </span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full border whitespace-nowrap shrink-0 ${
                    apiConnected
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {apiConnected ? 'API Connected' : 'API Standby'}
                </span>
              </div>
              <p className={`text-[11px] truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Analisis Karakteristik Audio & Profil 120 Lagu Tren Indonesia & Global
              </p>
            </div>
          </div>

          {/* Right Action Toolbar — Crisp Single-Row Layout */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0 print:hidden">
            <div
              className={`inline-flex p-0.5 rounded-xl border text-[11px] font-semibold ${
                darkMode
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-slate-100 border-slate-200'
              }`}
            >
              {[
                { label: 'Semua Pasar', val: 'all' },
                { label: '🇮🇩 Indonesia', val: 'Indonesia' },
                { label: '🌐 Global', val: 'Global' },
              ].map((tab) => (
                <button
                  key={tab.val}
                  onClick={() => {
                    setActivePreset('');
                    setSelectedMarket(tab.val);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                    selectedMarket === tab.val
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : darkMode
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              title="Ganti Tema Tampilan"
              className={`p-2 rounded-xl border transition cursor-pointer shrink-0 ${
                darkMode
                  ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={handleExportCSV}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-xl border transition cursor-pointer whitespace-nowrap shrink-0 ${
                darkMode
                  ? 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              Export CSV
            </button>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-md shadow-indigo-600/25 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak Laporan
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 space-y-5">
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3.5 rounded-2xl text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5">
              <WifiOff className="w-4 h-4 text-rose-400 shrink-0 mt-0.5 sm:mt-0" />
              <div>
                <p className="font-bold text-rose-300">{error}</p>
                <p className="text-[11px] text-rose-400/90 mt-0.5">
                  Jalankan di terminal backend: <code className="px-1.5 py-0.5 rounded bg-rose-950/80 text-rose-200">uvicorn app.main:app --reload</code>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRetryTick((prev) => prev + 1)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Coba Hubungkan Ulang
            </button>
          </div>
        )}

        {/* Filter Control Panel */}
        <section className={`p-4 sm:p-5 rounded-2xl border transition-colors print:hidden ${cardSurface}`}>
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter Segmen & Preset Eksplorasi</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => applyPreset(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    activePreset === preset.label
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : darkMode
                      ? 'bg-slate-800/90 text-slate-300 hover:bg-slate-800'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <button
                onClick={handleResetFilters}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer whitespace-nowrap ${
                  darkMode
                    ? 'text-slate-400 hover:text-indigo-400'
                    : 'text-slate-500 hover:text-indigo-600'
                }`}
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2">
              <label className={`block text-[11px] font-semibold mb-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Cari Judul, Artis, Kota Asal, atau Album
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setActivePreset('');
                    setSearchQuery(e.target.value);
                  }}
                  placeholder="Bernadya, Bandung, Coldplay, Blonde..."
                  className={`w-full h-9 pl-9 pr-3 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    darkMode
                      ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500'
                      : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className={`block text-[11px] font-semibold mb-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Segmen Generasi
              </label>
              <select
                value={selectedGeneration}
                onChange={(e) => {
                  setActivePreset('');
                  setSelectedGeneration(e.target.value);
                }}
                className={`w-full h-9 px-3 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode
                    ? 'bg-slate-950 border-slate-800 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <option value="all">Semua Generasi</option>
                {generations.map((gen) => (
                  <option key={gen} value={gen}>
                    {gen}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-[11px] font-semibold mb-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Era Rilis
              </label>
              <select
                value={selectedEra}
                onChange={(e) => {
                  setActivePreset('');
                  setSelectedEra(e.target.value);
                }}
                className={`w-full h-9 px-3 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode
                    ? 'bg-slate-950 border-slate-800 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <option value="all">Semua Era (Lama & Baru)</option>
                {eras.map((eraItem) => (
                  <option key={eraItem} value={eraItem}>
                    {eraItem}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-[11px] font-semibold mb-1.5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Genre Musik
              </label>
              <select
                value={selectedGenre}
                onChange={(e) => {
                  setActivePreset('');
                  setSelectedGenre(e.target.value);
                }}
                className={`w-full h-9 px-3 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode
                    ? 'bg-slate-950 border-slate-800 text-slate-100'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <option value="all">Semua Genre</option>
                {genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-[11px] font-semibold mb-1.5">
                <span className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
                  Min. Skor
                </span>
                <span className="font-bold text-indigo-400">{minPopularity} / 100</span>
              </div>
              <div
                className={`h-9 px-3 rounded-xl border flex items-center ${
                  darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <input
                  type="range"
                  min={0}
                  max={95}
                  step={5}
                  value={minPopularity}
                  onChange={(e) => {
                    setActivePreset('');
                    setMinPopularity(Number(e.target.value));
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 6 Executive KPI Cards — Uniform Baseline & Accent */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
          <KPICard
            darkMode={darkMode}
            title="Total Lagu Tren"
            value={overview ? `${overview.total_tracks}` : '-'}
            subtitle={`Genre teratas: ${overview?.top_genre ?? '-'}`}
            icon={<Disc3 className="w-4 h-4 text-indigo-400" />}
            badgeBg="bg-indigo-500/15"
            accentBorder="border-t-indigo-500/70"
          />
          <KPICard
            darkMode={darkMode}
            title="Skor Popularitas"
            value={overview ? `${overview.avg_popularity}` : '-'}
            subtitle="Indeks streaming 0–100"
            icon={<TrendingUp className="w-4 h-4 text-emerald-400" />}
            badgeBg="bg-emerald-500/15"
            accentBorder="border-t-emerald-500/70"
          />
          <KPICard
            darkMode={darkMode}
            title="Mega-Hit Rate (≥92)"
            value={overview ? `${overview.hit_rate_pct}%` : '-'}
            subtitle="Lagu masuk puncak chart"
            icon={<Flame className="w-4 h-4 text-amber-400" />}
            badgeBg="bg-amber-500/15"
            accentBorder="border-t-amber-500/70"
          />
          <KPICard
            darkMode={darkMode}
            title="Rata-rata Tempo"
            value={overview ? `${overview.avg_tempo}` : '-'}
            subtitle="Beats Per Minute (BPM)"
            icon={<Activity className="w-4 h-4 text-sky-400" />}
            badgeBg="bg-sky-500/15"
            accentBorder="border-t-sky-500/70"
          />
          <KPICard
            darkMode={darkMode}
            title="Durasi Putar"
            value={overview ? `${overview.avg_duration_min} mnt` : '-'}
            subtitle="Rata-rata panjang lagu"
            icon={<Clock className="w-4 h-4 text-purple-400" />}
            badgeBg="bg-purple-500/15"
            accentBorder="border-t-purple-500/70"
          />
          <KPICard
            darkMode={darkMode}
            title="Artis Paling Dominan"
            value={overview?.top_artist ? overview.top_artist.split('&')[0].trim() : '-'}
            subtitle={`Porsi Lokal ID: ${overview?.indo_share_pct ?? 0}%`}
            icon={<Award className="w-4 h-4 text-rose-400" />}
            badgeBg="bg-rose-500/15"
            accentBorder="border-t-rose-500/70"
          />
        </section>

        {/* Automated Insight Engine + Correlation */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className={`lg:col-span-2 p-5 rounded-2xl border ${cardSurface}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold">
                    Automated Multi-Gen Music Insight Engine
                  </h2>
                  <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Sintesis pola lintas generasi, nostalgia throwback, dan korelasi audio otomatis
                  </p>
                </div>
              </div>
              {loading && (
                <span className="text-xs text-indigo-400 font-semibold animate-pulse">
                  Memproses...
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {insightsData?.insights.map((item) => {
                const badgeStyle =
                  item.impact_level === 'high'
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : item.impact_level === 'medium'
                    ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                    : 'bg-sky-500/15 text-sky-400 border-sky-500/30';

                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between transition ${
                      darkMode
                        ? 'bg-slate-950/75 border-slate-800/90 hover:border-indigo-500/40'
                        : 'bg-slate-50/90 border-slate-200/80 hover:border-indigo-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                          {item.category}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${badgeStyle}`}
                        >
                          {item.metric_badge}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold mb-1">{item.title}</h3>
                      <p
                        className={`text-xs leading-relaxed ${
                          darkMode ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={`p-5 rounded-2xl border flex flex-col ${cardSurface}`}>
            <div className="flex items-center gap-2 mb-0.5">
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-bold">Korelasi Fitur vs Popularitas</h2>
            </div>
            <p className={`text-xs mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Koefisien Pearson (r) pada segmen aktif
            </p>
            <div className="flex-1 min-h-[235px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={insightsData?.correlations || []}
                  layout="vertical"
                  margin={{ top: 5, right: 36, left: 8, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[-correlationDomainMax, correlationDomainMax]}
                    tickFormatter={(v) => Number(v).toFixed(2)}
                    tick={{ fontSize: 10, fill: tickFill }}
                  />
                  <YAxis
                    dataKey="feature"
                    type="category"
                    width={92}
                    tick={{ fontSize: 11, fill: tickFill, fontWeight: 500 }}
                  />
                  <ReferenceLine
                    x={0}
                    stroke={darkMode ? '#475569' : '#94a3b8'}
                    strokeWidth={1.5}
                  />
                  <Tooltip
                    formatter={(val) => [`r = ${Number(val).toFixed(3)}`, 'Korelasi']}
                    contentStyle={tooltipStyle}
                  />
                  <Bar dataKey="correlation" barSize={18} radius={[6, 6, 6, 6]}>
                    {(insightsData?.correlations || []).map((entry, idx) => (
                      <Cell
                        key={`corr-${idx}`}
                        fill={entry.correlation >= 0 ? '#6366f1' : '#f43f5e'}
                      />
                    ))}
                    <LabelList
                      dataKey="correlation"
                      content={(props) => {
                        const x = Number(props.x ?? 0);
                        const y = Number(props.y ?? 0);
                        const width = Number(props.width ?? 0);
                        const height = Number(props.height ?? 0);
                        const num = Number(props.value ?? 0);
                        const label = num >= 0 ? `+${num.toFixed(2)}` : num.toFixed(2);
                        const isNeg = num < 0;
                        return (
                          <text
                            x={isNeg ? x + width - 6 : x + width + 6}
                            y={y + height / 2 + 3.5}
                            fill={tickFill}
                            fontSize={10}
                            fontWeight={700}
                            textAnchor={isNeg ? 'end' : 'start'}
                          >
                            {label}
                          </text>
                        );
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Primary Charts Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className={`p-5 rounded-2xl border ${cardSurface}`}>
            <h2 className="text-sm font-bold">Profil DNA Audio Segmen Aktif (%)</h2>
            <p className={`text-xs mb-3 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Perbandingan segmen filter aktif vs Benchmark Mega Hits (Skor ≥ 95)
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={characteristics?.radar || []}>
                  <PolarGrid stroke={gridStroke} />
                  <PolarAngleAxis dataKey="feature" tick={{ fontSize: 12, fill: tickFill }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: tickFill }} />
                  <Radar
                    name="Segmen Aktif"
                    dataKey="filtered_avg"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.35}
                  />
                  <Radar
                    name="Mega Hits (≥95)"
                    dataKey="top_hits_avg"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.22}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${cardSurface}`}>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Komparasi Karakteristik Audio Antar Generasi</span>
            </h2>
            <p className={`text-xs mb-3 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Perbandingan Energy, Danceability, dan Acousticness (Gen Z vs Cross-Gen vs Millennial)
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={characteristics?.generation_comparison || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="generation" tick={{ fontSize: 12, fill: tickFill }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: tickFill }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar name="Energy (%)" dataKey="avg_energy" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar name="Danceability (%)" dataKey="avg_danceability" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar name="Acousticness (%)" dataKey="avg_acousticness" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${cardSurface}`}>
            <h2 className="text-sm font-bold">Distribusi Nuansa (Vibe) & Mood Lagu</h2>
            <p className={`text-xs mb-3 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Komposisi atmosfer lagu dari Galau Akustik hingga High-Energy Anthem
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={characteristics?.vibe_breakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="vibe" tick={{ fontSize: 10, fill: tickFill }} interval={0} />
                  <YAxis tick={{ fontSize: 11, fill: tickFill }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar name="Jumlah Lagu" dataKey="count" radius={[8, 8, 0, 0]}>
                    {(characteristics?.vibe_breakdown || []).map((_, index) => (
                      <Cell key={`vibe-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${cardSurface}`}>
            <h2 className="text-sm font-bold">Peta Klaster: Energy (%) vs Popularitas</h2>
            <p className={`text-xs mb-3 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Arahkan kursor ke titik lagu untuk melihat detail generasi, pasar, dan skornya
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    type="number"
                    dataKey="energy"
                    name="Energy"
                    unit="%"
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: tickFill }}
                  />
                  <YAxis
                    type="number"
                    dataKey="popularity"
                    name="Popularitas"
                    domain={[80, 100]}
                    tick={{ fontSize: 11, fill: tickFill }}
                  />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload as ScatterPoint;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700 text-xs shadow-xl">
                            <p className="font-bold text-indigo-300">{d.track_name}</p>
                            <p className="text-slate-300 mb-1.5">
                              {d.artist} • {d.market} ({d.generation})
                            </p>
                            <p>
                              Popularitas:{' '}
                              <span className="font-bold text-emerald-400">{d.popularity}/100</span>
                            </p>
                            <p>
                              Energy: {d.energy}% | Acoustic: {d.acousticness}%
                            </p>
                            <p className="text-slate-400 mt-1">{d.era_tag}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Scatter
                    name="Lagu Terkurasi"
                    data={characteristics?.scatter_data || []}
                    fill="#818cf8"
                    fillOpacity={0.85}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Yearly Evolution Full-Width Area Chart */}
        <section className={`p-5 rounded-2xl border ${cardSurface}`}>
          <h2 className="text-sm font-bold">Garis Waktu Evolusi Musik (1975 – 2025)</h2>
          <p className={`text-xs mb-3 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Perubahan karakteristik Energy, Danceability, dan skor Popularitas dari era klasik hingga rilisan terbaru
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={characteristics?.yearly_trends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: tickFill }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: tickFill }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  name="Avg Popularitas"
                  dataKey="avg_popularity"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.22}
                />
                <Area
                  type="monotone"
                  name="Danceability (%)"
                  dataKey="avg_danceability"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.16}
                />
                <Area
                  type="monotone"
                  name="Energy (%)"
                  dataKey="avg_energy"
                  stroke="#f59e0b"
                  fill="#f59e0b"
                  fillOpacity={0.16}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Leaderboard Table */}
        <section className={`rounded-2xl border overflow-hidden ${cardSurface}`}>
          <div
            className={`p-5 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
              darkMode ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <div>
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Headphones className="w-4 h-4 text-indigo-400" />
                <span>Katalog & Profil 120 Lagu Populer</span>
              </h2>
              <p className={`text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Menampilkan {tracks.length} lagu terkurasi — klik baris atau tombol <span className="font-semibold text-indigo-400">Profil</span> untuk membuka biodata & DNA audio lagu
              </p>
            </div>

            <div className="flex items-center gap-2 print:hidden">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-xl border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode
                    ? 'bg-slate-950 border-slate-800 text-slate-200'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <option value="popularity">Urutkan: Popularitas Tertinggi</option>
                <option value="release_year">Urutkan: Tahun Rilis Terbaru</option>
                <option value="danceability">Urutkan: Paling Danceable</option>
                <option value="energy">Urutkan: Energy Tertinggi</option>
                <option value="acousticness">Urutkan: Paling Akustik (Galau)</option>
                <option value="tempo">Urutkan: Tempo (BPM)</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[560px] overflow-y-auto print:max-h-none">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-20 shadow-sm">
                <tr
                  className={`border-b text-[11px] font-bold uppercase tracking-wider whitespace-nowrap ${
                    darkMode
                      ? 'bg-slate-950 border-slate-800 text-slate-400'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  <th className="py-3.5 px-4 w-12">#</th>
                  <th className="py-3.5 px-4 min-w-[270px]">Cover & Profil Lagu</th>
                  <th className="py-3.5 px-4">Pasar</th>
                  <th className="py-3.5 px-4">Generasi</th>
                  <th className="py-3.5 px-4">Nuansa (Vibe)</th>
                  <th className="py-3.5 px-4 text-center">Skor</th>
                  <th className="py-3.5 px-4">Danceability</th>
                  <th className="py-3.5 px-4">Energy</th>
                  <th className="py-3.5 px-4 text-right print:hidden">Aksi</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y text-xs ${
                  darkMode ? 'divide-slate-800/70' : 'divide-slate-100'
                }`}
              >
                {tracks.map((track, idx) => {
                  const genBadge =
                    track.generation === 'Gen Z'
                      ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                      : track.generation === 'Millennial'
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';

                  const coverGradient =
                    COVER_PALETTES[track.genre] || 'from-indigo-600 via-purple-600 to-emerald-500';

                  return (
                    <tr
                      key={track.track_id}
                      onClick={() => setSelectedTrack(track)}
                      className={`group cursor-pointer transition ${
                        darkMode ? 'hover:bg-indigo-500/10' : 'hover:bg-indigo-50/70'
                      }`}
                    >
                      <td className="py-3 px-4 font-bold text-slate-500 whitespace-nowrap">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl bg-gradient-to-br ${coverGradient} shrink-0 flex flex-col items-center justify-center text-white shadow-md`}
                          >
                            <span className="text-[11px] font-black tracking-tight leading-none">
                              {getInitials(track.artist)}
                            </span>
                            <span className="text-[8px] font-semibold tracking-wider opacity-85 mt-0.5">
                              {track.release_year}
                            </span>
                          </div>

                          <div className="min-w-0 max-w-[260px]">
                            <div className="font-bold text-sm group-hover:text-indigo-400 transition truncate">
                              {track.track_name}
                            </div>
                            <div className={`truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                              <span className={`font-semibold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>
                                {track.artist}
                              </span>{' '}
                              • <span className="text-indigo-400 font-medium">{track.genre}</span> •{' '}
                              <span className="italic">{track.album_name}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${
                            track.market === 'Indonesia'
                              ? 'bg-rose-500/15 text-rose-400'
                              : 'bg-sky-500/15 text-sky-400'
                          }`}
                        >
                          <Globe className="w-3 h-3 shrink-0" />
                          {track.market === 'Indonesia' ? 'ID' : 'Global'}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md border text-[11px] font-semibold whitespace-nowrap ${genBadge}`}
                        >
                          {track.generation}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap ${
                            darkMode
                              ? 'bg-slate-800/90 text-slate-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {track.vibe_tag}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-block min-w-[34px] px-2 py-1 rounded-lg text-xs font-extrabold ${
                            track.popularity >= 95
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-indigo-500/20 text-indigo-400'
                          }`}
                        >
                          {track.popularity}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <MetricBar value={Math.round(track.danceability * 100)} color="bg-emerald-500" />
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <MetricBar value={Math.round(track.energy * 100)} color="bg-indigo-500" />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap print:hidden">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTrack(track);
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap ${
                            darkMode
                              ? 'bg-slate-950 border-slate-800 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-500'
                              : 'bg-white border-slate-200 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          Profil
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {tracks.length === 0 && !loading && (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-xs text-slate-400">
                      {error
                        ? 'Menunggu koneksi server backend di port 8000...'
                        : 'Tidak ada lagu yang sesuai dengan kombinasi filter saat ini. Klik "Reset" untuk menampilkan semua data.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Executive Footer */}
        <footer
          className={`pt-2 pb-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] ${
            darkMode ? 'text-slate-500' : 'text-slate-400'
          }`}
        >
          <span>Gen-Z & Multi-Gen Music Insight Studio • Data Analytics & Visualization Dashboard</span>
          <span>Dataset Terkurasi: 120 Lagu Indonesia & Global (1975–2025)</span>
        </footer>
      </main>

      {/* Full Editorial Track & Artist Profile Modal */}
      {selectedTrack && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedTrack(null)}
        >
          <div
            className={`max-w-2xl w-full rounded-3xl border p-6 shadow-2xl my-auto ${
              darkMode
                ? 'bg-slate-900 border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-center justify-between gap-2 pb-4 mb-4 border-b ${
                darkMode ? 'border-slate-800' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 whitespace-nowrap">
                  {selectedTrack.track_id} • Profil #{selectedTrackIndex + 1} dari {tracks.length}
                </span>
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  {selectedTrack.era_tag}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleNavigateTrack('prev')}
                  title="Profil Lagu Sebelumnya (Panah Kiri)"
                  className={`p-1.5 rounded-xl border transition cursor-pointer ${
                    darkMode
                      ? 'bg-slate-950 border-slate-800 hover:border-indigo-500 text-slate-300'
                      : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleNavigateTrack('next')}
                  title="Profil Lagu Berikutnya (Panah Kanan)"
                  className={`p-1.5 rounded-xl border transition cursor-pointer ${
                    darkMode
                      ? 'bg-slate-950 border-slate-800 hover:border-indigo-500 text-slate-300'
                      : 'bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedTrack(null)}
                  title="Tutup (Esc)"
                  className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 ml-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br ${
                  COVER_PALETTES[selectedTrack.genre] || 'from-indigo-600 via-purple-600 to-emerald-500'
                } shrink-0 flex flex-col items-center justify-center text-white shadow-xl relative overflow-hidden`}
              >
                <Disc className="w-12 h-12 opacity-20 absolute -right-2 -bottom-2" />
                <span className="text-2xl font-black tracking-tight">
                  {getInitials(selectedTrack.artist)}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-90 mt-1">
                  {selectedTrack.genre}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-400 whitespace-nowrap">
                    {selectedTrack.generation}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-500/15 text-sky-400 whitespace-nowrap">
                    {selectedTrack.market}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-500/15 text-purple-400 whitespace-nowrap">
                    {selectedTrack.vibe_tag}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">
                  {selectedTrack.track_name}
                </h3>
                <p className="text-sm font-semibold text-indigo-400 mt-0.5">
                  {selectedTrack.artist}
                </p>

                <div
                  className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs mt-2 ${
                    darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    {selectedTrack.artist_origin}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Disc className="w-3.5 h-3.5 text-amber-400" />
                    {selectedTrack.album_name} ({selectedTrack.release_year})
                  </span>
                </div>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-2xl border mb-4 ${
                darkMode
                  ? 'bg-slate-950/80 border-slate-800 text-slate-300'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                  Profil & Konteks Fenomena Lagu
                </p>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300">
                  Karakter: {getAudioSignature(selectedTrack)}
                </span>
              </div>
              <p className="text-xs leading-relaxed">{selectedTrack.profile_note}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={selectedTrackRadar}>
                    <PolarGrid stroke={gridStroke} />
                    <PolarAngleAxis dataKey="feature" tick={{ fontSize: 10, fill: tickFill }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={false} />
                    <Radar
                      name={selectedTrack.track_name}
                      dataKey="track_val"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.4}
                    />
                    <Radar
                      name="Benchmark Mega Hits"
                      dataKey="benchmark_val"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.18}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className={`p-2.5 rounded-xl ${darkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                  <p className="text-[10px] text-slate-400">Skor Popularitas</p>
                  <p className="text-base font-extrabold text-emerald-400">
                    {selectedTrack.popularity}/100
                  </p>
                </div>
                <div className={`p-2.5 rounded-xl ${darkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                  <p className="text-[10px] text-slate-400">Tempo & Durasi</p>
                  <p className="text-sm font-extrabold">
                    {selectedTrack.tempo} BPM • {selectedTrack.duration_min}m
                  </p>
                </div>
                <div className={`p-2.5 rounded-xl ${darkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                  <p className="text-[10px] text-slate-400">Danceability</p>
                  <p className="text-sm font-extrabold text-indigo-400">
                    {Math.round(selectedTrack.danceability * 100)}%
                  </p>
                </div>
                <div className={`p-2.5 rounded-xl ${darkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                  <p className="text-[10px] text-slate-400">Energy</p>
                  <p className="text-sm font-extrabold text-sky-400">
                    {Math.round(selectedTrack.energy * 100)}%
                  </p>
                </div>
                <div className={`p-2.5 rounded-xl ${darkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                  <p className="text-[10px] text-slate-400">Valence (Mood)</p>
                  <p className="text-sm font-extrabold text-purple-400">
                    {Math.round(selectedTrack.valence * 100)}%
                  </p>
                </div>
                <div className={`p-2.5 rounded-xl ${darkMode ? 'bg-slate-950' : 'bg-slate-100'}`}>
                  <p className="text-[10px] text-slate-400">Acousticness</p>
                  <p className="text-sm font-extrabold text-amber-400">
                    {Math.round(selectedTrack.acousticness * 100)}%
                  </p>
                </div>
              </div>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-2 pt-4 mt-4 border-t ${
                darkMode ? 'border-slate-800' : 'border-slate-200'
              }`}
            >
              <span className="text-[11px] text-slate-400">
                Gunakan tombol <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200">←</kbd>{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200">→</kbd> untuk ganti lagu
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`https://open.spotify.com/search/${encodeURIComponent(
                    `${selectedTrack.track_name} ${selectedTrack.artist}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Buka di Spotify
                </a>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    `${selectedTrack.track_name} ${selectedTrack.artist}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Putar di YouTube
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function KPICard({
  darkMode,
  title,
  value,
  subtitle,
  icon,
  badgeBg,
  accentBorder,
}: {
  darkMode: boolean;
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
  badgeBg: string;
  accentBorder: string;
}) {
  return (
    <div
      className={`p-4 rounded-2xl border border-t-2 ${accentBorder} flex items-start justify-between transition ${
        darkMode
          ? 'bg-slate-900/80 border-slate-800/90 hover:border-slate-700 shadow-lg shadow-black/25'
          : 'bg-white border-slate-200/90 shadow-sm'
      }`}
    >
      <div className="min-w-0 pr-2">
        <p className={`text-[11px] font-semibold truncate ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          {title}
        </p>
        <div className="h-7 flex items-center mt-1">
          <p className="text-lg xl:text-xl font-extrabold tracking-tight truncate">{value}</p>
        </div>
        <p className={`text-[10px] mt-1 truncate ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
          {subtitle}
        </p>
      </div>
      <div className={`p-2 rounded-xl shrink-0 ${badgeBg}`}>{icon}</div>
    </div>
  );
}

function MetricBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2 min-w-[92px]">
      <div className="w-14 h-1.5 bg-slate-700/30 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className="font-semibold text-[11px] w-8 text-right">{value}%</span>
    </div>
  );
}