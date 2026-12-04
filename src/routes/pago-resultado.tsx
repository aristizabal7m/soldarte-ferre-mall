import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { cop } from "@/lib/soldarte";

export const Route = createFileRoute("/pago-resultado")({
  validateSearch: (search: Record<string, unknown>): { id?: string } =>
    typeof search["id"] === "string" ? { id: search["id"] } : {},
  head: () => ({ meta: [{ title: "Resultado del pago | SoldArte FerreMALL" }] }),
  component: PagoResultado,
});

interface Transaccion {
  status: string;
  amount_in_cents: number;
  reference: string;
}

const apiWompi = () =>
  String(import.meta.env["VITE_WOMPI_PUBLIC_KEY"] ?? "").startsWith("pub_prod_")
    ? "https://production.wompi.co/v1"
    : "https://sandbox.wompi.co/v1";

// Solo informa al usuario. La suscripción la activa el webhook, nunca esta página.
function PagoResultado() {
  const { id } = Route.useSearch();
  const [tx, setTx] = useState<Transaccion | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    let activo = true;
    let intentos = 0;

    async function consultar() {
      try {
        const res = await fetch(`${apiWompi()}/transactions/${encodeURIComponent(id!)}`);
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as { data: Transaccion };
        if (!activo) return;
        setTx(json.data);
        // Mientras siga pendiente (p. ej. PSE), volver a consultar unas veces.
        if (json.data.status === "PENDING" && intentos++ < 10) setTimeout(consultar, 3000);
      } catch {
        if (activo) setError(true);
      }
    }

    consultar();
    return () => {
      activo = false;
    };
  }, [id]);

  const estado = tx?.status;
  const aprobado = estado === "APPROVED";
  const pendiente = !error && (!tx || estado === "PENDING");

  return (
    <main className="container mx-auto max-w-lg px-4 py-16 text-center">
      {!id || error ? (
        <XCircle className="mx-auto h-12 w-12 text-destructive" />
      ) : aprobado ? (
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
      ) : pendiente ? (
        <Clock className="mx-auto h-12 w-12 animate-pulse text-amber-400" />
      ) : (
        <XCircle className="mx-auto h-12 w-12 text-destructive" />
      )}

      <h1 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide">
        {!id || error
          ? "No pudimos consultar el pago"
          : aprobado
            ? "¡Pago aprobado!"
            : pendiente
              ? "Procesando tu pago…"
              : "El pago no fue aprobado"}
      </h1>

      <p className="mt-3 text-sm text-muted-foreground">
        {!id || error
          ? "Si se hizo algún cobro, tu plan se activará automáticamente. Revisa tu panel en unos minutos."
          : aprobado
            ? `Recibimos ${cop(tx!.amount_in_cents / 100)}. Tu plan se activa en unos segundos.`
            : pendiente
              ? "Esto puede tardar unos minutos según el medio de pago."
              : "No se realizó ningún cobro. Puedes intentarlo de nuevo desde tu panel."}
      </p>

      {tx && <p className="mt-2 text-xs text-muted-foreground">Referencia: {tx.reference}</p>}

      <Link
        to="/panel"
        className="mt-8 inline-block border-b-4 border-black/40 bg-primary px-6 py-3 text-sm font-bold uppercase tracking-widest text-primary-foreground hover:bg-primary/90"
      >
        Ir a mi panel
      </Link>
    </main>
  );
}
