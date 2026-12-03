# Nightlife Routing

Una duda sobre una mesa VIP y una petición para hablar en privado con seguridad pueden llegar al mismo buzón. Esta demo muestra cómo una sala o promotora puede distinguir esos casos y preparar una primera respuesta.

[Ver el vídeo de la demo](https://nightlife-decision-engine.vercel.app/)

![Correo de ejemplo procesado en cuatro pasos: mensaje, asignación a Sala y seguridad con un 87 %, análisis de tono y borrador de respuesta.](docs/ejemplo-procesado.png)

En la captura, una asistente cuenta lo que le ocurrió en la sala y pide hablar en privado. El motor propone **Sala y seguridad** con un **87 %** para ese mensaje concreto. También señala fragmentos que ayudan a interpretar el tono y escribe un borrador que el equipo puede editar. La demo trabaja con el mensaje que introduces y deja el envío en manos del equipo.

**¿Quieres probar este flujo con el buzón de tu sala?** Cuéntame qué consultas recibís y quién las atiende hoy. [Contactar por LinkedIn](https://www.linkedin.com/in/mdwarx)

## Ejecutar en local

Necesitas Node.js y npm (probado con Node.js 26). Para clasificar correos y generar borradores, tu cuenta de OpenAI debe tener acceso a los modelos y servicios descritos en la [documentación técnica](docs/funcionamiento.md). Las pruebas automatizadas se ejecutan sin clave.

```sh
npm ci
cp .env.example .env
```

Introduce tu propia clave en la variable `OPENAI_API_KEY` de `.env` y ejecuta:

```sh
npm run dev
```

Abre [localhost:4173](http://localhost:4173/), selecciona «Grupo RRPP» o escribe un correo y pulsa «Clasificar email». Al terminar puedes editar el borrador. El sistema no envía correos.

## Comprobar el proyecto

- `npm run build` compila el servidor y la interfaz con TypeScript estricto.
- `npm test` compila y ejecuta las pruebas de clasificación, validación y estimación de costes.

## Datos y credenciales

Al pulsar «Clasificar email», el servidor local transmite el mensaje a OpenAI para analizarlo y generar el borrador. Usa los ejemplos incluidos si quieres probar el flujo sin introducir datos personales. La clave se lee en el servidor desde el entorno. El repositorio incluye únicamente una plantilla de configuración vacía.

Consulta [cómo funciona el flujo](docs/funcionamiento.md) para ver los modelos, la configuración, los costes y la distribución del código.
