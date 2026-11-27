import { ArrowRight, MapPin, Search, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { searchBusStops } from '../services/busApi';
import { BusStop } from '../types/bus';

interface StopSearchBarProps {
  activeStopCode: string;
  onSelectStop: (busStopCode: string) => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const QUICK_STOPS: Array<{ code: string; label: string }> = [
  { code: '09048', label: '09048 Orchard Stn' },
  { code: '14141', label: '14141 VivoCity' },
  { code: '01012', label: '01012 Bugis / Victoria' },
  { code: '03223', label: '03223 Marina Bay FC' },
  { code: '75009', label: '75009 Tampines Int' },
  { code: '28009', label: '28009 Jurong East Int' },
];

export function StopSearchBar({
  activeStopCode,
  onSelectStop,
  inputRef,
}: StopSearchBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions: BusStop[] = useMemo(() => {
    return searchBusStops(query);
  }, [query]);

  const trimmed = query.trim();
  const isFiveDigitCode = /^\d{5}$/.test(trimmed);
  const exactMatch = suggestions.find((s) => s.BusStopCode === trimmed);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const commitStopCode = (code: string) => {
    setValidationError(null);
    onSelectStop(code);
    setQuery('');
    setIsOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) {
      setValidationError('Enter a 5-digit bus stop code (e.g. 09048) or stop name.');
      return;
    }

    if (isFiveDigitCode) {
      commitStopCode(trimmed);
      return;
    }

    if (suggestions.length > 0) {
      const target = suggestions[highlightedIndex] ?? suggestions[0];
      commitStopCode(target.BusStopCode);
      return;
    }

    setValidationError('Enter a valid 5-digit bus stop code or choose a matching stop.');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    const totalItems = suggestions.length + (isFiveDigitCode && !exactMatch ? 1 : 0);
    if (totalItems === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + totalItems) % totalItems);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setValidationError(null);
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search 5-digit bus stop code (e.g. 09048), road, or stop name..."
            aria-label="Search Singapore bus stop code or name"
            aria-expanded={isOpen}
            aria-autocomplete="list"
            className="w-full h-11 pl-10 pr-10 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-[#C8102E]/15 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setValidationError(null);
              }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="h-11 px-5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
        >
          <span>Check Stop</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {validationError && (
        <p className="mt-2 text-xs font-medium text-[#B91C1C]" role="alert">
          {validationError}
        </p>
      )}

      {/* Quick-access SG hubs (interactive buttons) */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
          Quick stops:
        </span>
        {QUICK_STOPS.map((item) => {
          const isActive = activeStopCode === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => commitStopCode(item.code)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className="font-mono tabular-nums">{item.label.slice(0, 5)}</span>
              <span className="ml-1.5">{item.label.slice(6)}</span>
            </button>
          );
        })}
      </div>

      {/* Autocomplete dropdown */}
      {isOpen && (query.trim().length > 0 || suggestions.length > 0) && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-12 z-40 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden max-h-80 overflow-y-auto"
        >
          {isFiveDigitCode && !exactMatch && (
            <button
              type="button"
              onClick={() => commitStopCode(trimmed)}
              className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 border-b border-slate-100 cursor-pointer transition-colors ${
                highlightedIndex === 0 ? 'bg-slate-50' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-semibold px-2 py-1 rounded bg-[#C8102E]/10 text-[#C8102E] tabular-nums shrink-0">
                  {trimmed}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    Look up bus stop code {trimmed}
                  </div>
                  <div className="text-xs text-slate-500">
                    Query stop directly
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          )}

          {suggestions.length === 0 && !isFiveDigitCode ? (
            <div className="px-4 py-5 text-center text-sm text-slate-500">
              No stops matched "{query}". Try a 5-digit code like{' '}
              <button
                type="button"
                onClick={() => commitStopCode('09048')}
                className="font-mono font-semibold text-[#C8102E] underline cursor-pointer"
              >
                09048
              </button>
              .
            </div>
          ) : (
            suggestions.map((stop, idx) => {
              const offsetIdx = isFiveDigitCode && !exactMatch ? idx + 1 : idx;
              const isHighlighted = highlightedIndex === offsetIdx;
              return (
                <button
                  key={stop.BusStopCode}
                  type="button"
                  onClick={() => commitStopCode(stop.BusStopCode)}
                  className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 border-b last:border-b-0 border-slate-100 cursor-pointer transition-colors ${
                    isHighlighted ? 'bg-slate-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {stop.Description}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {stop.RoadName} · {stop.Services.length} services
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded tabular-nums shrink-0">
                    {stop.BusStopCode}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
