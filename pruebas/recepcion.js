const Recepcion = require('../src/Recepcion');
const { simular, calcularPromedios, llegadasDelSabado } = require('../src/simulacion');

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

const nombres = (turnos) => turnos.map((t) => t.mascota).join(' → ');

// ===============================================================
// Recepcion
// ===============================================================

console.log('\nRecepción vacía');
{
  const r = new Recepcion();
  verificar(r.llamarSiguiente() === null, 'llamarSiguiente() devuelve null');
  verificar(r.verSiguiente() === null, 'verSiguiente() devuelve null');
  verificar(!r.hayEsperando() && r.cantidadEsperando() === 0, 'nadie esperando');
}

console.log('\nUrgencias antes que generales, FIFO dentro de cada tipo');
{
  const r = new Recepcion();
  r.registrarLlegada({ mascota: 'G1', tipo: 'General' })
    .registrarLlegada({ mascota: 'U1', tipo: 'Urgencia' })
    .registrarLlegada({ mascota: 'G2', tipo: 'General' })
    .registrarLlegada({ mascota: 'U2', tipo: 'Urgencia' });

  verificar(r.urgencias.tamanio() === 2 && r.generales.tamanio() === 2, 'cada turno va a su cola');
  verificar(r.cantidadEsperando() === 4, 'cantidadEsperando() = 4');
  verificar(r.verSiguiente().mascota === 'U1', 'verSiguiente() es U1 y no lo saca');
  verificar(r.cantidadEsperando() === 4, 'sigue habiendo 4 esperando');

  const orden = [];
  let t;
  while ((t = r.llamarSiguiente()) !== null) orden.push(t);
  verificar(nombres(orden) === 'U1 → U2 → G1 → G2', `orden: ${nombres(orden)}`);
  verificar(!r.hayEsperando(), 'al final no queda nadie');
}

console.log('\nUna urgencia que llega después pasa adelante de las generales que esperan');
{
  const r = new Recepcion();
  r.registrarLlegada({ mascota: 'G1', tipo: 'General' }).registrarLlegada({ mascota: 'G2', tipo: 'General' });
  verificar(r.llamarSiguiente().mascota === 'G1', 'sale G1');
  r.registrarLlegada({ mascota: 'U1', tipo: 'Urgencia' });
  verificar(r.llamarSiguiente().mascota === 'U1', 'sale U1 antes que G2');
  verificar(r.llamarSiguiente().mascota === 'G2', 'después sale G2');
}

console.log('\nTipo desconocido');
{
  const r = new Recepcion();
  let lanzo = false;
  try { r.registrarLlegada({ mascota: 'X', tipo: 'Vip' }); } catch (e) { lanzo = true; }
  verificar(lanzo, 'lanza un error en vez de perder el turno');
}

// ===============================================================
// Simulación de la mañana del sábado
// ===============================================================

console.log('\nSimulación del sábado: coincide con el cálculo manual de la bitácora');
const atendidos = simular(llegadasDelSabado);
{
  // Traza manual (bitácora, sesión 6): mascota, hora de inicio (min) y espera
  const manual = [
    ['Toby', 480, 0],
    ['Luna', 500, 10],
    ['Kira', 520, 15],
    ['Rocky', 540, 0],
    ['Max', 560, 75],
    ['Simón', 580, 80],
    ['Nala', 600, 80],
  ];
  verificar(atendidos.length === manual.length, 'se atienden las 7 mascotas');
  manual.forEach(([mascota, inicio, espera], i) => {
    const a = atendidos[i];
    verificar(a.mascota === mascota && a.inicio === inicio && a.espera === espera,
      `${i + 1}. ${mascota}: inicio ${inicio} min, espera ${espera} min`);
  });

  const { urgencias, generales } = calcularPromedios(atendidos);
  verificar(Math.abs(urgencias - 25 / 3) < 1e-9, `promedio urgencias = 25/3 ≈ ${urgencias.toFixed(2)} min`);
  verificar(generales === 58.75, `promedio generales = 235/4 = ${generales} min`);
}

console.log('\nCriterios de la política');
{
  verificar(atendidos.every((a) => a.inicio >= a.llegada), 'ninguna mascota se atiende antes de llegar');

  // Ninguna general se atiende mientras una urgencia ya llegó y no ha sido atendida
  const violaciones = atendidos.filter((g) => g.tipo === 'General' && atendidos.some((u) =>
    u.tipo === 'Urgencia' && u.llegada <= g.inicio && u.inicio > g.inicio));
  verificar(violaciones.length === 0, 'ninguna general se atiende con una urgencia esperando');

  for (const tipo of ['Urgencia', 'General']) {
    const delTipo = atendidos.filter((a) => a.tipo === tipo);
    const fifo = delTipo.every((a, i) => i === 0 || delTipo[i - 1].llegada <= a.llegada);
    verificar(fifo, `${tipo}: orden de llegada respetado (${nombres(delTipo)})`);
  }

  const sinSolapes = atendidos.every((a, i) => i === 0 || atendidos[i - 1].fin <= a.inicio);
  verificar(sinSolapes, 'un solo consultorio: ninguna atención se solapa con otra');
}

// ===============================================================
// Casos límite de la simulación
// ===============================================================

console.log('\nEmpate: una urgencia llega justo cuando se libera el consultorio');
{
  const res = simular([
    { hora: '8:00', mascota: 'A', tipo: 'General', motivo: '-' },
    { hora: '8:05', mascota: 'B', tipo: 'General', motivo: '-' },
    { hora: '8:20', mascota: 'U', tipo: 'Urgencia', motivo: '-' },
  ]);
  verificar(nombres(res) === 'A → U → B', `la urgencia de las 8:20 entra a las 8:20: ${nombres(res)}`);
}

console.log('\nConsultorio sin nadie esperando: el reloj salta a la próxima llegada');
{
  const res = simular([
    { hora: '8:00', mascota: 'A', tipo: 'General', motivo: '-' },
    { hora: '9:30', mascota: 'B', tipo: 'Urgencia', motivo: '-' },
  ]);
  verificar(res[1].inicio === 570 && res[1].espera === 0, 'B se atiende a las 9:30 sin espera (no antes)');
}

console.log('\nSin llegadas');
verificar(simular([]).length === 0, 'la simulación termina sin atender a nadie');

console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
