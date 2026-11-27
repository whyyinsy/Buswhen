import { X } from 'lucide-react';
import { useEffect } from 'react';

interface ApiSchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ApiSchemaModal({ isOpen, onClose }: ApiSchemaModalProps) {
  useEffect(() => {
    if (!isOpen) return;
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
            LTA DataMall API Integration Ready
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
          <p>
            This frontend uses TypeScript models matching Singapore’s{' '}
            <strong className="font-semibold text-slate-900">
              LTA DataMall Bus Arrival v2
            </strong>{' '}
            and{' '}
            <strong className="font-semibold text-slate-900">
              Bus Stops
            </strong>{' '}
            payloads. Currently, arrivals are simulated locally in{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              src/services/busApi.ts
            </code>
            .
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-900">
              1. Expected Backend Proxy Endpoint
            </div>
            <p className="text-xs text-slate-600">
              Because LTA DataMall requires an <code className="font-mono">AccountKey</code> header (and does not allow browser CORS directly), proxy requests through your backend route:
            </p>
            <pre className="p-3 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto">
{`GET /api/lta/bus-arrival?BusStopCode=09048
// Proxies to:
// https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=09048
// Header: AccountKey: process.env.LTA_ACCOUNT_KEY`}
            </pre>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-900">
              2. Field Mapping Already Wired in UI
            </div>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
              <li>
                <code className="font-mono text-slate-800">NextBus / NextBus2 / NextBus3</code>{' '}
                → ISO timestamps formatted live with 1-second tick countdowns
              </li>
              <li>
                <code className="font-mono text-slate-800">Load</code> (<code className="font-mono">SEA</code>, <code className="font-mono">SDA</code>, <code className="font-mono">LSD</code>) → Accessible crowd labels + icons
              </li>
              <li>
                <code className="font-mono text-slate-800">Type</code> (<code className="font-mono">SD</code>, <code className="font-mono">DD</code>, <code className="font-mono">BD</code>) & <code className="font-mono text-slate-800">Feature</code> (<code className="font-mono">WAB</code>) → Vehicle deck & wheelchair indicators
              </li>
              <li>
                <code className="font-mono text-slate-800">Operator</code> (<code className="font-mono">SBST</code>, <code className="font-mono">SMRT</code>, <code className="font-mono">TTS</code>, <code className="font-mono">GAS</code>) → Displayed per service
              </li>
            </ul>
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
