import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function CTA() {
  return (
    <section className="bg-navy py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Card className="overflow-hidden border-white/10 bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-xl">
          <CardContent className="flex flex-col items-center px-6 py-12 text-center sm:px-12 sm:py-14">
            <PackageSearch className="mb-4 h-10 w-10 text-white/90" />
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Precisa rastrear um envio agora?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-emerald-50">
              Informe seu código de rastreio e acompanhe o status em tempo real.
            </p>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="mt-8 bg-white text-emerald-700 hover:bg-emerald-50"
            >
              <Link href="/rastreio">
                Ir para rastreamento
                <ArrowRight />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
