# Motor de decisiones probabilísticas (Ocio Nocturno)

Demo local en TypeScript para el equipo de una discoteca o promotora. A partir de un correo, propone qué departamento debería atenderlo, destaca las emociones expresadas y redacta una respuesta editable. Puedes probar el recorrido con ejemplos de listas de RRPP, mesas VIP, producción, accesibilidad y cobros duplicados.

![Correo de ejemplo procesado en cuatro pasos: mensaje, asignación a Sala y seguridad con un 87 %, análisis de tono y borrador de respuesta.](docs/ejemplo-procesado.png)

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
