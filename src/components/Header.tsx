import { RefreshCw } from 'lucide-react';

export type ActiveTab = 'arrivals' | 'favourites' | 'directory';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenApiModal: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function Header({
  activeTab,
  onSelectTab,
  onOpenApiModal,
  onRefresh,
  isRefreshing,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('arrivals')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] rounded"
        >
          SG BusNow
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onSelectTab('arrivals')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
              activeTab === 'arrivals'
                ? 'text-slate-900 border-[#C8102E]'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Arrivals
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('favourites')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
              activeTab === 'favourites'
                ? 'text-slate-900 border-[#C8102E]'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Favourites
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('directory')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
              activeTab === 'directory'
                ? 'text-slate-900 border-[#C8102E]'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Stop Directory
          </button>
          <button
            type="button"
            onClick={onOpenApiModal}
            className="py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 border-transparent hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E]"
          >
            API Setup
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#C8102E] hover:bg-[#A60D25] disabled:opacity-70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C8102E]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Times</span>
          </button>
        </div>
      </div>
    </header>
  );
}
