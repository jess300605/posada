import { MessageCircle } from "lucide-react";
import { WHATSAPP_URL } from "@/lib/contact";
import "./whatsapp-float.css";

export function WhatsAppFloat() {
  return (
    <a
      className="floating-wa"
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      title="Escríbenos por WhatsApp"
    >
      <MessageCircle aria-hidden="true" size={26} strokeWidth={2} />
    </a>
  );
}
