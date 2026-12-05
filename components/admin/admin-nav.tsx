import Link from "next/link";
import "./admin-sections.css";

const sections = [
  { href: "/admin", label: "Reservas" },
  { href: "/admin/habitaciones", label: "Habitaciones" },
  { href: "/admin/galeria", label: "Galería" },
];

export function AdminNav() {
  return (
    <nav className="adm-nav" aria-label="Secciones del panel">
      <ul>
        {sections.map((section) => (
          <li key={section.href}>
            <Link href={section.href} className="adm-nav-link">
              {section.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
