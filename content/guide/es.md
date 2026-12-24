# Cómo clonar una voz con IA: guía paso a paso

[English](../README.md) · [Dansk](README.da.md) · [Deutsch](README.de.md) · **Español** · [Filipino](README.tl.md) · [Français](README.fr.md) · [Indonesia](README.id.md) · [Italiano](README.it.md) · [Kiswahili](README.sw.md) · [Melayu](README.ms.md) · [Nederlands](README.nl.md) · [Norsk](README.no.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Suomi](README.fi.md) · [Svenska](README.sv.md) · [Tiếng Việt](README.vi.md) · [Türkçe](README.tr.md) · [Ελληνικά](README.el.md) · [Русский](README.ru.md) · [עברית](README.he.md) · [العربية](README.ar.md) · [हिन्दी](README.hi.md) · [ไทย](README.th.md) · [ລາວ](README.lo.md) · [မြန်မာ](README.my.md) · [ខ្មែរ](README.km.md) · [한국어](README.ko.md) · [日本語](README.ja.md) · [中文](README.zh.md)

Guía práctica de clonación de voz con IA: cómo grabar una muestra, preparar el texto, revisar el resultado, elegir una herramienta y respetar las reglas. Sirve para cualquier clonador de voz.

Escrita por los creadores de [AI Voice Cloning](https://aivoicecloning.dev/es), un servicio de clonación de voz de código abierto. Indicamos qué consejos se aplican solo a nuestro servicio.

**Contenido:** [Respuesta corta](#respuesta-corta) · [¿Cómo funciona la clonación de voz con IA?](#cómo-funciona-la-clonación-de-voz-con-ia) · [Paso 1. Consigue el permiso](#paso-1-consigue-el-permiso) · [Paso 2. Graba la muestra de voz](#paso-2-graba-la-muestra-de-voz) · [Paso 3. Prepara el texto](#paso-3-prepara-el-texto) · [Paso 4. Genera y comprueba](#paso-4-genera-y-comprueba) · [Paso 5. Habla en otro idioma](#paso-5-habla-en-otro-idioma) · [Problemas frecuentes y soluciones](#problemas-frecuentes-y-soluciones) · [Cómo elegir una herramienta de clonación de voz](#cómo-elegir-una-herramienta-de-clonación-de-voz) · [Preguntas frecuentes](#preguntas-frecuentes)

## Respuesta corta

Para clonar una voz, graba de 10 a 30 segundos de una sola persona hablando en una habitación silenciosa, sube la grabación a un generador de voz clonada, escribe un texto y genera el audio. Clona solo tu propia voz o la de alguien que haya dado su consentimiento.

## ¿Cómo funciona la clonación de voz con IA?

Un modelo de voz recibe una muestra y un texto, y devuelve ese texto leído con una voz parecida. Hay dos métodos:

| | Clonar con una muestra corta | Entrenar con una voz |
|---|---|---|
| También se llama | Zero-shot o clonación instantánea | Ajuste fino, clonación profesional |
| Grabación necesaria | Unos segundos | Por lo general, de media hora a varias horas |
| Cuándo está lista | Al momento | Después del entrenamiento |
| Ideal para | La mayoría de las tareas, borradores y proyectos con muchas voces | Usar a menudo una misma voz cuando importan los matices |

Esta guía trata del primer método.

## Paso 1. Consigue el permiso

- No necesitas permiso para clonar tu propia voz. Para clonar la de otra persona, pide su consentimiento explícito, preferiblemente por escrito.
- Acuerda con esa persona dónde y durante cuánto tiempo se usará la voz y qué pasará si cambia de opinión.
- Nunca uses un clon para engañar, hacerte pasar por otra persona o eludir un sistema de autenticación por voz.
- Avisa de que la voz es sintética cuando lo exijan la ley o la plataforma. Las normas cambian según el país.

## Paso 2. Graba la muestra de voz

La muestra importa más que cualquier ajuste: junto con la voz, el modelo puede reproducir el ruido, el eco y el tono.

- [ ] Una sola persona, sin música ni otras voces
- [ ] Una habitación silenciosa con muebles tapizados, no una cocina ni una oficina vacía
- [ ] Siempre la misma distancia al micrófono
- [ ] De 10 a 30 segundos de habla continua
- [ ] El tono que quieres reproducir: si hablas con calma en la muestra, la voz clonada también sonará tranquila
- [ ] Sin saturación: si el sonido se distorsiona al hablar más alto, aléjate del micrófono
- [ ] Frases completas, sin cortar el principio ni el final

Un texto para leer en voz alta, con un relato, una enumeración y una pregunta:

> Esta mañana fui caminando al mercado junto al río. Los vendedores ya colocaban manzanas, pan y flores. ¿Conoces esa sensación de cuando una ciudad apenas despierta? Compré un café, me senté en un banco y simplemente escuché.

Si ya tienes una grabación, recorta una parte limpia con [ffmpeg](https://ffmpeg.org). Este comando toma 20 segundos a partir del segundo cinco y los guarda en WAV mono:

```bash
ffmpeg -ss 5 -t 20 -i interview.mp3 -ac 1 sample.wav
```

Si la herramienta pide una transcripción de la muestra, escribe exactamente lo que se dice. Así, muchos modelos reproducen la voz con mayor fidelidad.

## Paso 3. Prepara el texto

- Escribe con letras los números, las fechas y las abreviaturas si importa cómo se leen: «veinticinco por ciento», no «25 %».
- Usa la puntuación para marcar pausas. Divide las frases muy largas.
- Si un nombre poco común se lee mal, escríbelo tal como suena.
- Genera los textos largos párrafo a párrafo. Así, si hay un error, solo tendrás que repetir ese párrafo.

## Paso 4. Genera y comprueba

1. Empieza con dos o tres frases, no con todo el texto.
2. Escucha con auriculares. ¿Suena como la misma persona? ¿Se oyen todas las palabras? ¿Están bien acentuadas?
3. Si falla la voz, cambia la muestra. Si falla la lectura, cambia el texto.
4. Genera el resto y escúchalo entero antes de publicarlo. A veces los modelos omiten o repiten palabras.

## Paso 5. Habla en otro idioma

Muchos modelos pueden hablar un idioma que no aparece en la muestra. El texto debe estar en el idioma de destino, así que primero lo traduces tú o lo traduce la herramienta.

- Puede quedar un ligero acento del idioma original.
- La traducción automática comete errores. Pide a un hablante nativo que revise lo importante.
- La calidad varía según el idioma: prueba el tuyo antes de planificar un proyecto.

## Problemas frecuentes y soluciones

| Problema | Causa probable | Qué hacer |
|---|---|---|
| La voz no se parece a la original | Muestra breve, con ruido o poco representativa | Graba de 20 a 30 segundos sin ruido, hablando como de costumbre |
| Siseo o eco en el resultado | Ya se oyen en la muestra | Graba en una habitación más silenciosa y con muebles tapizados |
| Lectura plana y aburrida | La muestra es plana | Graba una muestra más viva |
| Palabras omitidas o repetidas | Frases o párrafos largos | Acórtalos y vuelve a generar esa parte |
| Los números se leen mal | Cifras y abreviaturas | Escríbelos con letras |
| La voz cambia entre partes | Muestras o modelos distintos | Usa una sola muestra y una sola herramienta en todo el proyecto |

## Cómo elegir una herramienta de clonación de voz

Hazte estas preguntas sobre cada herramienta que compares:

1. **Idiomas.** ¿Habla el tuyo y puedes escuchar un ejemplo?
2. **Muestra.** ¿Cuánto debe durar y hace falta entrenamiento?
3. **Privacidad.** ¿Quién recibe la muestra? ¿Se usa para entrenar modelos? ¿Puedes borrarla?
4. **Derechos.** ¿Puedes usar el resultado con fines comerciales?
5. **Precio.** ¿Se paga por suscripción o por uso? ¿Caduca el saldo no utilizado?
6. **Consentimiento.** ¿Lo pide la herramienta? Si no lo pide, es mala señal.
7. **Alojamiento.** ¿Puedes instalarla en tus servidores si las grabaciones no deben salir de ellos?

### Así responde nuestro servicio

[AI Voice Cloning](https://aivoicecloning.dev/es) habla 30 idiomas, admite muestras de voz de 5 a 30 segundos y no las usa para entrenar modelos. Puedes borrar una voz en cualquier momento. La muestra solo se envía a un servicio de voz asociado si el usuario lo permite. Los [términos](https://aivoicecloning.dev/es/terms) permiten el uso comercial. Se paga por carácter, con suscripción o en un pago único, y cada cuenta nueva recibe 300 tokens gratis. El sitio web y el backend son de código abierto. El motor de voz no está incluido.

## Preguntas frecuentes

### ¿Cuánto debe durar una muestra de voz?

Para clonar con una muestra corta bastan de 10 a 30 segundos de voz limpia. Es mejor una grabación corta y limpia que una larga con ruido.

### ¿Se puede clonar una voz gratis?

Sí. Hay modelos abiertos que funcionan en tu propio ordenador, normalmente con una buena tarjeta gráfica, y muchos servicios en línea ofrecen una cuota de uso gratuito. Revisa la licencia del modelo antes de darle un uso comercial.

### ¿Es legal clonar una voz?

Depende del país y del uso. Lo más prudente es clonar tu propia voz o la de alguien que te haya dado permiso. Suplantar a otra persona o cometer fraude puede tener consecuencias legales. Esta guía no sustituye el asesoramiento jurídico.

### ¿En qué se diferencia de la síntesis de voz normal?

La síntesis de voz convencional lee el texto con voces predeterminadas. La clonación permite leerlo con la voz de una persona concreta.

### ¿Para qué sirve una voz clonada?

- [Audiolibros](https://aivoicecloning.dev/es/use-cases/audiobooks)
- [Atención al cliente](https://aivoicecloning.dev/es/use-cases/customer-support)
- [Vídeo y juegos](https://aivoicecloning.dev/es/use-cases/video-and-games)
- [Asistentes personales](https://aivoicecloning.dev/es/use-cases/assistants)
- [Blogs y pódcasts](https://aivoicecloning.dev/es/use-cases/content-creators)
- [Publicidad](https://aivoicecloning.dev/es/use-cases/advertising)

## Correcciones

¿Has encontrado un error o conoces un método mejor? Abre un issue.
