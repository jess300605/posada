import "./shared-area.css";

const sharedSpaces = ["Refrigeradora", "Lavadero", "Hamaca"];

export function SharedArea() {
  return (
    <aside className="shared-area" aria-labelledby="shared-area-title">
      <div>
        <span className="eyebrow">Compartido por los dos apartamentos</span>
        <h3 id="shared-area-title">Área común</h3>
        <p>Un espacio de encuentro para ambos apartamentos, con lo necesario para tu estadía.</p>
      </div>
      <ul>{sharedSpaces.map((space) => <li key={space}>{space}</li>)}</ul>
    </aside>
  );
}
