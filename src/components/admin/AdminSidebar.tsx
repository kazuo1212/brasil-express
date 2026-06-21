"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Send,
  Settings,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/envio", label: "Envio de códigos", icon: Send },
  { href: "/admin/pedidos", label: "Pedidos", icon: Package },
  { href: "/admin/configuracao", label: "Configuração", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-[#060d18] lg:flex">
      <div className="flex h-16 items-center border-b border-white/10 px-4">
        <div className="rounded-lg bg-white px-2 py-1.5">
          <Logo href="/admin" height={28} />
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {nav.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-primary/15 text-primary"
                  : "text-slate-400 hover:bg-white/5 hover:text-white",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Button
          asChild
          variant="ghost"
          className="mb-2 w-full justify-start text-slate-400 hover:text-white"
        >
          <Link href="/" target="_blank">
            <ExternalLink />
            Ver site
          </Link>
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start text-red-400 hover:bg-red-500/10 hover:text-red-400"
          onClick={handleLogout}
        >
          <LogOut />
          Sair
        </Button>
      </div>
    </aside>
  );
}
