
export interface Anime {
  mal_id: number;
  title: string;
  title_english: string | null;
  synopsis: string | null;
  score: number | null;
  year: number | null;
  episodes: number | null;
  type: string | null;

  genres: {
    mal_id: number;
    name: string;
  }[];

  images: {
    jpg: {
      image_url: string;
      large_image_url: string;
    };
  };
}

const API_URL = "https://api.jikan.moe/v4";

export async function getAnime(
  page: number = 1,
  genreId?: number
): Promise<Anime[]> {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", "25");

  if (genreId !== undefined) {
    params.set("genres", String(genreId));
  }

  const response = await fetch(
    `${API_URL}/anime?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("تعذر تحميل الأنمي");
  }

  const result = await response.json();

  return result.data as Anime[];
}

export async function searchAnime(
  query: string
): Promise<Anime[]> {
  const response = await fetch(
    `${API_URL}/anime?q=${encodeURIComponent(query)}&limit=25`
  );

  if (!response.ok) {
    throw new Error("تعذر البحث عن الأنمي");
  }

  const result = await response.json();

  return result.data as Anime[];
}


