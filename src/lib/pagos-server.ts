import { createServerFn } from "@tanstack/react-start";
import { randomBytes } from "node:crypto";
import { obtenerPlan } from "@/lib/negocio";
import { firmaIntegridad, leerEnv, supabaseAdmin } from "@/lib/wompi.server";

// Crea el pago pendiente y devuelve la URL del checkout de Wompi.
// El precio sale siempre del servidor: el navegador solo dice qué plan quiere.
export const iniciarPagoSuscripcion = createServerFn({ method: "POST" })
  .validator((data: { plan: string; accessToken: string; origen: string }) => data)
  .handler(async ({ data }) => {
    try {
      const plan = obtenerPlan(data.plan);
      if (!plan) return { error: "Plan no válido." };

      const llavePublica = leerEnv("VITE_WOMPI_PUBLIC_KEY");
      if (!llavePublica) return { error: "Los pagos no están configurados todavía." };

      const db = supabaseAdmin();
      const { data: auth, error: errAuth } = await db.auth.getUser(data.accessToken);
      if (errAuth || !auth.user) return { error: "Tu sesión expiró. Vuelve a ingresar." };

      const { data: ferreteria } = await db
        .from("ferreterias")
        .select("id, estado")
        .eq("owner_id", auth.user.id)
        .maybeSingle();
      if (!ferreteria) return { error: "No encontramos una ferretería a tu nombre." };
      if (ferreteria.estado !== "aprobada") {
        return { error: "Tu ferretería debe estar aprobada antes de pagar un plan." };
      }

      const referencia = `SA-${String(ferreteria.id).slice(0, 8)}-${Date.now()}-${randomBytes(3).toString("hex")}`;
      const montoCentavos = plan.precioMensual * 100;

      const { error: errPago } = await db.from("pagos").insert({
        ferreteria_id: ferreteria.id,
        plan: plan.id,
        referencia,
        monto_centavos: montoCentavos,
      });
      if (errPago) {
        console.error("[pagos] Error creando pago:", errPago.message);
        return { error: "No se pudo iniciar el pago. Intenta de nuevo." };
      }

      const url = new URL("https://checkout.wompi.co/p/");
      url.searchParams.set("public-key", llavePublica);
      url.searchParams.set("currency", "COP");
      url.searchParams.set("amount-in-cents", String(montoCentavos));
      url.searchParams.set("reference", referencia);
      url.searchParams.set("signature:integrity", firmaIntegridad(referencia, montoCentavos));
      if (/^https?:\/\/[^/]+$/.test(data.origen)) {
        url.searchParams.set("redirect-url", `${data.origen}/pago-resultado`);
      }
      if (auth.user.email) url.searchParams.set("customer-data:email", auth.user.email);

      return { url: url.toString() };
    } catch (err) {
      console.error("[pagos] Error inesperado:", err);
      return { error: "No se pudo iniciar el pago. Intenta de nuevo." };
    }
  });
