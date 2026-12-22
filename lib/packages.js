/**
 * @typedef {Object} PackageFeature
 * @property {string} title
 * @property {string} benefit
 */

/**
 * @typedef {Object} PackageStep
 * @property {string} title
 * @property {string} text
 */

/**
 * @typedef {Object} StudioPackage
 * @property {string} slug
 * @property {string} name
 * @property {number} priceFrom
 * @property {string} tagline
 * @property {string} intro
 * @property {boolean} highlighted
 * @property {string} [badge]
 * @property {string} [includesFrom]
 * @property {PackageFeature[]} features
 * @property {PackageStep[]} steps
 * @property {string} audience
 */

// TODO: Formulierung nach Klärung des Umsatzsteuer-Status anpassen
// (z. B. "inkl. MwSt." oder Hinweis nach § 19 UStG).
export const PRICE_NOTE = "Endpreis · einmalig";

/** @type {StudioPackage[]} */
export const packages = [
  {
    slug: "start",
    name: "Start",
    priceFrom: 1390,
    tagline: "Ihr professioneller Auftritt im Netz",
    intro: "Eine klare, moderne Webseite, die Ihre Praxis vorstellt und leicht zu erreichen ist.",
    highlighted: false,
    features: [
      { title: "Bis zu 5 Unterseiten", benefit: "Alles Wichtige übersichtlich an einem Ort." },
      { title: "Individuelles, responsives Design", benefit: "Ihre Webseite wirkt auf Handy, Tablet und Computer stimmig." },
      { title: "Eigene Kontaktseite mit Ihren Kontaktdaten", benefit: "Interessierte finden schnell den Weg zu Ihnen." },
      { title: "Impressum und Datenschutzerklärung", benefit: "Die Pflichtseiten sind sauber in Ihre Webseite eingebunden." },
      { title: "SEO-Grundlagen", benefit: "Ein solider Aufbau, damit Suchmaschinen Ihre Inhalte gut erfassen können." },
      { title: "Einweisung und Projektübergabe", benefit: "Sie wissen am Ende genau, wie Ihre Webseite funktioniert." },
    ],
    steps: [
      {
        title: "Erstgespräch",
        text: "Wir klären Ihr Angebot, Ihre Zielgruppe und was auf Ihrer Seite stehen soll. Gemeinsam entscheiden wir, ob Start das richtige Paket für Sie ist.",
      },
      {
        title: "Umsetzung",
        text: "Ich baue Ihre Seite mit Leistungen, Vita und Kontaktmöglichkeiten und zeige Ihnen früh einen Entwurf. Texte und Fotos bringen Sie mit, beim Strukturieren helfe ich Ihnen.",
      },
      {
        title: "Abnahme und Start",
        text: "Sie prüfen die Seite in Ruhe, ich setze Ihre Änderungen im Rahmen der drei Korrekturrunden um, und nach Ihrer Freigabe geht sie online. Impressum und Datenschutzerklärung binde ich ein, die Inhalte stimmen wir gemeinsam ab.",
      },
    ],
    audience:
      "Für Praxen, die online erst einmal gut gefunden werden möchten: Einzelpraxen, Neugründungen und Praxen, die bisher vor allem telefonisch oder per E‑Mail kontaktiert werden.",
  },
  {
    slug: "termin",
    name: "Termin",
    priceFrom: 1990,
    tagline: "Ihre Patient:innen buchen online",
    intro: "Alles aus Start, plus Online-Termine und Inhalte, die Sie selbst pflegen. Das spart Ihnen Rückfragen und Telefonzeit.",
    highlighted: true,
    badge: "Beliebt",
    includesFrom: "start",
    features: [
      { title: "Online-Terminbuchung", benefit: "Ein externes Buchungssystem wird in Ihre Webseite integriert." },
      { title: "Individuelle Darstellung der Buchung", benefit: "Sie fügt sich optisch in Ihre Webseite ein." },
      { title: "Inhalte selbst pflegen (Payload CMS)", benefit: "Sie pflegen Ihre Inhalte selbstständig, ganz ohne Programmierkenntnisse." },
      { title: "Downloadbereich mit selbst austauschbaren Dokumenten", benefit: "Formulare, Infoblätter und andere Dokumente stellen Sie bequem als PDF bereit." },
    ],
    steps: [
      {
        title: "Erstgespräch und Datenschutz",
        text: "Wir besprechen Ihre Sprechzeiten, Terminarten und Pausen, damit die Buchung zu Ihrem Praxisalltag passt. Außerdem schließen wir die nötigen Verträge zum Datenschutz ab.",
      },
      {
        title: "Umsetzung",
        text: "Ich richte Ihre Webseite und die Online-Buchung ein: freie Zeiten, Bestätigung und Erinnerung per E‑Mail sowie Absagen und Umbuchen. Es werden nur die Daten erfasst, die für den Termin nötig sind.",
      },
      {
        title: "Abnahme und Start",
        text: "Wir testen den kompletten Ablauf gemeinsam aus Sicht Ihrer Patient:innen. Nach Ihrer Freigabe geht die Buchung online, und ich bleibe für Rückfragen erreichbar.",
      },
    ],
    audience:
      "Für Praxen, die Termine online anbieten möchten, damit weniger Zeit für Telefonate und Terminabsprachen verloren geht.",
  },
  {
    slug: "praxis-plus",
    name: "Praxis-Plus",
    priceFrom: 2990,
    tagline: "Mehr Raum für Ihre Inhalte",
    intro: "Alles aus Termin, plus mehr Inhalt und Struktur. Für Praxen, die mehr zeigen und erzählen möchten und ihre Webseite langfristig ausbauen wollen.",
    highlighted: false,
    includesFrom: "termin",
    features: [
      { title: "Erweiterte, individuell gestaltete Unterseiten", benefit: "Mehr Platz für Ihre Themen, Angebote und Schwerpunkte." },
      { title: "Blog- oder Neuigkeitenbereich", benefit: "Teilen Sie aktuelle Informationen und Fachbeiträge mit Ihren Besucher:innen." },
      { title: "Individuelle Inhaltsbereiche", benefit: "Maßgeschneidert für das, was Ihre Praxis ausmacht." },
      { title: "Erweiterte SEO-Grundlagen", benefit: "Mehr Sorgfalt bei Struktur und Aufbau, besonders bei vielen Inhalten." },
      { title: "Beiträge und eigene Inhaltsbereiche selbst anlegen", benefit: "Unterschiedliche Inhalte, etwa Beiträge und Angebote, pflegen Sie getrennt und übersichtlich." },
    ],
    steps: [
      {
        title: "Erstgespräch und Konzept",
        text: "Wir besprechen, welche Themen, Angebote und Schwerpunkte Ihre Webseite zeigen soll.",
      },
      {
        title: "Umsetzung",
        text: "Ich setze die erweiterten Unterseiten, individuellen Inhaltsbereiche und den Blog- oder Neuigkeitenbereich um. Unterschiedliche Inhalte pflegen Sie getrennt und übersichtlich.",
      },
      {
        title: "Abnahme und Übergabe",
        text: "Nach Ihrer Abnahme erhalten Sie eine kurze Einweisung und eine Dokumentation. Danach geht das System live.",
      },
    ],
    audience:
      "Für Praxen, die mehr zeigen und erzählen möchten und ihre Webseite langfristig ausbauen wollen.",
  },
];

export const packageComparisonRows = [
  {
    id: "unterseiten",
    title: "Unterseiten",
    values: { start: "Bis zu 5", termin: "Bis zu 5", "praxis-plus": "Erweitert, individuell gestaltet" },
    notes: {
      "praxis-plus": "Mehr Platz für Ihre Themen, Angebote und Schwerpunkte.",
    },
    highlightedPackage: "praxis-plus",
  },
  { title: "Individuelles, responsives Design", values: { start: "✓", termin: "✓", "praxis-plus": "✓" } },
  {
    id: "kontakt",
    title: "Kontakt",
    values: {
      start: "Eigene Kontaktseite",
      termin: "Kontaktseite + Online-Buchung",
      "praxis-plus": "Kontaktseite + Online-Buchung",
    },
    highlightedPackage: "termin",
  },
  { title: "Impressum und Datenschutzerklärung", values: { start: "✓", termin: "✓", "praxis-plus": "✓" } },
  {
    id: "seo",
    title: "SEO",
    values: { start: "Grundlagen", termin: "Grundlagen", "praxis-plus": "Erweitert" },
    notes: {
      start: "Ein solider Aufbau, damit Suchmaschinen Ihre Inhalte gut erfassen können.",
      termin: "Ein solider Aufbau, damit Suchmaschinen Ihre Inhalte gut erfassen können.",
      "praxis-plus": "Mehr Sorgfalt bei Struktur und Aufbau, besonders bei vielen Inhalten.",
    },
    highlightedPackage: "praxis-plus",
  },
  {
    id: "cms",
    title: "Inhalte selbst pflegen (Payload CMS)",
    values: {
      start: "—",
      termin: "Texte, Bilder und Dokumente (PDFs) selbst ändern",
      "praxis-plus": "Zusätzlich: Beiträge und eigene Inhaltsbereiche selbst anlegen",
    },
    highlightedPackages: ["termin", "praxis-plus"],
  },
  { title: "Korrekturrunden", values: { start: "3", termin: "3", "praxis-plus": "3" } },
  { title: "Einweisung und Projektübergabe", values: { start: "✓", termin: "✓", "praxis-plus": "✓" } },
  { title: "Online-Terminbuchung (externes System)", values: { start: "—", termin: "✓", "praxis-plus": "✓" }, highlightedPackage: "termin" },
  { title: "Individuelle Darstellung der Buchung", values: { start: "—", termin: "✓", "praxis-plus": "✓" }, highlightedPackage: "termin" },
  { title: "Downloadbereich für PDFs", values: { start: "—", termin: "✓", "praxis-plus": "✓" }, highlightedPackage: "termin" },
  { title: "Blog- oder Neuigkeitenbereich", values: { start: "—", termin: "—", "praxis-plus": "✓" }, highlightedPackage: "praxis-plus" },
  { title: "Individuelle Inhaltsbereiche", values: { start: "—", termin: "—", "praxis-plus": "✓" }, highlightedPackage: "praxis-plus" },
  { title: "Wartung (freiwillig, nicht im Preis enthalten)", values: { start: "—", termin: "Auf Anfrage", "praxis-plus": "Auf Anfrage" }, highlightedPackage: "termin" },
];

export const packageComparisonFootnotes = [
  {
    id: "unterseiten",
    title: "Unterseiten",
    variants: [{ label: "Praxis-Plus", text: "Mehr Platz für Ihre Themen, Angebote und Schwerpunkte." }],
  },
  {
    id: "seo",
    title: "SEO",
    variants: [
      { label: "Grundlagen (Start, Termin)", text: "Ein solider Aufbau, damit Suchmaschinen Ihre Inhalte gut erfassen können." },
      { label: "Erweitert (Praxis-Plus)", text: "Mehr Sorgfalt bei Struktur und Aufbau, besonders bei vielen Inhalten." },
    ],
  },
];

export function getPackageBySlug(slug) {
  return packages.find((studioPackage) => studioPackage.slug === slug);
}
