import { useEffect, useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cop } from "@/lib/soldarte";
import { PLANES, obtenerPlan } from "@/lib/negocio";
import { iniciarPagoSuscripcion } from "@/lib/pagos-server";

interface Suscripcion {
  plan: string;
  estado: string;
  vence_en: string | null;
}

const fecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

export function SuscripcionPanel({ ferreteriaId }: { ferreteriaId: string }) {
  const [sus, setSus] = useState<Suscripcion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [pagando, setPagando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    supabase
      .from("suscripciones")
      .select("plan, estado, vence_en")
      .eq("ferreteria_id", ferreteriaId)
      .maybeSingle()
      .then(({ data }) => {
        if (!activo) return;
        setSus(data);
        setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [ferreteriaId]);

  const vigente = !!sus?.vence_en && sus.estado === "activa" && new Date(sus.vence_en) > new Date();
  const diasRestantes = vigente
    ? Math.ceil((new Date(sus!.vence_en!).getTime() - Date.now()) / 86_400_000)
    : 0;
  const planActual = sus ? obtenerPlan(sus.plan) : undefined;

  async function pagar(planId: string) {
    setError(null);
    setPagando(planId);
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setError("Tu sesión expiró. Vuelve a ingresar.");
      setPagando(null);
      return;
    }
    const res = await iniciarPagoSuscripcion({
      data: { plan: planId, accessToken: data.session.access_token, origen: window.location.origin },
    });
    if ("url" in res && res.url) {
      window.location.href = res.url;
      return;
    }
    setError(("error" in res && res.error) || "No se pudo iniciar el pago.");
    setPagando(null);
  }

  if (cargando) return null;

  return (
    <section className="mb-8 border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CreditCard className="h-5 w-5 text-forge" />
          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wide">
              {vigente ? `Plan ${planActual?.nombre ?? sus!.plan} activo` : "Sin plan activo"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {vigente
                ? `Vence el ${fecha(sus!.vence_en!)} (${diasRestantes} ${diasRestantes === 1 ? "día" : "días"}). Puedes pagar otro mes por adelantado.`
                : sus?.vence_en
                  ? `Tu plan venció el ${fecha(sus.vence_en)}. Renuévalo para seguir visible.`
                  : "Elige un plan para activar tu ferretería en la plataforma."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {PLANES.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={pagando !== null}
              onClick={() => pagar(p.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider disabled:opacity-60 ${
                p.destacado
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "border border-border bg-background text-foreground hover:border-forge/60"
              }`}
            >
              {pagando === p.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {vigente && sus?.plan === p.id ? "Renovar" : "Pagar"} {p.nombre} ·{" "}
              {cop(p.precioMensual)}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </section>
  );
}
