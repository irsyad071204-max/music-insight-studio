from pydantic import BaseModel


class FilterOptions(BaseModel):
    genres: list[str]
    generations: list[str]
    eras: list[str]
    markets: list[str]


class OverviewKPIs(BaseModel):
    total_tracks: int
    avg_popularity: float
    hit_rate_pct: float
    avg_tempo: float
    avg_duration_min: float
    top_genre: str
    top_artist: str
    indo_share_pct: float


class RadarItem(BaseModel):
    feature: str
    filtered_avg: float
    top_hits_avg: float


class GenerationComparisonItem(BaseModel):
    generation: str
    avg_energy: float
    avg_danceability: float
    avg_acousticness: float
    track_count: int


class VibeBreakdownItem(BaseModel):
    vibe: str
    count: int


class ScatterPoint(BaseModel):
    track_id: str
    track_name: str
    artist: str
    market: str
    generation: str
    era_tag: str
    popularity: int
    energy: float
    acousticness: float


class YearlyTrendItem(BaseModel):
    year: int
    avg_popularity: float
    avg_danceability: float
    avg_energy: float


class CharacteristicsData(BaseModel):
    radar: list[RadarItem]
    generation_comparison: list[GenerationComparisonItem]
    vibe_breakdown: list[VibeBreakdownItem]
    scatter_data: list[ScatterPoint]
    yearly_trends: list[YearlyTrendItem]


class InsightCard(BaseModel):
    id: str
    category: str
    title: str
    description: str
    metric_badge: str
    impact_level: str


class CorrelationItem(BaseModel):
    feature: str
    correlation: float


class InsightsData(BaseModel):
    insights: list[InsightCard]
    correlations: list[CorrelationItem]


class TrackItem(BaseModel):
    track_id: str
    track_name: str
    artist: str
    artist_origin: str
    album_name: str
    market: str
    generation: str
    release_year: int
    era_tag: str
    genre: str
    vibe_tag: str
    popularity: int
    danceability: float
    energy: float
    valence: float
    acousticness: float
    tempo: float
    duration_min: float
    profile_note: str
