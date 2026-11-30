from pathlib import Path
from typing import Optional
import numpy as np
import pandas as pd

from seed_data import generate_multigen_dataset

DATA_PATH = Path(__file__).resolve().parents[2] / "data" / "popular_tracks.csv"


def load_dataset() -> pd.DataFrame:
    if not DATA_PATH.exists():
        generate_multigen_dataset()
    return pd.read_csv(DATA_PATH)


def filter_tracks(
    df: pd.DataFrame,
    market: Optional[str] = None,
    generation: Optional[str] = None,
    era: Optional[str] = None,
    genre: Optional[str] = None,
    min_popularity: int = 0,
    search: Optional[str] = None,
) -> pd.DataFrame:
    filtered = df.copy()
    if market and market != "all":
        filtered = filtered[filtered["market"].str.lower() == market.lower()]
    if generation and generation != "all":
        filtered = filtered[filtered["generation"].str.lower() == generation.lower()]
    if era and era != "all":
        filtered = filtered[filtered["era_tag"].str.lower() == era.lower()]
    if genre and genre != "all":
        filtered = filtered[filtered["genre"].str.lower() == genre.lower()]
    if min_popularity > 0:
        filtered = filtered[filtered["popularity"] >= min_popularity]
    if search and search.strip():
        q = search.strip().lower()
        mask = (
            filtered["track_name"].str.lower().str.contains(q, na=False)
            | filtered["artist"].str.lower().str.contains(q, na=False)
            | filtered["artist_origin"].str.lower().str.contains(q, na=False)
            | filtered["album_name"].str.lower().str.contains(q, na=False)
            | filtered["vibe_tag"].str.lower().str.contains(q, na=False)
            | filtered["genre"].str.lower().str.contains(q, na=False)
        )
        filtered = filtered[mask]
    return filtered


def compute_overview(df: pd.DataFrame) -> dict:
    total = int(len(df))
    if total == 0:
        return {
            "total_tracks": 0,
            "avg_popularity": 0.0,
            "hit_rate_pct": 0.0,
            "avg_tempo": 0.0,
            "avg_duration_min": 0.0,
            "top_genre": "-",
            "top_artist": "-",
            "indo_share_pct": 0.0,
        }

    avg_pop = round(float(df["popularity"].mean()), 1)
    hit_rate = round(float((df["popularity"] >= 92).mean() * 100), 1)
    avg_tempo = round(float(df["tempo"].mean()), 1)
    avg_dur = round(float(df["duration_min"].mean()), 2)
    top_genre = str(df["genre"].mode().iloc[0])
    top_artist = str(df["artist"].value_counts().index[0])
    indo_share = round(float((df["market"] == "Indonesia").mean() * 100), 1)

    return {
        "total_tracks": total,
        "avg_popularity": avg_pop,
        "hit_rate_pct": hit_rate,
        "avg_tempo": avg_tempo,
        "avg_duration_min": avg_dur,
        "top_genre": top_genre,
        "top_artist": top_artist,
        "indo_share_pct": indo_share,
    }


def compute_characteristics(df: pd.DataFrame, full_df: pd.DataFrame) -> dict:
    mega_hits = full_df[full_df["popularity"] >= 95]
    if mega_hits.empty:
        mega_hits = full_df

    features = [
        ("Danceability", "danceability"),
        ("Energy", "energy"),
        ("Valence (Mood)", "valence"),
        ("Acousticness", "acousticness"),
    ]

    radar = []
    for label, col in features:
        f_val = round(float(df[col].mean() * 100), 1) if not df.empty else 0.0
        t_val = round(float(mega_hits[col].mean() * 100), 1)
        radar.append({
            "feature": label,
            "filtered_avg": f_val,
            "top_hits_avg": t_val,
        })

    gen_order = ["Gen Z", "Cross-Gen", "Millennial"]
    gen_comp = []
    source_for_gen = df if not df.empty else full_df
    for gen in gen_order:
        sub = source_for_gen[source_for_gen["generation"] == gen]
        if not sub.empty:
            gen_comp.append({
                "generation": gen,
                "avg_energy": round(float(sub["energy"].mean() * 100), 1),
                "avg_danceability": round(float(sub["danceability"].mean() * 100), 1),
                "avg_acousticness": round(float(sub["acousticness"].mean() * 100), 1),
                "track_count": int(len(sub)),
            })

    vibe_breakdown = []
    if not df.empty:
        vc = df["vibe_tag"].value_counts()
        vibe_breakdown = [{"vibe": str(k), "count": int(v)} for k, v in vc.items()]

    scatter_data = []
    if not df.empty:
        for _, r in df.head(120).iterrows():
            scatter_data.append({
                "track_id": str(r["track_id"]),
                "track_name": str(r["track_name"]),
                "artist": str(r["artist"]),
                "market": str(r["market"]),
                "generation": str(r["generation"]),
                "era_tag": str(r["era_tag"]),
                "popularity": int(r["popularity"]),
                "energy": round(float(r["energy"] * 100), 1),
                "acousticness": round(float(r["acousticness"] * 100), 1),
            })

    yearly_trends = []
    if not df.empty:
        grp = (
            df.groupby("release_year", as_index=False)
            .agg(
                avg_popularity=("popularity", "mean"),
                avg_danceability=("danceability", "mean"),
                avg_energy=("energy", "mean"),
            )
            .sort_values("release_year")
        )
        for _, r in grp.iterrows():
            yearly_trends.append({
                "year": int(r["release_year"]),
                "avg_popularity": round(float(r["avg_popularity"]), 1),
                "avg_danceability": round(float(r["avg_danceability"] * 100), 1),
                "avg_energy": round(float(r["avg_energy"] * 100), 1),
            })

    return {
        "radar": radar,
        "generation_comparison": gen_comp,
        "vibe_breakdown": vibe_breakdown,
        "scatter_data": scatter_data,
        "yearly_trends": yearly_trends,
    }


def compute_insights(df: pd.DataFrame) -> dict:
    corr_cols = [
        ("Danceability", "danceability"),
        ("Energy", "energy"),
        ("Valence", "valence"),
        ("Acousticness", "acousticness"),
        ("Tempo (BPM)", "tempo"),
    ]

    if len(df) < 2:
        return {
            "insights": [
                {
                    "id": "ins-empty",
                    "category": "Segmentasi Data",
                    "title": "Perluas Kriteria Filter",
                    "description": "Jumlah lagu pada filter aktif terlalu sedikit untuk menarik pola statistik lintas generasi.",
                    "metric_badge": f"{len(df)} Lagu",
                    "impact_level": "info",
                }
            ],
            "correlations": [{"feature": label, "correlation": 0.0} for label, _ in corr_cols],
        }

    correlations = []
    for label, col in corr_cols:
        val = df[col].corr(df["popularity"])
        safe_val = 0.0 if pd.isna(val) or np.isnan(val) else round(float(val), 3)
        correlations.append({"feature": label, "correlation": safe_val})

    top_gen = str(df["generation"].mode().iloc[0])
    gen_pct = round(float((df["generation"] == top_gen).mean() * 100), 1)
    avg_dance = round(float(df["danceability"].mean() * 100), 1)
    avg_ac = round(float(df["acousticness"].mean() * 100), 1)
    throwback_pct = round(float((df["era_tag"] == "Throwback (<2018)").mean() * 100), 1)
    best_track = df.sort_values("popularity", ascending=False).iloc[0]

    insights = [
        {
            "id": "ins-1",
            "category": "Dominasi Generasi",
            "title": f"Segmen {top_gen} Memimpin Katalog Aktif",
            "description": f"Sebanyak {gen_pct}% lagu pada segmen ini berasal dari katalog {top_gen}, dengan lagu teratas '{best_track['track_name']}' oleh {best_track['artist']}.",
            "metric_badge": f"{gen_pct}% Share",
            "impact_level": "high",
        },
        {
            "id": "ins-2",
            "category": "DNA Ritme & Groove",
            "title": "Keseimbangan Danceability & Intimasi Akustik",
            "description": f"Rata-rata Danceability berada di angka {avg_dance}% sementara Acousticness mencapai {avg_ac}%, mencerminkan dualitas tren upbeat viral dan balada galau.",
            "metric_badge": f"Dance {avg_dance}%",
            "impact_level": "medium",
        },
        {
            "id": "ins-3",
            "category": "Nostalgia & Lintas Era",
            "title": "Daya Tahan Lagu Throwback Klasik",
            "description": f"Sebesar {throwback_pct}% lagu populer dalam segmen ini dirilis sebelum tahun 2018, membuktikan kuatnya fenomena lintas generasi.",
            "metric_badge": f"{throwback_pct}% Klasik",
            "impact_level": "info",
        },
        {
            "id": "ins-4",
            "category": "Puncak Popularitas",
            "title": f"Skor Tertinggi: {best_track['popularity']}/100",
            "description": f"'{best_track['track_name']}' ({best_track['market']}, {best_track['release_year']}) mencatat performa tertinggi pada nuansa '{best_track['vibe_tag']}'.",
            "metric_badge": f"Skor {best_track['popularity']}",
            "impact_level": "high",
        },
    ]

    return {
        "insights": insights,
        "correlations": correlations,
    }
