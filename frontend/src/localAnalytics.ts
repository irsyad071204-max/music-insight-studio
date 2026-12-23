import type {
  CharacteristicsData,
  InsightsData,
  OverviewKPIs,
  TrackItem,
} from './types';

type BaseTuple = [
  string, string, string, string, string, string, number,
  string, string, number, number, number, number, number, number, number, string
];

const BASE_TRACKS: BaseTuple[] = [
  ["Untungnya, Hidup Harus Tetap Berjalan", "Bernadya", "Surabaya, Indonesia", "Sialnya, Hidup Harus Tetap Berjalan", "Indonesia", "Gen Z", 2024, "Pop", "Galau Akustik", 98, 0.56, 0.38, 0.34, 0.78, 86.0, 3.05, "Fenomena viral Gen Z Indonesia dengan lirik reflektif dan aransemen akustik intim."],
  ["Satu Bulan", "Bernadya", "Surabaya, Indonesia", "Sialnya, Hidup Harus Tetap Berjalan", "Indonesia", "Gen Z", 2024, "Pop", "Galau Akustik", 96, 0.52, 0.33, 0.26, 0.84, 82.0, 3.33, "Balada patah hati minimalis yang mendominasi tangga lagu streaming harian di Indonesia."],
  ["Hati-Hati di Jalan", "Tulus", "Bukittinggi, Indonesia", "Manusia", "Indonesia", "Cross-Gen", 2022, "Pop", "Galau Akustik", 97, 0.64, 0.44, 0.48, 0.71, 88.0, 4.03, "Lagu pop kontemporer lintas generasi yang memecahkan rekor pemutaran di Asia Tenggara."],
  ["Sial", "Mahalini", "Denpasar, Indonesia", "Fábula", "Indonesia", "Gen Z", 2023, "Pop", "Galau Akustik", 95, 0.55, 0.49, 0.31, 0.68, 92.0, 4.05, "Power ballad emosional dengan dinamika vokal kuat yang sangat populer di kalangan pendengar muda."],
  ["Bertaut", "Nadin Amizah", "Bandung, Indonesia", "Selamat Ulang Tahun", "Indonesia", "Gen Z", 2020, "Indie", "Galau Akustik", 94, 0.46, 0.31, 0.29, 0.88, 78.0, 5.26, "Karya folk-indie puitis tentang ikatan keluarga dengan instrumen petikan gitar hangat."],
  ["Evaluasi", "Hindia", "Jakarta, Indonesia", "Menari dengan Bayangan", "Indonesia", "Gen Z", 2019, "Indie", "High-Energy Anthem", 93, 0.67, 0.78, 0.54, 0.14, 126.0, 3.24, "Anthem katarsis anak muda urban yang memadukan ketukan indie rock modern dan lirik jujur."],
  ["To the Bone", "Pamungkas", "Jakarta, Indonesia", "Flying Solo", "Indonesia", "Gen Z", 2019, "Indie", "Chill & Nostalgic", 94, 0.69, 0.54, 0.58, 0.45, 96.0, 5.73, "Lagu indie berbahasa Inggris asal Indonesia yang menembus chart regional Asia."],
  ["Dan...", "Sheila On 7", "Yogyakarta, Indonesia", "Sheila On 7", "Indonesia", "Millennial", 1999, "Rock", "Chill & Nostalgic", 95, 0.65, 0.68, 0.72, 0.32, 118.0, 4.78, "Klasik pop-rock era 90-an akhir yang tetap hidup di playlist nostalgia Gen Z maupun Millennial."],
  ["Kangen", "Dewa 19", "Surabaya, Indonesia", "Terbaik Terbaik", "Indonesia", "Millennial", 1995, "Rock", "Chill & Nostalgic", 94, 0.54, 0.61, 0.51, 0.28, 104.0, 5.45, "Mahakarya rock romantis Indonesia dengan aransemen ikonik lintas dekade."],
  ["Kisah Kasih di Sekolah", "Chrisye", "Jakarta, Indonesia", "Dekade", "Indonesia", "Millennial", 2002, "Pop", "Chill & Nostalgic", 90, 0.68, 0.52, 0.79, 0.49, 108.0, 3.85, "Nomor pop klasik abadi yang merepresentasikan nostalgia masa remaja Indonesia."],
  ["Yang Terdalam", "Peterpan", "Bandung, Indonesia", "Taman Langit", "Indonesia", "Millennial", 2003, "Rock", "Galau Akustik", 93, 0.58, 0.57, 0.41, 0.42, 98.0, 3.31, "Lagu melankolis ikonik awal 2000-an yang kembali viral berkat video musik remake."],
  ["Kali Kedua", "Raisa", "Jakarta, Indonesia", "Handmade", "Indonesia", "Cross-Gen", 2016, "R&B", "Soulful Groove", 91, 0.66, 0.51, 0.62, 0.55, 95.0, 4.18, "Komposisi pop-R&B elegan hasil kolaborasi Dewi Lestari dengan produksi modern."],
  ["Usai", "Tiara Andini", "Jember, Indonesia", "Tiara Andini", "Indonesia", "Gen Z", 2022, "Pop", "Galau Akustik", 92, 0.51, 0.42, 0.28, 0.74, 84.0, 3.82, "Balada perpisahan yang kuat dengan harmoni piano dan orkestrasi lembut."],
  ["Gala Bunga Matahari", "Sal Priadi", "Malang, Indonesia", "Markers and Such Pens Flashdisks", "Indonesia", "Gen Z", 2024, "Indie", "Galau Akustik", 96, 0.49, 0.34, 0.37, 0.85, 80.0, 3.48, "Lagu kontemplatif bertema kerinduan yang viral luas di media sosial Indonesia."],
  ["Nina", ".Feast", "Jakarta, Indonesia", "Membangun & Menghancurkan", "Indonesia", "Gen Z", 2024, "Rock", "High-Energy Anthem", 94, 0.61, 0.76, 0.59, 0.19, 122.0, 4.62, "Nomor rock alternatif hangat dengan lirik personal yang menyentuh pendengar muda."],
  ["Alexandra", "Reality Club", "Jakarta, Indonesia", "What Do You Really Know?", "Indonesia", "Gen Z", 2019, "Indie", "Chill & Nostalgic", 90, 0.68, 0.64, 0.63, 0.24, 114.0, 3.92, "Nuansa indie-rock sinematik yang menjadi favorit komunitas musik kampus."],
  ["Lantas", "Juicy Luicy", "Bandung, Indonesia", "Sentimental", "Indonesia", "Gen Z", 2020, "Pop", "Galau Akustik", 94, 0.63, 0.53, 0.44, 0.58, 94.0, 3.90, "Lagu pop-brass bertema cinta bertepuk sebelah tangan dengan daya tarik sing-along tinggi."],
  ["Kesempurnaan Cinta", "Rizky Febian", "Bandung, Indonesia", "Jejak", "Indonesia", "Cross-Gen", 2015, "R&B", "Soulful Groove", 91, 0.74, 0.62, 0.81, 0.36, 110.0, 3.75, "Hit pop-R&B groovy yang melambungkan gelombang solois muda Indonesia."],
  ["Pesan Terakhir", "Lyodra", "Medan, Indonesia", "Lyodra", "Indonesia", "Gen Z", 2021, "Pop", "Galau Akustik", 93, 0.48, 0.47, 0.25, 0.69, 85.0, 4.02, "Balada dramatis dengan jangkauan nada tinggi yang ikonik."],
  ["Kita Ke Sana", "Hindia", "Jakarta, Indonesia", "Lagipula Hidup Akan Berakhir", "Indonesia", "Gen Z", 2023, "Indie", "Chill & Nostalgic", 92, 0.65, 0.59, 0.52, 0.39, 106.0, 3.70, "Refleksi perjalanan persahabatan dan waktu dengan aransemen synth-indie hangat."],
  ["Espresso", "Sabrina Carpenter", "Pennsylvania, USA", "Short n' Sweet", "Global", "Gen Z", 2024, "Pop", "Viral Upbeat", 99, 0.84, 0.77, 0.86, 0.11, 104.0, 2.93, "Lagu pop-disco ringan berdurasi ringkas yang merajai tangga lagu global."],
  ["Birds of a Feather", "Billie Eilish", "Los Angeles, USA", "HIT ME HARD AND SOFT", "Global", "Gen Z", 2024, "Pop", "Chill & Nostalgic", 98, 0.75, 0.56, 0.64, 0.34, 105.0, 3.50, "Produksi bedroom-pop atmosferik dengan melodi cerah yang bertahan lama di puncak global."],
  ["Cruel Summer", "Taylor Swift", "Nashville, USA", "Lover", "Global", "Gen Z", 2019, "Pop", "Viral Upbeat", 97, 0.79, 0.81, 0.69, 0.12, 170.0, 2.97, "Synth-pop eksplosif yang bangkit kembali menjadi fenomena tur dunia."],
  ["Die With A Smile", "Lady Gaga & Bruno Mars", "Los Angeles, USA", "Single", "Global", "Cross-Gen", 2024, "R&B", "Soulful Groove", 99, 0.62, 0.64, 0.53, 0.31, 158.0, 4.19, "Duet soul-pop klasik modern dengan harmonisasi vokal dan gitar retro."],
  ["Blinding Lights", "The Weeknd", "Toronto, Canada", "After Hours", "Global", "Cross-Gen", 2019, "Electronic", "Viral Upbeat", 98, 0.80, 0.83, 0.68, 0.04, 171.0, 3.33, "Synthwave berenergi tinggi yang tercatat sebagai lagu paling banyak diputar sepanjang masa."],
  ["Yellow", "Coldplay", "London, UK", "Parachutes", "Global", "Millennial", 2000, "Rock", "Chill & Nostalgic", 96, 0.44, 0.66, 0.39, 0.18, 173.0, 4.45, "Anthem britpop emosional era 2000 yang terus menyatukan penonton lintas usia."],
  ["Pink + White", "Frank Ocean", "California, USA", "Blonde", "Global", "Gen Z", 2016, "R&B", "Soulful Groove", 94, 0.67, 0.48, 0.55, 0.62, 160.0, 3.07, "Karya neo-soul minimalis bertekstur hangat yang menjadi favorit estetik Gen Z."],
  ["Bohemian Rhapsody", "Queen", "London, UK", "A Night at the Opera", "Global", "Millennial", 1975, "Rock", "High-Energy Anthem", 96, 0.41, 0.72, 0.45, 0.27, 144.0, 5.91, "Komposisi rock progresif legendaris dari tahun 1975 dengan struktur operatik ikonik."],
  ["Wonderwall", "Oasis", "Manchester, UK", "(What's the Story) Morning Glory?", "Global", "Millennial", 1995, "Rock", "Chill & Nostalgic", 94, 0.51, 0.79, 0.54, 0.15, 174.0, 4.31, "Lagu britpop klasik tahun 1995 yang menjadi standar akustik global."],
  ["Numb", "Linkin Park", "California, USA", "Meteora", "Global", "Millennial", 2003, "Rock", "High-Energy Anthem", 95, 0.50, 0.91, 0.29, 0.05, 110.0, 3.10, "Nu-metal / alternative rock berenergi tinggi yang melekat kuat pada generasi 2000-an."],
  ["Kill Bill", "SZA", "Missouri, USA", "SOS", "Global", "Gen Z", 2022, "R&B", "Soulful Groove", 95, 0.76, 0.52, 0.49, 0.23, 89.0, 2.56, "Kombinasi R&B kontemporer dan storytelling sinematik yang mendominasi streaming."],
  ["HUMBLE.", "Kendrick Lamar", "Compton, USA", "DAMN.", "Global", "Cross-Gen", 2017, "Hip-Hop", "High-Energy Anthem", 94, 0.91, 0.68, 0.42, 0.03, 150.0, 2.95, "Beat hip-hop minimalis ikonik dengan ritme tinggi dan daya hentak kuat."],
  ["Get Lucky", "Daft Punk", "Paris, France", "Random Access Memories", "Global", "Cross-Gen", 2013, "Electronic", "Viral Upbeat", 93, 0.87, 0.81, 0.89, 0.08, 116.0, 4.13, "Kolaborasi nu-disco dan funk elektronik dengan groove gitar Nile Rodgers."],
  ["505", "Arctic Monkeys", "Sheffield, UK", "Favourite Worst Nightmare", "Global", "Gen Z", 2007, "Rock", "High-Energy Anthem", 95, 0.54, 0.85, 0.35, 0.06, 140.0, 4.22, "Trek indie-rock tahun 2007 yang mengalami kebangkitan masif di kalangan Gen Z."],
  ["Sunflower", "Post Malone & Swae Lee", "Texas, USA", "Spider-Man: Into the Spider-Verse", "Global", "Gen Z", 2018, "Hip-Hop", "Viral Upbeat", 96, 0.78, 0.54, 0.91, 0.53, 90.0, 2.63, "Melodi pop-rap cerah dan santai dengan rekor sertifikasi berlian."],
  ["drivers license", "Olivia Rodrigo", "California, USA", "SOUR", "Global", "Gen Z", 2021, "Pop", "Galau Akustik", 95, 0.58, 0.44, 0.21, 0.72, 144.0, 4.03, "Balada piano emosional yang mendefinisikan gelombang pop remaja dekade 2020-an."],
  ["Attention", "Charlie Puth", "New Jersey, USA", "Voicenotes", "Global", "Cross-Gen", 2017, "Pop", "Soulful Groove", 92, 0.83, 0.65, 0.80, 0.11, 100.0, 3.48, "Pop-funk modern dengan garis bass tajam yang populer di klub maupun radio."],
  ["Shape of You", "Ed Sheeran", "Halifax, UK", "÷ (Divide)", "Global", "Cross-Gen", 2017, "Pop", "Viral Upbeat", 96, 0.85, 0.68, 0.93, 0.58, 96.0, 3.89, "Ritme tropical-pop marimba yang menjadi standar daya tarik komersial global."],
  ["Creep", "Radiohead", "Oxford, UK", "Pablo Honey", "Global", "Millennial", 1992, "Rock", "Galau Akustik", 94, 0.52, 0.46, 0.19, 0.14, 92.0, 3.98, "Klasik alternative rock dekade 90-an dengan dinamika gitar sunyi ke distorsi."],
  ["Levitating", "Dua Lipa", "London, UK", "Future Nostalgia", "Global", "Gen Z", 2020, "Pop", "Viral Upbeat", 95, 0.82, 0.83, 0.91, 0.05, 103.0, 3.38, "Dance-pop bernuansa retro-futuristik yang mendominasi lantai dansa."],
];

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

function buildAllTracks(): TrackItem[] {
  const rows: TrackItem[] = [];

  BASE_TRACKS.forEach((item, idx) => {
    const [
      track_name, artist, artist_origin, album_name, market, generation,
      release_year, genre, vibe_tag, popularity, danceability, energy,
      valence, acousticness, tempo, duration_min, profile_note,
    ] = item;

    rows.push({
      track_id: `TRK-${String(idx + 1).padStart(3, '0')}`,
      track_name,
      artist,
      artist_origin,
      album_name,
      market,
      generation,
      release_year,
      era_tag: release_year < 2018 ? 'Throwback (<2018)' : 'Modern (2018–2025)',
      genre,
      vibe_tag,
      popularity,
      danceability,
      energy,
      valence,
      acousticness,
      tempo,
      duration_min,
      profile_note,
    });
  });

  const editions: Array<[string, string, number, number, number, number]> = [
    ['Acoustic Session', 'Galau Akustik', -0.05, -0.14, -0.06, 0.22],
    ['Radio & Festival Mix', 'Viral Upbeat', 0.07, 0.11, 0.09, -0.14],
  ];

  editions.forEach(([suffix, vibeOverride, dDance, dEnergy, dVal, dAc], edIdx) => {
    BASE_TRACKS.forEach((item, baseIdx) => {
      const trackNum = 40 + edIdx * 40 + (baseIdx + 1);
      const [
        track_name, artist, artist_origin, album, market, generation,
        year, genre, , pop, dance, energy, valence, acoustic, tempo, dur, note,
      ] = item;

      const adjYear = Math.min(2025, year + (year < 2024 ? 1 : 0));
      const jitter = (((trackNum * 17) % 7) - 3) * 0.01;

      rows.push({
        track_id: `TRK-${String(trackNum).padStart(3, '0')}`,
        track_name: `${track_name} (${suffix})`,
        artist,
        artist_origin,
        album_name: `${album} — Deluxe`,
        market,
        generation,
        release_year: adjYear,
        era_tag: adjYear < 2018 ? 'Throwback (<2018)' : 'Modern (2018–2025)',
        genre,
        vibe_tag: vibeOverride,
        popularity: clamp(pop - ((trackNum % 4) + 1), 82, 99),
        danceability: Number(clamp(dance + dDance + jitter, 0.25, 0.95).toFixed(2)),
        energy: Number(clamp(energy + dEnergy + jitter, 0.2, 0.96).toFixed(2)),
        valence: Number(clamp(valence + dVal + jitter, 0.15, 0.95).toFixed(2)),
        acousticness: Number(clamp(acoustic + dAc + jitter, 0.03, 0.92).toFixed(2)),
        tempo: Number(clamp(tempo + ((trackNum % 7) - 3), 72, 176).toFixed(1)),
        duration_min: Number(clamp(dur + ((trackNum % 5) - 2) * 0.05, 2.4, 6.0).toFixed(2)),
        profile_note: `Versi ${suffix} dari ${track_name}. ${note}`,
      });
    });
  });

  return rows;
}

export const ALL_TRACKS: TrackItem[] = buildAllTracks();
export const LOCAL_GENRES: string[] = [...new Set(ALL_TRACKS.map((t) => t.genre))].sort();
export const LOCAL_GENERATIONS: string[] = ['Gen Z', 'Cross-Gen', 'Millennial'];
export const LOCAL_ERAS: string[] = ['Modern (2018–2025)', 'Throwback (<2018)'];

function pearsonCorr(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return 0;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : Number((num / den).toFixed(3));
}

export function queryLocalAnalytics(params: {
  market?: string;
  generation?: string;
  era?: string;
  genre?: string;
  min_popularity?: number;
  search?: string;
  sort_by?: string;
}) {
  const minPop = params.min_popularity ?? 0;
  const filtered = ALL_TRACKS.filter((t) => {
    if (params.market && params.market !== 'all' && t.market.toLowerCase() !== params.market.toLowerCase()) return false;
    if (params.generation && params.generation !== 'all' && t.generation.toLowerCase() !== params.generation.toLowerCase()) return false;
    if (params.era && params.era !== 'all' && t.era_tag.toLowerCase() !== params.era.toLowerCase()) return false;
    if (params.genre && params.genre !== 'all' && t.genre.toLowerCase() !== params.genre.toLowerCase()) return false;
    if (minPop > 0 && t.popularity < minPop) return false;
    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      const hay = `${t.track_name} ${t.artist} ${t.artist_origin} ${t.album_name} ${t.vibe_tag} ${t.genre}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const total = filtered.length;
  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

  const countBy = (items: string[]): Array<[string, number]> => {
    const map = new Map<string, number>();
    items.forEach((k) => map.set(k, (map.get(k) ?? 0) + 1));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  };

  const topGenres = countBy(filtered.map((t) => t.genre));
  const topArtists = countBy(filtered.map((t) => t.artist));
  const topGens = countBy(filtered.map((t) => t.generation));

  const overview: OverviewKPIs = total === 0
    ? {
        total_tracks: 0,
        avg_popularity: 0,
        hit_rate_pct: 0,
        avg_tempo: 0,
        avg_duration_min: 0,
        top_genre: '-',
        top_artist: '-',
        indo_share_pct: 0,
      }
    : {
        total_tracks: total,
        avg_popularity: Number(avg(filtered.map((t) => t.popularity)).toFixed(1)),
        hit_rate_pct: Number(((filtered.filter((t) => t.popularity >= 92).length / total) * 100).toFixed(1)),
        avg_tempo: Number(avg(filtered.map((t) => t.tempo)).toFixed(1)),
        avg_duration_min: Number(avg(filtered.map((t) => t.duration_min)).toFixed(2)),
        top_genre: topGenres[0]?.[0] ?? '-',
        top_artist: topArtists[0]?.[0] ?? '-',
        indo_share_pct: Number(((filtered.filter((t) => t.market === 'Indonesia').length / total) * 100).toFixed(1)),
      };

  const megaHits = ALL_TRACKS.filter((t) => t.popularity >= 95);
  const radar = [
    { feature: 'Danceability', values: filtered.map((t) => t.danceability), hits: megaHits.map((t) => t.danceability) },
    { feature: 'Energy', values: filtered.map((t) => t.energy), hits: megaHits.map((t) => t.energy) },
    { feature: 'Valence (Mood)', values: filtered.map((t) => t.valence), hits: megaHits.map((t) => t.valence) },
    { feature: 'Acousticness', values: filtered.map((t) => t.acousticness), hits: megaHits.map((t) => t.acousticness) },
  ].map((row) => ({
    feature: row.feature,
    filtered_avg: total ? Number((avg(row.values) * 100).toFixed(1)) : 0,
    top_hits_avg: Number((avg(row.hits) * 100).toFixed(1)),
  }));

  const genSource = total ? filtered : ALL_TRACKS;
  const generation_comparison = LOCAL_GENERATIONS
    .map((gen) => {
      const sub = genSource.filter((t) => t.generation === gen);
      if (!sub.length) return null;
      return {
        generation: gen,
        avg_energy: Number((avg(sub.map((t) => t.energy)) * 100).toFixed(1)),
        avg_danceability: Number((avg(sub.map((t) => t.danceability)) * 100).toFixed(1)),
        avg_acousticness: Number((avg(sub.map((t) => t.acousticness)) * 100).toFixed(1)),
        track_count: sub.length,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const vibe_breakdown = countBy(filtered.map((t) => t.vibe_tag)).map(([vibe, count]) => ({ vibe, count }));

  const scatter_data = filtered.slice(0, 120).map((r) => ({
    track_id: r.track_id,
    track_name: r.track_name,
    artist: r.artist,
    market: r.market,
    generation: r.generation,
    era_tag: r.era_tag,
    popularity: r.popularity,
    energy: Number((r.energy * 100).toFixed(1)),
    acousticness: Number((r.acousticness * 100).toFixed(1)),
  }));

  const years = [...new Set(filtered.map((t) => t.release_year))].sort((a, b) => a - b);
  const yearly_trends = years.map((year) => {
    const sub = filtered.filter((t) => t.release_year === year);
    return {
      year,
      avg_popularity: Number(avg(sub.map((t) => t.popularity)).toFixed(1)),
      avg_danceability: Number((avg(sub.map((t) => t.danceability)) * 100).toFixed(1)),
      avg_energy: Number((avg(sub.map((t) => t.energy)) * 100).toFixed(1)),
    };
  });

  const characteristics: CharacteristicsData = {
    radar,
    generation_comparison,
    vibe_breakdown,
    scatter_data,
    yearly_trends,
  };

  const pops = filtered.map((t) => t.popularity);
  const correlations = [
    { feature: 'Danceability', correlation: pearsonCorr(filtered.map((t) => t.danceability), pops) },
    { feature: 'Energy', correlation: pearsonCorr(filtered.map((t) => t.energy), pops) },
    { feature: 'Valence', correlation: pearsonCorr(filtered.map((t) => t.valence), pops) },
    { feature: 'Acousticness', correlation: pearsonCorr(filtered.map((t) => t.acousticness), pops) },
    { feature: 'Tempo (BPM)', correlation: pearsonCorr(filtered.map((t) => t.tempo), pops) },
  ];

  const sortedByPop = [...filtered].sort((a, b) => b.popularity - a.popularity);
  const best = sortedByPop[0];
  const topGen = topGens[0]?.[0] ?? 'Gen Z';
  const genPct = total ? Number(((filtered.filter((t) => t.generation === topGen).length / total) * 100).toFixed(1)) : 0;
  const avgDance = Number((avg(filtered.map((t) => t.danceability)) * 100).toFixed(1));
  const avgAc = Number((avg(filtered.map((t) => t.acousticness)) * 100).toFixed(1));
  const throwbackPct = total ? Number(((filtered.filter((t) => t.era_tag === 'Throwback (<2018)').length / total) * 100).toFixed(1)) : 0;

  const insightsData: InsightsData = total < 2
    ? {
        insights: [{
          id: 'ins-empty',
          category: 'Segmentasi Data',
          title: 'Perluas Kriteria Filter',
          description: 'Jumlah lagu pada filter aktif terlalu sedikit untuk menarik pola statistik lintas generasi.',
          metric_badge: `${total} Lagu`,
          impact_level: 'info',
        }],
        correlations,
      }
    : {
        insights: [
          {
            id: 'ins-1',
            category: 'Dominasi Generasi',
            title: `Segmen ${topGen} Memimpin Katalog Aktif`,
            description: `Sebanyak ${genPct}% lagu pada segmen ini berasal dari katalog ${topGen}, dengan lagu teratas '${best.track_name}' oleh ${best.artist}.`,
            metric_badge: `${genPct}% Share`,
            impact_level: 'high',
          },
          {
            id: 'ins-2',
            category: 'DNA Ritme & Groove',
            title: 'Keseimbangan Danceability & Intimasi Akustik',
            description: `Rata-rata Danceability berada di angka ${avgDance}% sementara Acousticness mencapai ${avgAc}%, mencerminkan dualitas tren upbeat viral dan balada galau.`,
            metric_badge: `Dance ${avgDance}%`,
            impact_level: 'medium',
          },
          {
            id: 'ins-3',
            category: 'Nostalgia & Lintas Era',
            title: 'Daya Tahan Lagu Throwback Klasik',
            description: `Sebesar ${throwbackPct}% lagu populer dalam segmen ini dirilis sebelum tahun 2018, membuktikan kuatnya fenomena lintas generasi.`,
            metric_badge: `${throwbackPct}% Klasik`,
            impact_level: 'info',
          },
          {
            id: 'ins-4',
            category: 'Puncak Popularitas',
            title: `Skor Tertinggi: ${best.popularity}/100`,
            description: `'${best.track_name}' (${best.market}, ${best.release_year}) mencatat performa tertinggi pada nuansa '${best.vibe_tag}'.`,
            metric_badge: `Skor ${best.popularity}`,
            impact_level: 'high',
          },
        ],
        correlations,
      };

  const getSortVal = (t: TrackItem): number => {
    switch (params.sort_by) {
      case 'release_year':
        return t.release_year;
      case 'danceability':
        return t.danceability;
      case 'energy':
        return t.energy;
      case 'acousticness':
        return t.acousticness;
      case 'tempo':
        return t.tempo;
      default:
        return t.popularity;
    }
  };

  const tracks = [...filtered].sort((a, b) => getSortVal(b) - getSortVal(a));

  return {
    genres: LOCAL_GENRES,
    overview,
    characteristics,
    insightsData,
    tracks,
  };
}