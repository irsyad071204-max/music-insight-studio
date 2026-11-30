export interface OverviewKPIs {
  total_tracks: number;
  avg_popularity: number;
  hit_rate_pct: number;
  avg_tempo: number;
  avg_duration_min: number;
  top_genre: string;
  top_artist: string;
  indo_share_pct: number;
}

export interface RadarItem {
  feature: string;
  filtered_avg: number;
  top_hits_avg: number;
}

export interface GenerationComparisonItem {
  generation: string;
  avg_energy: number;
  avg_danceability: number;
  avg_acousticness: number;
  track_count: number;
}

export interface VibeBreakdownItem {
  vibe: string;
  count: number;
}

export interface ScatterPoint {
  track_id: string;
  track_name: string;
  artist: string;
  market: string;
  generation: string;
  era_tag: string;
  popularity: number;
  energy: number;
  acousticness: number;
}

export interface YearlyTrendItem {
  year: number;
  avg_popularity: number;
  avg_danceability: number;
  avg_energy: number;
}

export interface CharacteristicsData {
  radar: RadarItem[];
  generation_comparison: GenerationComparisonItem[];
  vibe_breakdown: VibeBreakdownItem[];
  scatter_data: ScatterPoint[];
  yearly_trends: YearlyTrendItem[];
}

export interface InsightCard {
  id: string;
  category: string;
  title: string;
  description: string;
  metric_badge: string;
  impact_level: 'high' | 'medium' | 'info';
}

export interface CorrelationItem {
  feature: string;
  correlation: number;
}

export interface InsightsData {
  insights: InsightCard[];
  correlations: CorrelationItem[];
}

export interface TrackItem {
  track_id: string;
  track_name: string;
  artist: string;
  artist_origin: string;
  album_name: string;
  market: string;
  generation: string;
  release_year: number;
  era_tag: string;
  genre: string;
  vibe_tag: string;
  popularity: number;
  danceability: number;
  energy: number;
  valence: number;
  acousticness: number;
  tempo: number;
  duration_min: number;
  profile_note: string;
}
