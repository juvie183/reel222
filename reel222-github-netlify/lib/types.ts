export type MediaType = "movie" | "tv";
export type QueryType = MediaType | "all";
export type SortKey = "popularity" | "rating" | "newest" | "oldest" | "az";

export type Query = {
  type: QueryType;
  genres: string[];
  yearFrom?: number;
  yearTo?: number;
  rating?: number;
  votes?: number;
  lang?: string;
  country?: string;
  browse?: boolean;
  sort: SortKey;
  region: string;
  providers: string[];
  monetization: string[];
  page: number;
};

export type Item = {
  id: number;
  media: MediaType;
  title: string;
  date?: string;
  poster?: string | null;
  rating?: number;
  votes?: number;
};

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "popularity", label: "Most popular" },
  { key: "rating", label: "Highest rated" },
  { key: "newest", label: "Newest first" },
  { key: "oldest", label: "Oldest first" },
  { key: "az", label: "A → Z" },
];
