import BookingWidget from "../BookingWidget";

export const metadata = {
  title: "Erstgespräch buchen | Kesmez Studio",
  description: "Buchen Sie Ihr kostenloses, unverbindliches 45-minütiges Erstgespräch direkt auf der Webseite.",
};

export default function BookingRequestPage() {
  return (
    <>
      <header className="wrap nav">
        <a href="/" className="logo">
          kesmez<span> studio</span>
          <i>.</i>
        </a>
        <nav aria-label="Hauptnavigation">
          <a href="/#pakete">Pakete</a>
        </nav>
      </header>

      <main>
        <noscript>
          <p className="booking-noscript">
            Für die Buchung muss JavaScript aktiviert sein. Schreiben Sie an{" "}
            <a href="mailto:info@kesmezstudio.de">info@kesmezstudio.de</a>.
          </p>
        </noscript>
        <BookingWidget />
      </main>
    </>
  );
}
