import type { ReactNode } from "react";

// Muestra un dato del negocio o un aviso visible si aún no se ha completado en src/lib/negocio.ts.
export function Dato({ valor, nombre }: { valor: string; nombre: string }) {
  if (valor.trim()) return <>{valor}</>;
  return (
    <span className="border border-dashed border-amber-400 px-1 text-amber-400">
      [{nombre} pendiente]
    </span>
  );
}

export function PaginaLegal({
  titulo,
  actualizado,
  children,
}: {
  titulo: string;
  actualizado: string;
  children: ReactNode;
}) {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold tracking-tight uppercase">{titulo}</h1>
      <p className="mt-1 text-xs text-muted-foreground">Última actualización: {actualizado}</p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-bold [&_h2]:uppercase [&_h2]:tracking-wide [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
    </div>
  );
}
