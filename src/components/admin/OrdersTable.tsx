"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { STATUS_LABELS } from "@/lib/constants";
import { formatDateShort } from "@/lib/tracking";
import type { Shipment, ShipmentStatus } from "@/types/shipment";

interface OrdersTableProps {
  orders: Shipment[];
  showActions?: boolean;
  onStatusChange?: (id: string, status: ShipmentStatus) => Promise<void>;
}

export function OrdersTable({
  orders,
  showActions = false,
  onStatusChange,
}: OrdersTableProps) {
  if (orders.length === 0) {
    return (
      <Card className="border-white/10 bg-white/5 py-16 text-center">
        <p className="text-slate-400">Nenhum pedido encontrado</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-white/10 bg-white/5">
      <Table>
        <TableHeader>
          <TableRow className="border-white/10 hover:bg-transparent">
            <TableHead className="text-slate-400">Código</TableHead>
            <TableHead className="text-slate-400">Cliente</TableHead>
            <TableHead className="text-slate-400">Origem</TableHead>
            <TableHead className="text-slate-400">Destino</TableHead>
            <TableHead className="text-slate-400">Status</TableHead>
            <TableHead className="text-slate-400">Data</TableHead>
            {showActions && (
              <TableHead className="text-slate-400">Atualizar</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id} className="border-white/10">
                  <TableCell>
                  {order.tracking_code ? (
                    <Link
                      href={`/rastreio?codigo=${order.tracking_code}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 font-mono font-semibold text-primary hover:underline"
                    >
                      {order.tracking_code}
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : (
                    <span className="text-slate-500">Aguardando código</span>
                  )}
                </TableCell>
              <TableCell>
                <p className="font-medium text-white">{order.customer_name}</p>
                <p className="text-xs text-slate-500">
                  {order.customer_email ?? order.customer_phone ?? "—"}
                </p>
              </TableCell>
              <TableCell className="text-slate-300">
                {order.origin_country ?? "—"}
              </TableCell>
              <TableCell className="text-slate-300">
                {[order.delivery_city, order.delivery_state]
                  .filter(Boolean)
                  .join(", ") || "—"}
              </TableCell>
              <TableCell>
                <StatusBadge status={order.status} />
              </TableCell>
              <TableCell className="text-slate-400">
                {formatDateShort(order.created_at)}
              </TableCell>
              {showActions && onStatusChange && (
                <TableCell>
                  <Select
                    value={order.status}
                    onValueChange={(value) =>
                      onStatusChange(order.id, value as ShipmentStatus)
                    }
                  >
                    <SelectTrigger className="h-9 w-[180px] border-white/10 bg-white/5 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(STATUS_LABELS) as ShipmentStatus[]).map(
                        (status) => (
                          <SelectItem key={status} value={status}>
                            {STATUS_LABELS[status]}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
