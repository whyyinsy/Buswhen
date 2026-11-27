import { Clock, MapPin, Star, Trash2 } from 'lucide-react';
import { RecentStopEntry } from '../hooks/useFavourites';
import { FavouriteStop } from '../types/bus';

interface FavouritesPanelProps {
  favourites: FavouriteStop[];
  recentStops: RecentStopEntry[];
  activeStopCode: string;
  onSelectStop: (busStopCode: string) => void;
  onRemoveFavourite: (busStopCode: string) => void;
  onBrowseDirectory: () => void;
}

export function FavouritesPanel({
  favourites,
  recentStops,
  activeStopCode,
  onSelectStop,
  onRemoveFavourite,
  onBrowseDirectory,
}: FavouritesPanelProps) {
  return (
    <aside className="space-y-6">
      {/* Saved Favourites */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-[#C8102E] fill-[#C8102E]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-slate-900">
              Saved Favourites
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {favourites.length} stops
          </span>
        </div>

        {favourites.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-sm font-medium text-slate-800">
              No saved bus stops yet
            </p>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Star any bus stop on the arrival board for one-tap access during your commute.
            </p>
            <button
              type="button"
              onClick={onBrowseDirectory}
              className="mt-4 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Browse SG Stops
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {favourites.map((fav) => {
              const isSelected = fav.busStopCode === activeStopCode;
              return (
                <div
                  key={fav.busStopCode}
                  className={`group flex items-center justify-between gap-2 px-4 py-3 transition-colors ${
                    isSelected ? 'bg-[#C8102E]/5' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectStop(fav.busStopCode)}
                    className="flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] rounded"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-xs font-bold tabular-nums px-1.5 py-0.5 rounded ${
                          isSelected
                            ? 'bg-[#C8102E] text-white'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {fav.busStopCode}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {fav.alias ?? fav.description}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 truncate">
                      {fav.alias ? `${fav.description} · ` : ''}
                      {fav.roadName}
                      {fav.pinnedServices.length > 0 && (
                        <span>
                          {' '}
                          · Pinned {fav.pinnedServices.join(', ')}
                        </span>
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveFavourite(fav.busStopCode)}
                    aria-label={`Remove ${fav.alias ?? fav.description} from favourites`}
                    title="Remove favourite"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-[#B91C1C] hover:bg-red-50 rounded-lg transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Lookups */}
      {recentStops.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-slate-900">
              Recent Stops
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {recentStops.map((entry) => {
              const isSelected = entry.busStopCode === activeStopCode;
              return (
                <button
                  key={entry.busStopCode}
                  type="button"
                  onClick={() => onSelectStop(entry.busStopCode)}
                  className={`w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected ? 'bg-slate-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">
                        {entry.description}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {entry.roadName}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-medium text-slate-600 tabular-nums shrink-0">
                    {entry.busStopCode}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
}
