import Image from "next/image";
import { CheckCircle2, Globe2, Link2, Radar } from "lucide-react";
import { COMPANY } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  { icon: Radar, text: "Rastreamento online 24 horas" },
  { icon: Globe2, text: "Equipe especializada em importação" },
  { icon: CheckCircle2, text: "Cobertura nacional de entregas" },
  { icon: Link2, text: "Integração via webhook para seu e-commerce" },
];

export function About() {
  return (
    <section id="sobre" className="py-20 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <Card className="overflow-hidden border-0 shadow-xl">
          <div className="relative h-[400px] lg:h-[480px]">
            <Image
              src="https://images.unsplash.com/photo-1601584115197-04ccd0d99985?w=900&q=80"
              alt="Equipe de logística Brasil Express"
              fill
              className="object-cover"
            />
          </div>
        </Card>

        <div>
          <Badge variant="secondary" className="mb-4">
            Sobre a {COMPANY.name}
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Confiança construída em cada entrega
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
            Somos especialistas em transporte de produtos importados, conectando
            fornecedores internacionais a consumidores e empresas em todo o Brasil.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Nossa plataforma de rastreamento permite que você e seus clientes
            acompanhem cada etapa — da chegada ao porto até a entrega final —
            com atualizações automáticas e histórico completo.
          </p>

          <Separator className="my-8" />

          <ul className="grid gap-4 sm:grid-cols-2">
            {features.map((item) => (
              <li key={item.text} className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent">
                  <item.icon className="h-4 w-4 text-accent-foreground" />
                </div>
                <span className="text-sm font-medium leading-relaxed">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Pedido registrado",
      description: "Seu e-commerce envia os dados via webhook e recebe o código de rastreio.",
    },
    {
      step: "02",
      title: "Transporte internacional",
      description: "Acompanhamos a carga desde a origem até a chegada no Brasil.",
    },
    {
      step: "03",
      title: "Desembaraço e entrega",
      description: "Cuidamos da alfândega e entregamos no endereço final com rastreamento ao vivo.",
    },
  ];

  return (
    <section id="como-funciona" className="border-y bg-muted/40 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="text-center">
          <Badge variant="secondary" className="mb-4">
            Como funciona
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simples para você, transparente para o cliente
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((item) => (
            <Card key={item.step}>
              <CardContent className="p-6">
                <span className="text-4xl font-bold text-primary/30">{item.step}</span>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
