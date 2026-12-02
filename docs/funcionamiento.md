# Funcionamiento del clasificador

## Del mensaje al borrador

1. **Mensaje.** El usuario puede elegir un ejemplo o redactar un texto de hasta 10 000 caracteres. Editar el mensaje cancela la consulta anterior y limpia sus resultados.
2. **Departamento.** El servidor envía el texto a OpenAI Decisions con el modelo `gpt-6-luna`. Las opciones representan los diez equipos de la promotora. Se valida la distribución de probabilidades antes de mostrar el departamento elegido.
3. **Emociones.** La misma consulta analiza el tono global y hasta seis grupos de fragmentos del correo. La interfaz subraya el texto original y usa los mismos colores para los indicadores: ilusión, satisfacción, desconcierto, preocupación, frustración y decepción. La categoría neutral permite clasificar mensajes sin una señal emocional clara. Las probabilidades expresan la estimación del modelo.
4. **Respuesta.** Una vez visible la clasificación, el navegador solicita el borrador. El servidor usa Chat Completions y transmite los fragmentos de texto a medida que llegan. El usuario puede revisar y editar el resultado. «Enviar» es una etiqueta de demostración.

## Configuración

| Variable | Uso |
| --- | --- |
| `OPENAI_API_KEY` | Credencial del servidor para las dos consultas a OpenAI. |
| `LOCAL_PORT` | Puerto de escucha, por defecto 4173. El servidor se enlaza a la interfaz de loopback. |
| `DRAFT_MODEL` | Modelo de redacción. Por defecto, `gpt-4.1-mini`. |

La clasificación y la redacción tienen estimaciones de coste independientes. Se calculan con el consumo de tokens comunicado por el proveedor y las tarifas configuradas en el código. La interfaz convierte los importes a euros con el cambio fijo de referencia del 2 de diciembre de 2026 (1 EUR = 1,0856 USD). Si faltan datos de consumo o se usa un modelo de redacción sin tarifa configurada, la interfaz indica que la estimación no está disponible. Conviene revisar tarifas y cambio antes de utilizar las cifras en otro periodo.

## Organización del código

| Archivo | Responsabilidad |
| --- | --- |
| `server.ts` | Sirve la web, valida solicitudes locales, llama al proveedor y transmite el borrador. |
| `clasificacion/model.ts` | Define departamentos y emociones y valida las respuestas de clasificación. |
| `clasificacion/ui.ts` | Gestiona ejemplos, selección, conexiones, subrayados y recepción del texto en streaming. |
| `clasificacion/cost.ts` | Calcula las estimaciones y la conversión a euros. |
| `clasificacion/test.ts` | Comprueba los departamentos, rechaza datos inválidos y verifica cálculos de coste. |
| `index.html`, `style.css` | Estructura, presentación y movimiento del flujo. |
