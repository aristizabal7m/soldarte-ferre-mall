import { createFileRoute, Link } from "@tanstack/react-router";
import { Dato, PaginaLegal } from "@/components/Legal";
import { cop } from "@/lib/soldarte";
import { NEGOCIO, PLANES } from "@/lib/negocio";

export const Route = createFileRoute("/terminos")({
  head: () => ({
    meta: [{ title: "Términos y condiciones | SoldArte FerreMALL" }],
  }),
  component: Terminos,
});

function Terminos() {
  return (
    <PaginaLegal titulo="Términos y condiciones" actualizado={NEGOCIO.actualizado}>
      <section>
        <h2>1. Quién presta el servicio</h2>
        <p>
          {NEGOCIO.marca} es una plataforma en línea operada por{" "}
          <Dato valor={NEGOCIO.titular} nombre="nombre del titular" />, persona natural con
          domicilio en {NEGOCIO.ciudad}, Colombia. Contacto:{" "}
          <Dato valor={NEGOCIO.correo} nombre="correo" />.
        </p>
      </section>

      <section>
        <h2>2. Qué es la plataforma</h2>
        <p>
          {NEGOCIO.marca} permite a las ferreterías publicar su catálogo, precios e inventario,
          y recibir pedidos de clientes. Cada ferretería es responsable de la información que
          publica, de sus precios, de la disponibilidad de sus productos y de la entrega y
          facturación de lo que vende a sus clientes. {NEGOCIO.marca} no vende los productos
          publicados por las ferreterías.
        </p>
      </section>

      <section>
        <h2>3. Planes y precios</h2>
        <p>Las ferreterías acceden a la plataforma mediante una suscripción mensual:</p>
        <ul className="mt-2">
          {PLANES.map((p) => (
            <li key={p.id}>
              Plan {p.nombre}: {cop(p.precioMensual)} por mes.
            </li>
          ))}
        </ul>
        <p className="mt-2">
          Los precios pueden cambiar. Cualquier cambio se avisará con al menos 30 días de
          anticipación y se aplicará desde el siguiente periodo de pago.
        </p>
      </section>

      <section>
        <h2>4. Pagos</h2>
        <p>
          El pago es mensual y anticipado, y se procesa a través de la pasarela de pagos Wompi.
          {" "}{NEGOCIO.marca} no almacena los datos de tarjetas ni de cuentas bancarias. Cada pago
          activa el plan elegido por un periodo de 30 días. Si el pago no se renueva, la
          suscripción vence y la ferretería deja de aparecer en el directorio hasta que vuelva a
          pagar; su información se conserva.
        </p>
      </section>

      <section>
        <h2>5. Cancelación y reembolsos</h2>
        <p>
          La ferretería puede cancelar su suscripción en cualquier momento, sin cláusula de
          permanencia ni penalidad. Al cancelar, conserva el acceso hasta el final del periodo ya
          pagado. Los periodos ya pagados no se reembolsan de forma parcial, salvo cobros
          duplicados o errores atribuibles a la plataforma, que se reintegrarán en su totalidad.
          Lo anterior no limita los derechos que la ley colombiana reconozca.
        </p>
        <p className="mt-2">
          Para solicitar una cancelación o reportar un cobro incorrecto, escribe a{" "}
          <Dato valor={NEGOCIO.correo} nombre="correo" />.
        </p>
      </section>

      <section>
        <h2>6. Uso adecuado</h2>
        <p>
          No está permitido publicar productos ilegales, información falsa o contenido que
          infrinja derechos de terceros. {NEGOCIO.marca} puede suspender cuentas que incumplan
          estos términos.
        </p>
      </section>

      <section>
        <h2>7. Datos personales</h2>
        <p>
          El tratamiento de datos personales se rige por la{" "}
          <Link to="/privacidad" className="text-forge underline">
            política de tratamiento de datos
          </Link>
          , conforme a la Ley 1581 de 2012.
        </p>
      </section>

      <section>
        <h2>8. Disponibilidad del servicio</h2>
        <p>
          Hacemos lo posible por mantener la plataforma disponible, pero pueden presentarse
          interrupciones por mantenimiento o por fallas de terceros (hosting, pasarela de pagos,
          proveedores de internet).
        </p>
      </section>

      <section>
        <h2>9. Ley aplicable</h2>
        <p>Estos términos se rigen por las leyes de la República de Colombia.</p>
      </section>
    </PaginaLegal>
  );
}
