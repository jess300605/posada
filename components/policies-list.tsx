import "@/components/inner-pages.css";

const policies = [
  {
    title: "Reservas",
    text: "Reserva directamente con nosotros para obtener la mejor tarifa. Tu reserva queda registrada cuando confirmas fechas, huéspedes y tus datos de contacto.",
  },
  {
    title: "Llegada y salida",
    text: "Indicas tu hora estimada de llegada al reservar. Si necesitas llegar más tarde, avísanos con anticipación para coordinar tu ingreso.",
  },
  {
    title: "Huéspedes",
    text: "Cada apartamento tiene una capacidad máxima indicada en su página. Si viajan más personas de las reservadas, consúltanos antes de llegar.",
  },
  {
    title: "Cancelaciones",
    text: "Las condiciones de cancelación se muestran antes de confirmar tu reserva. Si tus planes cambian, escríbenos y buscaremos la mejor opción.",
  },
  {
    title: "Convivencia",
    text: "Respeta el descanso de los demás huéspedes, sobre todo de noche, y cuida el área común que comparten los dos apartamentos.",
  },
  {
    title: "Privacidad",
    text: "Usamos tus datos solo para gestionar tu reserva y comunicarnos contigo. No los compartimos con terceros con fines comerciales.",
  },
];

export function PoliciesList() {
  return (
    <section className="inner-section" aria-label="Políticas de estadía">
      <div className="policy-list">
        {policies.map(policy => (
          <article className="policy-item" key={policy.title}>
            <h2>{policy.title}</h2>
            <p>{policy.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
