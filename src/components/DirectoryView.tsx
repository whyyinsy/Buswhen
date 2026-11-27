import { ArrowRight, MapPin, Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getAllBusStops } from '../services/busApi';
import { BusStop } from '../types/bus';

interface DirectoryViewProps {
  activeStopCode: string;
  isFavourite: (code: string) => boolean;
  onSelectStop: (busStopCode: string) => void;
  onToggleFavourite: (stop: BusStop) => void;
}

const AREAS = [
  'All Areas',
  'Central & Orchard',
  'Marina & Bugis',
  'West & HarbourFront',
  'East & Heartland',
  'North & Central',
] as const;

export function DirectoryView({
  activeStopCode,
  isFavourite,
  onSelectStop,
  onToggleFavourite,
}: DirectoryViewProps) {
  const [areaFilter, setAreaFilter] = useState<(typeof AREAS)[number]>('All Areas');
  const [textFilter, setTextFilter] = useState('');

  const allStops = useMemo(() => getAllBusStops(), []);

  const filteredStops = useMemo(() => {
    const q = textFilter.trim().toLowerCase();
    return allStops.filter((stop) => {
      if (areaFilter !== 'All Areas' && stop.Area !== areaFilter) {
        return false;
      }
      if (!q) return true;
      return (
        stop.BusStopCode.includes(q) ||
        stop.Description.toLowerCase().includes(q) ||
        stop.RoadName.toLowerCase().includes(q) ||
        stop.Services.some((s) => s.ServiceNo.toLowerCase().includes(q))
      );
    });
  }, [allStops, areaFilter, textFilter]);

  return (
    <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Singapore Bus Stop Directory
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Major MRT interchanges and key city stops with preloaded route metadata.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={textFilter}
              onChange={(e) => setTextFilter(e.target.value)}
              placeholder="Filter code, road, or bus no..."
              aria-label="Filter stop directory"
              className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-slate-400"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1">
          {AREAS.map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setAreaFilter(area)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                areaFilter === area
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {filteredStops.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            No stops found matching "{textFilter}".
          </div>
        ) : (
          filteredStops.map((stop) => {
            const starred = isFavourite(stop.BusStopCode);
            const isCurrent = stop.BusStopCode === activeStopCode;
            return (
              <div
                key={stop.BusStopCode}
                className={`px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors ${
                  isCurrent ? 'bg-[#C8102E]/4' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-bold text-slate-800 tabular-nums">
                      {stop.BusStopCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{stop.RoadName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{stop.Area}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="text-sm font-semibold text-slate-900">
                      {stop.Description}
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs text-slate-600 font-mono tabular-nums">
                    Services: {stop.Services.map((s) => s.ServiceNo).join(' · ')}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavourite(stop)}
                    aria-pressed={starred}
                    aria-label={
                      starred
                        ? `Remove ${stop.Description} from favourites`
                        : `Save ${stop.Description} to favourites`
                    }
                    className={`min-h-[40px] min-w-[40px] px-3 rounded-lg border inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      starred
                        ? 'border-[#C8102E]/25 bg-[#C8102E]/8 text-[#C8102E]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${starred ? 'fill-[#C8102E]' : ''}`}
                    />
                    <span>{starred ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectStop(stop.BusStopCode)}
                    className="min-h-[40px] px-3.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>View Arrivals</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
