import { SG_BUS_STOPS } from '../data/sgBusData';
import {
  BusArrivalResponse,
  BusLoad,
  BusOperator,
  BusStop,
  BusType,
  HealthStatus,
  NextBusInfo,
  ServiceArrival,
} from '../types/bus';

interface LtaNextBusRaw {
  OriginCode?: string;
  DestinationCode?: string;
  EstimatedArrival?: string;
  Latitude?: string;
  Longitude?: string;
  VisitNumber?: string;
  Load?: string;
  Feature?: string;
  Type?: string;
}

interface LtaServiceRaw {
  ServiceNo: string;
  Operator?: string;
  NextBus?: LtaNextBusRaw;
  NextBus2?: LtaNextBusRaw;
  NextBus3?: LtaNextBusRaw;
}

interface LtaBusArrivalRaw {
  BusStopCode: string;
  Services?: LtaServiceRaw[];
}

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) + 17;
}

function normalizeOperator(op?: string): BusOperator {
  if (op === 'SBST' || op === 'SMRT' || op === 'TTS' || op === 'GAS') {
    return op;
  }
  return 'SBST';
}

function normalizeLoad(load?: string): BusLoad {
  if (load === 'SEA' || load === 'SDA' || load === 'LSD') {
    return load;
  }
  return 'SEA';
}

function normalizeType(type?: string): BusType {
  if (type === 'SD' || type === 'DD' || type === 'BD') {
    return type;
  }
  return 'SD';
}

function normalizeNextBus(raw?: LtaNextBusRaw): NextBusInfo | null {
  if (!raw || !raw.EstimatedArrival) {
    return null;
  }

  return {
    OriginCode: raw.OriginCode ?? '',
    DestinationCode: raw.DestinationCode ?? '',
    EstimatedArrival: raw.EstimatedArrival,
    Latitude: raw.Latitude ?? '',
    Longitude: raw.Longitude ?? '',
    VisitNumber: raw.VisitNumber ?? '1',
    Load: normalizeLoad(raw.Load),
    Feature: raw.Feature === 'WAB' ? 'WAB' : '',
    Type: normalizeType(raw.Type),
  };
}

function resolveDestinationName(
  stopInfo: BusStop | null,
  serviceNo: string,
  destinationCode?: string
): string {
  const fromStop = stopInfo?.Services.find((s) => s.ServiceNo === serviceNo);
  if (fromStop) return fromStop.DestinationName;

  if (destinationCode) {
    const destStop = SG_BUS_STOPS.find((s) => s.BusStopCode === destinationCode);
    if (destStop) return destStop.Description;

    for (const stop of SG_BUS_STOPS) {
      const match = stop.Services.find((s) => s.ServiceNo === serviceNo);
      if (match) return match.DestinationName;
    }

    return `Terminus ${destinationCode}`;
  }

  return 'Terminus';
}

function buildNextBus(
  stopCode: string,
  offsetMinutes: number,
  rand: () => number,
  nowMs: number,
  destinationName: string
): NextBusInfo {
  const arrivalMs = nowMs + offsetMinutes * 60_000 + Math.floor(rand() * 35_000);
  const loadRoll = rand();
  const load: BusLoad =
    offsetMinutes <= 1
      ? loadRoll < 0.45
        ? 'SDA'
        : loadRoll < 0.78
        ? 'SEA'
        : 'LSD'
      : loadRoll < 0.68
      ? 'SEA'
      : loadRoll < 0.92
      ? 'SDA'
      : 'LSD';

  const typeRoll = rand();
  const type: BusType = typeRoll < 0.56 ? 'DD' : typeRoll < 0.9 ? 'SD' : 'BD';

  return {
    OriginCode: stopCode,
    DestinationCode: destinationName.slice(0, 5).toUpperCase(),
    EstimatedArrival: new Date(arrivalMs).toISOString(),
    Latitude: '1.3048',
    Longitude: '103.8323',
    VisitNumber: '1',
    Load: load,
    Feature: rand() > 0.08 ? 'WAB' : '',
    Type: type,
  };
}

function generateServicesForStop(
  busStopCode: string,
  stopInfo: BusStop | null,
  nowMs: number
): ServiceArrival[] {
  const timeBucket = Math.floor(nowMs / 60_000);
  const servicesList = stopInfo
    ? stopInfo.Services
    : [
        { ServiceNo: '36', Operator: 'GAS' as BusOperator, DestinationName: 'Changi Airport PTB2', TypicalHeadwayMins: 9 },
        { ServiceNo: '65', Operator: 'SBST' as BusOperator, DestinationName: 'Tampines Int', TypicalHeadwayMins: 7 },
        { ServiceNo: '147', Operator: 'SBST' as BusOperator, DestinationName: 'Clementi Int', TypicalHeadwayMins: 6 },
        { ServiceNo: '190', Operator: 'SMRT' as BusOperator, DestinationName: 'Choa Chu Kang Int', TypicalHeadwayMins: 5 },
        { ServiceNo: '857', Operator: 'TTS' as BusOperator, DestinationName: 'Yishun Int', TypicalHeadwayMins: 11 },
      ];

  return servicesList.map((svc, idx) => {
    const seed = hashString(`${busStopCode}-${svc.ServiceNo}-${idx}`) + timeBucket * 7;
    const rand = seededRandom(seed);

    const headway = svc.TypicalHeadwayMins;
    const baseFirst = Math.floor(rand() * (headway + 2));
    const firstMin = baseFirst === 0 && rand() > 0.45 ? 0 : Math.max(0, baseFirst);
    const secondMin = firstMin + Math.max(4, headway + Math.floor(rand() * 4) - 1);
    const thirdMin = secondMin + Math.max(5, headway + Math.floor(rand() * 5) - 1);

    return {
      ServiceNo: svc.ServiceNo,
      Operator: svc.Operator,
      DestinationName: svc.DestinationName,
      NextBus: buildNextBus(busStopCode, firstMin, rand, nowMs, svc.DestinationName),
      NextBus2: buildNextBus(busStopCode, secondMin, rand, nowMs, svc.DestinationName),
      NextBus3:
        rand() > 0.12
          ? buildNextBus(busStopCode, thirdMin, rand, nowMs, svc.DestinationName)
          : null,
    };
  });
}

export function getAllBusStops(): BusStop[] {
  return SG_BUS_STOPS;
}

export function getBusStopByCode(code: string): BusStop | undefined {
  const normalized = code.trim();
  return SG_BUS_STOPS.find((stop) => stop.BusStopCode === normalized);
}

export function searchBusStops(query: string): BusStop[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return SG_BUS_STOPS.slice(0, 6);

  return SG_BUS_STOPS.filter(
    (stop) =>
      stop.BusStopCode.includes(trimmed) ||
      stop.Description.toLowerCase().includes(trimmed) ||
      stop.RoadName.toLowerCase().includes(trimmed) ||
      stop.Services.some((s) => s.ServiceNo.toLowerCase() === trimmed)
  ).slice(0, 8);
}

export async function fetchApiHealth(): Promise<HealthStatus | null> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as HealthStatus;
  } catch {
    return null;
  }
}

export async function fetchBusArrivals(
  busStopCode: string,
  options?: { allowUnlistedDemo?: boolean; serviceNo?: string }
): Promise<BusArrivalResponse> {
  const cleanCode = busStopCode.trim();
  const stopInfo = getBusStopByCode(cleanCode) ?? null;

  try {
    const endpoint = new URL('/api/busarrivals', window.location.origin);
    endpoint.searchParams.set('BusStopCode', cleanCode);
    if (options?.serviceNo) {
      endpoint.searchParams.set('ServiceNo', options.serviceNo.trim());
    }

    const res = await fetch(endpoint.toString(), {
      method: 'GET',
      cache: 'no-store',
    });

    if (res.ok) {
      const raw = (await res.json()) as LtaBusArrivalRaw;
      const nowMs = Date.now();
      const normalizedServices: ServiceArrival[] = (raw.Services ?? [])
        .map((svc) => {
          const next1 = normalizeNextBus(svc.NextBus);
          if (!next1) return null;
          return {
            ServiceNo: svc.ServiceNo,
            Operator: normalizeOperator(svc.Operator),
            DestinationName: resolveDestinationName(
              stopInfo,
              svc.ServiceNo,
              next1.DestinationCode
            ),
            NextBus: next1,
            NextBus2: normalizeNextBus(svc.NextBus2),
            NextBus3: normalizeNextBus(svc.NextBus3),
          };
        })
        .filter((item): item is ServiceArrival => item !== null);

      return {
        BusStopCode: raw.BusStopCode || cleanCode,
        StopInfo: stopInfo,
        Services: normalizedServices,
        FetchedAt: new Date(nowMs).toISOString(),
        DataSource: 'live',
        IsDemoFallback: false,
      };
    }

    // Parse backend error code (e.g. MISSING_ACCOUNT_KEY -> simulated preview)
    const errBody = (await res.json().catch(() => null)) as {
      error?: string;
      code?: string;
    } | null;

    const nowMs = Date.now();
    const isMissingKey = errBody?.code === 'MISSING_ACCOUNT_KEY';

    if (!stopInfo && !options?.allowUnlistedDemo) {
      return {
        BusStopCode: cleanCode,
        StopInfo: null,
        Services: [],
        FetchedAt: new Date(nowMs).toISOString(),
        DataSource: 'simulated',
        ApiNotice: isMissingKey
          ? 'LTA_ACCOUNT_KEY not set — showing simulated preview mode.'
          : errBody?.error ?? 'Unable to fetch live LTA arrivals.',
        IsDemoFallback: false,
      };
    }

    return {
      BusStopCode: cleanCode,
      StopInfo: stopInfo,
      Services: generateServicesForStop(cleanCode, stopInfo, nowMs),
      FetchedAt: new Date(nowMs).toISOString(),
      DataSource: 'simulated',
      ApiNotice: isMissingKey
        ? 'LTA_ACCOUNT_KEY not set — showing simulated preview timings.'
        : errBody?.error ?? 'Showing simulated fallback timings.',
      IsDemoFallback: !stopInfo,
    };
  } catch {
    const nowMs = Date.now();
    if (!stopInfo && !options?.allowUnlistedDemo) {
      return {
        BusStopCode: cleanCode,
        StopInfo: null,
        Services: [],
        FetchedAt: new Date(nowMs).toISOString(),
        DataSource: 'simulated',
        ApiNotice: 'Serverless API unreachable — preview mode active.',
        IsDemoFallback: false,
      };
    }

    return {
      BusStopCode: cleanCode,
      StopInfo: stopInfo,
      Services: generateServicesForStop(cleanCode, stopInfo, nowMs),
      FetchedAt: new Date(nowMs).toISOString(),
      DataSource: 'simulated',
      ApiNotice: 'Serverless API unreachable — showing simulated timings.',
      IsDemoFallback: !stopInfo,
    };
  }
}

export interface FormattedEta {
  minutes: number;
  label: string;
  isArriving: boolean;
  clockTime: string;
}

export function formatArrivalEta(isoString: string | null | undefined, nowMs: number): FormattedEta {
  if (!isoString) {
    return { minutes: 999, label: '—', isArriving: false, clockTime: '--:--' };
  }

  const targetMs = new Date(isoString).getTime();
  if (Number.isNaN(targetMs)) {
    return { minutes: 999, label: '—', isArriving: false, clockTime: '--:--' };
  }

  const diffSeconds = Math.floor((targetMs - nowMs) / 1000);
  const minutes = Math.max(0, Math.floor(diffSeconds / 60));
  const isArriving = diffSeconds < 60;

  const dateObj = new Date(targetMs);
  const hours = String(dateObj.getHours()).padStart(2, '0');
  const mins = String(dateObj.getMinutes()).padStart(2, '0');

  return {
    minutes,
    label: isArriving ? 'Arr' : `${minutes}m`,
    isArriving,
    clockTime: `${hours}:${mins}`,
  };
}

export function compareServiceNumbers(a: string, b: string): number {
  const numA = parseInt(a.replace(/\D/g, ''), 10) || 0;
  const numB = parseInt(b.replace(/\D/g, ''), 10) || 0;
  if (numA !== numB) return numA - numB;
  return a.localeCompare(b);
}
