import { createFileRoute } from "@tanstack/react-router";
import { procesarEventoWompi } from "@/lib/wompi.server";

// Webhook de Wompi. Configurar en el dashboard de Wompi como "URL de eventos":
// https://<tu-dominio>/api/wompi-eventos
export const Route = createFileRoute("/api/wompi-eventos")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const codigo = await procesarEventoWompi(await request.text());
          return new Response(null, { status: codigo });
        } catch (err) {
          console.error("[wompi] Error procesando evento:", err);
          return new Response(null, { status: 500 });
        }
      },
    },
  },
});
