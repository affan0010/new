import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from './movie.service';
import { ArchiveMovie, Movie } from './movie.model';

@Component({
  selector: 'cv-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly movieService = inject(MovieService);

  trending: Movie[] = [];
  popular: Movie[] = [];
  topRated: Movie[] = [];
  archive: ArchiveMovie[] = [];
  searchResults: Movie[] | null = null;
  searchQuery = '';
  selectedMovie: Movie | null = null;
  selectedArchive: ArchiveMovie | null = null;
  archiveLoading = false;
  archiveError = '';
  customVideoUrl = '';
  customVideoTitle = '';
  customPlayerOpen = false;
  customVideoError = '';
  activeTab = 'Home';
  loading = true;
  apiNotice = '';
  watchlist = new Set<number>();
  hero: Movie = {
    id: 1,
    title: 'The Dark Knight',
    overview: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest tests of his ability to fight injustice.',
    poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdrop_path: '/hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg',
    release_date: '2008-07-18',
    vote_average: 9.0
  };

  ngOnInit(): void {
    try {
      this.watchlist = new Set<number>(JSON.parse(localStorage.getItem('cineverse-watchlist') || '[]') as number[]);
    } catch {
      this.watchlist = new Set<number>();
    }
    this.loadHome();
  }

  get savedMovies(): Movie[] {
    const all = new Map<number, Movie>();
    [...this.trending, ...this.popular, ...this.topRated].forEach(movie => all.set(movie.id, movie));
    return [...all.values()].filter(movie => this.watchlist.has(movie.id));
  }

  loadHome(): void {
    this.loading = true;
    this.movieService.getMovies('trending').subscribe(items => {
      this.trending = items;
      if (items.length) this.hero = items[0];
      this.loading = false;
      if (items.length && items[0].id === 1) this.apiNotice = 'Preview mode — add your TMDB API key in Vercel to load live movie data.';
    });
    this.movieService.getMovies('popular').subscribe(items => this.popular = items);
    this.movieService.getMovies('top-rated').subscribe(items => this.topRated = items);
    this.movieService.getArchive().subscribe(items => this.archive = items);
  }

  search(): void {
    const query = this.searchQuery.trim();
    if (!query) { this.searchResults = null; return; }
    this.activeTab = 'Search';
    this.movieService.searchMovies(query).subscribe(items => this.searchResults = items);
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = null;
    this.activeTab = 'Home';
  }

  openMovie(movie: Movie): void {
    this.selectedMovie = movie;
    this.selectedArchive = null;
    this.movieService.getDetails(movie.id).subscribe({
      next: details => this.selectedMovie = details,
      error: () => this.selectedMovie = movie
    });
  }

  openArchive(item: ArchiveMovie): void {
    this.selectedArchive = { ...item, videoFiles: [] };
    this.selectedMovie = null;
    this.archiveLoading = true;
    this.archiveError = '';
    this.movieService.getArchiveDetails(item.identifier).subscribe({
      next: details => {
        this.selectedArchive = details;
        this.archiveLoading = false;
      },
      error: () => {
        this.archiveError = 'Could not load a playable file for this archive item. Open the original item to check availability.';
        this.archiveLoading = false;
      }
    });
  }

  playCustomVideo(): void {
    const rawUrl = this.customVideoUrl.trim();
    if (!rawUrl) {
      this.customVideoError = 'Paste a direct video URL first.';
      return;
    }
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        this.customVideoError = 'Use a valid http or https video URL.';
        return;
      }
      this.customVideoUrl = parsed.href;
      this.customVideoError = '';
      this.selectedMovie = null;
      this.selectedArchive = null;
      this.customPlayerOpen = true;
    } catch {
      this.customVideoError = 'That URL does not look valid. Paste the direct link to your video file.';
    }
  }

  closeModal(): void {
    this.selectedMovie = null;
    this.selectedArchive = null;
    this.customPlayerOpen = false;
    this.archiveLoading = false;
    this.archiveError = '';
    this.customVideoError = '';
  }

  customVideoFailed(): void {
    this.customVideoError = 'This video could not be played. Check that the URL points directly to a supported video file and that its host allows playback from other websites.';
  }

  toggleWatchlist(movie: Movie, event?: Event): void {
    event?.stopPropagation();
    if (this.watchlist.has(movie.id)) this.watchlist.delete(movie.id);
    else this.watchlist.add(movie.id);
    localStorage.setItem('cineverse-watchlist', JSON.stringify([...this.watchlist]));
  }

  isSaved(movie: Movie): boolean { return this.watchlist.has(movie.id); }
  poster(path: string | null): string {
    return path ? `https://image.tmdb.org/t/p/w500${path}` : 'https://placehold.co/500x750/171923/b9a9f5?text=CineVerse';
  }
  backdrop(path: string | null): string {
    return path ? `https://image.tmdb.org/t/p/w1280${path}` : '';
  }
  year(date?: string): string { return date?.slice(0, 4) || '—'; }
  trailer(movie: Movie): string | null {
    const video = movie.videos?.results?.find(item => item.site === 'YouTube' && item.type === 'Trailer');
    return video ? `https://www.youtube.com/watch?v=${video.key}` : null;
  }
  videoMime(format?: string): string {
    const value = (format || '').toLowerCase();
    if (value.includes('webm')) return 'video/webm';
    if (value.includes('ogg')) return 'video/ogg';
    return 'video/mp4';
  }
  windowOpen(url: string): void { window.open(url, '_blank', 'noopener,noreferrer'); }
  trackMovie(_index: number, movie: Movie): number { return movie.id; }
}
