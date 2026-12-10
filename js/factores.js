// Factores de emisión. Cada uno indica fuente, URL y año del dato.
// Si el factor tiene mucha incertidumbre se guarda un rango { min, max };
// en ese caso `valor` es el punto medio y solo se usa para ordenar categorías.
// Todos los valores están en gramos de CO2 equivalente (g CO2e).

// Intensidad de carbono de la red eléctrica española (ciclo de vida).
// Se usa para convertir a CO2 los factores que las fuentes dan en energía (Wh).
export const INTENSIDAD_RED_ES = {
  valor: 146.22,
  unidad: "g CO2 / kWh",
  fuente: "Ember, vía Our World in Data: intensidad de carbono de la electricidad (España)",
  url: "https://ourworldindata.org/grapher/carbon-intensity-electricity?country=ESP",
  año: 2024,
};

export const FACTORES = {
  streaming: {
    valor: 36,
    unidad: "g CO2 / hora",
    fuente: "IEA, 'The carbon footprint of streaming video: fact-checking the headlines' (estimación central, mix eléctrico medio mundial, ~0,077 kWh/h)",
    url: "https://www.iea.org/commentaries/the-carbon-footprint-of-streaming-video-fact-checking-the-headlines",
    año: 2020, // publicado en 2020 con datos de 2019
  },
  ia: {
    min: 0.03,
    max: 1.34,
    valor: 0.69,
    unidad: "g CO2 / consulta",
    fuente: "Mínimo: Google, mediana de una consulta de texto a Gemini (0,24 Wh, 0,03 g CO2e). " +
      "Máximo: ML.ENERGY Benchmark (Univ. de Michigan), modelo de razonamiento Qwen 3 235B en GPU H100: " +
      "33.096 J por respuesta = 9,19 Wh × 146 g/kWh (red española) ≈ 1,34 g. Solo energía de GPU.",
    url: "https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference ; https://arxiv.org/abs/2505.06371",
    año: 2025,
  },
  nube: {
    min: 0.94,
    max: 1.75,
    valor: 1.35,
    unidad: "g CO2 / GB / año",
    fuente: "Cloud Carbon Footprint (Thoughtworks), coeficientes de almacenamiento: 0,65 Wh/TB·h (HDD) y " +
      "1,2 Wh/TB·h (SSD), PUE 1,135. Cálculo: Wh/TB·h × 8,76 × PUE × 146 g/kWh. No incluye réplicas ni transferencia.",
    url: "https://www.cloudcarbonfootprint.org/docs/methodology/",
    año: 2021,
  },
  correo: {
    valor: 0.3,
    unidad: "g CO2 / correo",
    fuente: "Mike Berners-Lee, 'How Bad Are Bananas?' (ed. 2020): correo corto enviado y leído en portátil, citado por Carbon Literacy Trust",
    url: "https://carbonliteracy.com/the-carbon-cost-of-an-email/",
    año: 2020,
  },
  videollamada: {
    min: 150,
    max: 1000,
    valor: 575,
    unidad: "g CO2 / hora",
    fuente: "Obringer et al., Resources, Conservation & Recycling 167 (2021), nota de prensa de Purdue University: " +
      "una hora de videollamada o streaming emite 150-1.000 g de CO2; apagar la cámara lo reduce un 96 %",
    url: "https://www.purdue.edu/newsroom/releases/2021/Q1/turn-off-that-camera-during-virtual-meetings,-environmental-study-says.html",
    año: 2021,
  },
  coche: {
    valor: 106.6,
    unidad: "g CO2 / km",
    fuente: "Agencia Europea de Medio Ambiente (EEA): media de emisiones de turismos nuevos vendidos en la UE (WLTP, datos provisionales)",
    url: "https://www.eea.europa.eu/en/newsroom/news/new-data-co2-emissions-of-new-cars-and-vans",
    año: 2023,
  },
};
