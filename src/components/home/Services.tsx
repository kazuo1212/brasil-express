import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const services = [
  {
    title: "Transporte internacional",
    description:
      "Coleta e transporte de mercadorias importadas desde portos e aeroportos até o Brasil.",
    image: "/banners/transporteinternacional.png",
    tag: "Origem → Brasil",
  },
  {
    title: "Desembaraço aduaneiro",
    description:
      "Assessoria completa na liberação alfandegária, documentação e conformidade regulatória.",
    image: "/banners/desembaraco.png",
    tag: "Alfândega",
  },
  {
    title: "Entrega last mile",
    description:
      "Distribuição nacional com rastreamento em tempo real até o endereço final do cliente.",
    image: "/banners/lestmile.png",
    tag: "Entrega final",
  },
];

export function Services() {
  return (
    <section id="servicos" className="bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <Badge variant="secondary" className="mb-3">
            Nossos serviços
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Logística completa para importadores
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Cuidamos de toda a cadeia logística para que você receba seus produtos
            com segurança, agilidade e previsibilidade.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {services.map((service) => (
            <Card
              key={service.title}
              className="group overflow-hidden transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[1916/821] w-full overflow-hidden bg-slate-100">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-contain transition duration-500 group-hover:scale-[1.02]"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <Badge className="absolute bottom-3 left-3 bg-white/90 text-foreground hover:bg-white/90">
                  {service.tag}
                </Badge>
              </div>
              <CardContent className="p-5">
                <h3 className="text-lg font-semibold">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
