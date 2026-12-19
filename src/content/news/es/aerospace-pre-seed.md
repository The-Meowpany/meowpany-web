---
slug: "pre-seed-aeroespacial"
title: "Meowpany Aerospace: estamos en pre seed"
seoTitle: "Meowpany Aerospace está en pre seed"
date: 2026-12-19
summary: "Aeronaves no tripuladas que miden el ambiente, el software que las conecta y las pruebas que las respaldan. Qué construimos, qué falta y por qué estamos levantando nuestra primera ronda."
seoDescription: "Qué es Meowpany Aerospace, qué ya está construido, qué falta y por qué levantamos nuestra primera ronda de inversión."
topic: "company"
icon: "plane"
tag: "Aeroespacial"
pinned: true
---

Durante 2026 hicimos software a medida para pymes. En paralelo, sin anunciarlo, empezamos a construir algo más grande: **Meowpany Aerospace**, una plataforma de aeronaves no tripuladas que miden el ambiente y entregan datos en los que un cliente puede confiar. Hoy lo contamos todo, porque entramos en **pre seed**: estamos buscando nuestra primera ronda de inversión para llevarlo del banco de pruebas al aire.

## De dónde sale

Todo empezó en tierra. [CAUCE](/casos/cauce/) es nuestra red de microestaciones climáticas: un ESP32 que mide, valida cada muestra, la guarda aunque no haya red y la sincroniza cuando vuelve la conexión, sin duplicar nada.

Al construirlo nos dimos cuenta de que la parte difícil no era el sensor, sino **mover datos desde el campo hasta un servidor sin perder ni inventar ninguno**. Esa pieza funcionaba tan bien que la separamos de CAUCE y le dimos nombre propio: **ALEXANDRA**. Y la pregunta siguiente fue obvia: si un nodo en un poste puede hacerlo, ¿por qué no uno que vuela?

## Qué ya está construido

No es una presentación con dibujos. Es software que funciona y que se prueba solo en cada cambio.

### ALEXANDRA, el plano de datos

- **Un protocolo propio, versión 2.** Cada registro lleva posición, actitud, energía y lo que mide el sensor, con su hora, su prioridad y su propio control de errores. El servidor guarda cada registro una sola vez, así que los reintentos no duplican nada.
- **Un servicio a bordo.** `alexandra-node` corre en la computadora de misión de la aeronave (una Raspberry Pi, una Jetson o cualquier equipo con Linux o Windows). Escucha al piloto automático, etiqueta cada muestra con la posición del momento y lo guarda todo en disco. Si se corta el enlace o la aeronave sale de alcance, no se pierde nada: sincroniza cuando puede, **lo urgente primero**.
- **Identidad y firmas.** Cada nodo tiene su propia clave Ed25519, una pequeña autoridad certificadora emite y revoca sus certificados, y las actualizaciones de firmware van firmadas.
- **Solo escucha.** ALEXANDRA lee la telemetría del piloto automático pero **nunca le envía órdenes**. El control de vuelo queda en PX4 o ArduPilot, que es donde tiene que estar.
- **Compatible hacia atrás.** Las estaciones de CAUCE siguen sincronizando contra el mismo servidor sin cambiar una línea.

### La consola de operaciones

Sobre ALEXANDRA construimos la consola que usa el operador, en español e inglés:

- **Flota.** Estaciones, aeronaves y equipos a bordo, con horas de vuelo y mantenimiento calculados a partir de los registros reales.
- **Misiones con reglas.** Área, plan, piloto al mando y número de autorización. **Una misión no puede empezar sin autorización, sin piloto o con una aeronave que debe mantenimiento.**
- **Planificador.** Traza el barrido de un área (también de formas irregulares) según altura, ancho del sensor y solapamiento, controla altura, distancia, tiempo de vuelo y geocerca, y exporta el plan a QGroundControl.
- **Registros de vuelo.** Lee los formatos de PX4, ArduPilot y MAVLink y los resume: tiempo armado, distancia, altura máxima, velocidad, batería, cambios de modo y advertencias.
- **Inteligencia ambiental.** Para cada misión volada junta las muestras dentro de su ventana de tiempo y su área, calcula estadísticas y dibuja un mapa de la variable. **Donde no hay muestras cerca, la celda queda vacía**: preferimos un hueco honesto a un dato inventado.
- **Informe para el cliente.** Un PDF con los datos de la misión, las estadísticas por variable y el área relevada.
- **Paquetes de evidencia.** Un registro firmado de cada vuelo: misión, autorización, plan aprobado, eventos y huella del registro original. **Cualquier tercero lo verifica sin nuestro sistema y sin internet.** El propio paquete dice qué prueba y qué no prueba, para que nadie tenga que creerle a un folleto.
- **Instalable en el servidor del cliente.** Un solo archivo con todo adentro. Los datos, el dominio y el certificado son del cliente, y nada en la instalación llama a un servicio nuestro.

Entre los dos proyectos hay **más de 440 pruebas automáticas** y unas 22.000 líneas de C++ para el nodo, que se prueban en cada cambio. Hay incluso una prueba que levanta un servidor, simula un vuelo completo con un piloto automático y verifica lo que llega del otro lado.

## Qué mide

Además de la posición, la actitud y la energía de la aeronave, el protocolo ya reconoce temperatura y humedad del aire, presión, material particulado (PM1, PM2,5 y PM10), CO₂, compuestos orgánicos volátiles, índice UV, luz, temperatura del agua, índice de vegetación (NDVI) y metano. Cada muestra viaja con el lugar exacto donde se tomó.

Eso sirve para preguntas concretas: cómo se distribuye el calor en un barrio, qué pasa con el aire alrededor de una planta industrial, cómo está un cultivo o dónde aparece metano en un tambo o un vertedero.

## Las aeronaves

Diseñamos tres plataformas, cada una para un trabajo distinto:

| Modelo | Tipo | Para qué |
| --- | --- | --- |
| **MEOWPANY A1** | Ala fija | Plataforma de investigación: cubre áreas grandes con poca energía. Es la primera carga útil de ALEXANDRA. |
| **MEOWPANY A2** | Despegue vertical (VTOL) | Despega y aterriza en el lugar, vuelve sola a la base y se reutiliza. Uso exclusivamente civil. |
| **MEOWPANY A3** | Multirrotor | Trabajo utilitario: vuelos cortos, precisos y estacionarios. |

Las velocidades y autonomías que figuran hoy en el planificador son **objetivos de diseño, no rendimiento medido**. Las reemplazamos por resultados de banco y de vuelo a medida que los tengamos, y lo vamos a decir así.

## Lo que no hacemos

Lo decimos claro desde el principio:

- **No es para uso militar.** Ni ahora ni como plan.
- **No controlamos el vuelo.** Eso lo hace un piloto automático probado (PX4 o ArduPilot). Nosotros nos ocupamos de los datos.
- **No reemplaza la autorización.** Los límites del planificador se configuran según la autorización de cada operador. El sistema exige un número de autorización, pero no codifica ninguna norma por su cuenta.

## En qué etapa estamos

Estamos en **pre seed**. El software está construido y probado de punta a punta en simulación, con pilotos automáticos simulados y registros sintéticos. Lo que falta es lo que más cuesta: **aeronaves reales, sensores calibrados y horas de vuelo**.

La ronda es para eso:

1. **Construir y probar los primeros prototipos**, empezando por el A1.
2. **Medir en banco y en vuelo**, y reemplazar cada objetivo de diseño por un número real.
3. **Hacer las primeras misiones piloto** con clientes que necesiten datos ambientales.
4. **Ordenar las autorizaciones** para operar dentro de la normativa vigente.

## Cómo sumarse

Buscamos inversores ángeles y fondos que inviertan en esta etapa, y también **aliados**: operadores de drones, productores, municipios, empresas con compromisos ambientales e investigadores que necesiten medir desde el aire.

Si le interesa invertir, probarlo o simplemente conocerlo de cerca, [escríbanos](/contacto/) o [agende una llamada](/agendar/). Le mostramos la consola funcionando y le respondemos cualquier pregunta, también las incómodas.
