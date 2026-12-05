// Landing pages per industry (/rubros/<slug>/ and /en/industries/<slug>/). Each entry describes the
// usual problems of that kind of business and what we would build for it. No client names, figures
// or results are claimed: these are capabilities, not case studies.
import type { Lang } from "../shared/i18n";
import type { Need } from "../domain/diagnosis";

export type DemoKey = "clinica" | "restaurante" | "tienda";

type Copy = {
  name: string;
  title: string;
  seoTitle: string;
  description: string;
  lead: string;
  problems: string[];
  features: { icon: string; title: string; text: string }[];
  faq: { q: string; a: string }[];
  whatsapp: string;
};

export type Industry = { slug: Record<Lang, string>; icon: string; service: Need; demo?: DemoKey } & Record<Lang, Copy>;

export const industries: Industry[] = [
  {
    slug: { es: "clinicas", en: "clinics" }, icon: "stethoscope", service: "custom", demo: "clinica",
    es: {
      name: "Clínicas y consultorios",
      title: "Software de turnos y gestión para clínicas en Uruguay",
      seoTitle: "Software para clínicas y consultorios en Uruguay",
      description: "Turnos en línea, recordatorios, agenda por profesional e historia de cada paciente, en un sistema a medida para su clínica. Primera versión gratis en 72 horas.",
      lead: "Turnos en línea, recordatorios y la agenda de cada profesional en un solo lugar, para que la recepción deje de vivir en el teléfono y la planilla.",
      problems: ["Los turnos se dan por teléfono y WhatsApp, y la agenda vive en una planilla o un cuaderno.", "Los pacientes faltan sin avisar y el hueco no se vuelve a ocupar.", "Cada profesional lleva su agenda por separado y nadie ve el día completo."],
      features: [
        { icon: "calendar-check", title: "Turnos en línea", text: "El paciente elige profesional, día y hora desde el celular, a cualquier hora." },
        { icon: "bell-ring", title: "Recordatorios", text: "Aviso por correo o mensaje antes del turno, con opción de confirmar o cancelar." },
        { icon: "users", title: "Agenda por profesional", text: "Cada profesional ve su día; la recepción ve todo el consultorio." },
        { icon: "file-text", title: "Ficha del paciente", text: "Datos, turnos anteriores y notas, con acceso solo para quien corresponde." },
        { icon: "shield-check", title: "Datos protegidos", text: "Permisos por rol y tratamiento de datos según la Ley 18.331." },
        { icon: "bar-chart-3", title: "Informes", text: "Turnos por profesional, ausencias y horarios con más demanda." },
      ],
      faq: [
        { q: "¿Se puede conectar con el sistema que ya usamos?", a: "En muchos casos sí. En la primera llamada vemos qué usa hoy y si conviene integrarlo o reemplazarlo." },
        { q: "¿Los pacientes necesitan instalar algo?", a: "No. Reservan desde el navegador del celular o la computadora." },
        { q: "¿Quién es dueño de los datos de los pacientes?", a: "Su clínica. El sistema y sus datos son suyos, y al terminar le entregamos el código y los accesos." },
      ],
      whatsapp: "Hola, quiero consultar por un sistema de turnos para mi clínica.",
    },
    en: {
      name: "Clinics and practices",
      title: "Booking and practice management software for clinics",
      seoTitle: "Booking software for clinics and practices",
      description: "Online booking, reminders, a calendar per practitioner and patient records, in a custom system for your clinic. Free first version within 72 hours.",
      lead: "Online booking, reminders and every practitioner's calendar in one place, so the front desk stops living on the phone and in a spreadsheet.",
      problems: ["Appointments are taken by phone and WhatsApp, and the calendar lives in a spreadsheet or a notebook.", "Patients miss appointments without notice and the slot stays empty.", "Each practitioner keeps their own calendar and nobody sees the whole day."],
      features: [
        { icon: "calendar-check", title: "Online booking", text: "Patients pick the practitioner, day and time from their phone, at any hour." },
        { icon: "bell-ring", title: "Reminders", text: "An email or message before each appointment, with a way to confirm or cancel." },
        { icon: "users", title: "A calendar per practitioner", text: "Each practitioner sees their day; the front desk sees the whole practice." },
        { icon: "file-text", title: "Patient records", text: "Details, past appointments and notes, visible only to the right people." },
        { icon: "shield-check", title: "Protected data", text: "Role-based permissions and data handled under applicable privacy law." },
        { icon: "bar-chart-3", title: "Reports", text: "Appointments per practitioner, no-shows and the busiest hours." },
      ],
      faq: [
        { q: "Can it connect to the system we already use?", a: "Often, yes. On the first call we look at what you use today and whether to integrate or replace it." },
        { q: "Do patients need to install anything?", a: "No. They book from the browser on their phone or computer." },
        { q: "Who owns the patients' data?", a: "Your clinic does. The system and its data are yours, and at the end you get the code and every credential." },
      ],
      whatsapp: "Hi, I'd like to ask about a booking system for my clinic.",
    },
  },
  {
    slug: { es: "tiendas-de-ropa", en: "clothing-stores" }, icon: "shirt", service: "store", demo: "tienda",
    es: {
      name: "Tiendas de ropa",
      title: "Tienda en línea para marcas de ropa en Uruguay",
      seoTitle: "Tienda en línea para marcas de ropa en Uruguay",
      description: "Tienda propia con talles y colores, stock real, Mercado Pago, envíos a todo el país y facturación electrónica. Vea su tienda funcionando en 72 horas.",
      lead: "Una tienda propia con talles, colores y stock real, cobros con Mercado Pago, envíos a todo el país y la facturación electrónica conectada.",
      problems: ["Las ventas llegan por Instagram y WhatsApp, y cada consulta de talle o precio se responde a mano.", "El stock del local y el de las redes no coinciden, y se vende lo que no hay.", "Cada venta se factura y se anota por separado."],
      features: [
        { icon: "layout-grid", title: "Catálogo con variantes", text: "Talles, colores y fotos por variante, con el stock de cada una." },
        { icon: "credit-card", title: "Cobro en línea", text: "Mercado Pago y tarjetas, con cuotas si usted las ofrece." },
        { icon: "truck", title: "Envíos y retiro", text: "Costos por zona, envío a todo el país y retiro en el local." },
        { icon: "receipt", title: "Facturación electrónica", text: "Cada venta emite su comprobante a través de su proveedor de CFE." },
        { icon: "share-2", title: "Redes conectadas", text: "Enlaces de producto para compartir en Instagram y WhatsApp." },
        { icon: "package", title: "Pedidos en un panel", text: "Todos los pedidos, su estado y el aviso de envío al cliente." },
      ],
      faq: [
        { q: "¿Puedo seguir vendiendo por Instagram?", a: "Sí. La tienda le da enlaces para compartir cada producto, y las ventas quedan registradas en el mismo lugar." },
        { q: "¿Qué pasa con el stock del local?", a: "Se puede llevar un solo stock para el local y la tienda en línea, así no vende lo que no tiene." },
        { q: "¿Necesito facturación electrónica?", a: "Si es contribuyente de IVA, sí. Le explicamos cómo funciona en nuestra guía gratuita para vender en línea." },
      ],
      whatsapp: "Hola, quiero consultar por una tienda en línea para mi marca de ropa.",
    },
    en: {
      name: "Clothing brands",
      title: "Online store for clothing brands",
      seoTitle: "Online store for clothing brands",
      description: "Your own store with sizes and colours, real stock, online payments, nationwide shipping and e-invoicing. See your store working within 72 hours.",
      lead: "Your own store with sizes, colours and real stock, online payments, nationwide shipping and e-invoicing connected.",
      problems: ["Sales come through Instagram and WhatsApp, and every size or price question is answered by hand.", "In-store stock and online stock don't match, so you sell what you don't have.", "Every sale is invoiced and recorded separately."],
      features: [
        { icon: "layout-grid", title: "Catalogue with variants", text: "Sizes, colours and photos per variant, with stock for each one." },
        { icon: "credit-card", title: "Online payments", text: "Cards and local payment providers, with instalments if you offer them." },
        { icon: "truck", title: "Shipping and pick-up", text: "Costs per zone, nationwide shipping and in-store pick-up." },
        { icon: "receipt", title: "E-invoicing", text: "Every sale issues its invoice through your e-invoicing provider." },
        { icon: "share-2", title: "Social media links", text: "Product links to share on Instagram and WhatsApp." },
        { icon: "package", title: "Orders in one panel", text: "Every order, its status and the shipping notice to the customer." },
      ],
      faq: [
        { q: "Can I keep selling on Instagram?", a: "Yes. The store gives you links to share each product, and sales are recorded in the same place." },
        { q: "What about in-store stock?", a: "You can keep a single stock for the shop and the online store, so you never sell what you don't have." },
        { q: "Do I need e-invoicing?", a: "In Uruguay, VAT payers do. Elsewhere we follow the rules where you sell." },
      ],
      whatsapp: "Hi, I'd like to ask about an online store for my clothing brand.",
    },
  },
  {
    slug: { es: "estudios-contables", en: "accounting-firms" }, icon: "calculator", service: "custom",
    es: {
      name: "Estudios contables",
      title: "Sistema de gestión para estudios contables en Uruguay",
      seoTitle: "Sistema de gestión para estudios contables",
      description: "Vencimientos por cliente, pedido y recepción de documentos, tareas del equipo y un portal para sus clientes, en un sistema a medida para su estudio.",
      lead: "Vencimientos por cliente, pedido de documentos, tareas del equipo y un portal donde sus clientes suben lo que les pide, sin perseguirlos por correo.",
      problems: ["Los vencimientos de cada cliente se controlan en planillas y recordatorios sueltos.", "Pedir documentos es una cadena de correos y mensajes que nadie sigue completa.", "No hay una vista de qué tiene pendiente cada persona del equipo."],
      features: [
        { icon: "calendar-clock", title: "Vencimientos por cliente", text: "Calendario de obligaciones con avisos al equipo antes de cada fecha." },
        { icon: "folder-up", title: "Portal de clientes", text: "Sus clientes suben facturas y comprobantes en un lugar ordenado." },
        { icon: "list-checks", title: "Tareas del equipo", text: "Quién hace qué, para cuándo, y qué quedó trabado." },
        { icon: "mail-check", title: "Pedidos automáticos", text: "Recordatorios a los clientes cuando falta un documento." },
        { icon: "shield-check", title: "Accesos por rol", text: "Cada persona ve solo los clientes que le corresponden." },
        { icon: "bar-chart-3", title: "Carga de trabajo", text: "Horas y tareas por cliente para cotizar mejor sus honorarios." },
      ],
      faq: [
        { q: "¿Reemplaza nuestro software contable?", a: "No necesariamente. Suele complementarlo: ordena los vencimientos, los documentos y las tareas alrededor de él." },
        { q: "¿Mis clientes tienen que aprender algo nuevo?", a: "Solo a entrar al portal y subir archivos, desde el celular o la computadora." },
        { q: "¿Tienen un programa para estudios contables?", a: "Sí: si nos recomienda a sus clientes, gana una comisión. Está en nuestro programa de socios." },
      ],
      whatsapp: "Hola, quiero consultar por un sistema para mi estudio contable.",
    },
    en: {
      name: "Accounting firms",
      title: "Practice management system for accounting firms",
      seoTitle: "Practice management system for accounting firms",
      description: "Deadlines per client, document requests, team tasks and a client portal, in a custom system for your firm.",
      lead: "Deadlines per client, document requests, team tasks and a portal where clients upload what you ask for, without chasing them by email.",
      problems: ["Each client's deadlines are tracked in spreadsheets and scattered reminders.", "Requesting documents is a chain of emails and messages nobody follows to the end.", "There's no single view of what each team member has pending."],
      features: [
        { icon: "calendar-clock", title: "Deadlines per client", text: "A calendar of obligations that alerts the team before each date." },
        { icon: "folder-up", title: "Client portal", text: "Clients upload invoices and receipts to one organised place." },
        { icon: "list-checks", title: "Team tasks", text: "Who does what, by when, and what got stuck." },
        { icon: "mail-check", title: "Automatic requests", text: "Reminders to clients when a document is missing." },
        { icon: "shield-check", title: "Role-based access", text: "Everyone sees only the clients assigned to them." },
        { icon: "bar-chart-3", title: "Workload", text: "Hours and tasks per client, to price your fees better." },
      ],
      faq: [
        { q: "Does it replace our accounting software?", a: "Not necessarily. It usually complements it, organising deadlines, documents and tasks around it." },
        { q: "Do my clients have to learn something new?", a: "Only how to sign in to the portal and upload files, from their phone or computer." },
        { q: "Do you have a program for accounting firms?", a: "Yes: if you refer your clients to us, you earn a commission. It's part of our partner program." },
      ],
      whatsapp: "Hi, I'd like to ask about a system for my accounting firm.",
    },
  },
  {
    slug: { es: "restaurantes", en: "restaurants" }, icon: "utensils", service: "store", demo: "restaurante",
    es: {
      name: "Restaurantes y rotiserías",
      title: "Pedidos en línea propios para restaurantes en Uruguay",
      seoTitle: "Pedidos en línea para restaurantes y rotiserías",
      description: "Menú en línea, pedidos para retirar o con envío, cobro con Mercado Pago y el pedido directo a la cocina, sin depender solo de aplicaciones de terceros.",
      lead: "Su menú en línea, pedidos para retirar o con envío y el cobro resuelto, con el pedido llegando directo a la cocina y sin pagar comisión por cada venta a una aplicación.",
      problems: ["Los pedidos llegan por teléfono y WhatsApp, y se toman a mano en hora pico.", "Las aplicaciones de reparto cobran una comisión por cada pedido.", "El menú y los precios hay que cambiarlos en varios lugares a la vez."],
      features: [
        { icon: "book-open", title: "Menú en línea", text: "Categorías, fotos, opciones y agregados, fácil de actualizar." },
        { icon: "shopping-bag", title: "Pedidos propios", text: "Para retirar o con envío, con el horario de cada servicio." },
        { icon: "credit-card", title: "Cobro en línea", text: "Mercado Pago, tarjeta o efectivo al retirar." },
        { icon: "chef-hat", title: "Directo a la cocina", text: "Cada pedido aparece en una pantalla con su estado." },
        { icon: "message-circle", title: "Aviso al cliente", text: "Mensaje cuando el pedido está listo o salió." },
        { icon: "bar-chart-3", title: "Ventas por plato", text: "Qué se vende, a qué hora y qué días." },
      ],
      faq: [
        { q: "¿Tengo que dejar las aplicaciones de reparto?", a: "No. Muchos locales usan los pedidos propios para sus clientes habituales y mantienen las aplicaciones para llegar a nuevos." },
        { q: "¿Se puede usar con mi propio cadete?", a: "Sí. Usted define las zonas, los costos de envío y quién reparte." },
        { q: "¿Cuánto tarda en estar funcionando?", a: "La primera versión la ve en 72 horas, gratis. Un sistema completo de pedidos suele llevar de 4 a 6 semanas." },
      ],
      whatsapp: "Hola, quiero consultar por pedidos en línea para mi restaurante.",
    },
    en: {
      name: "Restaurants and takeaways",
      title: "Your own online ordering for restaurants",
      seoTitle: "Online ordering for restaurants and takeaways",
      description: "An online menu, pick-up and delivery orders, online payment and orders straight to the kitchen, without relying only on third-party apps.",
      lead: "Your menu online, pick-up or delivery orders and payment sorted, with each order going straight to the kitchen and no commission per sale to an app.",
      problems: ["Orders come by phone and WhatsApp and are taken by hand at rush hour.", "Delivery apps charge a commission on every order.", "The menu and prices have to be changed in several places at once."],
      features: [
        { icon: "book-open", title: "Online menu", text: "Categories, photos, options and extras, easy to update." },
        { icon: "shopping-bag", title: "Your own orders", text: "Pick-up or delivery, with the hours of each service." },
        { icon: "credit-card", title: "Online payment", text: "Cards, online wallets or cash on pick-up." },
        { icon: "chef-hat", title: "Straight to the kitchen", text: "Each order shows up on a screen with its status." },
        { icon: "message-circle", title: "Customer updates", text: "A message when the order is ready or on its way." },
        { icon: "bar-chart-3", title: "Sales per dish", text: "What sells, at what time and on which days." },
      ],
      faq: [
        { q: "Do I have to leave the delivery apps?", a: "No. Many places use their own ordering for regulars and keep the apps to reach new customers." },
        { q: "Can I use my own courier?", a: "Yes. You set the zones, the delivery fees and who delivers." },
        { q: "How long until it's running?", a: "You see the first version within 72 hours, free. A complete ordering system usually takes 4 to 6 weeks." },
      ],
      whatsapp: "Hi, I'd like to ask about online ordering for my restaurant.",
    },
  },
];

export const industryPath = (lang: Lang, slug?: string) =>
  `${lang === "es" ? "/rubros/" : "/en/industries/"}${slug ? `${slug}/` : ""}`;
