// Which case illustrates each service and industry, and why. A reason only says what the case shows.
import type { Lang, RouteKey } from "../../shared/i18n";

export type Related = { key: RouteKey } & Record<Lang, string>;

export const byService: Record<"website" | "store" | "custom" | "support" | "hours", Related> = {
  website: { key: "caseSitedock", es: "Una plataforma para publicar, versionar y mantener sitios", en: "A platform to publish, version and maintain websites" },
  store: { key: "caseSitedock", es: "Cobros y suscripciones, con recuperación de pagos fallidos", en: "Charges and subscriptions, with recovery of failed payments" },
  custom: { key: "caseCedrela", es: "Un salón de eventos entero en un solo sistema", en: "A whole event venue in a single system" },
  support: { key: "caseBonvia", es: "1.067 pruebas para cambiar sin romper", en: "1,067 tests, so changes don't break things" },
  hours: { key: "caseChronocode", es: "Cómo se escribe un proyecto, cambio por cambio", en: "How a project is written, change by change" },
};

export const byIndustry: Record<string, Related> = {
  clinics: { key: "caseCedrela", es: "Reservas sin cruces, clientes y cobros en un sistema a medida", en: "Bookings that never clash, customers and payments in a custom system" },
  "clothing-stores": { key: "caseSitedock", es: "Cobros en línea, con avisos y recuperación cuando un pago falla", en: "Online charges, with notices and recovery when a payment fails" },
  "accounting-firms": { key: "casePoolpa", es: "Dinero exacto, partida doble y procedencia de cada resultado", en: "Exact money, double entry and the provenance of every result" },
  restaurants: { key: "caseCedrela", es: "Reservas, eventos, inventario y personal sin depender de internet", en: "Bookings, events, inventory and staff without relying on the internet" },
};

export const onQuote: RouteKey[] = ["caseCedrela", "caseCauce", "casePoolpa"];
