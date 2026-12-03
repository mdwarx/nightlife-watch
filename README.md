# Nightlife Watch

Demo local de supervisión para salas de ocio nocturno. Muestra pista, guardarropa y acceso. Para cada cámara, un modelo visual describe dos fotogramas y OpenAI Decisions clasifica la observación. Cuando hay indicios de un incidente, el servidor entrega una captura de la escena, su hora y zona a la bandeja del puesto más cercano para revisión humana.

## Probar la demo

Con Node.js 26, ejecuta `npm ci`, copia `.env.example` a `.env`, configura `OPENAI_API_KEY` con acceso a Decisions y ejecuta `npm run dev`. Abre http://localhost:4184 y abre también uno de los puestos de seguridad. Las tres cámaras reproducen clips de animación originales incluidos en el repositorio. Pulsa **Iniciar supervisión**. El análisis consume API hasta que lo detengas. La simulación no fuerza la respuesta del modelo.

## Qué se prueba

- Tres vistas con reproducción simultánea. El análisis toma pares de imágenes de cada zona por turnos. Durante los intervalos pueden pasar incidentes inadvertidos.
- `gpt-4.1-mini` describe acciones visibles. `gpt-6-luna` recibe esa descripción en `/v1/decisions` y decide entre actividad normal, posible pelea, posible hostigamiento o revisión manual. Dos imágenes no bastan para determinar intenciones o afirmar que hubo humillación.
- Los avisos llegan a bandejas locales separadas. La distancia se calcula sobre posiciones fijas de ejemplo. La captura muestra el contexto completo, sin identificación facial. Los resultados requieren revisión del personal.
- El servidor solo escucha en loopback. Las bandejas son simuladas y accesibles a los usuarios del equipo local. No hay integración con cámaras IP, geolocalización del personal ni notificaciones a teléfonos reales. Solo las imágenes muestreadas salen hacia OpenAI. La bandeja en memoria muestra los últimos 15 minutos, con un máximo global de 30 avisos. Repeticiones de una misma clase y zona se agrupan durante un minuto.

La demo original de [Nightlife Routing](https://github.com/mdwarx/nightlife-routing) sigue disponible en `/correo`. Ejecuta `npm test` para compilar TypeScript estricto y comprobar el modelo y la asignación por zona. Licencia ISC.
