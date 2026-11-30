import io
from typing import Optional
from fastapi import APIRouter, Query
from fastapi.responses import StreamingResponse

from app.schemas import (
    CharacteristicsData,
    FilterOptions,
    InsightsData,
    OverviewKPIs,
    TrackItem,
)
from app.services.analyzer import (
    compute_characteristics,
    compute_insights,
    compute_overview,
    filter_tracks,
    load_dataset,
)

router = APIRouter(prefix="/api", tags=["Music Analytics"])


@router.get("/filters", response_model=FilterOptions)
def get_filter_options():
    df = load_dataset()
    return {
        "genres": sorted(df["genre"].unique().tolist()),
        "generations": ["Gen Z", "Cross-Gen", "Millennial"],
        "eras": ["Modern (2018–2025)", "Throwback (<2018)"],
        "markets": sorted(df["market"].unique().tolist()),
    }


@router.get("/overview", response_model=OverviewKPIs)
def get_overview(
    market: Optional[str] = Query(default=None),
    generation: Optional[str] = Query(default=None),
    era: Optional[str] = Query(default=None),
    genre: Optional[str] = Query(default=None),
    min_popularity: int = Query(default=0, ge=0, le=100),
    search: Optional[str] = Query(default=None),
):
    df = load_dataset()
    filtered = filter_tracks(df, market, generation, era, genre, min_popularity, search)
    return compute_overview(filtered)


@router.get("/characteristics", response_model=CharacteristicsData)
def get_characteristics(
    market: Optional[str] = Query(default=None),
    generation: Optional[str] = Query(default=None),
    era: Optional[str] = Query(default=None),
    genre: Optional[str] = Query(default=None),
    min_popularity: int = Query(default=0, ge=0, le=100),
    search: Optional[str] = Query(default=None),
):
    df = load_dataset()
    filtered = filter_tracks(df, market, generation, era, genre, min_popularity, search)
    return compute_characteristics(filtered, df)


@router.get("/insights", response_model=InsightsData)
def get_insights(
    market: Optional[str] = Query(default=None),
    generation: Optional[str] = Query(default=None),
    era: Optional[str] = Query(default=None),
    genre: Optional[str] = Query(default=None),
    min_popularity: int = Query(default=0, ge=0, le=100),
    search: Optional[str] = Query(default=None),
):
    df = load_dataset()
    filtered = filter_tracks(df, market, generation, era, genre, min_popularity, search)
    return compute_insights(filtered)


@router.get("/tracks", response_model=list[TrackItem])
def get_tracks(
    market: Optional[str] = Query(default=None),
    generation: Optional[str] = Query(default=None),
    era: Optional[str] = Query(default=None),
    genre: Optional[str] = Query(default=None),
    min_popularity: int = Query(default=0, ge=0, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: str = Query(default="popularity"),
    limit: int = Query(default=200, ge=1, le=500),
):
    df = load_dataset()
    filtered = filter_tracks(df, market, generation, era, genre, min_popularity, search)
    allowed_sorts = {"popularity", "release_year", "danceability", "energy", "acousticness", "tempo"}
    col = sort_by if sort_by in allowed_sorts else "popularity"
    sorted_df = filtered.sort_values(by=col, ascending=False).head(limit)
    return sorted_df.to_dict(orient="records")


@router.get("/tracks/export")
def export_tracks_csv(
    market: Optional[str] = Query(default=None),
    generation: Optional[str] = Query(default=None),
    era: Optional[str] = Query(default=None),
    genre: Optional[str] = Query(default=None),
    min_popularity: int = Query(default=0, ge=0, le=100),
    search: Optional[str] = Query(default=None),
):
    df = load_dataset()
    filtered = filter_tracks(df, market, generation, era, genre, min_popularity, search)
    stream = io.StringIO()
    filtered.to_csv(stream, index=False)
    stream.seek(0)
    return StreamingResponse(
        iter([stream.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=music_insight_catalog.csv"},
    )
