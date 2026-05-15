import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Pokemon, PokemonListResponse, PokemonListItem } from '../models/pokemon.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PokemonService {
  private readonly apiBaseUrl = environment.apiBaseUrl;
  private readonly cacheSize = 100;
  private pokemonCache = new Map<string, Pokemon>();
  private listCache = new Map<string, PokemonListResponse>();

  constructor(private http: HttpClient) {}

  /**
   * Get paginated list of Pokémon
   */
  getPokemonList(limit: number = 20, offset: number = 0): Observable<PokemonListResponse> {
    const cacheKey = `list-${limit}-${offset}`;

    if (this.listCache.has(cacheKey)) {
      return of(this.listCache.get(cacheKey)!);
    }

    let params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<PokemonListResponse>(`${this.apiBaseUrl}/pokemon`, { params }).pipe(
      map(response => this.enrichPokemonList(response)),
      tap(response => this.listCache.set(cacheKey, response)),
      catchError(error => {
        console.error('Error fetching Pokémon list:', error);
        throw error;
      })
    );
  }

  /**
   * Get Pokémon by ID
   */
  getPokemonById(id: number): Observable<Pokemon> {
    const cacheKey = `pokemon-${id}`;

    if (this.pokemonCache.has(cacheKey)) {
      return of(this.pokemonCache.get(cacheKey)!);
    }

    return this.http.get<Pokemon>(`${this.apiBaseUrl}/pokemon/${id}`).pipe(
      tap(pokemon => this.addToCache(cacheKey, pokemon)),
      catchError(error => {
        console.error(`Error fetching Pokémon with ID ${id}:`, error);
        throw error;
      })
    );
  }

  /**
   * Get Pokémon by name
   */
  getPokemonByName(name: string): Observable<Pokemon> {
    const normalizedName = name.toLowerCase();
    const cacheKey = `pokemon-${normalizedName}`;

    if (this.pokemonCache.has(cacheKey)) {
      return of(this.pokemonCache.get(cacheKey)!);
    }

    return this.http.get<Pokemon>(`${this.apiBaseUrl}/pokemon/${normalizedName}`).pipe(
      tap(pokemon => this.addToCache(cacheKey, pokemon)),
      catchError(error => {
        console.error(`Error fetching Pokémon with name ${name}:`, error);
        throw error;
      })
    );
  }

  /**
   * Search Pokémon
   */
  searchPokemon(query: string): Observable<Pokemon[]> {
    if (!query || query.trim().length === 0) {
      return of([]);
    }

    const params = new HttpParams().set('q', query);

    return this.http.get<Pokemon[]>(`${this.apiBaseUrl}/search`, { params }).pipe(
      catchError(error => {
        console.error('Error searching Pokémon:', error);
        return of([]);
      })
    );
  }

  /**
   * Get Pokémon by type
   */
  getPokemonByType(type: string): Observable<PokemonListItem[]> {
    const params = new HttpParams().set('type', type);

    return this.http.get<{ results: PokemonListItem[] }>(`${this.apiBaseUrl}/types/${type}`, { params }).pipe(
      map(response => response.results),
      catchError(error => {
        console.error(`Error fetching Pokémon of type ${type}:`, error);
        return of([]);
      })
    );
  }

  /**
   * Get all types
   */
  getAllTypes(): Observable<string[]> {
    return this.http.get<{ results: Array<{ name: string }> }>(`${this.apiBaseUrl}/types`).pipe(
      map(response => response.results.map(t => t.name)),
      catchError(error => {
        console.error('Error fetching types:', error);
        return of([]);
      })
    );
  }

  /**
   * Get all generations
   */
  getAllGenerations(): Observable<string[]> {
    return this.http.get<{ results: Array<{ name: string }> }>(`${this.apiBaseUrl}/generations`).pipe(
      map(response => response.results.map(g => g.name)),
      catchError(error => {
        console.error('Error fetching generations:', error);
        return of([]);
      })
    );
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.pokemonCache.clear();
    this.listCache.clear();
  }

  /**
   * Enrich Pokemon list with IDs extracted from URLs
   */
  private enrichPokemonList(response: PokemonListResponse): PokemonListResponse {
    return {
      ...response,
      results: response.results.map(item => ({
        ...item,
        id: this.extractIdFromUrl(item.url)
      }))
    };
  }

  /**
   * Extract ID from API URL
   */
  private extractIdFromUrl(url: string): number {
    const parts = url.split('/').filter(p => p);
    return parseInt(parts[parts.length - 1], 10);
  }

  /**
   * Add Pokemon to cache with size limit
   */
  private addToCache(key: string, pokemon: Pokemon): void {
    if (this.pokemonCache.size >= this.cacheSize) {
      // Remove first (oldest) entry
      const firstKey = this.pokemonCache.keys().next().value as string;
      this.pokemonCache.delete(firstKey);
    }
    this.pokemonCache.set(key, pokemon);
  }
}
