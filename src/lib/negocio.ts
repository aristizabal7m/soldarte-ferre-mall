// Datos públicos del negocio y planes de suscripción.
// Completa los campos vacíos antes de publicar: aparecen en /terminos, /privacidad y el pie de página.

export const NEGOCIO = {
  marca: "SoldArte FerreMALL",
  // Nombre completo del titular, exactamente como aparece en el RUT.
  titular: "Santiago Aristizabal Muñoz",
  ciudad: "Armenia, Quindío",
  // Correo de contacto y de atención de solicitudes de datos personales.
  correo: "aristizabalsan7@gmail.com",
  // WhatsApp de atención, solo dígitos con indicativo. Ej: 573001234567
  whatsapp: "573215860625",
  // Fecha de la última actualización de términos y política de datos.
  actualizado: "3 de diciembre de 2026",
};

export type PlanId = "basico" | "pro";

export interface Plan {
  id: PlanId;
  nombre: string;
  precioMensual: number; // en pesos colombianos
  descripcion: string;
  incluye: string[];
  destacado?: boolean;
}

// Revisa qué incluye cada plan: es lo que la ferretería ve antes de pagar.
export const PLANES: Plan[] = [
  {
    id: "basico",
    nombre: "Básico",
    precioMensual: 29900,
    descripcion: "Para ferreterías que quieren aparecer en línea y recibir pedidos.",
    incluye: [
      "Página pública de la ferretería en el directorio",
      "Catálogo de productos con precios e inventario",
      "Recepción y gestión de pedidos",
      "Perfil personalizable",
    ],
  },
  {
    id: "pro",
    nombre: "Pro",
    precioMensual: 59900,
    descripcion: "Para ferreterías que quieren más visibilidad y herramientas.",
    incluye: [
      "Todo lo del plan Básico",
      "Productos recomendados por el asistente virtual",
      "Mayor visibilidad en el directorio",
      "Soporte prioritario por WhatsApp",
    ],
    destacado: true,
  },
];

export const obtenerPlan = (id: string) => PLANES.find((p) => p.id === id);
