export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  runtime?: number;
  genres?: Array<{ id: number; name: string }>;
  credits?: { cast?: Array<{ id: number; name: string; character: string; profile_path: string | null }> };
  videos?: { results?: Array<{ key: string; site: string; type: string; official?: boolean }> };
}

export interface ArchiveMovie {
  identifier: string;
  title: string;
  description?: string;
  year?: string;
  creator?: string;
  licenseurl?: string;
  rights?: string;
  archiveUrl: string;
  videoFiles?: Array<{ name: string; format: string; size: string | null; url: string }>;
}
