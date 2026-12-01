// Search titles and descriptions per route, in one place. Titles name what people search for
// (software, sitios web, Uruguay) and stay under ~60 characters with the brand; descriptions run
// 120-160 characters. A page without an entry keeps the title and description its view passes in.
import { type Lang, type RouteKey, routes } from "./i18n";
import { withoutBase } from "./lib/url";

type Entry = { title: string; description: string };

export const seo: Partial<Record<RouteKey, Record<Lang, Entry>>> = {
  home: {
    es: { title: "Ingeniería de software a medida en Uruguay", description: "Software a medida, sistemas de gestión, aplicaciones y sitios web para empresas de Uruguay. Vea una primera versión funcionando en 72 horas, antes de pagar." },
    en: { title: "Custom software engineering from Uruguay", description: "Custom software, business systems, apps and websites, built in Uruguay. See a first working version within 72 hours, before you pay anything." },
  },
  services: {
    es: { title: "Desarrollo de software y sitios web", description: "Software y aplicaciones a medida, tiendas en línea, sitios web, soporte y desarrolladores para empresas de Uruguay: qué incluye cada servicio y sus plazos." },
    en: { title: "Software and website development services", description: "Custom software and apps, online stores, websites, support and developers for hire: what each service includes and how long it takes." },
  },
  work: {
    es: { title: "Casos y proyectos de software", description: "Proyectos de The Meowpany: el problema de cada cliente, lo que construimos y el resultado medido. Conozca Cedrela, CAUCE, BONVIA y más." },
    en: { title: "Software projects and case studies", description: "The Meowpany projects: each client's problem, what we built and the measured result. Meet Cedrela, CAUCE, BONVIA and more." },
  },
  caseCedrela: {
    es: { title: "Cedrela: sistema para un salón de eventos", description: "Reservas, clientes, finanzas, plano de mesas y reportes en una aplicación de escritorio que funciona sin internet. Caso de The Meowpany en Bolivia." },
    en: { title: "Cedrela: a system for an event venue", description: "Bookings, customers, finances, seating plans and reports in a desktop application that works offline. A case by The Meowpany in Bolivia." },
  },
  caseFavus: {
    es: { title: "FAVUS: aprender entre pares con desafíos reales", description: "Propuesta de aprendizaje en línea inspirada en una colmena: grupos pequeños, problemas reales de comunidades y evaluación hecha por personas." },
    en: { title: "FAVUS: peer learning with real challenges", description: "An online learning proposal inspired by a beehive: small groups, real problems from communities and assessment done by people." },
  },
  caseBonvia: {
    es: { title: "BONVIA: ayuda humanitaria comprobable", description: "Coordina ayuda entre organizaciones y registra por separado lo prometido, lo enviado y lo recibido. Proyecto propio de The Meowpany, listo para un piloto." },
    en: { title: "BONVIA: humanitarian aid you can check", description: "It coordinates aid between organizations and records what was pledged, sent and received separately. The Meowpany's own project, ready for a pilot." },
  },
  caseSitedock: {
    es: { title: "SiteDock: ingresos mensuales por sitios web", description: "Publicación, copias, mantenimiento y cobros recurrentes para freelancers que hacen sitios web. Un proyecto propio de The Meowpany." },
    en: { title: "SiteDock: monthly income from websites", description: "Publishing, backups, maintenance and recurring billing for freelancers who build websites. One of The Meowpany's own projects." },
  },
  casePoolpa: {
    es: { title: "POOLPA: motor de probabilidad financiera", description: "Pronóstico, simulación y riesgo con estadística explicable, a través de una API para instituciones. Tecnología propietaria de The Meowpany." },
    en: { title: "POOLPA: a financial probability engine", description: "Forecasting, simulation and risk with explainable statistics, through an API for institutions. The Meowpany's proprietary technology." },
  },
  caseChronocode: {
    es: { title: "Chronocode: la historia de un repositorio", description: "Reproduce cómo se escribió un proyecto, línea por línea y sin inventar nada: reproductor web, terminal, mapa de arquitectura y video." },
    en: { title: "Chronocode: a repository's history", description: "It replays how a project was written, line by line and inventing nothing: web player, terminal, architecture map and video." },
  },
  caseCauce: {
    es: { title: "CAUCE: red abierta de estaciones ambientales", description: "Estaciones autónomas, nodo central y datos abiertos para Canelones: código abierto, con El Abrojo, la Intendencia de Canelones y Bloomberg Philanthropies." },
    en: { title: "CAUCE: open environmental sensor network", description: "Autonomous stations, a central node and open data for Canelones, Uruguay: open source, with El Abrojo, Canelones and Bloomberg Philanthropies." },
  },
  pricing: {
    es: { title: "Cuánto cuesta un software o sitio web", description: "Cómo cotizamos sitios, tiendas y sistemas a medida en Uruguay: precio cerrado por escrito según sus requisitos, y nada que pagar antes de ver la primera versión." },
    en: { title: "How much custom software costs", description: "How we price websites, stores and custom systems: a fixed price in writing based on your requirements, and nothing to pay before you see the first version." },
  },
  quote: {
    es: { title: "Cotizar un software o sitio web", description: "Pida la cotización de su sistema, aplicación, tienda en línea o sitio web en 2 minutos. Le respondemos en un día hábil con lo que incluiría su primera versión." },
    en: { title: "Get a quote for software or a website", description: "Ask for a quote for your system, app, online store or website in 2 minutes. We reply within one business day with what your first version would include." },
  },
  process: {
    es: { title: "Metodología de desarrollo de software", description: "Ciclo de vida de 9 etapas, estimación por puntos de función (IFPUG), requisitos ISO/IEC/IEEE 29148, planificación PERT y pruebas trazables en cada proyecto." },
    en: { title: "Our software development methodology", description: "A 9-stage lifecycle, IFPUG function point estimates, ISO/IEC/IEEE 29148 requirements, PERT planning and traceable tests on every project." },
  },
  about: {
    es: { title: "Estudio uruguayo de ingeniería de software", description: "The Meowpany es un estudio uruguayo de ingeniería de software: socios desarrolladores que diseñan y entregan sistemas que el cliente controla y posee." },
    en: { title: "A software engineering studio in Uruguay", description: "The Meowpany is a software engineering studio in Uruguay: partner developers who design and deliver systems their clients understand, control and own." },
  },
  resources: {
    es: { title: "Herramientas gratuitas para su proyecto", description: "Diagnóstico de 2 minutos, auditoría de su sitio, estimador de proyectos, calculadora de retorno y guía para vender en línea en Uruguay. Gratis, sin registrarse." },
    en: { title: "Free tools for your software project", description: "A 2-minute diagnosis, a website audit, a project estimator and a return calculator. Free, with no sign-up, and nothing is sent without your consent." },
  },
  contact: {
    es: { title: "Contacto: hablemos de su proyecto", description: "Escríbanos por correo o WhatsApp, agende una llamada de 30 minutos o pida una cotización para su software o sitio web. Respondemos en menos de un día hábil." },
    en: { title: "Contact us about your project", description: "Email or message us, book a 30-minute call or ask for a quote for your software or website. We reply within one business day." },
  },
  hire: {
    // In Spanish this is a section of the services page, which has its own entry.
    es: { title: "Desarrolladores para equipos del exterior", description: "Desarrolladores uruguayos que se suman a equipos de Estados Unidos, en un horario compatible, por hora o con dedicación completa." },
    en: { title: "Hire Uruguayan developers in your time zone", description: "Uruguayan developers who join your team during your working day, hourly or full time, with weekly reports and a two-week trial with no penalty." },
  },
  audit: {
    es: { title: "Auditoría web gratuita: velocidad y SEO", description: "Analice gratis la velocidad, la accesibilidad y el SEO de su sitio en celulares, con las correcciones ordenadas por impacto. Sin registrarse." },
    en: { title: "Free website audit: speed and SEO", description: "Check your site's speed, accessibility and SEO on phones for free, with the fixes ranked by impact. No sign-up needed." },
  },
  estimate: {
    es: { title: "Estimador de proyectos de software", description: "Describa su sistema y obtenga al instante alcance, plazo y un rango de precio orientativo, calculados por puntos de función (IFPUG). Gratis." },
    en: { title: "Software project estimator", description: "Describe your system and instantly get scope, timeline and an indicative price range, sized with IFPUG function points. Free." },
  },
  roi: {
    es: { title: "Calculadora de retorno de un software", description: "Calcule cuánto le cuesta hoy trabajar a mano y en cuántos meses se paga un sistema o una tienda en línea. El cálculo ocurre en su navegador." },
    en: { title: "Software return on investment calculator", description: "See what manual work costs you today and how many months a system or online store takes to pay for itself. The math runs in your browser." },
  },
  book: {
    es: { title: "Agendar una llamada de 30 minutos", description: "Elija día y hora para una videollamada de 30 minutos con quienes van a construir su proyecto. Sin costo y sin compromiso." },
    en: { title: "Book a 30-minute call", description: "Pick a day and time for a 30-minute video call with the people who will build your project. Free and with no strings attached." },
  },
  news: {
    es: { title: "Novedades de ingeniería de software", description: "Lanzamientos, método de trabajo y guías prácticas de The Meowpany para empresas de Uruguay que quieren vender y trabajar mejor con software." },
    en: { title: "Software engineering news and guides", description: "Launches, how we work and practical guides from The Meowpany for businesses that want to sell and work better with software." },
  },
  offers: {
    es: { title: "Beneficios y condiciones especiales", description: "Soporte incluido con su sitio o tienda, meses gratis en el soporte anual, referidos, condiciones para emprendimientos, ONG y cámaras, y cuotas sin interés." },
    en: { title: "Offers and special terms", description: "Support included with your website or store, free months on annual support, referrals, terms for startups, non-profits and chambers, and interest-free instalments." },
  },
  partners: {
    es: { title: "Programa de socios con comisión", description: "Estudios contables y vendedores independientes ganan una comisión por cada empresa que nos presentan. Convenios para cámaras empresariales de Uruguay." },
    en: { title: "Partner program with commission", description: "Accounting firms and independent closers earn a commission for every business they bring us. Agreements for business chambers and associations." },
  },
  diagnosis: {
    es: { title: "Diagnóstico gratuito de 2 minutos", description: "Cinco preguntas sobre cómo trabaja hoy su empresa y una recomendación concreta: sitio web, tienda en línea, software a medida, soporte o desarrolladores." },
    en: { title: "Free 2-minute diagnosis", description: "Five questions about how your business works today and a concrete recommendation: website, online store, custom software, support or developers." },
  },
  privacy: {
    es: { title: "Política de privacidad", description: "Cómo The Meowpany trata los datos personales que recibe por este sitio, según la Ley 18.331 de Protección de Datos Personales de Uruguay." },
    en: { title: "Privacy policy", description: "How The Meowpany handles the personal data it receives through this site, under Uruguay's Personal Data Protection Law 18,331." },
  },
  industries: {
    es: { title: "Software y tiendas por rubro en Uruguay", description: "Sistemas, tiendas y pedidos en línea para clínicas, tiendas de ropa, estudios contables y restaurantes de Uruguay, con demostraciones que puede probar ahora." },
    en: { title: "Software and online stores by industry", description: "Systems, online stores and ordering for clinics, clothing brands, accounting firms and restaurants, with demos you can try right now." },
  },
  talks: {
    es: { title: "Charlas y talleres gratuitos para pymes", description: "Charlas prácticas y gratuitas para pymes de Uruguay: vender en línea, facturación electrónica, digitalizar la gestión y cómo contratar software." },
    en: { title: "Free talks and workshops for businesses", description: "Free, practical talks for small businesses: selling online, e-invoicing, going digital and how to hire software well." },
  },
  faq: {
    es: { title: "Preguntas frecuentes sobre software a medida", description: "Plazos, precio, pagos, garantía, propiedad del código, soporte y primera versión gratis: las preguntas que nos hacen antes de contratar, respondidas sin vueltas." },
    en: { title: "Questions about custom software", description: "Timelines, pricing, payments, warranty, code ownership, support and the free first version: what people ask us before hiring, answered plainly." },
  },
  security: {
    es: { title: "Seguridad y protección de datos", description: "Cómo protegemos los datos y los sistemas de nuestros clientes: accesos con segundo factor, copias cifradas, repositorios privados y la Ley 18.331." },
    en: { title: "Security and data protection", description: "How we protect our clients' data and systems: two-factor access, encrypted backups, private repositories and Uruguay's data protection law." },
  },
  terms: {
    es: { title: "Términos y condiciones", description: "Condiciones de uso del sitio y de las propuestas de The Meowpany: cotizaciones, primera versión gratuita, pagos, garantía y propiedad del código." },
    en: { title: "Terms and conditions", description: "Terms for this site and for The Meowpany's proposals: quotes, the free first version, payments, warranty and code ownership." },
  },
};

/** The route a path belongs to, in the page's language. */
export function routeOf(pathname: string, lang: Lang): RouteKey | undefined {
  const local = withoutBase(pathname);
  const normalized = local.endsWith("/") ? local : `${local}/`;
  return (Object.keys(routes) as RouteKey[]).find((key) => routes[key][lang] === normalized);
}

export const seoFor = (pathname: string, lang: Lang): Entry | undefined => {
  const key = routeOf(pathname, lang);
  return key ? seo[key]?.[lang] : undefined;
};
