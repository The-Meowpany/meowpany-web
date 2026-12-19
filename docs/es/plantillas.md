# Plantillas de respuesta

Respuestas listas para cada tipo de pedido. Reemplace lo que está entre `{llaves}` y borre lo que no
aplique. Para tenerlas a un clic en Gmail: *Configuración → Ver toda la configuración → Avanzado → Plantillas:
Habilitar*, y guarde cada una con *Redactar → ⋮ → Plantillas → Guardar borrador como plantilla*.

El tono es el de la web: de usted, frases cortas, sin promesas que no se puedan medir.

## Cotización

> **Asunto:** Su pedido de cotización: {proyecto}
>
> Hola, {nombre}:
>
> Gracias por escribirnos. Leímos su pedido y para darle un precio cerrado nos faltan estos datos:
>
> - {pregunta 1}
> - {pregunta 2}
>
> Si le resulta más cómodo, lo hablamos en una llamada de 30 minutos, sin costo: https://meowpany.us.ci/agendar/
>
> Con eso le enviamos el alcance por escrito y, desde que lo acordamos, en 24 horas puede probar una
> primera versión funcionando, gratis. Si no le gusta, no nos paga.
>
> The Meowpany

## Primera versión gratis

> **Asunto:** Su primera versión: qué necesitamos para empezar
>
> Hola, {nombre}:
>
> Para armar su primera versión en 24 horas, confirmemos lo esencial:
>
> 1. Qué tiene que poder hacer un usuario el primer día: {lista corta}.
> 2. Qué queda afuera de esta primera versión: {lista corta}.
> 3. Logo, colores o textos que quiera usar (si no los tiene, usamos los nuestros de ejemplo).
>
> Apenas nos confirme, empezamos. Puede seguir el avance en su página privada, el enlace que le llegó en
> el primer correo.
>
> The Meowpany

## Propuesta

> **Asunto:** Propuesta para {proyecto}
>
> Hola, {nombre}:
>
> Acá está la propuesta, con cada función del sistema, las horas, el plazo y el precio:
>
> {enlace de /estimar/ copiado con «Copiar enlace»}
>
> La estimamos con puntos de función, un método estándar; en la misma página está explicado de dónde sale
> cada número. Incluye {plan de soporte} y el código queda a su nombre.
>
> La propuesta vale hasta el {fecha}. Si quiere ajustar algo, respondamos este correo o agendemos 30 minutos:
> https://meowpany.us.ci/agendar/
>
> The Meowpany

## Auditoría

> **Asunto:** La auditoría de {sitio}
>
> Hola, {nombre}:
>
> Vimos que auditó {sitio} con nuestra herramienta. Obtuvo {puntaje} de 100 en celular, y lo que más le
> resta es {problema principal}.
>
> El informe completo sigue disponible acá: {enlace del informe}
>
> Varias correcciones las puede hacer su proveedor actual con ese informe. Si prefiere que lo hagamos
> nosotros, le mostramos una versión mejorada en 24 horas, sin costo.
>
> The Meowpany

## Llamada agendada

El sistema ya envía la invitación con el enlace de Meet y un recordatorio el día anterior. Responda solo
si hay algo que preparar:

> Hola, {nombre}: para aprovechar la llamada del {día}, si puede, tenga a mano {qué}. Nos vemos.

## Programa de socios

> **Asunto:** Programa de socios de The Meowpany
>
> Hola, {nombre}:
>
> Gracias por su interés. Las condiciones están en https://meowpany.us.ci/socios/. En resumen:
> {condiciones vigentes}.
>
> Si le parece bien, su enlace de referido es {enlace}. Cada cliente que llegue por ahí queda registrado
> a su nombre.
>
> The Meowpany

## Seguimiento sin respuesta

Enviar a los 4 días hábiles, una sola vez:

> **Asunto:** Re: {asunto anterior}
>
> Hola, {nombre}: le escribo por si se nos perdió el correo anterior. Si ya no le interesa, no hace falta
> que responda; si sí, seguimos donde quedamos.

## Decir que no

> Hola, {nombre}: gracias por pensar en nosotros. Este proyecto no es algo que podamos hacer bien
> {motivo breve: por plazo, por tecnología, por tamaño}. Le recomendamos {alternativa, si la hay}. Si en
> otro momento necesita {lo que sí hacemos}, nos encantaría ayudarle.

## Primer contacto con un prospecto

`npm run prospect` arma este mensaje para cada sitio; ver [operacion.md](operacion.md#buscar-clientes-potenciales).
