import Link from "next/link";
import { packageComparisonFootnotes, packageComparisonRows, packages, PRICE_NOTE } from "../lib/packages";

const EMAIL = "info@kesmezstudio.de"; // später durch die tatsächliche Kontaktadresse ersetzen
const schritte = [
  {
    titel: "Erstgespräch",
    text: "Wir sprechen kostenlos und unverbindlich über Ihre Praxis, Ihre Wünsche und Ihr Budget. Gemeinsam entscheiden wir, welches Paket zu Ihnen passt, und legen Gestaltung, Inhalte und Aufbau Ihrer Seite fest.",
  },
  {
    titel: "Umsetzung und Abnahme",
    text: "Ich baue Ihre Webseite und zeige Ihnen früh einen Entwurf. Drei Korrekturrunden sind im Preis enthalten. Fehler von mir behebe ich kostenlos, sie zählen nicht als Runde. Nach Ihrer Freigabe geht die Seite online.",
  },
  {
    titel: "Übergabe",
    text: "Sie bekommen eine Einweisung in Ihre fertige Webseite. Ab dem Paket Termin pflegen Sie Ihre Inhalte selbst. Wenn später etwas nicht funktioniert oder Sie etwas ändern möchten, melden Sie sich einfach bei mir.",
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
                <p className="card-lead">{studioPackage.tagline}</p>
                <ul className="package-feature-list">
                  {studioPackage.includesFrom && (
                    <li className="package-inherited-feature">
                      <span className="package-feature-marker" aria-hidden="true">✓</span>
                      <span>
                        Alles aus {packages.find((item) => item.slug === studioPackage.includesFrom)?.name}
                        {studioPackage.includesFrom === "termin" && " (inkl. Start)"}
                      </span>
                    </li>
                  )}
                  {studioPackage.slug !== "start" && (
                    <li className="package-added-heading">
                      <span aria-hidden="true" />
                      <span className="new-feature-label">Neu dazu:</span>
                    </li>
                  )}
                  {studioPackage.features.map((feature) => (
                    <li className="package-feature-item" key={feature.title}>
                      <span className="package-feature-marker" aria-hidden="true">•</span>
                      <span>{feature.title}</span>
                    </li>
                  ))}
                </ul>
                <div className="package-card-footer">
                  <p className="preis">
                    ab {studioPackage.priceFrom.toLocaleString("de-DE")} €
                  </p>
                  <p className="package-price-note">{PRICE_NOTE}</p>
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
            <p className="comparison-legend">
              <span className="comparison-highlight-swatch" aria-hidden="true" />
              Hinterlegt = neu oder erweitert gegenüber dem vorherigen Paket.
            </p>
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
                  {packageComparisonRows.map((row) => (
                    <tr key={row.title}>
                      <th scope="row">{row.title}</th>
                      {packages.map((studioPackage) => {
                        const value = row.values[studioPackage.slug];
                        const isIcon = value === "✓" || value === "—";
                        const footnoteIndex = packageComparisonFootnotes.findIndex(
                          (footnote) => footnote.id === row.id,
                        );
                        const needsFootnote = footnoteIndex >= 0 && (
                          row.id !== "unterseiten" || studioPackage.slug === "praxis-plus"
                        );
                        const isHighlighted = row.highlightedPackage === studioPackage.slug
                          || row.highlightedPackages?.includes(studioPackage.slug);

                        return (
                          <td
                            key={studioPackage.slug}
                            className={
                              isHighlighted
                                ? "comparison-new-cell"
                                : undefined
                            }
                          >
                            {isIcon ? (
                              <span
                                className={value === "✓" ? "comparison-check" : "comparison-unavailable"}
                                role="img"
                                aria-label={value === "✓" ? "enthalten" : "nicht enthalten"}
                              >
                                {value}
                              </span>
                            ) : value}
                            {needsFootnote && (
                              <sup>
                                <a
                                  className="comparison-note-reference"
                                  href={"#fussnote-" + packageComparisonFootnotes[footnoteIndex].id}
                                  aria-label={"Erklärung zu " + row.title}
                                >
                                  {footnoteIndex + 1}
                                </a>
                              </sup>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr className="comparison-price-row">
                    <th scope="row">Preis</th>
                    {packages.map((studioPackage) => (
                      <td key={studioPackage.slug}>
                        <strong className="comparison-price">ab {studioPackage.priceFrom.toLocaleString("de-DE")} €</strong>
                        <small className="comparison-price-note">{PRICE_NOTE}</small>
                      </td>
                    ))}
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
            <ol className="comparison-notes" aria-label="Erläuterungen zur Tabelle">
              {packageComparisonFootnotes.map((footnote) => (
                <li id={"fussnote-" + footnote.id} key={footnote.id}>
                  <strong>{footnote.title}:</strong>{" "}
                  {footnote.variants.map((variant, index) => (
                    <span key={variant.label}>
                      {variant.label}: {variant.text}{index < footnote.variants.length - 1 ? " " : ""}
                    </span>
                  ))}
                </li>
              ))}
            </ol>
          </section>
          <p className="maintenance-note package-maintenance-disclaimer">
            Laufende Wartung, zum Beispiel Updates und Datensicherung, ist nicht im Preis enthalten. Für Termin und Praxis-Plus können Sie sie freiwillig dazubuchen, auf Anfrage. Bei Problemen melden Sie sich bei mir: Fehler von mir behebe ich kostenlos, alles andere rechne ich nach vorheriger Absprache nach Aufwand ab. Hosting und Domain zahlen Sie direkt beim Anbieter.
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
