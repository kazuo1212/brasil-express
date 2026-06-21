import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { COMPANY } from "@/lib/constants";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="border-t bg-navy text-slate-400">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <div className="inline-flex rounded-lg bg-white px-3 py-2">
            <Logo href="/" height={36} />
          </div>
          <p className="mt-4 text-sm leading-relaxed">{COMPANY.tagline}</p>
        </div>

        <div>
          <p className="font-semibold text-navy-foreground">Contato</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-primary" />
              {COMPANY.phone}
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              {COMPANY.email}
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              CNPJ: {COMPANY.cnpj}
            </li>
          </ul>
        </div>

        <div>
          <p className="font-semibold text-navy-foreground">Links</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/rastreio" className="transition hover:text-primary">
                Rastrear envio
              </Link>
            </li>
            <li>
              <Link href="/#servicos" className="transition hover:text-primary">
                Nossos serviços
              </Link>
            </li>
            <li>
              <Link href="/#sobre" className="transition hover:text-primary">
                Sobre nós
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <Separator className="bg-white/10" />

      <div className="py-6 text-center text-xs">
        © {new Date().getFullYear()} {COMPANY.name}. Todos os direitos reservados.
      </div>
    </footer>
  );
}
