export interface RateCard {
  orderType: 'B2B' | 'B2C';
  baseWeight: number;
  baseRate: number;
  additionalWeightRate: number;
  interZoneMultiplier: number;
  codSurcharge: number;
}

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'CUSTOMER' | 'AGENT';
  agentStatus?: string;
  currentZoneId?: string;
  latitude?: number;
  longitude?: number;
}

export interface Zone {
  id: string;
  name: string;
  pincodes: string[];
}
export interface Agent extends CurrentUser {
  currentZone?: Zone | null;
}
export interface Parcel {
  length: number;
  width: number;
  height: number;
  actualWeight: number;
  pickupPincode: string;
  dropPincode: string;
  paymentType: 'COD' | 'PREPAID';
  orderType: 'B2B' | 'B2C';
}
export interface Quote {
  volumetricWeight: number;
  chargeableWeight: number;
  pickupZoneName: string;
  dropZoneName: string;
  baseCharge: number;
  weightCharge: number;
  codSurcharge: number;
  totalCharge: number;
  zoneMultiplierApplied: number;
}
export interface Shipment extends Parcel {
  id: string;
  createdAt: string;
  trackingNumber: string;
  status: string;
  pickupAddress: string;
  dropAddress: string;
  pickupZoneId: string;
  dropZoneId: string;
  pickupZone: Zone;
  dropZone: Zone;
  customer: Pick<CurrentUser, 'name' | 'email'>;
  agent?: Pick<Agent, 'name' | 'email' | 'latitude' | 'longitude'> | null;
  totalCharge: number;
  chargeableWeight: number;
  failedReason?: string;
}
export interface Detail extends Shipment {
  trackingHistory: Array<{
    id: string;
    status: string;
    timestamp: string;
    notes?: string;
    actor: Pick<CurrentUser, 'role' | 'name'>;
  }>;
}
export interface Session {
  token: string;
  user: CurrentUser;
}
export interface SMSLog {
  id: string;
  recipient: string;
  message: string;
  sentAt: string;
}
