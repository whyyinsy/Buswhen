import { CheckCircle2, RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchApiHealth } from '../services/busApi';
import { HealthStatus } from '../types/bus';

interface ApiSchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiSchemaModal({ isOpen, onClose }: ApiSchemaModalProps) {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [checking, setChecking] = useState(false);

  const runHealthCheck = async () => {
    setChecking(true);
    try {
      const result = await fetchApiHealth();
      setHealth(result);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    void runHealthCheck();

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="api-modal-title" className="font-display text-lg font-bold text-slate-900">
            LTA DataMall v3 Serverless Connection
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-slate-600 leading-relaxed max-h-[75vh] overflow-y-auto">
          {/* Live Health Check Row */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Serverless Endpoint Status (<code className="font-mono">/api/health</code>)
              </div>
              <div className="mt-1 text-xs text-slate-600 flex items-center gap-1.5">
                {checking ? (
                  <span>Checking serverless endpoint...</span>
                ) : health?.ok ? (
                  <>
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${
                        health.ltaConfigured ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    />
                    <span>
                      {health.ltaConfigured
                        ? 'Connected — LTA_ACCOUNT_KEY detected on server'
                        : 'Endpoint reachable — awaiting LTA_ACCOUNT_KEY in Secrets / .env'}
                    </span>
                  </>
                ) : (
                  <span className="text-[#B91C1C]">
                    Unable to reach /api/health
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void runHealthCheck()}
              disabled={checking}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>Re-check</span>
            </button>
          </div>

          <p>
            The serverless endpoints in{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              /api/health.ts
            </code>{' '}
            and{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              /api/busarrivals.ts
            </code>{' '}
            forward validated requests to LTA DataMall v3 using your server-side{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              LTA_ACCOUNT_KEY
            </code>{' '}
            environment variable.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-900">
              Endpoints & Required Secret
            </div>
            <pre className="p-3 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto">
{`GET /api/health
GET /api/busarrivals?BusStopCode=04121
GET /api/busarrivals?BusStopCode=04121&ServiceNo=7

# Server-side environment variable (do not expose in client):
LTA_ACCOUNT_KEY=your_datamall_account_key`}
            </pre>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-900">
              Refresh Cadence
            </div>
            <p className="text-xs text-slate-600">
              LTA DataMall v3 updates bus positions and arrival timings every 20 seconds. SG BusNow automatically refreshes the active stop every 20 seconds and counts down live every second.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
