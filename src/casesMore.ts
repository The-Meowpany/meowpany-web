// Case studies for FAVUS (a concept) and Justilayfe (a delivered store).
import type { Case } from "./cases";

export const justilayfe: Case = {
  key: "caseJustilayfe", name: "Justilayfe", art: "cart", colors: ["#b5366b", "#360d24", "#ffc2d8"],
  card: {
    es: { badge: "Catálogo en línea · Tienda mayorista", title: "Un catálogo donde el pedido se arma solo y llega por WhatsApp", text: "El cliente recorre, llena su carrito y lo envía listo. La tienda carga productos y stock desde su panel." },
    en: { badge: "Online catalog · Wholesale store", title: "A catalog where the order builds itself and lands on WhatsApp", text: "Customers browse, fill their cart and send it ready to go. The store manages products and stock from its panel." },
  },
  study: {
    es: {
      kicker: "Tienda mayorista", badge: "Entregado", whatsapp: "Hola, vi el caso Justilayfe y quiero consultar por un catálogo.",
      lead: "Un catálogo interactivo con carrito para una tienda mayorista. El pedido se arma en la web y se cierra por WhatsApp.",
      figures: [["1", "carrito por cliente, armado en línea"], ["1", "panel para productos y stock"], ["WhatsApp", "donde se cierra cada pedido"], ["0", "pasarelas de pago de por medio"]],
      problemTitle: "El pedido", problem: ["Vender por mayor a través de mensajes obliga a repetir lo mismo con cada cliente: qué hay, cuánto sale y qué queda. Y el pedido llega repartido en veinte mensajes.", "La tienda necesitaba mostrar todo en un solo lugar y recibir cada pedido completo, sin dejar de atender por el canal que sus clientes ya usan."],
      facts: [["Cliente", "Justilayfe, tienda mayorista"], ["Qué hicimos", "Catálogo, carrito y panel de administración"], ["Cierre de la venta", "Por WhatsApp, con una persona"], ["Quién lo administra", "La propia tienda"]],
      modulesTitle: "Qué resuelve", modulesLead: "Del catálogo al mensaje, sin volver a escribir nada.",
      modules: [["layout-grid", "Catálogo", "Los productos, a la vista y en un solo lugar."], ["shopping-cart", "Carrito", "Cada cliente arma su pedido a su ritmo."], ["message-circle", "Envío por WhatsApp", "Al terminar, el pedido se abre escrito en el chat."], ["package-plus", "Carga de productos", "La tienda agrega y modifica lo que vende."], ["boxes", "Stock", "Se actualiza desde el mismo panel."], ["layout-dashboard", "Administración", "Todo en un panel propio, sin depender de nosotros."]],
      decisionsTitle: "Decisiones que importan",
      decisions: [["message-circle", "El canal de siempre", "No obliga a nadie a cambiar de costumbre: la venta sigue en WhatsApp."], ["user-round", "Cierra una persona", "El pago, el envío y los detalles se acuerdan hablando."], ["key-round", "Autonomía", "Cambiar un producto no requiere pedirle nada a un técnico."]],
      stateTitle: "En qué quedó", stateLead: "Lo que se construyó.",
      state: [["done", "Catálogo y carrito", "Para quien compra."], ["done", "Pedido por WhatsApp", "Completo y en un mensaje."], ["done", "Panel", "Productos y stock."]],
      limits: "Contamos lo que se construyó. No publicamos cifras de venta porque no las medimos.",
      ctaTitle: "¿Sus pedidos llegan en veinte mensajes?", ctaText: "Cuéntenos qué vende. Le mostramos una primera versión funcionando en 72 horas.",
    },
    en: {
      kicker: "Wholesale store", badge: "Delivered", whatsapp: "Hi, I saw the Justilayfe case and I'd like to ask about a catalog.",
      lead: "An interactive catalog with a cart for a wholesale store. The order is built on the web and closed over WhatsApp.",
      figures: [["1", "cart per customer, built online"], ["1", "panel for products and stock"], ["WhatsApp", "where every order is closed"], ["0", "payment gateways in between"]],
      problemTitle: "The request", problem: ["Selling wholesale through messages means repeating the same thing to every customer: what's available, how much it costs and what's left. And the order arrives spread over twenty messages.", "The store needed to show everything in one place and receive each order complete, while still serving people on the channel they already use."],
      facts: [["Client", "Justilayfe, wholesale store"], ["What we did", "Catalog, cart and admin panel"], ["Closing the sale", "Over WhatsApp, with a person"], ["Who runs it", "The store itself"]],
      modulesTitle: "What it solves", modulesLead: "From the catalog to the message, without retyping anything.",
      modules: [["layout-grid", "Catalog", "The products, in view and in one place."], ["shopping-cart", "Cart", "Each customer builds the order at their own pace."], ["message-circle", "Sent over WhatsApp", "When it's ready, the order opens written in the chat."], ["package-plus", "Product entry", "The store adds and edits what it sells."], ["boxes", "Stock", "Updated from the same panel."], ["layout-dashboard", "Administration", "Everything in the store's own panel, without relying on us."]],
      decisionsTitle: "Decisions that matter",
      decisions: [["message-circle", "The usual channel", "Nobody has to change habits: the sale stays on WhatsApp."], ["user-round", "A person closes it", "Payment, delivery and details are agreed by talking."], ["key-round", "Independence", "Changing a product takes no call to a technician."]],
      stateTitle: "Where it ended up", stateLead: "What was built.",
      state: [["done", "Catalog and cart", "For the buyer."], ["done", "Order over WhatsApp", "Complete and in one message."], ["done", "Panel", "Products and stock."]],
      limits: "We describe what was built. We publish no sales figures because we didn't measure them.",
      ctaTitle: "Do your orders arrive in twenty messages?", ctaText: "Tell us what you sell. We'll show you a first working version within 72 hours.",
    },
  },
};

export const favus: Case = {
  key: "caseFavus", name: "FAVUS", art: "hive", colors: ["#b87514", "#3a2005", "#ffdf9e"],
  card: {
    es: { badge: "Propuesta educativa · Proyecto propio", title: "Aprender en grupo, resolviendo problemas que alguien necesita resolver", text: "Una red donde se aprende construyendo, se certifica enseñando y lo creado queda abierto para todos." },
    en: { badge: "Education proposal · Our own project", title: "Learning in groups by solving problems someone needs solved", text: "A network where people learn by building, certify by teaching and leave what they make open to everyone." },
  },
  study: {
    es: {
      kicker: "Educación entre pares", badge: "Propuesta", whatsapp: "Hola, vi la propuesta FAVUS y quiero conversar.",
      lead: "Un modelo de aprendizaje en línea inspirado en una colmena: grupos pequeños, desafíos reales de comunidades y evaluación hecha por personas.",
      figures: [["4", "pilares del modelo"], ["4", "roles en cada grupo"], ["5", "pasos, del desafío a la tutoría"], ["0", "exámenes de opción múltiple"]],
      problemTitle: "El problema", problem: ["Quien estudia en línea suele estar solo, frente a contenido que mira y olvida. Y lo que practica son ejercicios inventados, que nadie va a usar.", "Mientras tanto, escuelas rurales, organizaciones y municipios tienen problemas concretos sin resolver. FAVUS propone juntar las dos cosas."],
      facts: [["Nombre", "Foundation for Active Virtual and Universal Studies"], ["Para quién", "Estudiantes, docentes, escuelas y comunidades"], ["Qué hicimos", "El modelo, sus reglas y el recorrido"], ["Enfoque", "Personas que enseñan y evalúan a personas"]],
      modulesTitle: "Cómo se aprende", modulesLead: "El recorrido de cada estudiante, de principio a fin.",
      modules: [["flag", "Un desafío real", "Se elige un problema cargado por una escuela, una organización o un municipio."], ["users", "Un enjambre", "Un grupo chico con cuatro roles: facilita, documenta, critica y ejecuta."], ["hammer", "Una solución", "Se investiga, se diseña y se construye en conjunto."], ["messages-square", "Una evaluación abierta", "La revisan pares avanzados y personas expertas, con criterios a la vista."], ["hand-heart", "Una entrega", "La solución llega a la comunidad que la pidió."], ["graduation-cap", "Una enseñanza", "Para certificar, se le enseña a la siguiente cohorte."]],
      decisionsTitle: "Los cuatro pilares",
      decisions: [["hexagon", "Enjambres", "Aprender en grupo y enseñar a quienes siguen."], ["globe", "Desafíos reales", "Un banco de problemas cargados por comunidades."], ["folder-open", "Portafolio abierto", "Lo construido, con licencia Creative Commons, habla por cada estudiante."], ["library", "Biblioteca común", "Todo el material queda abierto, y su reutilización suma reputación."]],
      stateTitle: "En qué está", stateLead: "Es una propuesta, y la contamos como tal.",
      state: [["done", "Modelo", "Pilares, roles y recorrido definidos."], ["next", "Aliados", "Escuelas y organizaciones que aporten desafíos."], ["next", "Prototipo", "La primera versión de la plataforma."], ["next", "Piloto", "Un primer enjambre con un desafío real."]],
      limits: "FAVUS es un diseño. Todavía no hay una plataforma en línea, instituciones asociadas ni certificados emitidos.",
      ctaTitle: "¿Tiene una idea educativa que quiere construir?", ctaText: "Cuéntenos cómo la imagina. Le mostramos una primera versión funcionando en 72 horas.",
    },
    en: {
      kicker: "Peer education", badge: "Proposal", whatsapp: "Hi, I saw the FAVUS proposal and I'd like to talk.",
      lead: "An online learning model inspired by a beehive: small groups, real challenges from communities and assessment done by people.",
      figures: [["4", "pillars of the model"], ["4", "roles in each group"], ["5", "steps, from challenge to tutoring"], ["0", "multiple-choice exams"]],
      problemTitle: "The problem", problem: ["People who study online are often alone, in front of content they watch and forget. What they practice are made-up exercises nobody will ever use.", "Meanwhile, rural schools, organizations and local governments have concrete problems unsolved. FAVUS proposes bringing the two together."],
      facts: [["Name", "Foundation for Active Virtual and Universal Studies"], ["Who it's for", "Students, teachers, schools and communities"], ["What we did", "The model, its rules and the journey"], ["Approach", "People teaching and assessing people"]],
      modulesTitle: "How people learn", modulesLead: "Each student's journey, from start to end.",
      modules: [["flag", "A real challenge", "A problem submitted by a school, an organization or a local government."], ["users", "A swarm", "A small group with four roles: facilitate, document, critique and execute."], ["hammer", "A solution", "Researched, designed and built together."], ["messages-square", "An open assessment", "Reviewed by advanced peers and experts, with the criteria in view."], ["hand-heart", "A delivery", "The solution reaches the community that asked for it."], ["graduation-cap", "A lesson", "To certify, you teach the next cohort."]],
      decisionsTitle: "The four pillars",
      decisions: [["hexagon", "Swarms", "Learning in a group and teaching those who follow."], ["globe", "Real challenges", "A bank of problems submitted by communities."], ["folder-open", "Open portfolio", "What was built, under Creative Commons, speaks for each student."], ["library", "Shared library", "All material stays open, and reuse builds reputation."]],
      stateTitle: "Where it stands", stateLead: "It's a proposal, and we present it as one.",
      state: [["done", "Model", "Pillars, roles and journey defined."], ["next", "Partners", "Schools and organizations that bring challenges."], ["next", "Prototype", "The first version of the platform."], ["next", "Pilot", "A first swarm with a real challenge."]],
      limits: "FAVUS is a design. There's no platform online, partner institution or issued certificate yet.",
      ctaTitle: "Have an education idea you'd like to build?", ctaText: "Tell us how you picture it. We'll show you a first working version within 72 hours.",
    },
  },
};
