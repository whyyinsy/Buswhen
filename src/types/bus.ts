export type BusOperator = 'SBST' | 'SMRT' | 'TTS' | 'GAS';

/**
 * LTA DataMall Load Codes:
 * SEA = Seats Available
 * SDA = Standing Available
 * LSD = Limited Standing
 */
export type BusLoad = 'SEA' | 'SDA' | 'LSD';

/**
 * LTA DataMall Vehicle Types:
 * SD = Single Deck
 * DD = Double Deck
 * BD = Bendy
 */
export type BusType = 'SD' | 'DD' | 'BD';

export interface NextBusInfo {
  OriginCode: string;
  DestinationCode: string;
  EstimatedArrival: string; // ISO 8601 timestamp
  Latitude: string;
  Longitude: string;
  VisitNumber: string;
  Load: BusLoad;
  Feature: 'WAB' | '';
  Type: BusType;
}

export interface ServiceArrival {
  ServiceNo: string;
  Operator: BusOperator;
  DestinationName: string;
  NextBus: NextBusInfo;
  NextBus2: NextBusInfo | null;
  NextBus3: NextBusInfo | null;
}

export interface BusStop {
  BusStopCode: string;
  RoadName: string;
  Description: string;
  Area: 'Central & Orchard' | 'Marina & Bugis' | 'West & HarbourFront' | 'East & Heartland' | 'North & Central';
  Latitude: number;
  Longitude: number;
  Services: Array<{
    ServiceNo: string;
    Operator: BusOperator;
    DestinationName: string;
    TypicalHeadwayMins: number;
  }>;
}

export interface BusArrivalResponse {
  BusStopCode: string;
  StopInfo: BusStop | null;
  Services: ServiceArrival[];
  FetchedAt: string;
  DataSource: 'live' | 'simulated';
  ApiNotice?: string;
  IsDemoFallback?: boolean;
}

export interface HealthStatus {
  ok: boolean;
  service: string;
  endpoint: string;
  ltaConfigured: boolean;
  refreshIntervalSeconds: number;
  timestamp: string;
}

export interface FavouriteStop {
  busStopCode: string;
  description: string;
  roadName: string;
  alias?: string;
  pinnedServices: string[];
  addedAt: number;
}
