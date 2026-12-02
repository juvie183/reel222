import "server-only";

export async function getImdbRating(imdbId?: string | null): Promise<string | null> {
  const key = process.env.OMDB_API_KEY;
  if (!key || !imdbId) return null;
  try {
    const res = await fetch(
      `https://www.omdbapi.com/?apikey=${key}&i=${encodeURIComponent(imdbId)}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json.imdbRating && json.imdbRating !== "N/A" ? json.imdbRating : null;
  } catch {
    return null;
  }
}
