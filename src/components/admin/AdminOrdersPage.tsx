"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import {
  DateRangeFilter,
  buildQueryParams,
  type DateFilterValue,
} from "@/components/admin/DateRangeFilter";
import { OrdersTable } from "@/components/admin/OrdersTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STATUS_LABELS } from "@/lib/constants";
import type { Shipment, ShipmentStatus } from "@/types/shipment";

function defaultFilter(): DateFilterValue {
  const to = new Date().toISOString().slice(0, 10);
  const from = new Date();
  from.setDate(from.getDate() - 29);
  return { period: "30d", from: from.toISOString().slice(0, 10), to };
}

export function AdminOrdersPage() {
  const [filter, setFilter] = useState<DateFilterValue>(defaultFilter);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState<Shipment[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams(buildQueryParams(filter));
    params.set("status", status);
    params.set("search", search);
    params.set("page", String(page));

    const res = await fetch(`/api/admin/shipments?${params}`);
    const json = await res.json();
    if (res.ok) {
      setOrders(json.shipments);
      setPagination(json.pagination);
    }
    setLoading(false);
  }, [filter, status, search, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    setPage(1);
  }, [filter, status, search]);

  async function handleStatusChange(id: string, newStatus: ShipmentStatus) {
    await fetch(`/api/admin/shipments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    loadOrders();
  }

  return (
    <>
      <AdminHeader
        title="Pedidos"
        subtitle={`${pagination.total} pedido${pagination.total !== 1 ? "s" : ""} encontrado${pagination.total !== 1 ? "s" : ""}`}
      >
        <DateRangeFilter value={filter} onChange={setFilter} />
      </AdminHeader>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            type="search"
            placeholder="Buscar por código, cliente, e-mail ou pedido..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-white/10 bg-white/5 pl-10 text-white"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full border-white/10 bg-white/5 text-white sm:w-[220px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            {(Object.keys(STATUS_LABELS) as ShipmentStatus[]).map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <OrdersTable
            orders={orders}
            showActions
            onStatusChange={handleStatusChange}
          />

          {pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Página {pagination.page} de {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="border-white/10 bg-white/5 text-white hover:bg-white/10"
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="border-white/10 bg-white/5 text-white hover:bg-white/10"
                >
                  Próxima
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
