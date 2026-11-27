import { useCallback, useEffect, useState } from 'react';
import { BusStop, FavouriteStop } from '../types/bus';

const FAVOURITES_STORAGE_KEY = 'sg_busnow_favourites_v1';
const RECENT_STORAGE_KEY = 'sg_busnow_recent_v1';

const DEFAULT_FAVOURITES: FavouriteStop[] = [
  {
    busStopCode: '09048',
    description: 'Orchard Stn / Tang Plaza',
    roadName: 'Orchard Rd',
    alias: 'Orchard Commute',
    pinnedServices: ['190', '36'],
    addedAt: 1700000001000,
  },
  {
    busStopCode: '14141',
    description: 'VivoCity / HarbourFront',
    roadName: 'Telok Blangah Rd',
    alias: 'HarbourFront',
    pinnedServices: ['97'],
    addedAt: 1700000002000,
  },
  {
    busStopCode: '01012',
    description: 'Hotel Grand Pacific / Bugis',
    roadName: 'Victoria St',
    pinnedServices: [],
    addedAt: 1700000003000,
  },
];

export interface RecentStopEntry {
  busStopCode: string;
  description: string;
  roadName: string;
  visitedAt: number;
}

export function useFavourites() {
  const [favourites, setFavourites] = useState<FavouriteStop[]>(() => {
    try {
      const raw = localStorage.getItem(FAVOURITES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to defaults if storage unavailable
    }
    return DEFAULT_FAVOURITES;
  });

  const [recentStops, setRecentStops] = useState<RecentStopEntry[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [
      {
        busStopCode: '09048',
        description: 'Orchard Stn / Tang Plaza',
        roadName: 'Orchard Rd',
        visitedAt: Date.now() - 180_000,
      },
      {
        busStopCode: '75009',
        description: 'Tampines Int',
        roadName: 'Tampines Ctrl 1',
        visitedAt: Date.now() - 420_000,
      },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favourites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favourites]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentStops));
    } catch {
      // Ignore storage quota errors
    }
  }, [recentStops]);

  const isFavourite = useCallback(
    (busStopCode: string) => favourites.some((f) => f.busStopCode === busStopCode),
    [favourites]
  );

  const getFavourite = useCallback(
    (busStopCode: string) => favourites.find((f) => f.busStopCode === busStopCode),
    [favourites]
  );

  const toggleFavourite = useCallback(
    (stop: Pick<BusStop, 'BusStopCode' | 'Description' | 'RoadName'> | { BusStopCode: string; Description: string; RoadName: string }) => {
      setFavourites((prev) => {
        const exists = prev.some((f) => f.busStopCode === stop.BusStopCode);
        if (exists) {
          return prev.filter((f) => f.busStopCode !== stop.BusStopCode);
        }
        return [
          {
            busStopCode: stop.BusStopCode,
            description: stop.Description,
            roadName: stop.RoadName,
            pinnedServices: [],
            addedAt: Date.now(),
          },
          ...prev,
        ];
      });
    },
    []
  );

  const removeFavourite = useCallback((busStopCode: string) => {
    setFavourites((prev) => prev.filter((f) => f.busStopCode !== busStopCode));
  }, []);

  const updateAlias = useCallback((busStopCode: string, alias: string) => {
    const cleanAlias = alias.trim();
    setFavourites((prev) =>
      prev.map((f) =>
        f.busStopCode === busStopCode
          ? { ...f, alias: cleanAlias || undefined }
          : f
      )
    );
  }, []);

  const togglePinnedService = useCallback(
    (
      busStopCode: string,
      serviceNo: string,
      stopMeta?: { description: string; roadName: string }
    ) => {
      setFavourites((prev) => {
        const existing = prev.find((f) => f.busStopCode === busStopCode);
        if (!existing) {
          // Auto-favourite stop when user pins a service if metadata available
          return [
            {
              busStopCode,
              description: stopMeta?.description ?? `Bus Stop ${busStopCode}`,
              roadName: stopMeta?.roadName ?? 'Singapore',
              pinnedServices: [serviceNo],
              addedAt: Date.now(),
            },
            ...prev,
          ];
        }
        const isPinned = existing.pinnedServices.includes(serviceNo);
        return prev.map((f) =>
          f.busStopCode === busStopCode
            ? {
                ...f,
                pinnedServices: isPinned
                  ? f.pinnedServices.filter((s) => s !== serviceNo)
                  : [...f.pinnedServices, serviceNo],
              }
            : f
        );
      });
    },
    []
  );

  const recordRecentStop = useCallback(
    (entry: { busStopCode: string; description: string; roadName: string }) => {
      setRecentStops((prev) => {
        const filtered = prev.filter((item) => item.busStopCode !== entry.busStopCode);
        return [
          {
            busStopCode: entry.busStopCode,
            description: entry.description,
            roadName: entry.roadName,
            visitedAt: Date.now(),
          },
          ...filtered,
        ].slice(0, 6);
      });
    },
    []
  );

  return {
    favourites,
    recentStops,
    isFavourite,
    getFavourite,
    toggleFavourite,
    removeFavourite,
    updateAlias,
    togglePinnedService,
    recordRecentStop,
  };
}
