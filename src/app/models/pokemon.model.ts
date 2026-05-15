/**
 * Pokemon data model interfaces
 */

export interface PokemonStat {
  baseStat: number;
  effort: number;
  stat: {
    name: string;
    url: string;
  };
}

export interface PokemonType {
  slot: number;
  type: {
    name: string;
    url: string;
  };
}

export interface PokemonAbility {
  ability: {
    name: string;
    url: string;
  };
  isHidden: boolean;
  slot: number;
}

export interface PokemonMove {
  move: {
    name: string;
    url: string;
  };
  versionGroupDetails?: Array<{
    levelLearnedAt: number;
    moveLearnMethod: { name: string };
    versionGroup: { name: string };
  }>;
}

export interface PokemonSprites {
  frontDefault: string | null;
  frontShiny: string | null;
  backDefault: string | null;
  backShiny: string | null;
  other?: {
    'official-artwork'?: {
      frontDefault: string | null;
      frontShiny: string | null;
    };
  };
}

export interface Pokemon {
  id: number;
  name: string;
  baseExperience: number;
  height: number;
  weight: number;
  isMainSeries: boolean;
  order: number;
  sprites: PokemonSprites;
  stats: PokemonStat[];
  types: PokemonType[];
  abilities: PokemonAbility[];
  moves: PokemonMove[];
}

export interface PokemonListItem {
  name: string;
  url: string;
  id?: number;
}

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonListItem[];
}

export interface Type {
  name: string;
  url: string;
}

export interface Generation {
  id: number;
  name: string;
  mainRegion: { name: string };
  pokemonSpecies: Array<{ name: string }>;
}
