// Case study for FAVUS, a concept without a platform yet.
import type { Case } from "./cases";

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
