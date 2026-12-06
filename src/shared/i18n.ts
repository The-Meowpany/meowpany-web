// Routes and shared interface text in both languages. Page content lives next to each view.
import { normalizePath, withBase } from "./url.ts";
import { industries } from "../content/industries.ts";

export type Lang = "es" | "en";
export const languages: Lang[] = ["es", "en"];

export const routes = {
  home: { es: "/", en: "/en/" },
  services: { es: "/servicios/", en: "/en/services/" },
  work: { es: "/casos/", en: "/en/work/" },
  caseCedrela: { es: "/casos/cedrela/", en: "/en/work/cedrela/" },
  caseFavus: { es: "/casos/favus/", en: "/en/work/favus/" },
  caseBonvia: { es: "/casos/bonvia/", en: "/en/work/bonvia/" },
  caseSitedock: { es: "/casos/sitedock/", en: "/en/work/sitedock/" },
  casePoolpa: { es: "/casos/poolpa/", en: "/en/work/poolpa/" },
  caseChronocode: { es: "/casos/chronocode/", en: "/en/work/chronocode/" },
  caseCauce: { es: "/casos/cauce/", en: "/en/work/cauce/" },
  pricing: { es: "/precios/", en: "/en/pricing/" },
  quote: { es: "/cotizar/", en: "/en/quote/" },
  process: { es: "/como-trabajamos/", en: "/en/how-we-work/" },
  about: { es: "/nosotros/", en: "/en/about/" },
  resources: { es: "/recursos/", en: "/en/resources/" },
  contact: { es: "/contacto/", en: "/en/contact/" },
  hire: { es: "/servicios/#exterior", en: "/en/hire-developers/" },
  audit: { es: "/auditoria/", en: "/en/audit/" },
  estimate: { es: "/estimar/", en: "/en/estimate/" },
  roi: { es: "/retorno/", en: "/en/roi/" },
  book: { es: "/agendar/", en: "/en/book/" },
  firstVersion: { es: "/#primera-version", en: "/en/#first-version" },
  news: { es: "/novedades/", en: "/en/news/" },
  privacy: { es: "/privacidad/", en: "/en/privacy/" },
  terms: { es: "/terminos/", en: "/en/terms/" },
  offers: { es: "/beneficios/", en: "/en/offers/" },
  partners: { es: "/socios/", en: "/en/partners/" },
  diagnosis: { es: "/diagnostico/", en: "/en/diagnosis/" },
  faq: { es: "/preguntas/", en: "/en/faq/" },
  track: { es: "/seguimiento/", en: "/en/track/" },
  security: { es: "/seguridad/", en: "/en/security/" },
  industries: { es: "/rubros/", en: "/en/industries/" },
  talks: { es: "/charlas/", en: "/en/talks/" },
  workshopRegister: { es: "/charlas/registro/", en: "/en/talks/register/" },
  workshopCertificate: { es: "/charlas/certificado/", en: "/en/talks/certificate/" },
  workshopVerify: { es: "/charlas/verificar/", en: "/en/talks/verify/" },
} as const;

export type RouteKey = keyof typeof routes;

export const ui = {
  es: {
    tagline: "Ingeniería de software a medida",
    skip: "Saltar al contenido",
    nav: { faq: "Preguntas frecuentes", services: "Servicios", work: "Casos", pricing: "Presupuestos", process: "Cómo trabajamos", resources: "Recursos", hire: "Equipo para el exterior", about: "Nosotros", contact: "Contacto", audit: "Auditoría gratis", estimate: "Estimar mi proyecto", roi: "Calcular el retorno", book: "Agendar llamada", firstVersion: "Primera versión gratis", news: "Novedades", offers: "Beneficios", partners: "Programa de socios", diagnosis: "Diagnóstico gratis", guide: "Guía para vender en línea", industries: "Soluciones por rubro", talks: "Charlas y talleres" },
    quote: "Cotizar",
    ctaKicker: "Siguiente paso",
    ctaNext: "Próximo horario libre en la agenda: {when}",
    ctaLaunch: "Lanzamiento",
    seeItWorking: "Quiero verlo funcionando",
    menu: "Menú",
    close: "Cerrar",
    switchTo: "English",
    switchLabel: "Read this page in English",
    language: "Idioma",
    theme: { toDark: "Activar el modo oscuro", toLight: "Activar el modo claro" },
    partnerBar: { text: "Programa de socios: gane un {rate}\u00A0% por cada empresa que nos presente.", link: "Conocer el programa", close: "Cerrar el aviso" },
    footer: {
      rights: "Todos los derechos reservados.",
      privacy: "Privacidad",
      security: "Seguridad",
      terms: "Términos",
      cookies: "Sin cookies de seguimiento",
      company: "Empresa",
      tools: "Herramientas",
      services: "Lo que hacemos",
      reach: "Hablemos",
      legal: "Legal",
      blurb: "Estudio de ingeniería de software. Sitios, apps y sistemas a medida, con alcance y precio por escrito.",
      meta: "Uruguay · Trabajo remoto · Español e inglés",
      linkedin: "LinkedIn",
      reply: "Le respondemos en menos de un día hábil.",
      top: "Volver arriba",
      madeWith: "Cuidadosamente desarrollado por humanos en",
      newsTitle: "Novedades por correo", newsText: "Guías y lanzamientos, como mucho una vez al mes. Se da de baja cuando quiera.", newsEmail: "Su correo", newsSend: "Suscribirme", newsDone: "¡Listo! Le escribimos con la próxima novedad.", newsConfirm: "Le enviamos un correo: confírmelo para terminar.", newsDrafted: "Se abrió su correo con la suscripción: solo tiene que enviarlo.", newsInvalid: "Escriba un correo válido.",
    },
    tenure: "{years} años de trayectoria",
    whatsapp: "Escribir por WhatsApp",
    whatsappShort: "WhatsApp",
    whatsappNote: "Escribir por WhatsApp",
    whatsappText: "Hola, quiero consultar por un proyecto.",
    price: { vat: "Cotizamos en dólares estadounidenses. Clientes de Uruguay: + IVA (22 %)" },
    notFound: {
      title: "Página no encontrada",
      description: "Esta página no existe.",
      bubble: "¿Miau?",
      heading: "Este gato se perdió",
      text: "La página que busca no existe o cambió de lugar.",
      back: "Volver al inicio",
      other: "English home",
    },
  },
  en: {
    tagline: "Custom software engineering",
    skip: "Skip to content",
    nav: { faq: "Questions", services: "Services", work: "Work", pricing: "Pricing", process: "How we work", resources: "Resources", hire: "Hire developers", about: "About", contact: "Contact", audit: "Free audit", estimate: "Estimate my project", roi: "Calculate the return", book: "Book a call", firstVersion: "Free first version", news: "News", offers: "Offers", partners: "Partner program", diagnosis: "Free diagnosis", guide: "Guide to selling online in Uruguay (Spanish)", industries: "Solutions by industry", talks: "Talks and workshops" },
    quote: "Get a quote",
    ctaKicker: "Next step",
    ctaNext: "Next opening in the agenda: {when}",
    ctaLaunch: "Launch",
    seeItWorking: "I want to see it working",
    menu: "Menu",
    close: "Close",
    switchTo: "Español",
    switchLabel: "Leer esta página en español",
    language: "Language",
    theme: { toDark: "Switch to dark mode", toLight: "Switch to light mode" },
    partnerBar: { text: "Partner program: earn {rate}% for every business you bring us.", link: "See the program", close: "Dismiss" },
    footer: {
      rights: "All rights reserved.",
      privacy: "Privacy",
      security: "Security",
      terms: "Terms",
      cookies: "No tracking cookies",
      company: "Company",
      tools: "Tools",
      services: "What we do",
      reach: "Talk to us",
      legal: "Legal",
      blurb: "A software engineering studio. Custom sites, apps and systems, with scope and price in writing.",
      meta: "Uruguay · Remote · Spanish and English",
      linkedin: "LinkedIn",
      reply: "We reply within one business day.",
      top: "Back to top",
      madeWith: "Carefully assembled by humans at",
      newsTitle: "News by email", newsText: "Guides and launches, at most once a month. Unsubscribe any time.", newsEmail: "Your email", newsSend: "Subscribe", newsDone: "Done! We'll write with the next update.", newsConfirm: "We've sent you an email: confirm it to finish.", newsDrafted: "Your email app opened with the sign-up: just send it.", newsInvalid: "Please enter a valid email.",
    },
    tenure: "{years} years in business",
    whatsapp: "Message us on WhatsApp",
    whatsappShort: "WhatsApp",
    whatsappNote: "Message us on WhatsApp",
    whatsappText: "Hi, I'd like to ask about a project.",
    price: { vat: "Quotes in US dollars" },
    notFound: {
      title: "Page not found",
      description: "This page does not exist.",
      bubble: "Meow?",
      heading: "This cat got lost",
      text: "The page you are looking for does not exist or has moved.",
      back: "Back to the home page",
      other: "Página en español",
    },
  },
} as const;

export const t = (lang: Lang) => ui[lang];
/** A route with the site's base path, ready for an href. */
export const path = (key: RouteKey, lang: Lang) => withBase(routes[key][lang]);

/** Finds the same page in the other language, so the language switch keeps the reader in place. */
export function alternate(pathname: string, lang: Lang): string {
  const other: Lang = lang === "es" ? "en" : "es";
  const normalized = normalizePath(pathname);
  // Posts have their own slug in each language: the switch leads to the other language's news.
  if (normalized.startsWith(routes.news[lang]) && normalized !== routes.news[lang]) return withBase(routes.news[other]);
  // Industry pages translate their slug; demos keep theirs.
  if (normalized.startsWith(routes.industries[lang]) && normalized !== routes.industries[lang]) {
    const slug = normalized.slice(routes.industries[lang].length).replace(/\/$/, "");
    const match = industries.find((item) => item.slug[lang] === slug);
    return withBase(match ? `${routes.industries[other]}${match.slug[other]}/` : routes.industries[other]);
  }
  const demos = { es: "/demos/", en: "/en/demos/" };
  if (normalized.startsWith(demos[lang])) return withBase(normalized.replace(demos[lang], demos[other]));
  for (const key of Object.keys(routes) as RouteKey[]) {
    if (routes[key][lang] === normalized) return withBase(routes[key][other]);
  }
  return withBase(routes.home[other]);
}
