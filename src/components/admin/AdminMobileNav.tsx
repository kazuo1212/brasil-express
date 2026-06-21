"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Send, Settings } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/envio", label: "Envio", icon: Send },
  { href: "/admin/pedidos", label: "Pedidos", icon: Package },
  { href: "/admin/configuracao", label: "Config", icon: Settings },
];

export function AdminMobileNav() {
  const pathname = usePathname();
  const active =
    links.find((l) =>
      l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href),
    )?.href ?? "/admin";

  return (
    <Tabs value={active} className="mb-6 lg:hidden">
      <TabsList className="grid w-full grid-cols-4 bg-white/5">
        {links.map((link) => (
          <TabsTrigger key={link.href} value={link.href} asChild>
            <Link href={link.href} className="gap-2">
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
