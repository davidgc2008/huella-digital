// Funciones de cálculo puras: reciben números y devuelven números.
// No tocan el DOM, así que se pueden probar por separado.

export const emisionStreaming = (horasDia, factor) => horasDia * factor;
export const emisionIA = (consultasDia, factor) => consultasDia * factor;
export const emisionNube = (gb, factorAnual) => (gb * factorAnual) / 365;
export const emisionCorreo = (correosDia, factor) => correosDia * factor;
export const emisionVideollamada = (horasSemana, factor) => (horasSemana / 7) * factor;

export const gramosDiaAKgAño = (gramosDia) => (gramosDia * 365) / 1000;
export const kmEnCoche = (gramos, factorCoche) => gramos / factorCoche;

// Límites de un factor: si no tiene rango, min = max = valor.
export const limites = (f) => ({ min: f.min ?? f.valor, max: f.max ?? f.valor });

const FUNCIONES = {
  streaming: emisionStreaming,
  ia: emisionIA,
  nube: emisionNube,
  correo: emisionCorreo,
  videollamada: emisionVideollamada,
};

// entradas: { streaming, ia, nube, correo, videollamada } (números)
// Devuelve el desglose en g CO2/día, con mínimo y máximo por categoría,
// y el total. Es la fórmula de emisiones_dia aplicada a cada extremo del rango.
export function calcular(entradas, factores) {
  const desglose = {};
  let min = 0;
  let max = 0;
  for (const [cat, fn] of Object.entries(FUNCIONES)) {
    const l = limites(factores[cat]);
    const parte = { min: fn(entradas[cat], l.min), max: fn(entradas[cat], l.max) };
    desglose[cat] = parte;
    min += parte.min;
    max += parte.max;
  }
  return { desglose, total: { min, max } };
}

// Categoría que más emite, usando el punto medio del rango.
export function categoriaPrincipal(desglose) {
  let mejor = null;
  let valorMejor = -1;
  for (const [cat, r] of Object.entries(desglose)) {
    const medio = (r.min + r.max) / 2;
    if (medio > valorMejor) {
      valorMejor = medio;
      mejor = cat;
    }
  }
  return valorMejor > 0 ? mejor : null;
}
