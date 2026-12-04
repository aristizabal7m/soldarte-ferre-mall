import { createFileRoute } from "@tanstack/react-router";
import { Dato, PaginaLegal } from "@/components/Legal";
import { NEGOCIO } from "@/lib/negocio";

export const Route = createFileRoute("/privacidad")({
  head: () => ({
    meta: [{ title: "Política de tratamiento de datos | SoldArte FerreMALL" }],
  }),
  component: Privacidad,
});

function Privacidad() {
  return (
    <PaginaLegal titulo="Política de tratamiento de datos personales" actualizado={NEGOCIO.actualizado}>
      <section>
        <h2>1. Responsable del tratamiento</h2>
        <p>
          <Dato valor={NEGOCIO.titular} nombre="nombre del titular" />, persona natural, operador
          de {NEGOCIO.marca}, con domicilio en {NEGOCIO.ciudad}, Colombia. Correo de contacto:{" "}
          <Dato valor={NEGOCIO.correo} nombre="correo" />.
        </p>
      </section>

      <section>
        <h2>2. Datos que recolectamos</h2>
        <ul>
          <li>Datos de registro: nombre, correo electrónico y contraseña (cifrada).</li>
          <li>Datos de la ferretería: nombre, dirección, ciudad, teléfono, descripción y catálogo.</li>
          <li>Datos de pedidos: productos solicitados, cantidades y datos de contacto para la entrega.</li>
          <li>
            Datos de pago: estado y referencia de la transacción. Los datos de tarjetas y cuentas
            bancarias los procesa Wompi; nosotros no los almacenamos.
          </li>
          <li>Mensajes enviados al asistente virtual.</li>
        </ul>
      </section>

      <section>
        <h2>3. Para qué los usamos</h2>
        <ul>
          <li>Crear y administrar tu cuenta.</li>
          <li>Mostrar las ferreterías y sus productos en el directorio.</li>
          <li>Gestionar pedidos entre clientes y ferreterías.</li>
          <li>Cobrar y administrar las suscripciones de las ferreterías.</li>
          <li>Responder consultas y dar soporte.</li>
          <li>Cumplir obligaciones legales y tributarias.</li>
        </ul>
      </section>

      <section>
        <h2>4. Con quién los compartimos</h2>
        <p>
          Solo con proveedores necesarios para operar el servicio: alojamiento y base de datos
          (Supabase, Vercel), pagos (Wompi) y asistente virtual (Google Gemini). Los datos de
          contacto de un pedido se comparten con la ferretería que lo atiende. No vendemos datos
          personales.
        </p>
      </section>

      <section>
        <h2>5. Tus derechos</h2>
        <p>
          Como titular de los datos puedes conocer, actualizar y rectificar tus datos, solicitar
          prueba de la autorización, ser informado del uso que se les da, revocar la autorización
          o pedir su eliminación cuando no exista un deber legal de conservarlos, y presentar
          quejas ante la Superintendencia de Industria y Comercio.
        </p>
      </section>

      <section>
        <h2>6. Cómo ejercer tus derechos</h2>
        <p>
          Escribe a <Dato valor={NEGOCIO.correo} nombre="correo" /> indicando tu solicitud. Las
          consultas se responden en máximo 10 días hábiles y los reclamos en máximo 15 días
          hábiles, según la Ley 1581 de 2012.
        </p>
      </section>

      <section>
        <h2>7. Seguridad</h2>
        <p>
          Aplicamos medidas técnicas razonables para proteger la información, como conexiones
          cifradas y control de acceso a la base de datos.
        </p>
      </section>

      <section>
        <h2>8. Vigencia</h2>
        <p>
          Esta política rige desde la fecha de actualización indicada arriba. Los datos se
          conservan mientras la cuenta esté activa o mientras sea necesario para cumplir
          obligaciones legales.
        </p>
      </section>
    </PaginaLegal>
  );
}
