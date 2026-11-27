import {
  Accessibility,
  AlertCircle,
  Check,
  Clock,
  Pencil,
  Pin,
  RefreshCw,
  Search,
  Star,
  Users,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { compareServiceNumbers, formatArrivalEta } from '../services/busApi';
import {
  BusArrivalResponse,
  BusLoad,
  BusType,
  FavouriteStop,
  NextBusInfo,
  ServiceArrival,
} from '../types/bus';

interface ArrivalBoardProps {
  data: BusArrivalResponse | null;
  isLoading: boolean;
  nowMs: number;
  secondsUntilRefresh: number;
  isFavourite: boolean;
  favouriteEntry?: FavouriteStop;
  onToggleFavourite: () => void;
  onUpdateAlias: (alias: string) => void;
  onTogglePinService: (serviceNo: string) => void;
  onManualRefresh: () => void;
  onLoadUnlistedDemo: (code: string) => void;
  onOpenApiModal: () => void;
}

type ServiceFilterMode = 'all' | 'arriving' | 'pinned';
type SortMode = 'service' | 'soonest';

const LOAD_META: Record<
  BusLoad,
  { label: string; colorClass: string; iconLabel: string }
> = {
  SEA: {
    label: 'Seats',
    colorClass: 'text-[#15803D]',
    iconLabel: 'Seats available',
  },
  SDA: {
    label: 'Standing',
    colorClass: 'text-[#B45309]',
    iconLabel: 'Standing available',
  },
  LSD: {
    label: 'Limited',
    colorClass: 'text-[#B91C1C]',
    iconLabel: 'Limited standing',
  },
};

const BUS_TYPE_LABEL: Record<BusType, string> = {
  SD: 'Single Deck',
  DD: 'Double Deck',
  BD: 'Bendy',
};

function EtaCell({
  bus,
  nowMs,
  isPrimary,
  align = 'right',
}: {
  bus: NextBusInfo | null;
  nowMs: number;
  isPrimary?: boolean;
  align?: 'left' | 'center' | 'right';
}) {
  const textAlign =
    align === 'left'
      ? 'text-left'
      : align === 'center'
      ? 'text-center'
      : 'text-right';
  const flexJustify =
    align === 'left'
      ? 'justify-start'
      : align === 'center'
      ? 'justify-center'
      : 'justify-end';

  if (!bus) {
    return (
      <div className={textAlign}>
        <span className="font-mono text-sm text-slate-300 tabular-nums">—</span>
      </div>
    );
  }

  const eta = formatArrivalEta(bus.EstimatedArrival, nowMs);
  const load = LOAD_META[bus.Load];

  return (
    <div className={textAlign}>
      <div className={`inline-flex items-baseline ${flexJustify} gap-1.5`}>
        <span
          className={`font-mono tabular-nums font-bold ${
            isPrimary ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
          } ${eta.isArriving ? 'text-[#C8102E]' : 'text-slate-900'}`}
        >
          {eta.label}
        </span>
        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
          {eta.clockTime}
        </span>
      </div>
      <div
        className={`mt-0.5 flex items-center ${flexJustify} gap-1 text-[11px] font-medium ${load.colorClass}`}
        title={load.iconLabel}
      >
        <Users className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>{load.label}</span>
      </div>
    </div>
  );
}

export function ArrivalBoard({
  data,
  isLoading,
  nowMs,
  secondsUntilRefresh,
  isFavourite,
  favouriteEntry,
  onToggleFavourite,
  onUpdateAlias,
  onTogglePinService,
  onManualRefresh,
  onLoadUnlistedDemo,
  onOpenApiModal,
}: ArrivalBoardProps) {
  const [serviceQuery, setServiceQuery] = useState('');
  const [filterMode, setFilterMode] = useState<ServiceFilterMode>('all');
  const [sortMode, setSortMode] = useState<SortMode>('service');
  const [isEditingAlias, setIsEditingAlias] = useState(false);
  const [aliasDraft, setAliasDraft] = useState('');

  const pinnedSet = useMemo(
    () => new Set(favouriteEntry?.pinnedServices ?? []),
    [favouriteEntry]
  );

  const filteredServices: ServiceArrival[] = useMemo(() => {
    if (!data?.Services) return [];

    const queryLower = serviceQuery.trim().toLowerCase();

    const list = data.Services.filter((svc) => {
      if (queryLower) {
        const matchesSvc = svc.ServiceNo.toLowerCase().includes(queryLower);
        const matchesDest = svc.DestinationName.toLowerCase().includes(queryLower);
        if (!matchesSvc && !matchesDest) return false;
      }

      if (filterMode === 'pinned') {
        return pinnedSet.has(svc.ServiceNo);
      }

      if (filterMode === 'arriving') {
        const eta = formatArrivalEta(svc.NextBus.EstimatedArrival, nowMs);
        return eta.minutes <= 5;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const aPinned = pinnedSet.has(a.ServiceNo) ? 0 : 1;
      const bPinned = pinnedSet.has(b.ServiceNo) ? 0 : 1;
      if (aPinned !== bPinned) return aPinned - bPinned;

      if (sortMode === 'soonest') {
        const aEta = formatArrivalEta(a.NextBus.EstimatedArrival, nowMs).minutes;
        const bEta = formatArrivalEta(b.NextBus.EstimatedArrival, nowMs).minutes;
        if (aEta !== bEta) return aEta - bEta;
      }

      return compareServiceNumbers(a.ServiceNo, b.ServiceNo);
    });
  }, [data, serviceQuery, filterMode, sortMode, pinnedSet, nowMs]);

  const stopTitle = data?.StopInfo?.Description ?? (data ? `Bus Stop ${data.BusStopCode}` : '');
  const stopRoad = data?.StopInfo?.RoadName ?? (data?.IsDemoFallback ? 'Preview Stop (Simulated)' : '');

  const startEditAlias = () => {
    setAliasDraft(favouriteEntry?.alias ?? '');
    setIsEditingAlias(true);
  };

  const saveAlias = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAlias(aliasDraft);
    setIsEditingAlias(false);
  };

  if (isLoading && !data) {
    return (
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-40 bg-slate-200 rounded" />
          <div className="h-7 w-72 bg-slate-200 rounded" />
          <div className="pt-4 border-t border-slate-100 space-y-3">
            {[1, 2, 3, 4, 5].map((row) => (
              <div
                key={row}
                className="h-14 bg-slate-100 rounded-lg"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!data) {
    return null;
  }

  // Unlisted 5-digit bus stop code (ready for API connection)
  if (data.Services.length === 0 && !data.StopInfo) {
    return (
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="max-w-lg">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="font-mono font-semibold text-slate-700 tabular-nums">
              Stop {data.BusStopCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>Not in local preview directory</span>
          </div>
          <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-slate-900 text-balance">
            Bus Stop {data.BusStopCode} awaits live API data
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            This 5-digit Singapore bus stop code is valid for LTA DataMall lookup, but isn’t included in the 16-stop offline preview set. You can simulate arrivals for this stop now or review the API integration schema.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onLoadUnlistedDemo(data.BusStopCode)}
              className="px-4 py-2 bg-[#C8102E] hover:bg-[#A60D25] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Preview Simulated Arrivals
            </button>
            <button
              type="button"
              onClick={onOpenApiModal}
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-medium rounded-lg transition-colors cursor-pointer"
            >
              View API Integration Guide
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={`Bus arrivals for ${stopTitle}`}
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
    >
      {/* Stop Identity Header */}
      <div className="p-5 sm:p-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="font-mono font-semibold text-slate-800 tabular-nums">
                Stop {data.BusStopCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{stopRoad}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{data.Services.length} services</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  data.DataSource === 'live'
                    ? 'text-[#15803D]'
                    : 'text-slate-500'
                }
              >
                {data.DataSource === 'live'
                  ? 'Live LTA DataMall v3'
                  : 'Simulated preview'}
              </span>
              {data.IsDemoFallback && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B45309]">Unlisted stop</span>
                </>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-balance">
                {favouriteEntry?.alias ? favouriteEntry.alias : stopTitle}
              </h1>
              {favouriteEntry?.alias && (
                <span className="text-sm text-slate-500">
                  ({stopTitle})
                </span>
              )}
              {isFavourite && !isEditingAlias && (
                <button
                  type="button"
                  onClick={startEditAlias}
                  title="Edit custom stop nickname"
                  aria-label="Edit custom stop nickname"
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isEditingAlias && (
              <form onSubmit={saveAlias} className="mt-2.5 flex items-center gap-2 max-w-sm">
                <input
                  type="text"
                  value={aliasDraft}
                  onChange={(e) => setAliasDraft(e.target.value)}
                  placeholder="Custom label (e.g. Home, Office)"
                  maxLength={32}
                  autoFocus
                  className="flex-1 h-8 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#C8102E]"
                />
                <button
                  type="submit"
                  className="h-8 px-3 bg-slate-900 text-white text-xs font-medium rounded-md inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingAlias(false)}
                  className="h-8 px-2.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleFavourite}
              aria-pressed={isFavourite}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
                isFavourite
                  ? 'bg-[#C8102E]/8 text-[#C8102E] border-[#C8102E]/25 hover:bg-[#C8102E]/12'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Star
                className={`w-4 h-4 ${isFavourite ? 'fill-[#C8102E] text-[#C8102E]' : 'text-slate-400'}`}
              />
              <span>{isFavourite ? 'Saved' : 'Favourite'}</span>
            </button>

            <button
              type="button"
              onClick={onManualRefresh}
              disabled={isLoading}
              title="Refresh arrival times now"
              className="min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-slate-100 hover:bg-slate-200/80 text-slate-700 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{secondsUntilRefresh}s</span>
            </button>
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-52">
              <Search
                aria-hidden="true"
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={serviceQuery}
                onChange={(e) => setServiceQuery(e.target.value)}
                placeholder="Filter bus no. or dest..."
                aria-label="Filter services at this stop"
                className="w-full h-9 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-400"
              />
            </div>

            <div
              role="group"
              aria-label="Filter bus services"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Services
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('arriving')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterMode === 'arriving'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Arriving ≤5m
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('pinned')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterMode === 'pinned'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pinned ({pinnedSet.size})
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                Updated{' '}
                {new Date(data.FetchedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </span>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setSortMode('service')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  sortMode === 'service'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                By Service
              </button>
              <button
                type="button"
                onClick={() => setSortMode('soonest')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  sortMode === 'soonest'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Soonest
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Arrival Table */}
      {filteredServices.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <AlertCircle className="w-6 h-6 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-900">
            No matching bus services found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {filterMode === 'pinned'
              ? 'Pin your regular services using the pin icon on any row.'
              : 'Adjust your search filter or view all services at this stop.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setServiceQuery('');
              setFilterMode('all');
            }}
            className="mt-4 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Show All Services
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {/* Desktop Table Header */}
          <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-6 py-2.5 bg-slate-50/70 text-[11px] font-semibold text-slate-500 tracking-wide">
            <div className="col-span-4">Service & Destination</div>
            <div className="col-span-2 text-right">Next Bus</div>
            <div className="col-span-2 text-right">2nd Bus</div>
            <div className="col-span-2 text-right">3rd Bus</div>
            <div className="col-span-2 text-right">Pin</div>
          </div>

          {filteredServices.map((svc) => {
            const isPinned = pinnedSet.has(svc.ServiceNo);
            const nextBusType = BUS_TYPE_LABEL[svc.NextBus.Type];
            const isWab = svc.NextBus.Feature === 'WAB';

            return (
              <div
                key={svc.ServiceNo}
                className={`px-4 sm:px-6 py-3.5 transition-colors hover:bg-slate-50/80 ${
                  isPinned ? 'bg-slate-50/60' : ''
                }`}
              >
                {/* Desktop Row */}
                <div className="hidden sm:grid sm:grid-cols-12 items-center gap-4">
                  <div className="col-span-4 flex items-center gap-3.5 min-w-0">
                    <div className="font-mono text-base font-bold bg-slate-900 text-white px-2.5 py-1.5 rounded-lg min-w-[3.5rem] text-center tabular-nums shrink-0">
                      {svc.ServiceNo}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        To {svc.DestinationName}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{svc.Operator}</span>
                        <span aria-hidden="true">·</span>
                        <span>{nextBusType}</span>
                        {isWab && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className="inline-flex items-center gap-0.5 text-slate-600"
                              title="Wheelchair Accessible Bus"
                            >
                              <Accessibility className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>WAB</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="col-span-2">
                    <EtaCell bus={svc.NextBus} nowMs={nowMs} isPrimary />
                  </div>

                  <div className="col-span-2">
                    <EtaCell bus={svc.NextBus2} nowMs={nowMs} />
                  </div>

                  <div className="col-span-2">
                    <EtaCell bus={svc.NextBus3} nowMs={nowMs} />
                  </div>

                  <div className="col-span-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onTogglePinService(svc.ServiceNo)}
                      aria-pressed={isPinned}
                      aria-label={
                        isPinned
                          ? `Unpin service ${svc.ServiceNo}`
                          : `Pin service ${svc.ServiceNo} to top`
                      }
                      className={`min-h-[38px] min-w-[38px] px-2.5 rounded-lg inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors cursor-pointer ${
                        isPinned
                          ? 'bg-[#C8102E]/10 text-[#C8102E]'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Pin
                        className={`w-3.5 h-3.5 ${isPinned ? 'fill-[#C8102E]' : ''}`}
                      />
                      <span className="hidden lg:inline">
                        {isPinned ? 'Pinned' : 'Pin'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Mobile Touch-Optimized Row */}
                <div className="sm:hidden flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="font-mono text-base font-bold bg-slate-900 text-white px-2.5 py-1.5 rounded-lg min-w-[3.25rem] text-center tabular-nums shrink-0">
                        {svc.ServiceNo}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          To {svc.DestinationName}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <span>{svc.Operator}</span>
                          <span aria-hidden="true">·</span>
                          <span>{nextBusType}</span>
                          {isWab && (
                            <>
                              <span aria-hidden="true">·</span>
                              <Accessibility className="w-3.5 h-3.5 inline" aria-label="Wheelchair accessible" />
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTogglePinService(svc.ServiceNo)}
                      aria-pressed={isPinned}
                      aria-label={`Pin service ${svc.ServiceNo}`}
                      className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg cursor-pointer ${
                        isPinned
                          ? 'bg-[#C8102E]/10 text-[#C8102E]'
                          : 'text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      <Pin className={`w-4 h-4 ${isPinned ? 'fill-[#C8102E]' : ''}`} />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                    <div className="flex flex-col items-start">
                      <span className="text-[11px] text-slate-400 mb-0.5">Next</span>
                      <EtaCell bus={svc.NextBus} nowMs={nowMs} isPrimary align="left" />
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-[11px] text-slate-400 mb-0.5">2nd</span>
                      <EtaCell bus={svc.NextBus2} nowMs={nowMs} align="center" />
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-[11px] text-slate-400 mb-0.5">3rd</span>
                      <EtaCell bus={svc.NextBus3} nowMs={nowMs} align="right" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
