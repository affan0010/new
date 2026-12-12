import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { ArchiveMovie, Movie } from './movie.model';

const DEMO_MOVIES: Movie[] = [
  { id: 1, title: 'The Dark Knight', overview: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest tests of his ability to fight injustice.', poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg', backdrop_path: '/hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg', release_date: '2008-07-18', vote_average: 9.0, genre_ids: [28, 80, 18] },
  { id: 2, title: 'Interstellar', overview: 'A team of explorers travel beyond this galaxy to discover whether mankind has a future among the stars.', poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', backdrop_path: '/xJHokMbljvjADYdit5fK5VQsXEG.jpg', release_date: '2014-11-07', vote_average: 8.7, genre_ids: [12, 18, 878] },
  { id: 3, title: 'Dune: Part Two', overview: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.', poster_path: '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', backdrop_path: '/xOMo8BRK7PfcJv9JCNXj3s2w8sF.jpg', release_date: '2024-02-27', vote_average: 8.2, genre_ids: [878, 12] },
  { id: 4, title: 'Oppenheimer', overview: 'The story of J. Robert Oppenheimer and his role in the development of the atomic bomb.', poster_path: '/ptpr0kGAckfQkJeJIt8st5dglvd.jpg', backdrop_path: '/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg', release_date: '2023-07-19', vote_average: 8.1, genre_ids: [18, 36] },
  { id: 5, title: 'Spider-Man: Across the Spider-Verse', overview: 'Miles Morales catapults across the multiverse, where he encounters a team of Spider-People charged with protecting its existence.', poster_path: '/8Vt6mWEReuy4Of61Lnj5XjRev.jpg', backdrop_path: '/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg', release_date: '2023-05-31', vote_average: 8.6, genre_ids: [16, 28] },
  { id: 6, title: 'The Batman', overview: 'Batman ventures into Gotham City’s underworld when a sadistic killer leaves behind a trail of cryptic clues.', poster_path: '/74xTEgt7R36Fpooo50r9T25onhq.jpg', backdrop_path: '/b0PlSFdDwbyK0cf5RxwDpaXMLsJ.jpg', release_date: '2022-03-01', vote_average: 7.7, genre_ids: [80, 9648] }
];

@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly http = inject(HttpClient);

  getMovies(type: 'trending' | 'popular' | 'top-rated'): Observable<Movie[]> {
    return this.http.get<{ results: Movie[] }>(`/api/movies?action=${type}`).pipe(
      map(response => response.results ?? []),
      catchError(() => of(DEMO_MOVIES))
    );
  }

  searchMovies(query: string): Observable<Movie[]> {
    const params = new HttpParams().set('action', 'search').set('q', query);
    return this.http.get<{ results: Movie[] }>('/api/movies', { params }).pipe(
      map(response => response.results ?? []),
      catchError(() => of(DEMO_MOVIES.filter(movie => movie.title.toLowerCase().includes(query.toLowerCase()))))
    );
  }

  getDetails(id: number): Observable<Movie> {
    return this.http.get<Movie>('/api/movies', { params: { action: 'details', id } });
  }

  getArchive(query = 'public domain classic films'): Observable<ArchiveMovie[]> {
    return this.http.get<{ results: ArchiveMovie[] }>('/api/archive', { params: { action: 'search', q: query } }).pipe(
      map(response => response.results ?? []),
      catchError(() => of([]))
    );
  }

  getArchiveDetails(identifier: string): Observable<ArchiveMovie> {
    return this.http.get<ArchiveMovie>('/api/archive', { params: { action: 'details', id: identifier } });
  }
}
