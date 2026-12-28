'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  FONTS_CATALOG,
  type FontCategory,
  getFontEntry,
} from '../../../domain/fonts-catalog';
import { STUDIO_LABEL_CLS } from '../StudioUiPrimitives';

interface FontFamilyPickerProps {
  value: string | undefined;
  onChange: (family: string | undefined) => void;
  label?: string;
}

const CATEGORY_TABS: Array<{ id: 'all' | FontCategory; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'sans', label: 'Sans' },
  { id: 'display', label: 'Display' },
  { id: 'mono', label: 'Mono' },
  { id: 'serif', label: 'Serif' },
];

const CATEGORY_LABELS: Record<FontCategory, string> = {
  sans: 'Sans',
  display: 'Display',
  mono: 'Mono',
  serif: 'Serif',
};

export function FontFamilyPicker({
  value,
  onChange,
  label = 'Fuente',
}: FontFamilyPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FontCategory>('all');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const activeEntry = getFontEntry(value);

  const filteredFonts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FONTS_CATALOG.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.family.toLowerCase().includes(q) ||
        entry.label.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    const raf = window.requestAnimationFrame(() => searchRef.current?.focus());

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.cancelAnimationFrame(raf);
    };
  }, [open]);

  const handleSelect = (family: string | undefined) => {
    onChange(family);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={rootRef} className="relative">
      <div className="flex items-center justify-between gap-2">
        <span className={STUDIO_LABEL_CLS}>{label}</span>
        {activeEntry ? (
          <span className="mb-1 text-[10px] text-[#7c90ad]">
            {CATEGORY_LABELS[activeEntry.category]}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={`flex h-8 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-lg border bg-[#090d14] px-2.5 text-left text-xs transition-colors outline-none ${
            open
              ? 'border-[#22d3ee] ring-2 ring-[rgba(34,211,238,0.16)]'
              : 'border-[rgba(148,184,224,0.16)] hover:border-[rgba(148,184,224,0.28)]'
          }`}
        >
          <span
            style={
              activeEntry ? { fontFamily: activeEntry.cssStack } : undefined
            }
            className="truncate text-[#eef4ff]"
          >
            {activeEntry ? activeEntry.label : 'Heredar (Sistema)'}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-[#7c90ad] transition-transform ${
              open ? 'rotate-180 text-[#22d3ee]' : ''
            }`}
          />
        </button>
        {value ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            title="Restablecer fuente"
            aria-label="Restablecer fuente"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#090d14] text-[#8ea1bd] transition-colors hover:border-[rgba(148,184,224,0.3)] hover:text-[#eef4ff]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          role="listbox"
          aria-label="Seleccionar fuente tipográfica"
          className="absolute right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-[rgba(148,184,224,0.2)] bg-[#0e141f] shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
        >
          {/* Search input */}
          <div className="border-b border-[rgba(148,184,224,0.1)] p-2">
            <div className="flex items-center gap-2 rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-2 py-1 focus-within:border-[#22d3ee]">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#7c90ad]" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar fuente..."
                aria-label="Buscar fuente"
                className="w-full bg-transparent text-xs text-[#eef4ff] placeholder-[#5e7491] outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpiar búsqueda de fuente"
                  className="cursor-pointer text-[#7c90ad] hover:text-[#eef4ff]"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </div>

            {/* Category pills */}
            <div className="mt-2 flex flex-wrap gap-1">
              {CATEGORY_TABS.map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                      active
                        ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
                        : 'border-transparent bg-[#131b29]/70 text-[#8ea1bd] hover:text-[#eef4ff]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Options list */}
          <div className="max-h-64 overflow-y-auto overscroll-contain p-1.5">
            {!query && category === 'all' ? (
              <button
                type="button"
                role="option"
                aria-selected={!value}
                onClick={() => handleSelect(undefined)}
                className={`mb-1 flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                  !value
                    ? 'bg-[#22d3ee]/12 text-[#67e8f9]'
                    : 'text-[#cbd5e1] hover:bg-[#131b29]'
                }`}
              >
                <div>
                  <span className="block font-medium">Heredar (Sistema)</span>
                  <span className="text-[10px] text-[#7c90ad]">
                    Usa la fuente del contenedor padre
                  </span>
                </div>
                {!value ? <Check className="h-3.5 w-3.5 shrink-0" /> : null}
              </button>
            ) : null}

            {filteredFonts.length === 0 ? (
              <p className="px-3 py-5 text-center text-xs text-[#7c90ad]">
                No se encontraron fuentes.
              </p>
            ) : (
              filteredFonts.map((entry) => {
                const isSelected = value === entry.family;
                return (
                  <button
                    key={entry.family}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(entry.family)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#22d3ee]/12 text-[#eef4ff]'
                        : 'text-[#cbd5e1] hover:bg-[#131b29]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span
                        style={{ fontFamily: entry.cssStack }}
                        className="block truncate text-sm leading-tight text-[#eef4ff]"
                      >
                        {entry.family}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#7c90ad]">
                        <span>{CATEGORY_LABELS[entry.category]}</span>
                        <span>·</span>
                        <span>{entry.weights.length} pesos</span>
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        style={{ fontFamily: entry.cssStack }}
                        className="text-base text-[#8ea1bd]"
                      >
                        Aa
                      </span>
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5 text-[#22d3ee]" />
                      ) : null}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
