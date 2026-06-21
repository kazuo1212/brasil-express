-- Fluxo automatizado de pedidos
-- Execute no SQL Editor do Supabase

ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'pending_internal';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'posted_origin';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'to_hub';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'entered_brazil';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'customs_released';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'at_warehouse';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'delivery_failed_1';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'delivery_failed_2';
ALTER TYPE shipment_status ADD VALUE IF NOT EXISTS 'awaiting_reship';

ALTER TABLE public.shipments ALTER COLUMN tracking_code DROP NOT NULL;

ALTER TABLE public.shipments
  ADD COLUMN IF NOT EXISTS code_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS origin_city text,
  ADD COLUMN IF NOT EXISTS origin_hub text,
  ADD COLUMN IF NOT EXISTS warehouse_city text,
  ADD COLUMN IF NOT EXISTS workflow_step integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS next_automation_at timestamptz,
  ADD COLUMN IF NOT EXISTS delivery_attempts integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS code_email_sent boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_shipments_code_sent_at ON public.shipments(code_sent_at);
CREATE INDEX IF NOT EXISTS idx_shipments_next_automation ON public.shipments(next_automation_at)
  WHERE next_automation_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_shipments_pending_code ON public.shipments(created_at)
  WHERE tracking_code IS NULL;
