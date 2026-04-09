// Utilidad para transponer acordes automáticamente
// Formato en letras: [G] [Am] [C#m7] [Bb] etc.

const NOTAS_SOSTENIDO = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const NOTAS_BEMOL     = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];

const todasLasNotas = [...new Set([...NOTAS_SOSTENIDO, ...NOTAS_BEMOL])];

// Normaliza nota a su índice (0-11)
function notaAIndice(nota) {
  let idx = NOTAS_SOSTENIDO.indexOf(nota);
  if (idx === -1) idx = NOTAS_BEMOL.indexOf(nota);
  return idx;
}

// Transpone una nota individual N semitonos
function transponerNota(nota, semitonos) {
  const idx = notaAIndice(nota);
  if (idx === -1) return nota;
  const nuevo = (idx + semitonos + 12) % 12;
  // Usar bemoles si la nota original era bemol
  const usarBemol = NOTAS_BEMOL.includes(nota) && !NOTAS_SOSTENIDO.includes(nota);
  return usarBemol ? NOTAS_BEMOL[nuevo] : NOTAS_SOSTENIDO[nuevo];
}

// Transpone un acorde completo (ej: "Am7" → "Bm7", "C#maj7" → "Dmaj7")
function transponerAcorde(acorde, semitonos) {
  // Detectar nota base: puede ser 1 o 2 caracteres (C, C#, Db, etc.)
  const match = acorde.match(/^([A-G][b#]?)(.*)$/);
  if (!match) return acorde;
  const [, notaBase, sufijo] = match;

  // Detectar nota de bajo (ej: G/B)
  const conBajo = sufijo.match(/^(.*)\/(([A-G][b#]?))$/);
  if (conBajo) {
    const [, suf2, bajo] = conBajo;
    return transponerNota(notaBase, semitonos) + suf2 + '/' + transponerNota(bajo, semitonos);
  }

  return transponerNota(notaBase, semitonos) + sufijo;
}

// Calcula diferencia en semitonos entre dos tonos
export function calcularSemitonos(tonoOrigen, tonoDestino) {
  const a = notaAIndice(tonoOrigen);
  const b = notaAIndice(tonoDestino);
  if (a === -1 || b === -1) return 0;
  return (b - a + 12) % 12;
}

// Transpone toda la letra (acordes entre corchetes [G] [Am])
export function transponerLetra(letra, semitonos) {
  if (semitonos === 0) return letra;
  return letra.replace(/\[([^\]]+)\]/g, (_, acorde) => {
    return '[' + transponerAcorde(acorde, semitonos) + ']';
  });
}

// Lista de tonos disponibles para el selector
export const TONOS = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];

// Devuelve la letra con acordes ya transpuestos al nuevo tono
export function transponerATono(letra, tonoOrigen, tonoDestino) {
  const semitonos = calcularSemitonos(tonoOrigen, tonoDestino);
  return transponerLetra(letra, semitonos);
}
