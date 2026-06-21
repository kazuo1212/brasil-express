export type ShipmentStatus =
  | "pending_internal"
  | "received"
  | "processing"
  | "posted_origin"
  | "to_hub"
  | "in_transit_international"
  | "entered_brazil"
  | "customs"
  | "customs_released"
  | "at_warehouse"
  | "in_transit_national"
  | "out_for_delivery"
  | "delivery_failed_1"
  | "delivery_failed_2"
  | "awaiting_reship"
  | "delivered"
  | "exception";

export interface Shipment {
  id: string;
  tracking_code: string | null;
  external_order_id: string | null;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  customer_document: string | null;
  delivery_street: string | null;
  delivery_city: string | null;
  delivery_state: string | null;
  delivery_zip: string | null;
  order_description: string | null;
  origin_country: string | null;
  weight_kg: number | null;
  status: ShipmentStatus;
  code_sent_at: string | null;
  origin_city: string | null;
  origin_hub: string | null;
  warehouse_city: string | null;
  workflow_step: number;
  next_automation_at: string | null;
  delivery_attempts: number;
  code_email_sent: boolean;
  created_at: string;
  updated_at: string;
}

export interface ShipmentEvent {
  id: string;
  shipment_id: string;
  status: ShipmentStatus;
  title: string;
  description: string | null;
  location: string | null;
  occurred_at: string;
  created_at: string;
}

export interface WebhookCustomerPayload {
  name: string;
  email?: string;
  phone?: string;
  document?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
}

export interface WebhookOrderPayload {
  external_id?: string;
  description?: string;
  origin_country?: string;
  weight_kg?: number;
}

export interface WebhookCreatePayload {
  customer: WebhookCustomerPayload;
  order?: WebhookOrderPayload;
}

export interface WebhookStatusPayload {
  tracking_code: string;
  status: ShipmentStatus;
  title?: string;
  description?: string;
  location?: string;
  occurred_at?: string;
}

export interface TrackingResponse {
  shipment: Shipment;
  events: ShipmentEvent[];
}

export type DispatchQueue = "waiting" | "ready" | "sent";

export interface DispatchShipment extends Shipment {
  dispatch_queue: DispatchQueue;
  ready_at: string | null;
  business_days_elapsed: number;
}
