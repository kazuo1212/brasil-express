import { Suspense } from "react";
import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TrackingSearch } from "@/components/tracking/TrackingSearch";
import { TrackingPanel } from "@/components/tracking/TrackingPanel";
import { Card, CardContent } from "@/components/ui/card";

interface PageProps {
  searchParams: Promise<{ codigo?: string }>;
}

export const metadata: Metadata = {
  title: "Rastreamento",
  description: "Rastreie seu envio importado pela Brasil Express em tempo real.",
};

export default async function RastreioPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const initialCode = params.codigo ?? "";

  return (
    <>
      <Header />
      <main className="min-h-screen bg-background">
        <section className="border-b bg-navy py-12 sm:py-16">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <PackageSearch className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-white sm:text-4xl">
              Rastreamento de envio
            </h1>
            <p className="mt-3 text-slate-400">
              Consulte o status do seu pedido importado em tempo real.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
          <Card className="mb-8 shadow-sm">
            <CardContent className="p-6">
              <TrackingSearch initialCode={initialCode} compact variant="light" />
            </CardContent>
          </Card>

          <Suspense
            fallback={
              <div className="py-16 text-center text-muted-foreground">
                Carregando...
              </div>
            }
          >
            <TrackingPanel initialCode={initialCode} compact />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
