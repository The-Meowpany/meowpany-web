// Case studies. `cards` is what the work page lists; a case with a `study` uses the shared page
// (src/views/CaseStudy.astro). What a case says has to be checkable in its repository, and nothing is
// called a result until it has been measured.
import { favus } from "./casesMore";
import { bonvia, chronocode, poolpa, sitedock } from "./casesOwn";
import type { Lang, RouteKey } from "./i18n";

/** The drawing behind the name (src/components/CaseArt.astro). */
export type Art = "waves" | "rings" | "bridge" | "fan" | "stack" | "commits" | "hive";
export type Screen = { file: string; label: string; alt: string };
export type Study = {
  kicker: string; badge: string; lead: string; whatsapp: string;
  figures: [value: string, text: string][];
  screensTitle?: string; screensNote?: string; screens?: Screen[];
  /** A contest or event the project took part in; image is public/cases/<file>.webp. */
  event?: { image: string; alt: string; title: string; text: string; facts?: [value: string, text: string][] };
  /** An idea told as a flow of steps, and what it changes for each side. */
  proposal?: { title: string; lead: string; steps: [icon: string, name: string, text: string][]; sides: [icon: string, name: string, text: string][] };
  problemTitle: string; problem: string[];
  /** Small facts next to the problem: who it is for, where, what we did. */
  facts: [term: string, detail: string][];
  modulesTitle: string; modulesLead: string; modules: [icon: string, title: string, text: string][];
  decisionsTitle: string; decisions: [icon: string, title: string, text: string][];
  stateTitle: string; stateLead: string; state: [kind: "done" | "now" | "next", title: string, text: string][]; limits: string;
  ctaTitle: string; ctaText: string;
};
export type Case = {
  key: RouteKey; name: string; art: Art;
  /** A client's own emblem and lettering, public/cases/<file>.svg. */
  mark?: string;
  inDevelopment?: true;
  /** Background of the hero and the card, and the colour of its lines. */
  colors: [from: string, to: string, line: string];
  card: Record<Lang, { badge: string; title: string; text: string; with?: string }>;
  logos?: string[];
  /** Background of the strip that shows them, for logos drawn in white. */
  logosOn?: "night";
  study?: Record<Lang, Study>;
};

const cedrela: Case = {
  key: "caseCedrela", name: "Cedrela", art: "rings", mark: "cedrela-mark", colors: ["#3a4354", "#14181f", "#d6b370"],
  card: {
    es: { badge: "Aplicación de escritorio · Cliente en Bolivia", title: "Toda la gestión de un salón de eventos, en su propia computadora", text: "Reservas, clientes, finanzas, plano de mesas y reportes, sin servidor, sin suscripción y sin depender de internet." },
    en: { badge: "Desktop application · Client in Bolivia", title: "The whole of an event venue, managed on its own computer", text: "Bookings, customers, finances, seating plans and reports, with no server, no subscription and no need for the internet." },
  },
  study: {
    es: {
      kicker: "Salón de eventos · Cochabamba, Bolivia", badge: "Versión 0.7", whatsapp: "Hola, vi el caso Cedrela y quiero consultar por un sistema.",
      lead: "Un sistema de escritorio que reúne la operación completa de un salón de eventos y funciona sin internet, en la computadora del cliente.",
      figures: [["0", "servidores y suscripciones obligatorias"], ["99", "pruebas automáticas aprobadas"], ["2", "idiomas: español e inglés"], ["1", "archivo para respaldar todo el negocio"]],
      screensTitle: "Así se ve", screensNote: "Capturas reales del sistema. Los nombres y los importes son de ejemplo.",
      screens: [
        { file: "cedrela-panel", label: "Inicio", alt: "Panel de inicio con eventos de la semana, ingresos, egresos y dinero disponible" },
        { file: "cedrela-plano", label: "Plano del salón", alt: "Editor del plano con mesas, escenario, barra e invitados ubicados" },
        { file: "cedrela-reserva", label: "Reserva", alt: "Ficha de una reserva con su detalle económico, cobros y tareas" },
        { file: "cedrela-finanzas", label: "Finanzas", alt: "Movimientos de caja y banco con ingresos y gastos" },
        { file: "cedrela-estadisticas", label: "Estadísticas", alt: "Ventas, cobros y eventos por mes" },
      ],
      problemTitle: "El pedido", problem: ["Un salón de eventos vive de muchas cosas a la vez: consultas, fechas, señas, proveedores, personal, inventario y cuentas. Cuando cada una está en una planilla distinta, se cruzan reservas y no se sabe cuánto deja cada evento.", "El sistema tenía que centralizar todo, ser propio, funcionar aunque no haya conexión y poder mudarse a otra computadora sin ayuda de un técnico."],
      facts: [["Cliente", "Cedrela, salón de eventos"], ["Lugar", "Cochabamba, Bolivia"], ["Qué hicimos", "Diseño, desarrollo, pruebas y guías de uso"], ["Plataforma", "Windows, con acceso desde celulares en la red del local"]],
      modulesTitle: "Qué resuelve", modulesLead: "Cada área trabaja sobre los mismos datos.",
      modules: [["calendar-check", "Reservas sin cruces", "Controla horarios, armado, desarme y capacidad. Lista de espera y fechas alternativas."], ["users", "Clientes y ventas", "Embudo, seguimientos, cotizaciones con versiones y comisiones."], ["layout-dashboard", "Plano de mesas", "Se arrastra, gira y mide en metros, con invitados, plantillas e impresión."], ["wallet", "Finanzas", "Cajas, bancos, varias monedas, planes de pago, presupuesto, arqueo y conciliación."], ["scale", "Contabilidad", "Partida doble automática, balance y resultado de cada evento."], ["package", "Día del evento", "Inventario, personal, tareas, actas firmadas y cierre con daños."], ["file-text", "Documentos", "Cotización, contrato, recibo y documentos propios con variables."], ["workflow", "Automatizaciones", "Reglas que escribe el propio salón, sin programar."], ["chart-line", "Reportes", "Panel, estadísticas y un generador con exportación a Excel."]],
      decisionsTitle: "Decisiones que importan",
      decisions: [["hard-drive", "Infraestructura propia", "Los datos viven en la computadora del cliente. Nadie puede cortarle el servicio."], ["wifi-off", "Sin conexión primero", "Todo lo central funciona sin internet. En la red del local, otros equipos se conectan con un QR."], ["coins", "Dinero exacto", "Se guarda en centavos enteros. Un movimiento no se borra: se revierte, y queda la historia."], ["scroll-text", "Auditoría", "Cada operación sensible queda registrada y encadenada, para detectar cambios posteriores."], ["archive-restore", "Respaldo portable", "Un solo archivo, que se puede cifrar, restaura el negocio completo en otra computadora."], ["sliders-horizontal", "A medida del salón", "Campos, tablas, etapas, documentos y permisos que el cliente cambia sin llamarnos."]],
      stateTitle: "En qué está", stateLead: "Lo que ya funciona y lo que sigue.",
      state: [["done", "Operación y finanzas", "Reservas, clientes, contabilidad, eventos, documentos y reportes."], ["done", "Trabajo en red", "Otros equipos y celulares en la red del local."], ["next", "Después", "Socios, cifrado de la base en uso e instalador con firma digital."], ["next", "Resultados", "Se publican cuando el cliente los mida y los apruebe."]],
      limits: "El sistema lleva la contabilidad de gestión. No emite facturas fiscales ni reemplaza obligaciones ante el Servicio de Impuestos Nacionales de Bolivia, y lo aclara en pantalla.",
      ctaTitle: "¿Su negocio también vive en diez planillas?", ctaText: "Cuéntenos cómo trabaja hoy. Le mostramos una primera versión funcionando en 72 horas.",
    },
    en: {
      kicker: "Event venue · Cochabamba, Bolivia", badge: "Version 0.7", whatsapp: "Hi, I saw the Cedrela case and I'd like to ask about a system.",
      lead: "A desktop system that brings the whole operation of an event venue together and works offline, on the client's own computer.",
      figures: [["0", "servers and mandatory subscriptions"], ["99", "automated tests passing"], ["2", "languages: Spanish and English"], ["1", "file to back up the entire business"]],
      screensTitle: "What it looks like", screensNote: "Real screenshots of the system. Names and amounts are samples.",
      screens: [
        { file: "cedrela-panel", label: "Home", alt: "Home dashboard with the week's events, income, expenses and available money" },
        { file: "cedrela-plano", label: "Floor plan", alt: "Floor plan editor with tables, stage, bar and seated guests" },
        { file: "cedrela-reserva", label: "Reservation", alt: "A reservation's file with its price breakdown, payments and tasks" },
        { file: "cedrela-finanzas", label: "Finance", alt: "Cash and bank movements with income and expenses" },
        { file: "cedrela-estadisticas", label: "Statistics", alt: "Sales, collections and events by month" },
      ],
      problemTitle: "The request", problem: ["An event venue runs on many things at once: inquiries, dates, deposits, suppliers, staff, inventory and accounts. When each one lives in a different spreadsheet, bookings clash and nobody knows what each event really earns.", "The system had to bring it all together, belong to the client, work without a connection and move to another computer without a technician."],
      facts: [["Client", "Cedrela, event venue"], ["Place", "Cochabamba, Bolivia"], ["What we did", "Design, development, testing and user guides"], ["Platform", "Windows, with phones joining over the venue's network"]],
      modulesTitle: "What it solves", modulesLead: "Every area works on the same data.",
      modules: [["calendar-check", "Bookings that never clash", "It checks times, setup, teardown and capacity. Waiting list and alternative dates."], ["users", "Customers and sales", "Pipeline, follow-ups, versioned quotes and commissions."], ["layout-dashboard", "Seating plan", "Drag, rotate and measure in meters, with guests, templates and printing."], ["wallet", "Finance", "Cash, banks, several currencies, payment plans, budgets, counts and reconciliation."], ["scale", "Accounting", "Automatic double entry, balance sheet and each event's profit."], ["package", "Event day", "Inventory, staff, tasks, signed handovers and closing with damages."], ["file-text", "Documents", "Quote, contract, receipt and the venue's own documents with variables."], ["workflow", "Automations", "Rules the venue writes itself, without programming."], ["chart-line", "Reports", "Dashboard, statistics and a builder with Excel export."]],
      decisionsTitle: "Decisions that matter",
      decisions: [["hard-drive", "Owned infrastructure", "The data lives on the client's computer. Nobody can switch the service off."], ["wifi-off", "Offline first", "Everything essential works without internet. On the venue's network, other devices join with a QR code."], ["coins", "Exact money", "Stored in whole cents. A movement is never deleted: it is reversed, and the history stays."], ["scroll-text", "Audit trail", "Every sensitive operation is recorded and chained, so later changes are detected."], ["archive-restore", "Portable backup", "A single file, which can be encrypted, restores the whole business on another computer."], ["sliders-horizontal", "Made for the venue", "Fields, tables, stages, documents and permissions the client changes without calling us."]],
      stateTitle: "Where it stands", stateLead: "What already works and what comes next.",
      state: [["done", "Operations and finance", "Bookings, customers, accounting, events, documents and reports."], ["done", "Network use", "Other computers and phones on the venue's network."], ["next", "Next", "Partners, encryption of the live database and a digitally signed installer."], ["next", "Results", "Published once the client has measured and approved them."]],
      limits: "The system handles management accounting. It doesn't issue tax invoices or replace obligations to Bolivia's tax authority (SIN), and it says so on screen.",
      ctaTitle: "Does your business live in ten spreadsheets too?", ctaText: "Tell us how you work today. We'll show you a first working version within 72 hours.",
    },
  },
};

const cauce: Case = {
  key: "caseCauce", name: "CAUCE", art: "waves", inDevelopment: true, colors: ["#0f6f5c", "#052c27", "#8ff0d2"], logos: ["bloomberg-philanthropies", "canelones", "el-abrojo"],
  card: {
    es: { badge: "Código abierto · Proyecto propio", title: "Una red abierta de estaciones ambientales para Canelones", text: "Cuatro estaciones diseñadas para medir 21 variables del aire, el suelo y el clima, aunque se caiga la conexión.", with: "Con el apoyo de" },
    en: { badge: "Open source · Our own project", title: "An open network of environmental stations for Canelones", text: "Four stations designed to measure 21 variables of the air, the soil and the weather, even when the connection drops.", with: "Supported by" },
  },
};

export const cases: Case[] = [cedrela, cauce, sitedock, bonvia, poolpa, chronocode, favus];
export const caseOf = (key: RouteKey) => cases.find((item) => item.key === key)!;

/** Intrinsic size of the logos, so the page doesn't move while they load. */
export const logoSize: Record<string, [width: number, height: number]> = { "bloomberg-philanthropies": [520, 162], "canelones": [302, 300], "el-abrojo": [213, 300], "xprize-gemini": [629, 176], "google": [592, 192] };
