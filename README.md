# Calculadora de huella de carbono digital

Web estática de una sola página que estima las emisiones de CO₂ del uso digital diario de una persona (streaming, IA, nube, correo y videollamadas) y da consejos para reducirlas. Trabajo de clase (Grado Superior).

**Ver la web:** <https://davidgc2008.github.io/huella-digital/>

## Problema

El uso de la inteligencia artificial y de la nube crece cada año, pero casi nadie mide su impacto. Internet parece inmaterial, pero detrás de cada vídeo, consulta a un chatbot o foto guardada hay centros de datos, redes y dispositivos que consumen electricidad, y esa electricidad genera emisiones de CO₂.

## Solución

Una calculadora sencilla en la que la persona indica su uso digital habitual y obtiene:

- Gramos de CO₂ al día y kilogramos al año.
- Un desglose por categoría con barras hechas solo con HTML y CSS.
- Una comparación fácil de entender: los kilómetros en coche que equivalen a su huella anual.
- De 3 a 5 consejos personalizados según la categoría que más emite.
- Un aviso visible: los resultados son estimaciones, no mediciones.

La web aplica lo que predica: pesa unos **35 KB** (sin comprimir) y menos de la mitad transferido. No usa fotos ni vídeos (las ilustraciones e iconos son SVG escrito en el propio HTML), fuentes externas, librerías ni rastreadores, y todo el cálculo se hace en el navegador, sin servidor.

## Cómo usarla

Los scripts son módulos de JavaScript (`type="module"`), y los navegadores no los cargan si se abre `index.html` directamente desde el disco (`file://`). Hay que servir la carpeta con cualquier servidor estático, por ejemplo:

```bash
cd huella-digital
python3 -m http.server 8000
# abrir http://localhost:8000
```

También funciona tal cual en GitHub Pages, Netlify o cualquier alojamiento estático.

## Estructura

```
huella-digital/
├── index.html
├── css/estilos.css      (único CSS, mobile first, modo oscuro)
├── js/factores.js       (factores de emisión con su fuente, URL y año)
├── js/calculo.js        (funciones puras de cálculo, sin tocar el DOM)
├── js/app.js            (formulario y resultados en pantalla)
└── README.md
```

## Metodología

Las emisiones diarias se calculan así (en `js/calculo.js`):

```
emisiones_dia = streaming_h * F_STREAMING
              + consultas_ia * F_IA
              + (almacenamiento_gb * F_NUBE_ANUAL) / 365
              + correos * F_CORREO
              + (videollamada_h_semana / 7) * F_VIDEOLLAMADA
```

- Emisiones anuales: `emisiones_dia × 365 / 1000` (kg).
- Equivalencia en coche: `gramos_año / F_COCHE` (km).

Tres factores tienen mucha incertidumbre (IA, nube y videollamadas). Para ellos se guarda un rango `{ min, max }`, la fórmula se aplica con el mínimo y con el máximo, y el resultado se muestra como rango. La categoría que "más emite", usada para elegir los consejos, se decide con el punto medio del rango.

Algunas fuentes dan el dato en energía (Wh) y no en CO₂. Para convertirlo se usa la intensidad de carbono de la red eléctrica española: **146,22 g CO₂/kWh** (Ember, vía Our World in Data, 2024).

### Factores usados

| Factor | Valor | Fuente | Año |
|---|---|---|---|
| Streaming de vídeo | 36 g CO₂/hora | IEA, estimación central (mix eléctrico mundial, ~0,077 kWh/h) | 2020 (datos de 2019) |
| Consulta a IA | 0,03–1,34 g CO₂/consulta | Mínimo: Google, mediana de una consulta de texto a Gemini (0,24 Wh). Máximo: ML.ENERGY Benchmark, modelo de razonamiento Qwen 3 235B en GPU H100 (33.096 J ≈ 9,19 Wh × 146 g/kWh) | 2025 |
| Nube | 0,94–1,75 g CO₂/GB/año | Cloud Carbon Footprint: 0,65 Wh/TB·h (HDD) y 1,2 Wh/TB·h (SSD), PUE 1,135, × 146 g/kWh | 2021 |
| Correo | 0,3 g CO₂/correo | Mike Berners-Lee, *How Bad Are Bananas?* (2020): correo corto en portátil | 2020 |
| Videollamada | 150–1.000 g CO₂/hora | Obringer et al. (2021), Purdue University | 2021 |
| Coche (comparación) | 106,6 g CO₂/km | EEA, media de turismos nuevos vendidos en la UE (WLTP, provisional) | 2023 |

Cálculo de la nube, paso a paso: `0,65 Wh/TB·h × 8.760 h / 1.000 GB = 5,69 Wh/GB/año`; `× 1,135 (PUE) = 6,46 Wh`; `× 0,146 g/Wh = 0,94 g`. Con SSD (1,2 Wh/TB·h) sale 1,75 g.

## Fuentes

- Agencia Internacional de la Energía (IEA). *The carbon footprint of streaming video: fact-checking the headlines*, 2020. <https://www.iea.org/commentaries/the-carbon-footprint-of-streaming-video-fact-checking-the-headlines>
- Google Cloud. *Measuring the environmental impact of AI inference*, 21 de agosto de 2025. <https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference>
- ML.ENERGY Initiative (Universidad de Michigan). *The ML.ENERGY Benchmark: Toward Automated Inference Energy Measurement and Optimization*, 2025, tabla 1. <https://arxiv.org/abs/2505.06371> · Leaderboard: <https://ml.energy/leaderboard>
- Cloud Carbon Footprint (Thoughtworks). *Methodology*. <https://www.cloudcarbonfootprint.org/docs/methodology/>
- Berners-Lee, M. *How Bad Are Bananas? The Carbon Footprint of Everything*, 2020, citado por Carbon Literacy Trust. <https://carbonliteracy.com/the-carbon-cost-of-an-email/>
- Obringer, R. et al. *The overlooked environmental footprint of increasing Internet use*. Resources, Conservation & Recycling 167 (2021). DOI 10.1016/j.resconrec.2020.105389. Nota de prensa: <https://www.purdue.edu/newsroom/releases/2021/Q1/turn-off-that-camera-during-virtual-meetings,-environmental-study-says.html>
- Agencia Europea de Medio Ambiente (EEA). *New data: CO2 emissions of new cars and vans*, 2024 (datos de 2023). <https://www.eea.europa.eu/en/newsroom/news/new-data-co2-emissions-of-new-cars-and-vans>
- Ember / Our World in Data. *Carbon intensity of electricity* (España, 2024). <https://ourworldindata.org/grapher/carbon-intensity-electricity?country=ESP>

### Citas de la web (traducción propia)

- Gerry McGovern, *World Wide Waste* (2020): "Digital is physical. Digital is not green. Digital costs the Earth." Recogida en The Irish Times: <https://www.irishtimes.com/business/technology/digital-pollution-we-have-a-pandemic-of-data-and-90-of-it-is-crap-1.4328599>
- Kate Crawford, *Atlas of AI* (Yale University Press, 2021), p. 7: la IA no es "neither artificial nor intelligent". Reseña en MIT Technology Review: <https://www.technologyreview.com/2021/04/23/1023549/kate-crawford-atlas-of-ai-review/>
- Mike Berners-Lee, entrevista en The Guardian (2019): "When we take a small action to cut carbon, it's a message to yourself that you care about the climate emergency."

## Limitaciones

- **Son estimaciones, no mediciones.** Cada factor sale de un estudio con sus propios supuestos (dispositivo, red, país, año), y los resultados reales pueden ser muy distintos.
- **Los proveedores cerrados no publican datos completos.** Google ha publicado la energía de una consulta a Gemini, pero OpenAI, Anthropic, Microsoft y otros no publican cifras verificables por consulta. Las de Google no las ha verificado un tercero.
- **La IA varía muchísimo.** Una consulta corta a un modelo pequeño y una respuesta de un modelo de razonamiento grande se diferencian en más de 40 veces. El máximo de ML.ENERGY solo incluye la energía de las GPU, no la del resto del centro de datos.
- **Los factores no son homogéneos.** El de streaming (IEA) usa el mix eléctrico mundial; los de IA y nube se han convertido con la red española. El estudio de Obringer da para las videollamadas cifras mucho más altas que la IEA para el streaming porque usa otra metodología (energía por GB transferido), y así se refleja en el rango.
- **La nube no incluye réplicas ni transferencia de datos**, porque Cloud Carbon Footprint no publica en su página los factores de replicación. Por eso el valor real probablemente es mayor.
- **No se cuenta la fabricación de los dispositivos**, que en muchos casos es la mayor parte de la huella digital.
- El coche de comparación es la media de turismos nuevos de 2023 en la UE (incluye eléctricos); un coche usado medio emite más.

## Posible evolución

- **Versión para pymes**: introducir el uso de toda la plantilla (licencias en la nube, reuniones, uso de IA) y generar un informe descargable en PDF o CSV.
- Elegir el país para usar su intensidad de red eléctrica.
- Separar el tipo de uso de IA (texto, imagen, vídeo) y la calidad del streaming.
- Actualizar los factores cada año con los nuevos datos de la IEA, ML.ENERGY y Red Eléctrica.
