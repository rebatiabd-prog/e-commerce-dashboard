"use client";

interface FloatingWhatsAppProps {
  phone?: string | null;
}

export function FloatingWhatsAppButton({ phone }: FloatingWhatsAppProps) {
  // Normalise le numéro pour l'Algérie (+213)
  const cleanPhone = (phone || "0550123456").replace(/\D/g, "");
  const formattedPhone = cleanPhone.startsWith("0")
    ? `213${cleanPhone.slice(1)}`
    : cleanPhone.startsWith("213")
    ? cleanPhone
    : `213${cleanPhone}`;

  const defaultMessage = encodeURIComponent(
    "Bonjour, j'aimerais avoir des conseils sur un PC Gamer / composant informatique."
  );
  const whatsappUrl = `https://wa.me/${formattedPhone}?text=${defaultMessage}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter sur WhatsApp"
      className="fixed bottom-6 right-6 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-[#20bd5a] active:scale-95"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.031-1.313-5-4.375-5.156-4.578-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406.016.578.016.188 0 .438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.328.391-.469.531-.156.156-.313.328-.141.625.172.297.766 1.266 1.656 2.047 1.141 1.016 2.094 1.328 2.406 1.484.313.156.484.125.672-.078.188-.203.781-.906.984-1.219.203-.313.406-.266.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z" />
      </svg>
    </a>
  );
}
