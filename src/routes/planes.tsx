import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, CreditCard } from "lucide-react";
import { cop } from "@/lib/soldarte";
import { NEGOCIO, PLANES } from "@/lib/negocio";

export const Route = createFileRoute("/planes")({
  head: () => ({
    meta: [
      { title: "Planes para ferreterías | SoldArte FerreMALL" },
      {
        name: "description",
        content: `Publica tu ferretería en ${NEGOCIO.marca} desde ${cop(Math.min(...PLANES.map((p) => p.precioMensual)))} al mes. Catálogo en línea, inventario y pedidos.`,
      },
    ],
  }),
  component: Planes,
});

function Planes() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight uppercase">
        Planes para ferreterías
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Suscripción mensual a la plataforma {NEGOCIO.marca}. Sin cláusula de permanencia: puedes
        cancelar cuando quieras. Precios en pesos colombianos.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {PLANES.map((plan) => (
          <article
            key={plan.id}
            className={`flex flex-col border bg-card p-6 ${
              plan.destacado ? "border-forge" : "border-border"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold tracking-wide uppercase">
                Plan {plan.nombre}
              </h2>
              {plan.destacado && (
                <span className="bg-forge/15 px-2 py-1 text-[10px] font-bold tracking-widest uppercase text-forge">
                  Recomendado
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{plan.descripcion}</p>

            <p className="mt-5 font-display text-4xl font-bold text-forge">
              {cop(plan.precioMensual)}
              <span className="ml-1 text-sm font-semibold text-muted-foreground">/ mes</span>
            </p>

            <ul className="mt-5 flex-1 space-y-2 text-sm">
              {plan.incluye.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forge" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              to="/vender"
              className="mt-6 block border-b-4 border-black/40 bg-primary px-4 py-3 text-center text-sm font-bold tracking-widest uppercase text-primary-foreground hover:bg-primary/90"
            >
              Registrar mi ferretería
            </Link>
          </article>
        ))}
      </div>

      <div className="mt-8 flex items-start gap-3 border border-border bg-card p-4 text-sm text-muted-foreground">
        <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-forge" />
        <p>
          Los pagos se procesan de forma segura a través de Wompi (tarjeta, PSE, Nequi y otros
          medios disponibles). El cobro es mensual y anticipado. Consulta los{" "}
          <Link to="/terminos" className="text-forge underline">
            términos y condiciones
          </Link>{" "}
          y la{" "}
          <Link to="/privacidad" className="text-forge underline">
            política de tratamiento de datos
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
