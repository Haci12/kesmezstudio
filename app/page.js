import Link from "next/link";
import { getCumulativeFeatures, packages } from "../lib/packages";

const EMAIL = "info@kesmezstudio.de"; // später durch die tatsächliche Kontaktadresse ersetzen
const schritte = [
  {
    titel: "Erstgespräch",
    text: "Wir sprechen kostenlos und unverbindlich über Ihre Praxis, Ihre Wünsche und Ihr Budget. Gemeinsam entscheiden wir, welches Paket zu Ihnen passt, und legen Gestaltung, Inhalte und Aufbau Ihrer Seite fest.",
  },
  {
    titel: "Umsetzung und Abnahme",
    text: "Ich baue Ihre Webseite und zeige Ihnen früh einen Entwurf. Sie geben Rückmeldung, wir feilen nach, und erst wenn Sie zufrieden sind, geht die Seite online.",
  },
  {
    titel: "Betreuung",
    text: "Auch nach dem Start bleibe ich Ihre feste Ansprechperson. Auf Wunsch übernehme ich die laufende Pflege: Aktualisierungen, Datensicherung und kleine Änderungen.",
  },
];
export default function Home() {
  return (
    <>
      <header className="wrap nav">
        <Link href="/" className="logo">
          kesmez<span> studio</span>
          <i>.</i>
        </Link>
        <nav aria-label="Hauptnavigation">
          <Link href="#pakete">Pakete</Link>
          <Link href="#ablauf">Ablauf</Link>
          <Link href="#ueber-mich">Über mich</Link>
          <Link href="/terminbuchung/" className="pill dark" aria-label="Erstgespräch buchen">
            <span className="nav-cta-full">Erstgespräch buchen</span>
            <span className="nav-cta-short" aria-hidden="true">Termin buchen</span>
          </Link>
        </nav>
      </header>

      <main>
        <section className="wrap hero">
          <div className="hero-text">
            <p className="eyebrow">Webseiten für Praxen</p>
            <h1>Technik verstehen. Menschen erreichen.</h1>
            <p className="lead">
              Kesmez Studio baut moderne Webseiten mit Online-Buchung. Schnell, klar gestaltet und mit
              sorgfältigem Umgang mit Daten.
            </p>
            <div className="actions">
              <Link href="/terminbuchung/" className="pill accent">
                Kostenloses Erstgespräch buchen
              </Link>
              <Link href="#pakete" className="pill outline">Pakete ansehen</Link>
            </div>
          </div>

          <div className="booking" aria-label="Informationen zum Erstgespräch">
            <p className="sample">Kostenlos · Unverbindlich · Persönlich</p>
            <h2>45 Minuten</h2>
            <p className="muted-light">
              Wählen Sie direkt auf der Webseite eine passende Zeit.
            </p>
          </div>
        </section>

        <section className="band" aria-label="Zielgruppe">
          <div className="wrap">
            <span>Gebaut für Praxen.</span>
            <span>Offen für weitere Projekte.</span>
          </div>
        </section>


        <section id="pakete" className="wrap section">
          <h2 className="h2">Drei Pakete. Ein Prinzip.</h2>
          <p className="lead narrow">
            Jedes Paket baut auf dem vorherigen auf. Sie starten klein und wachsen, wenn Ihre Praxis es
            braucht.
          </p>
          <div className="cards package-cards">
            {packages.map((studioPackage) => (
              <article
                key={studioPackage.slug}
                className={
                  studioPackage.highlighted
                    ? "card package-card dark"
                    : "card package-card"
                }
              >
                <div className="package-card-heading">
                  <h3>{studioPackage.name}</h3>
                  {studioPackage.badge && (
                    <span className="package-badge">{studioPackage.badge}</span>
                  )}
                </div>
                <p className="card-lead">{studioPackage.subtitle}</p>
                <ul className="package-feature-list">
                  {studioPackage.includesFrom && (
                    <li className="package-inherited-feature">
                      <span className="package-feature-marker" aria-hidden="true">✓</span>
                      <span>
                        Alles aus {studioPackage.includesFrom}
                        {studioPackage.includesFrom === "Buchung" && " (inkl. Start)"}
                      </span>
                    </li>
                  )}
                  {studioPackage.slug !== "start" && (
                    <li className="package-added-heading">
                      <span aria-hidden="true" />
                      <span className="new-feature-label">Neu dazu:</span>
                    </li>
                  )}
                  {studioPackage.added.map((feature) => (
                    <li className="package-feature-item" key={feature}>
                      <span className="package-feature-marker" aria-hidden="true">•</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="package-card-footer">
                  <p className="preis">
                    ab {studioPackage.priceFrom.toLocaleString("de-DE")} €
                  </p>
                  <p className="package-price-note">netto · einmalig</p>
                  <p className="wartung">{studioPackage.maintenance}</p>
                  <Link className="pill accent package-card-cta" href="/terminbuchung/">
                    Erstgespräch buchen
                  </Link>
                  <Link className="package-details-link" href={`/pakete/${studioPackage.slug}/`}>
                    Details ansehen <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <section className="package-comparison" aria-labelledby="package-comparison-title">
            <h2 id="package-comparison-title" className="h2">Was ist in welchem Paket?</h2>
            <div className="package-comparison-scroll" tabIndex={0} aria-label="Paketvergleich, horizontal scrollbar">
              <table className="package-comparison-table">
                <colgroup>
                  <col className="comparison-feature-column" />
                  {packages.map((studioPackage) => (
                    <col key={studioPackage.slug} className="comparison-package-column" />
                  ))}
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col">Leistung</th>
                    {packages.map((studioPackage) => (
                      <th scope="col" key={studioPackage.slug}>{studioPackage.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...new Set(packages.flatMap(getCumulativeFeatures))].map((feature) => {
                    const firstAddedPackage = packages.find((item) => item.added.includes(feature));

                    return (
                      <tr key={feature}>
                        <th scope="row">{feature}</th>
                        {packages.map((studioPackage) => {
                          const included = getCumulativeFeatures(studioPackage).includes(feature);
                          const change = (studioPackage.changes || []).find((item) => item.feature === feature);

                          return (
                            <td
                              key={studioPackage.slug}
                              className={
                                included &&
                                firstAddedPackage?.slug === studioPackage.slug &&
                                firstAddedPackage.slug !== "start"
                                  ? "comparison-new-cell"
                                  : undefined
                              }
                            >
                              <span
                                className={included ? "comparison-check" : "comparison-unavailable"}
                                role="img"
                                aria-label={included ? "enthalten" : "nicht enthalten"}
                              >
                                {included ? "✓" : "—"}
                              </span>
                              {change && <span className="comparison-change-note">{change.note}</span>}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                  <tr>
                    <th scope="row">Wartung</th>
                    <td>Optional ab 20 € pro Monat</td>
                    <td>Empfohlen ab 40 € pro Monat</td>
                    <td>Empfohlen ab 80 € pro Monat</td>
                  </tr>
                  <tr className="comparison-booking-row">
                    <th scope="row">Erstgespräch</th>
                    {packages.map((studioPackage) => (
                      <td key={studioPackage.slug}>
                        <Link className="pill accent comparison-book-button" href="/terminbuchung/">
                          Erstgespräch buchen
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
          <p className="maintenance-note package-maintenance-disclaimer">
            Hosting und Domain zahlen Sie direkt beim Anbieter.
          </p>
        </section>
        
        <section id="ablauf" className="wrap section">
          <h2 className="h2">In drei Schritten zu Ihrer Webseite.</h2>
          <ol className="steps">
            {schritte.map((s, i) => (
              <li key={s.titel} className="step">
                <span className="step-nr">{i + 1}</span>
                <h3>{s.titel}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section id="ueber-mich" className="wrap about">
          <img className="foto" src="/images/hacer.png" alt="Hacer Kesmez" />
          <div>
            <h2 className="h2 small">Hallo, ich bin Hacer.</h2>
            <p className="lead narrow">
               Seit 2019 arbeite ich im Bereich Data Engineering und entwickle technische Lösungen,
  Datenmodelle und digitale Prozesse. Dieses Wissen bringe ich in Ihre Praxis-Webseite
               ein: klar aufgebaut, zuverlässig und mit einer Online-Buchung, die nur die Daten
  verarbeitet, die wirklich nötig sind. Bei mir haben Sie eine feste Ansprechperson. 
              
            </p>
          </div>
        </section>
      </main>

      <footer id="kontakt" className="contact">
        <div className="wrap">
          <h2>Lassen Sie uns sprechen.</h2>
          <Link href="/terminbuchung/" className="pill accent">
              Kostenloses Erstgespräch buchen
          </Link>
          <p className="contact-followup">
            Kostenlos, unverbindlich, 45 Minuten. Oder schreiben Sie an{" "}
            <a href={"mailto:" + EMAIL}>{EMAIL}</a>.
          </p>
          <div className="legal">
            <span>© Kesmez Studio</span>
            <Link href="/impressum/">Impressum</Link>
            <Link href="/datenschutz/">Datenschutz</Link>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </div>
        </div>
      </footer>
    </>
  );
}
