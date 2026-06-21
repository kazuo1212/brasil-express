import { addCalendarDays } from "@/lib/business-days";
import type { Shipment, ShipmentStatus } from "@/types/shipment";

export interface WorkflowStepConfig {
  status: ShipmentStatus;
  title: string;
  description: string;
  /** Dias corridos após o passo anterior */
  daysAfterPrevious: number;
  location: (ctx: WorkflowContext) => string;
}

export interface WorkflowContext {
  originCity: string;
  originHub: string;
  warehouseCity: string;
  deliveryCity: string | null;
}

/** Etapas após envio do código (índice 0 = postagem na origem, no dia do envio) */
export const WORKFLOW_STEPS: WorkflowStepConfig[] = [
  {
    status: "posted_origin",
    daysAfterPrevious: 0,
    title: "Pedido postado",
    description: "Objeto postado e aceito na origem.",
    location: (ctx) => `${ctx.originCity}, China`,
  },
  {
    status: "to_hub",
    daysAfterPrevious: 2,
    title: "Em transporte para hub de exportação",
    description: "Mercadoria a caminho do aeroporto ou porto da cidade de origem.",
    location: (ctx) => ctx.originHub,
  },
  {
    status: "in_transit_international",
    daysAfterPrevious: 2,
    title: "Pedido em trânsito internacional",
    description: "Embarque confirmado em direção ao Brasil.",
    location: () => "Trânsito internacional",
  },
  {
    status: "entered_brazil",
    daysAfterPrevious: 5,
    title: "Pedido entrou no Brasil",
    description: "Carga chegou ao território nacional.",
    location: () => "Brasil",
  },
  {
    status: "customs",
    daysAfterPrevious: 2,
    title: "Fiscalização aduaneira",
    description: "Processo de inspeção e desembaraço aduaneiro iniciado.",
    location: () => "Receita Federal — Alfândega",
  },
  {
    status: "customs_released",
    daysAfterPrevious: 3,
    title: "Liberado pela alfândega",
    description: "Desembaraço concluído. Encaminhamento ao galpão regional.",
    location: (ctx) => `Em trânsito para ${ctx.warehouseCity}`,
  },
  {
    status: "at_warehouse",
    daysAfterPrevious: 4,
    title: "Chegou ao galpão regional",
    description: "Pedido recebido no centro de distribuição mais próximo do destino.",
    location: (ctx) => `Galpão — ${ctx.warehouseCity}`,
  },
  {
    status: "out_for_delivery",
    daysAfterPrevious: 2,
    title: "Saiu para entrega",
    description: "Pedido saiu para entrega ao destinatário.",
    location: (ctx) => ctx.deliveryCity ?? ctx.warehouseCity,
  },
  {
    status: "delivery_failed_1",
    daysAfterPrevious: 2,
    title: "Tentativa de entrega 1 de 3 — não realizada",
    description:
      "Não havia ninguém no endereço para receber. Nova tentativa agendada para o dia seguinte.",
    location: (ctx) => ctx.deliveryCity ?? "Endereço do destinatário",
  },
  {
    status: "delivery_failed_2",
    daysAfterPrevious: 1,
    title: "Tentativa de entrega 2 de 3 — não realizada",
    description:
      "Segunda tentativa sem sucesso. Última tentativa será realizada em breve.",
    location: (ctx) => ctx.deliveryCity ?? "Endereço do destinatário",
  },
  {
    status: "awaiting_reship",
    daysAfterPrevious: 1,
    title: "Retornou ao galpão — reenvio programado",
    description:
      "Após a 3ª tentativa sem sucesso, o pedido retornou ao galpão. Reenvio ao destinatário será feito em até 2 dias úteis.",
    location: (ctx) => `Galpão — ${ctx.warehouseCity}`,
  },
];

export function buildWorkflowContext(shipment: Shipment): WorkflowContext {
  return {
    originCity: shipment.origin_city ?? "Shanghai",
    originHub: shipment.origin_hub ?? "Hub logístico China",
    warehouseCity: shipment.warehouse_city ?? "São Paulo",
    deliveryCity: shipment.delivery_city,
  };
}

export function getWorkflowStep(index: number): WorkflowStepConfig | null {
  return WORKFLOW_STEPS[index] ?? null;
}

export function getStepScheduledDate(codeSentAt: Date, stepIndex: number): Date {
  let cursor = new Date(codeSentAt);
  for (let i = 1; i <= stepIndex; i++) {
    cursor = addCalendarDays(cursor, WORKFLOW_STEPS[i].daysAfterPrevious);
  }
  return cursor;
}

export function getNextAutomationDate(
  codeSentAt: Date,
  nextStepIndex: number,
): Date | null {
  if (nextStepIndex >= WORKFLOW_STEPS.length) return null;
  return getStepScheduledDate(codeSentAt, nextStepIndex);
}

/** Próxima etapa após postagem inicial (índice 1 = to_hub) */
export function getInitialNextAutomationAt(codeSentAt: Date): Date {
  return getStepScheduledDate(codeSentAt, 1);
}

export function isAutomationComplete(stepIndex: number): boolean {
  return stepIndex >= WORKFLOW_STEPS.length - 1;
}

export const PUBLIC_TRACKING_ORDER: ShipmentStatus[] = [
  "posted_origin",
  "to_hub",
  "in_transit_international",
  "entered_brazil",
  "customs",
  "customs_released",
  "at_warehouse",
  "out_for_delivery",
  "delivery_failed_1",
  "delivery_failed_2",
  "awaiting_reship",
];
