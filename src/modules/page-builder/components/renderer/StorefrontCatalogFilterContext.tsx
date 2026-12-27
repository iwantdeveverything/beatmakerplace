'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Beat } from '../../../beats/domain/beat.entity';
import { getBeatRepository } from '../../../beats/infrastructure/beat-repository.factory';
import { BeatCatalogUseCases } from '../../../beats/application/beats.use-cases';
import { INITIAL_BEATS } from '../../../beats/infrastructure/mock-beats.data';
import { isSupabaseConfigured } from '../../../../lib/supabase';
import type { TempoFilter } from '../../../../components/HeroSection';

interface StorefrontCatalogFilterValue {
  beats: Beat[];
  availableGenres: string[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedGenre: string;
  setSelectedGenre: (g: string) => void;
  tempoFilter: TempoFilter;
  setTempoFilter: (t: TempoFilter) => void;
  resetFilters: () => void;
}

const StorefrontCatalogFilterContext =
  createContext<StorefrontCatalogFilterValue | null>(null);

export function StorefrontCatalogFilterProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [beats, setBeats] = useState<Beat[]>(
    isSupabaseConfigured ? [] : INITIAL_BEATS
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Todos');
  const [tempoFilter, setTempoFilter] = useState<TempoFilter>('all');

  const catalogUseCases = useMemo(
    () => new BeatCatalogUseCases(getBeatRepository()),
    []
  );

  useEffect(() => {
    let active = true;
    catalogUseCases
      .listBeats()
      .then((data) => {
        if (!active) return;
        if (isSupabaseConfigured || (data && data.length > 0)) {
          setBeats(data || []);
        }
      })
      .catch((err) => {
        console.error('Error loading storefront beats:', err);
      });
    return () => {
      active = false;
    };
  }, [catalogUseCases]);

  const availableGenres = useMemo(() => {
    const genres = Array.from(new Set(beats.map((b) => b.genre)));
    return ['Todos', ...genres];
  }, [beats]);

  const value = useMemo<StorefrontCatalogFilterValue>(
    () => ({
      beats,
      availableGenres,
      searchQuery,
      setSearchQuery,
      selectedGenre,
      setSelectedGenre,
      tempoFilter,
      setTempoFilter,
      resetFilters: () => {
        setSearchQuery('');
        setSelectedGenre('Todos');
        setTempoFilter('all');
      },
    }),
    [beats, availableGenres, searchQuery, selectedGenre, tempoFilter]
  );

  return (
    <StorefrontCatalogFilterContext.Provider value={value}>
      {children}
    </StorefrontCatalogFilterContext.Provider>
  );
}

export function useStorefrontCatalogFilter(): StorefrontCatalogFilterValue {
  const ctx = useContext(StorefrontCatalogFilterContext);
  if (!ctx) {
    throw new Error(
      'useStorefrontCatalogFilter must be used inside StorefrontCatalogFilterProvider'
    );
  }
  return ctx;
}
