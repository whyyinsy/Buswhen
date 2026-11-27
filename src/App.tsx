import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiSchemaModal } from './components/ApiSchemaModal';
import { ArrivalBoard } from './components/ArrivalBoard';
import { DirectoryView } from './components/DirectoryView';
import { FavouritesPanel } from './components/FavouritesPanel';
import { ActiveTab, Header } from './components/Header';
import { StopSearchBar } from './components/StopSearchBar';
import { useFavourites } from './hooks/useFavourites';
import { fetchBusArrivals } from './services/busApi';
import { BusArrivalResponse } from './types/bus';

const REFRESH_INTERVAL_SEC = 15;

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('arrivals');
  const [activeStopCode, setActiveStopCode] = useState<string>('09048');
  const [arrivalData, setArrivalData] = useState<BusArrivalResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(
    REFRESH_INTERVAL_SEC
  );
  const [allowUnlistedDemo, setAllowUnlistedDemo] = useState<boolean>(false);
  const [isApiModalOpen, setIsApiModalOpen] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const {
    favourites,
    recentStops,
    isFavourite,
    getFavourite,
    toggleFavourite,
    removeFavourite,
    updateAlias,
    togglePinnedService,
    recordRecentStop,
  } = useFavourites();

  const loadStopArrivals = useCallback(
    async (
      code: string,
      options?: { allowUnlisted?: boolean; recordHistory?: boolean }
    ) => {
      setIsLoading(true);
      try {
        const res = await fetchBusArrivals(code, {
          allowUnlistedDemo: options?.allowUnlisted ?? allowUnlistedDemo,
        });
        setArrivalData(res);
        setSecondsUntilRefresh(REFRESH_INTERVAL_SEC);
        setNowMs(Date.now());

        if (options?.recordHistory && res.StopInfo) {
          recordRecentStop({
            busStopCode: res.StopInfo.BusStopCode,
            description: res.StopInfo.Description,
            roadName: res.StopInfo.RoadName,
          });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [allowUnlistedDemo, recordRecentStop]
  );

  // Initial load & stop change
  useEffect(() => {
    void loadStopArrivals(activeStopCode, { recordHistory: true });
  }, [activeStopCode]); // eslint-disable-line react-hooks/exhaustive-deps

  // 1-second live countdown & 15-second auto-refresh
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
      setSecondsUntilRefresh((prev) => {
        if (prev <= 1) {
          void loadStopArrivals(activeStopCode);
          return REFRESH_INTERVAL_SEC;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeStopCode, loadStopArrivals]);

  const handleSelectStop = useCallback((code: string) => {
    setAllowUnlistedDemo(false);
    setActiveStopCode(code);
    setActiveTab('arrivals');
  }, []);

  const handleLoadUnlistedDemo = useCallback(
    (code: string) => {
      setAllowUnlistedDemo(true);
      void loadStopArrivals(code, { allowUnlisted: true });
    },
    [loadStopArrivals]
  );

  const handleManualRefresh = useCallback(() => {
    void loadStopArrivals(activeStopCode);
  }, [activeStopCode, loadStopArrivals]);

  const activeFav = getFavourite(activeStopCode);

  const handleToggleCurrentFavourite = () => {
    if (!arrivalData) return;
    toggleFavourite({
      BusStopCode: arrivalData.BusStopCode,
      Description:
        arrivalData.StopInfo?.Description ?? `Bus Stop ${arrivalData.BusStopCode}`,
      RoadName: arrivalData.StopInfo?.RoadName ?? 'Singapore',
    });
  };

  const handleTogglePinService = (serviceNo: string) => {
    togglePinnedService(activeStopCode, serviceNo, {
      description:
        arrivalData?.StopInfo?.Description ?? `Bus Stop ${activeStopCode}`,
      roadName: arrivalData?.StopInfo?.RoadName ?? 'Singapore',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenApiModal={() => setIsApiModalOpen(true)}
        onRefresh={handleManualRefresh}
        isRefreshing={isLoading}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Top Search & Mobile View Switch */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Singapore Public Bus Arrivals · Frontend Preview
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Check live bus stop timings
              </h2>
            </div>

            {/* Mobile Segmented Navigation */}
            <div className="flex md:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setActiveTab('arrivals')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTab === 'arrivals'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Arrivals
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('favourites')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTab === 'favourites'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Favourites ({favourites.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeTab === 'directory'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600'
                }`}
              >
                Directory
              </button>
            </div>
          </div>

          <StopSearchBar
            activeStopCode={activeStopCode}
            onSelectStop={handleSelectStop}
            inputRef={searchInputRef}
          />
        </div>

        {/* Desktop 2-Column Workspace / Mobile Tab Views */}
        {activeTab === 'directory' ? (
          <DirectoryView
            activeStopCode={activeStopCode}
            isFavourite={isFavourite}
            onSelectStop={handleSelectStop}
            onToggleFavourite={toggleFavourite}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar: Favourites & Recent Stops (always visible on lg+, dedicated tab on mobile) */}
            <div
              className={`lg:col-span-4 ${
                activeTab === 'favourites' ? 'block' : 'hidden lg:block'
              }`}
            >
              <FavouritesPanel
                favourites={favourites}
                recentStops={recentStops}
                activeStopCode={activeStopCode}
                onSelectStop={handleSelectStop}
                onRemoveFavourite={removeFavourite}
                onBrowseDirectory={() => setActiveTab('directory')}
              />
            </div>

            {/* Primary Viewport: Real-Time Arrival Board */}
            <div
              className={`lg:col-span-8 ${
                activeTab === 'arrivals' ? 'block' : 'hidden lg:block'
              }`}
            >
              <ArrivalBoard
                data={arrivalData}
                isLoading={isLoading}
                nowMs={nowMs}
                secondsUntilRefresh={secondsUntilRefresh}
                isFavourite={isFavourite(activeStopCode)}
                favouriteEntry={activeFav}
                onToggleFavourite={handleToggleCurrentFavourite}
                onUpdateAlias={(alias) => updateAlias(activeStopCode, alias)}
                onTogglePinService={handleTogglePinService}
                onManualRefresh={handleManualRefresh}
                onLoadUnlistedDemo={handleLoadUnlistedDemo}
                onOpenApiModal={() => setIsApiModalOpen(true)}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            SG BusNow · Singapore Bus Arrival Tracker (Simulated data until LTA DataMall API is connected)
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Stop Directory
            </button>
            <button
              type="button"
              onClick={() => setIsApiModalOpen(true)}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              LTA API Integration Guide
            </button>
          </div>
        </div>
      </footer>

      <ApiSchemaModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
      />
    </div>
  );
}
