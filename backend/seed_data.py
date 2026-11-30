import csv
import random
from pathlib import Path

BASE_TRACKS = [
    ("Untungnya, Hidup Harus Tetap Berjalan", "Bernadya", "Surabaya, Indonesia", "Sialnya, Hidup Harus Tetap Berjalan", "Indonesia", "Gen Z", 2024, "Pop", "Galau Akustik", 98, 0.56, 0.38, 0.34, 0.78, 86.0, 3.05, "Fenomena viral Gen Z Indonesia dengan lirik reflektif dan aransemen akustik intim."),
    ("Satu Bulan", "Bernadya", "Surabaya, Indonesia", "Sialnya, Hidup Harus Tetap Berjalan", "Indonesia", "Gen Z", 2024, "Pop", "Galau Akustik", 96, 0.52, 0.33, 0.26, 0.84, 82.0, 3.33, "Balada patah hati minimalis yang mendominasi tangga lagu streaming harian di Indonesia."),
    ("Hati-Hati di Jalan", "Tulus", "Bukittinggi, Indonesia", "Manusia", "Indonesia", "Cross-Gen", 2022, "Pop", "Galau Akustik", 97, 0.64, 0.44, 0.48, 0.71, 88.0, 4.03, "Lagu pop kontemporer lintas generasi yang memecahkan rekor pemutaran di Asia Tenggara."),
    ("Sial", "Mahalini", "Denpasar, Indonesia", "Fábula", "Indonesia", "Gen Z", 2023, "Pop", "Galau Akustik", 95, 0.55, 0.49, 0.31, 0.68, 92.0, 4.05, "Power ballad emosional dengan dinamika vokal kuat yang sangat populer di kalangan pendengar muda."),
    ("Bertaut", "Nadin Amizah", "Bandung, Indonesia", "Selamat Ulang Tahun", "Indonesia", "Gen Z", 2020, "Indie", "Galau Akustik", 94, 0.46, 0.31, 0.29, 0.88, 78.0, 5.26, "Karya folk-indie puitis tentang ikatan keluarga dengan instrumen petikan gitar hangat."),
    ("Evaluasi", "Hindia", "Jakarta, Indonesia", "Menari dengan Bayangan", "Indonesia", "Gen Z", 2019, "Indie", "High-Energy Anthem", 93, 0.67, 0.78, 0.54, 0.14, 126.0, 3.24, "Anthem katarsis anak muda urban yang memadukan ketukan indie rock modern dan lirik jujur."),
    ("To the Bone", "Pamungkas", "Jakarta, Indonesia", "Flying Solo", "Indonesia", "Gen Z", 2019, "Indie", "Chill & Nostalgic", 94, 0.69, 0.54, 0.58, 0.45, 96.0, 5.73, "Lagu indie berbahasa Inggris asal Indonesia yang menembus chart regional Asia."),
    ("Dan...", "Sheila On 7", "Yogyakarta, Indonesia", "Sheila On 7", "Indonesia", "Millennial", 1999, "Rock", "Chill & Nostalgic", 95, 0.65, 0.68, 0.72, 0.32, 118.0, 4.78, "Klasik pop-rock era 90-an akhir yang tetap hidup di playlist nostalgia Gen Z maupun Millennial."),
    ("Kangen", "Dewa 19", "Surabaya, Indonesia", "Terbaik Terbaik", "Indonesia", "Millennial", 1995, "Rock", "Chill & Nostalgic", 94, 0.54, 0.61, 0.51, 0.28, 104.0, 5.45, "Mahakarya rock romantis Indonesia dengan aransemen ikonik lintas dekade."),
    ("Kisah Kasih di Sekolah", "Chrisye", "Jakarta, Indonesia", "Dekade", "Indonesia", "Millennial", 2002, "Pop", "Chill & Nostalgic", 90, 0.68, 0.52, 0.79, 0.49, 108.0, 3.85, "Nomor pop klasik abadi yang merepresentasikan nostalgia masa remaja Indonesia."),
    ("Yang Terdalam", "Peterpan", "Bandung, Indonesia", "Taman Langit", "Indonesia", "Millennial", 2003, "Rock", "Galau Akustik", 93, 0.58, 0.57, 0.41, 0.42, 98.0, 3.31, "Lagu melankolis ikonik awal 2000-an yang kembali viral berkat video musik remake."),
    ("Kali Kedua", "Raisa", "Jakarta, Indonesia", "Handmade", "Indonesia", "Cross-Gen", 2016, "R&B", "Soulful Groove", 91, 0.66, 0.51, 0.62, 0.55, 95.0, 4.18, "Komposisi pop-R&B elegan hasil kolaborasi Dewi Lestari dengan produksi modern."),
    ("Usai", "Tiara Andini", "Jember, Indonesia", "Tiara Andini", "Indonesia", "Gen Z", 2022, "Pop", "Galau Akustik", 92, 0.51, 0.42, 0.28, 0.74, 84.0, 3.82, "Balada perpisahan yang kuat dengan harmoni piano dan orkestrasi lembut."),
    ("Gala Bunga Matahari", "Sal Priadi", "Malang, Indonesia", "Markers and Such Pens Flashdisks", "Indonesia", "Gen Z", 2024, "Indie", "Galau Akustik", 96, 0.49, 0.34, 0.37, 0.85, 80.0, 3.48, "Lagu kontemplatif bertema kerinduan yang viral luas di media sosial Indonesia."),
    ("Nina", ".Feast", "Jakarta, Indonesia", "Membangun & Menghancurkan", "Indonesia", "Gen Z", 2024, "Rock", "High-Energy Anthem", 94, 0.61, 0.76, 0.59, 0.19, 122.0, 4.62, "Nomor rock alternatif hangat dengan lirik personal yang menyentuh pendengar muda."),
    ("Alexandra", "Reality Club", "Jakarta, Indonesia", "What Do You Really Know?", "Indonesia", "Gen Z", 2019, "Indie", "Chill & Nostalgic", 90, 0.68, 0.64, 0.63, 0.24, 114.0, 3.92, "Nuansa indie-rock sinematik yang menjadi favorit komunitas musik kampus."),
    ("Lantas", "Juicy Luicy", "Bandung, Indonesia", "Sentimental", "Indonesia", "Gen Z", 2020, "Pop", "Galau Akustik", 94, 0.63, 0.53, 0.44, 0.58, 94.0, 3.90, "Lagu pop-brass bertema cinta bertepuk sebelah tangan dengan daya tarik sing-along tinggi."),
    ("Kesempurnaan Cinta", "Rizky Febian", "Bandung, Indonesia", "Jejak", "Indonesia", "Cross-Gen", 2015, "R&B", "Soulful Groove", 91, 0.74, 0.62, 0.81, 0.36, 110.0, 3.75, "Hit pop-R&B groovy yang melambungkan gelombang solois muda Indonesia."),
    ("Pesan Terakhir", "Lyodra", "Medan, Indonesia", "Lyodra", "Indonesia", "Gen Z", 2021, "Pop", "Galau Akustik", 93, 0.48, 0.47, 0.25, 0.69, 85.0, 4.02, "Balada dramatis dengan jangkauan nada tinggi yang ikonik."),
    ("Kita Ke Sana", "Hindia", "Jakarta, Indonesia", "Lagipula Hidup Akan Berakhir", "Indonesia", "Gen Z", 2023, "Indie", "Chill & Nostalgic", 92, 0.65, 0.59, 0.52, 0.39, 106.0, 3.70, "Refleksi perjalanan persahabatan dan waktu dengan aransemen synth-indie hangat."),
    ("Espresso", "Sabrina Carpenter", "Pennsylvania, USA", "Short n' Sweet", "Global", "Gen Z", 2024, "Pop", "Viral Upbeat", 99, 0.84, 0.77, 0.86, 0.11, 104.0, 2.93, "Lagu pop-disco ringan berdurasi ringkas yang merajai tangga lagu global."),
    ("Birds of a Feather", "Billie Eilish", "Los Angeles, USA", "HIT ME HARD AND SOFT", "Global", "Gen Z", 2024, "Pop", "Chill & Nostalgic", 98, 0.75, 0.56, 0.64, 0.34, 105.0, 3.50, "Produksi bedroom-pop atmosferik dengan melodi cerah yang bertahan lama di puncak global."),
    ("Cruel Summer", "Taylor Swift", "Nashville, USA", "Lover", "Global", "Gen Z", 2019, "Pop", "Viral Upbeat", 97, 0.79, 0.81, 0.69, 0.12, 170.0, 2.97, "Synth-pop eksplosif yang bangkit kembali menjadi fenomena tur dunia."),
    ("Die With A Smile", "Lady Gaga & Bruno Mars", "Los Angeles, USA", "Single", "Global", "Cross-Gen", 2024, "R&B", "Soulful Groove", 99, 0.62, 0.64, 0.53, 0.31, 158.0, 4.19, "Duet soul-pop klasik modern dengan harmonisasi vokal dan gitar retro."),
    ("Blinding Lights", "The Weeknd", "Toronto, Canada", "After Hours", "Global", "Cross-Gen", 2019, "Electronic", "Viral Upbeat", 98, 0.80, 0.83, 0.68, 0.04, 171.0, 3.33, "Synthwave berenergi tinggi yang tercatat sebagai lagu paling banyak diputar sepanjang masa."),
    ("Yellow", "Coldplay", "London, UK", "Parachutes", "Global", "Millennial", 2000, "Rock", "Chill & Nostalgic", 96, 0.44, 0.66, 0.39, 0.18, 173.0, 4.45, "Anthem britpop emosional era 2000 yang terus menyatukan penonton lintas usia."),
    ("Pink + White", "Frank Ocean", "California, USA", "Blonde", "Global", "Gen Z", 2016, "R&B", "Soulful Groove", 94, 0.67, 0.48, 0.55, 0.62, 160.0, 3.07, "Karya neo-soul minimalis bertekstur hangat yang menjadi favorit estetik Gen Z."),
    ("Bohemian Rhapsody", "Queen", "London, UK", "A Night at the Opera", "Global", "Millennial", 1975, "Rock", "High-Energy Anthem", 96, 0.41, 0.72, 0.45, 0.27, 144.0, 5.91, "Komposisi rock progresif legendaris dari tahun 1975 dengan struktur operatik ikonik."),
    ("Wonderwall", "Oasis", "Manchester, UK", "(What's the Story) Morning Glory?", "Global", "Millennial", 1995, "Rock", "Chill & Nostalgic", 94, 0.51, 0.79, 0.54, 0.15, 174.0, 4.31, "Lagu britpop klasik tahun 1995 yang menjadi standar akustik global."),
    ("Numb", "Linkin Park", "California, USA", "Meteora", "Global", "Millennial", 2003, "Rock", "High-Energy Anthem", 95, 0.50, 0.91, 0.29, 0.05, 110.0, 3.10, "Nu-metal / alternative rock berenergi tinggi yang melekat kuat pada generasi 2000-an."),
    ("Kill Bill", "SZA", "Missouri, USA", "SOS", "Global", "Gen Z", 2022, "R&B", "Soulful Groove", 95, 0.76, 0.52, 0.49, 0.23, 89.0, 2.56, "Kombinasi R&B kontemporer dan storytelling sinematik yang mendominasi streaming."),
    ("HUMBLE.", "Kendrick Lamar", "Compton, USA", "DAMN.", "Global", "Cross-Gen", 2017, "Hip-Hop", "High-Energy Anthem", 94, 0.91, 0.68, 0.42, 0.03, 150.0, 2.95, "Beat hip-hop minimalis ikonik dengan ritme tinggi dan daya hentak kuat."),
    ("Get Lucky", "Daft Punk", "Paris, France", "Random Access Memories", "Global", "Cross-Gen", 2013, "Electronic", "Viral Upbeat", 93, 0.87, 0.81, 0.89, 0.08, 116.0, 4.13, "Kolaborasi nu-disco dan funk elektronik dengan groove gitar Nile Rodgers."),
    ("505", "Arctic Monkeys", "Sheffield, UK", "Favourite Worst Nightmare", "Global", "Gen Z", 2007, "Rock", "High-Energy Anthem", 95, 0.54, 0.85, 0.35, 0.06, 140.0, 4.22, "Trek indie-rock tahun 2007 yang mengalami kebangkitan masif di kalangan Gen Z."),
    ("Sunflower", "Post Malone & Swae Lee", "Texas, USA", "Spider-Man: Into the Spider-Verse", "Global", "Gen Z", 2018, "Hip-Hop", "Viral Upbeat", 96, 0.78, 0.54, 0.91, 0.53, 90.0, 2.63, "Melodi pop-rap cerah dan santai dengan rekor sertifikasi berlian."),
    ("drivers license", "Olivia Rodrigo", "California, USA", "SOUR", "Global", "Gen Z", 2021, "Pop", "Galau Akustik", 95, 0.58, 0.44, 0.21, 0.72, 144.0, 4.03, "Balada piano emosional yang mendefinisikan gelombang pop remaja dekade 2020-an."),
    ("Attention", "Charlie Puth", "New Jersey, USA", "Voicenotes", "Global", "Cross-Gen", 2017, "Pop", "Soulful Groove", 92, 0.83, 0.65, 0.80, 0.11, 100.0, 3.48, "Pop-funk modern dengan garis bass tajam yang populer di klub maupun radio."),
    ("Shape of You", "Ed Sheeran", "Halifax, UK", "÷ (Divide)", "Global", "Cross-Gen", 2017, "Pop", "Viral Upbeat", 96, 0.85, 0.68, 0.93, 0.58, 96.0, 3.89, "Ritme tropical-pop marimba yang menjadi standar daya tarik komersial global."),
    ("Creep", "Radiohead", "Oxford, UK", "Pablo Honey", "Global", "Millennial", 1992, "Rock", "Galau Akustik", 94, 0.52, 0.46, 0.19, 0.14, 92.0, 3.98, "Klasik alternative rock dekade 90-an dengan dinamika gitar sunyi ke distorsi."),
    ("Levitating", "Dua Lipa", "London, UK", "Future Nostalgia", "Global", "Gen Z", 2020, "Pop", "Viral Upbeat", 95, 0.82, 0.83, 0.91, 0.05, 103.0, 3.38, "Dance-pop bernuansa retro-futuristik yang mendominasi lantai dansa."),
]


def generate_multigen_dataset() -> Path:
    rng = random.Random(42)
    output_path = Path(__file__).resolve().parent / "data" / "popular_tracks.csv"
    output_path.parent.mkdir(parents=True, exist_ok=True)

    rows = []
    for idx, item in enumerate(BASE_TRACKS, start=1):
        (
            track_name, artist, origin, album, market, gen, year,
            genre, vibe, pop, dance, energy, valence, acoustic, tempo, dur, note
        ) = item
        era_tag = "Throwback (<2018)" if year < 2018 else "Modern (2018–2025)"
        rows.append({
            "track_id": f"TRK-{idx:03d}",
            "track_name": track_name,
            "artist": artist,
            "artist_origin": origin,
            "album_name": album,
            "market": market,
            "generation": gen,
            "release_year": year,
            "era_tag": era_tag,
            "genre": genre,
            "vibe_tag": vibe,
            "popularity": pop,
            "danceability": round(dance, 2),
            "energy": round(energy, 2),
            "valence": round(valence, 2),
            "acousticness": round(acoustic, 2),
            "tempo": round(tempo, 1),
            "duration_min": round(dur, 2),
            "profile_note": note,
        })

    editions = [
        ("Acoustic Session", "Galau Akustik", -0.05, -0.14, -0.06, 0.22),
        ("Radio & Festival Mix", "Viral Upbeat", 0.07, 0.11, 0.09, -0.14),
    ]

    for ed_idx, (suffix, vibe_override, d_dance, d_energy, d_val, d_ac) in enumerate(editions):
        for base_idx, item in enumerate(BASE_TRACKS, start=1):
            track_num = 40 + (ed_idx * 40) + base_idx
            (
                track_name, artist, origin, album, market, gen, year,
                genre, _vibe, pop, dance, energy, valence, acoustic, tempo, dur, note
            ) = item
            adj_year = min(2025, year + (1 if year < 2024 else 0))
            era_tag = "Throwback (<2018)" if adj_year < 2018 else "Modern (2018–2025)"
            rows.append({
                "track_id": f"TRK-{track_num:03d}",
                "track_name": f"{track_name} ({suffix})",
                "artist": artist,
                "artist_origin": origin,
                "album_name": f"{album} — Deluxe",
                "market": market,
                "generation": gen,
                "release_year": adj_year,
                "era_tag": era_tag,
                "genre": genre,
                "vibe_tag": vibe_override,
                "popularity": max(82, min(99, pop - rng.randint(1, 5))),
                "danceability": round(max(0.25, min(0.95, dance + d_dance + rng.uniform(-0.03, 0.03))), 2),
                "energy": round(max(0.20, min(0.96, energy + d_energy + rng.uniform(-0.03, 0.03))), 2),
                "valence": round(max(0.15, min(0.95, valence + d_val + rng.uniform(-0.03, 0.03))), 2),
                "acousticness": round(max(0.03, min(0.92, acoustic + d_ac + rng.uniform(-0.03, 0.03))), 2),
                "tempo": round(max(72.0, min(176.0, tempo + rng.uniform(-4.0, 4.0))), 1),
                "duration_min": round(max(2.4, min(6.0, dur + rng.uniform(-0.15, 0.2))), 2),
                "profile_note": f"Versi {suffix} dari {track_name}. {note}",
            })

    fieldnames = list(rows[0].keys())
    with output_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    return output_path


if __name__ == "__main__":
    generate_multigen_dataset()
