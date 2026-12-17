const Recepcion = require('../src/Recepcion');
const { simularMananaCompleta, calcularPromedios, llegadasDelSabado } = require('../src/simulacion');

let aprobadas = 0;
let fallidas = 0;

function verificar(condicion, descripcion) {
  if (condicion) {
    aprobadas++;
    console.log(`  ✔ ${descripcion}`);
  } else {
    fallidas++;
    console.log(`  ✘ ${descripcion}`);
  }
}

// Se capturan los mensajes en vez de imprimirlos
const crearLog = () => {
  const lineas = [];
  const log = (texto) => lineas.push(texto);
  log.lineas = lineas;
  return log;
};

const delSabado = (registro, mascota) => {
  const h = registro.obtenerHistorial(mascota);
  return h === null ? [] : h.aArreglo().filter((a) => a.fecha === 'Sábado');
};

// ===============================================================
console.log('\nMañana completa con el error de la recepcionista (Kira registrada en Luna)');
// ===============================================================
let resultado;
let errorLanzado = null;
const log = crearLog();
try {
  resultado = simularMananaCompleta({ log });
} catch (e) {
  errorLanzado = e;
}
verificar(errorLanzado === null, 'la simulación termina sin lanzar errores');

const { atendidos, registro, editor, correcciones, llamadaSalaVacia } = resultado;

verificar(
  atendidos.map((a) => a.mascota).join(',') === 'Toby,Luna,Kira,Rocky,Max,Simón,Nala',
  'orden de atención igual al de la sesión 6');
const { urgencias, generales } = calcularPromedios(atendidos);
verificar(Math.abs(urgencias - 25 / 3) < 1e-9 && generales === 58.75, 'promedios 8,33 y 58,75 min');

console.log('\nLas siete atenciones quedan en el historial correcto');
for (const turno of llegadasDelSabado) {
  const delDia = delSabado(registro, turno.mascota);
  const atendido = atendidos.find((a) => a.mascota === turno.mascota);
  verificar(
    delDia.length === 1 && delDia[0].motivo === turno.motivo && delDia[0].espera === atendido.espera,
    `${turno.mascota}: 1 atención del sábado — ${turno.motivo}`);
}
const totalSabado = registro.obtenerMascotas()
  .reduce((suma, m) => suma + delSabado(registro, m).length, 0);
verificar(totalSabado === 7, 'en total hay exactamente 7 atenciones del sábado en el registro');

console.log('\nLa corrección con deshacer');
verificar(correcciones.length === 1 && correcciones[0].mascota === 'Kira' &&
  correcciones[0].registradaEn === 'Luna', 'se detectó y corrigió un error: Kira registrada en Luna');
verificar(delSabado(registro, 'Luna').every((a) => a.motivo !== 'Herida en pata'),
  'Luna no conserva la atención equivocada');
verificar(log.lineas.some((l) => l.includes('Error detectado')) && log.lineas.some((l) => l.includes('Deshacer')),
  'el log muestra la detección y el deshacer');
verificar(editor.pilaDeshacer.tamanio() === 7, 'pila de deshacer: 7 acciones (los 7 registros correctos)');
verificar(editor.pilaRehacer.estaVacia(), 'pila de rehacer vacía: el registro correcto (acción nueva) la vació');
verificar(editor.pilaDeshacer.aArreglo().every((acc) => acc.tipo === 'agregar'),
  'todas las acciones que quedan son "agregar" en la mascota correcta');

console.log('\nLos historiales previos no se alteran');
{
  const toby = registro.obtenerHistorial('Toby').aArreglo().map((a) => a.motivo);
  verificar(toby.join(' | ') === 'Consulta por cojera | Radiografía de pata | Vacunación anual | Control de vacunas',
    'Toby: sus 3 atenciones previas + la del sábado al final');
  verificar(registro.costoTotal('Lola') === 275000 && registro.costoTotal('Mía') === 280000,
    'Lola y Mía (no atendidas el sábado) siguen igual');
  verificar(registro.obtenerHistorial('Toby').cola.siguiente === null &&
    registro.obtenerHistorial('Toby').tamanio === 4, 'la lista de Toby tiene cola y tamaño correctos');
}

console.log('\nLlamar al siguiente con la sala vacía');
verificar(llamadaSalaVacia === null, 'al final de la mañana devuelve null');
verificar(log.lineas.some((l) => l.includes(Recepcion.MENSAJE_SALA_VACIA)), 'y muestra el mensaje de sala vacía');
{
  const r = new Recepcion();
  const mensajes = [];
  let lanzo = false;
  try {
    verificar(r.llamarSiguiente((m) => mensajes.push(m)) === null, 'recepción nueva: devuelve null');
    verificar(r.llamarSiguiente() === null, 'sin función de aviso también devuelve null');
  } catch (e) {
    lanzo = true;
  }
  verificar(!lanzo, 'no lanza errores');
  verificar(mensajes.length === 1 && mensajes[0] === Recepcion.MENSAJE_SALA_VACIA, 'el aviso recibe el mensaje');
  r.registrarLlegada({ mascota: 'X', tipo: 'General' });
  verificar(r.llamarSiguiente().mascota === 'X', 'después de una llegada vuelve a funcionar normalmente');
}

console.log('\nBitácora de eventos en orden cronológico');
{
  const horas = log.lineas
    .map((l) => l.match(/^\s+(\d{1,2}):(\d{2})\s/))
    .filter(Boolean)
    .map(([, h, m]) => Number(h) * 60 + Number(m));
  verificar(horas.length > 0 && horas.every((h, i) => i === 0 || horas[i - 1] <= h),
    `${horas.length} eventos con hora, ninguno fuera de orden`);
}

console.log('\nSin error de la recepcionista');
{
  const sinError = simularMananaCompleta({ error: null, log: () => {} });
  verificar(sinError.correcciones.length === 0, 'no hay correcciones');
  verificar(sinError.editor.pilaDeshacer.tamanio() === 7, '7 acciones en la pila de deshacer');
}

console.log('\nMañana sin llegadas');
{
  const vacia = simularMananaCompleta({ llegadas: [], log: () => {} });
  verificar(vacia.atendidos.length === 0 && vacia.llamadaSalaVacia === null, 'no atiende a nadie y no falla');
}

console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
