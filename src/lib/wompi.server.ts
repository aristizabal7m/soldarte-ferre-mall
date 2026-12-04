// Lógica de servidor para cobrar suscripciones con Wompi.
// Nunca importar este archivo desde componentes: usa las llaves secretas.
import { createClient } from "@supabase/supabase-js";
import { createHash, timingSafeEqual } from "node:crypto";

const DIAS_POR_PAGO = 30;

export function leerEnv(nombre: string): string | undefined {
  return process.env[nombre] || (import.meta.env as Record<string, string | undefined>)[nombre];
}

export function supabaseAdmin() {
  const url = leerEnv("VITE_SUPABASE_URL");
  const llave = leerEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !llave) throw new Error("Faltan VITE_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.");
  return createClient(url, llave, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const sha256 = (texto: string) => createHash("sha256").update(texto).digest("hex");

// Firma de integridad que exige el checkout de Wompi: evita que alguien cambie el monto.
export function firmaIntegridad(referencia: string, montoCentavos: number, moneda = "COP") {
  const secreto = leerEnv("WOMPI_INTEGRITY_SECRET");
  if (!secreto) throw new Error("Falta WOMPI_INTEGRITY_SECRET.");
  return sha256(`${referencia}${montoCentavos}${moneda}${secreto}`);
}

interface EventoWompi {
  event?: string;
  data?: { transaction?: TransaccionWompi };
  signature?: { properties?: string[]; checksum?: string };
  timestamp?: number;
}

interface TransaccionWompi {
  id: string;
  status: string;
  reference: string;
  amount_in_cents: number;
  currency: string;
  payment_method_type?: string;
}

function valorEnRuta(objeto: unknown, ruta: string): unknown {
  return ruta.split(".").reduce<unknown>(
    (actual, clave) =>
      actual && typeof actual === "object" ? (actual as Record<string, unknown>)[clave] : undefined,
    objeto,
  );
}

// Verifica que el evento lo envió Wompi (checksum con el secreto de eventos).
export function eventoEsAutentico(evento: EventoWompi): boolean {
  const secreto = leerEnv("WOMPI_EVENTS_SECRET");
  const propiedades = evento.signature?.properties;
  const checksum = evento.signature?.checksum;
  if (!secreto || !propiedades?.length || !checksum || evento.timestamp === undefined) return false;

  const concatenado =
    propiedades.map((p) => String(valorEnRuta(evento.data, p) ?? "")).join("") +
    String(evento.timestamp) +
    secreto;
  const esperado = Buffer.from(sha256(concatenado));
  const recibido = Buffer.from(checksum.toLowerCase());
  return esperado.length === recibido.length && timingSafeEqual(esperado, recibido);
}

// Procesa el aviso de Wompi. Devuelve el código HTTP: Wompi reintenta si no es 200.
export async function procesarEventoWompi(cuerpo: string): Promise<number> {
  let evento: EventoWompi;
  try {
    evento = JSON.parse(cuerpo);
  } catch {
    return 400;
  }

  if (!eventoEsAutentico(evento)) {
    console.warn("[wompi] Evento con firma inválida, descartado.");
    return 401;
  }
  if (evento.event !== "transaction.updated" || !evento.data?.transaction) return 200;

  const tx = evento.data.transaction;
  const db = supabaseAdmin();

  const { data: pago, error: errPago } = await db
    .from("pagos")
    .select("id, ferreteria_id, plan, monto_centavos, estado")
    .eq("referencia", tx.reference)
    .maybeSingle();

  if (errPago) {
    console.error("[wompi] Error buscando pago:", errPago.message);
    return 500;
  }
  if (!pago) return 200; // referencia que no es nuestra
  if (pago.estado === "APPROVED") return 200; // ya procesado (Wompi puede reenviar)

  if (tx.amount_in_cents !== pago.monto_centavos || tx.currency !== "COP") {
    console.error(`[wompi] Monto o moneda no coinciden para ${tx.reference}.`);
    await db.from("pagos").update({ estado: "ERROR", updated_at: new Date().toISOString() }).eq("id", pago.id);
    return 200;
  }

  // Actualización condicional: si dos avisos llegan a la vez, solo uno activa la suscripción.
  const { data: actualizados, error: errUpd } = await db
    .from("pagos")
    .update({
      estado: tx.status,
      wompi_transaccion_id: tx.id,
      metodo_pago: tx.payment_method_type ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", pago.id)
    .neq("estado", "APPROVED")
    .select("id");

  if (errUpd) {
    console.error("[wompi] Error actualizando pago:", errUpd.message);
    return 500;
  }
  if (tx.status !== "APPROVED" || !actualizados?.length) return 200;

  // Extiende desde el vencimiento actual si sigue vigente; si no, desde hoy.
  const { data: sus } = await db
    .from("suscripciones")
    .select("vence_en")
    .eq("ferreteria_id", pago.ferreteria_id)
    .maybeSingle();

  const ahora = new Date();
  const base = sus?.vence_en && new Date(sus.vence_en) > ahora ? new Date(sus.vence_en) : ahora;
  const venceEn = new Date(base.getTime() + DIAS_POR_PAGO * 24 * 60 * 60 * 1000);

  const { error: errSus } = await db.from("suscripciones").upsert(
    {
      ferreteria_id: pago.ferreteria_id,
      plan: pago.plan,
      estado: "activa",
      vence_en: venceEn.toISOString(),
      updated_at: ahora.toISOString(),
    },
    { onConflict: "ferreteria_id" },
  );

  if (errSus) {
    console.error("[wompi] Error activando suscripción:", errSus.message);
    // Se libera el pago para que el reintento de Wompi vuelva a intentar la activación.
    await db.from("pagos").update({ estado: "PENDING" }).eq("id", pago.id);
    return 500;
  }
  return 200;
}
