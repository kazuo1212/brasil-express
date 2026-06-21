import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, Package, ShieldCheck, TrendingUp } from "lucide-react";
import { TrackingSearch } from "@/components/tracking/TrackingSearch";
import { COMPANY } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const stats = [
  { value: "15+", label: "Anos de experiência", icon: TrendingUp },
  { value: "50k+", label: "Envios entregues", icon: Package },
  { value: "98%", label: "Satisfação", icon: ShieldCheck },
  { value: "24/7", label: "Rastreamento", icon: Clock },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy">
      <div className="absolute inset-0">
        <Image
          src="/banners/transporteinternacional.png"
          alt="Transporte internacional Brasil Express"
          fill
          className="object-contain object-center opacity-40"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy via-navy/95 to-navy" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-12">
          <div className="max-w-xl">
            <Badge className="mb-5 border-emerald-400/30 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/15">
              <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Rastreamento em tempo real
            </Badge>

            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
              Sua carga importada,{" "}
              <span className="text-emerald-400">do porto até a porta</span>
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-slate-300">
              {COMPANY.tagline}. Acompanhe cada etapa do desembaraço aduaneiro e
              entrega com total transparência.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="shadow-lg shadow-emerald-900/30">
                <Link href="/rastreio">
                  Rastrear agora
                  <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/#servicos">Conhecer serviços</Link>
              </Button>
            </div>
          </div>

          <Card className="border-0 bg-white shadow-2xl shadow-black/20">
            <CardContent className="p-6 sm:p-8">
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-primary">
                Rastrear meu envio
              </p>
              <p className="mb-5 text-sm text-muted-foreground">
                Informe o código recebido após a confirmação do pedido.
              </p>
              <TrackingSearch variant="light" />
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur-sm"
            >
              <stat.icon className="mb-2 h-4 w-4 text-emerald-400" />
              <p className="text-xl font-bold text-white sm:text-2xl">{stat.value}</p>
              <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
