// Formulario y resultados en pantalla. Todo el cálculo está en calculo.js.
import { FACTORES, INTENSIDAD_RED_ES } from "./factores.js";
import { calcular, categoriaPrincipal, gramosDiaAKgAño, kmEnCoche } from "./calculo.js";

const NOMBRES = {
  streaming: "Streaming de vídeo",
  ia: "Consultas a IA",
  nube: "Almacenamiento en la nube",
  correo: "Correo electrónico",
  videollamada: "Videollamadas",
};

const CONSEJOS = {
  streaming: [
    "Baja la resolución: en el móvil, 4K o 1080p no se nota y transfiere muchos más datos.",
    "Usa wifi en lugar de datos móviles; la red móvil gasta más energía por GB.",
    "Desactiva la reproducción automática del siguiente episodio.",
    "Si solo escuchas (música, podcasts en vídeo), usa la versión de solo audio.",
  ],
  ia: [
    "Piensa la pregunta antes de enviarla: una consulta bien hecha evita varias repeticiones.",
    "Para datos sencillos (la hora, un cálculo, una definición) usa un buscador o la calculadora.",
    "Elige modelos pequeños o rápidos cuando no necesites razonamiento complejo.",
    "Evita generar imágenes o vídeos con IA por diversión: gastan mucha más energía que el texto.",
  ],
  nube: [
    "Borra fotos y vídeos duplicados o borrosos: lo que no existe no ocupa discos encendidos.",
    "Desactiva la copia automática de los grupos de mensajería a la nube.",
    "Guarda los archivos antiguos en un disco externo en lugar de tenerlos siempre en línea.",
    "Vacía la papelera y las copias antiguas de tus servicios de nube.",
  ],
  correo: [
    "Date de baja de los boletines que no lees.",
    "Comparte enlaces en lugar de adjuntar archivos pesados.",
    "Evita el «responder a todos» y los correos de solo «gracias» cuando no aportan nada.",
    "Limpia periódicamente la bandeja de entrada y la carpeta de spam.",
  ],
  videollamada: [
    "Apaga la cámara cuando no sea necesaria: según Purdue, reduce la huella hasta un 96 %.",
    "Baja la calidad de vídeo en la configuración de la aplicación.",
    "Si la reunión es solo para informar, cámbiala por un correo o un mensaje.",
    "Acorta las reuniones con un orden del día claro.",
  ],
};

const fmt = (n, dec = 0) =>
  n.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec });

const decimales = (n) => (n < 10 ? 1 : 0);

const textoRango = (r, dec) => {
  const d = dec ?? decimales(r.min);
  return fmt(r.min, d) === fmt(r.max, d) ? fmt(r.min, d) : `${fmt(r.min, d)}–${fmt(r.max, d)}`;
};

const $ = (id) => document.getElementById(id);

// Icono SVG de la categoría (definido una sola vez en index.html).
const icono = (cat) =>
  `<svg class="icono c-${cat}" aria-hidden="true"><use href="#ic-${cat}"/></svg>`;

// Muestra junto a cada deslizador su valor actual y su unidad.
function pintarValores(form) {
  for (const cat of Object.keys(NOMBRES)) {
    const input = form.elements[cat];
    const n = Number(input.value);
    $(`v-${cat}`).textContent = `${fmt(n, Number.isInteger(n) ? 0 : 1)} ${input.dataset.unidad}`;
  }
}

function leerEntradas(form) {
  const entradas = {};
  for (const cat of Object.keys(NOMBRES)) {
    const input = form.elements[cat];
    const n = Number.parseFloat(input.value);
    const max = Number(input.max);
    // Sin valor o negativo cuenta como 0; por encima del máximo se limita.
    entradas[cat] = Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0;
    input.setAttribute("aria-invalid", String(Number.isFinite(n) && (n < 0 || n > max)));
  }
  return entradas;
}

function pintarDesglose(desglose) {
  const escala = Math.max(...Object.values(desglose).map((r) => r.max), 1);
  const lista = $("desglose");
  lista.replaceChildren();
  for (const [cat, r] of Object.entries(desglose)) {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="fila">${icono(cat)}<span class="nombre">${NOMBRES[cat]}</span><span class="dato">${textoRango(r)} g</span></div>
      <div class="barra" aria-hidden="true">
        <span class="tramo-max" style="width:${(r.max / escala) * 100}%"></span>
        <span class="tramo-min" style="width:${(r.min / escala) * 100}%"></span>
      </div>`;
    lista.append(li);
  }
}

function pintarConsejos(desglose) {
  const principal = categoriaPrincipal(desglose);
  const lista = $("consejos");
  lista.replaceChildren();
  if (!principal) {
    const li = document.createElement("li");
    li.textContent = "Introduce tu uso para ver consejos personalizados.";
    lista.append(li);
    return;
  }
  // 3 consejos de la categoría que más emite + 1 de la segunda.
  const orden = Object.entries(desglose)
    .sort((a, b) => b[1].min + b[1].max - (a[1].min + a[1].max))
    .map(([cat]) => cat);
  const elegidos = CONSEJOS[principal].slice(0, 3).map((t) => [principal, t]);
  const segunda = orden[1];
  if (segunda && desglose[segunda].max > 0) elegidos.push([segunda, CONSEJOS[segunda][0]]);

  for (const [cat, texto] of elegidos) {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${icono(cat)}${NOMBRES[cat]}</strong>`;
    li.append(texto);
    lista.append(li);
  }
}

function actualizar() {
  pintarValores($("formulario"));
  const entradas = leerEntradas($("formulario"));
  const { desglose, total } = calcular(entradas, FACTORES);
  const año = { min: gramosDiaAKgAño(total.min), max: gramosDiaAKgAño(total.max) };
  const kmAño = {
    min: kmEnCoche(año.min * 1000, FACTORES.coche.valor),
    max: kmEnCoche(año.max * 1000, FACTORES.coche.valor),
  };

  $("total-dia").textContent = textoRango(total);
  $("total-año").textContent = textoRango(año);
  $("comparacion").textContent =
    `En un año equivale a conducir ${textoRango(kmAño, 0)} km en un turismo nuevo medio ` +
    `(${fmt(FACTORES.coche.valor, 1)} g CO₂/km de media en la UE).`;

  pintarDesglose(desglose);
  pintarConsejos(desglose);
}

function pintarFuentes() {
  const lista = $("lista-fuentes");
  const todos = { ...FACTORES, red: INTENSIDAD_RED_ES };
  const nombres = { ...NOMBRES, coche: "Coche (comparación)", red: "Red eléctrica española" };
  for (const [clave, f] of Object.entries(todos)) {
    const li = document.createElement("li");
    const valor = f.min !== undefined ? `${fmt(f.min, 2)}–${fmt(f.max, 2)}` : fmt(f.valor, 2);
    li.innerHTML = `<strong>${nombres[clave]}:</strong> ${valor} ${f.unidad} (${f.año}). `;
    li.append(f.fuente + ". ");
    for (const url of f.url.split(" ; ")) {
      const a = document.createElement("a");
      a.href = url;
      a.textContent = new URL(url).hostname;
      a.rel = "noopener";
      li.append(a, " ");
    }
    lista.append(li);
  }
}

// Peso real transferido, si el navegador lo informa (solo funciona servido por HTTP).
function medirPeso() {
  const recursos = [
    ...performance.getEntriesByType("navigation"),
    ...performance.getEntriesByType("resource"),
  ];
  const bytes = recursos.reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0);
  if (bytes > 0) $("peso").textContent = `${fmt(bytes / 1024, 1)} KB transferidos`;
}

const form = $("formulario");
form.addEventListener("input", actualizar);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  actualizar();
  $("resultados").focus();
});
$("resultados").tabIndex = -1;
pintarFuentes();
actualizar();
window.addEventListener("load", () => setTimeout(medirPeso, 0));
