const Cola = require('../src/Cola');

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

// Revisa que frente, final y cantidad sean coherentes con los nodos reales
function verificarEstado(cola, cantidadEsperada) {
  let contados = 0;
  let ultimo = null;
  let actual = cola.frente;
  while (actual !== null && contados <= cantidadEsperada) {
    ultimo = actual;
    contados++;
    actual = actual.siguiente;
  }

  verificar(cola.tamanio() === cantidadEsperada, `tamanio() = ${cantidadEsperada}`);
  verificar(contados === cola.tamanio(), 'tamanio coincide con los nodos alcanzables desde el frente');

  if (cantidadEsperada === 0) {
    verificar(cola.frente === null && cola.final === null, 'frente y final son null');
    verificar(cola.estaVacia(), 'estaVacia() es true');
  } else {
    verificar(cola.final === ultimo, 'final es el último nodo de la fila');
    verificar(cola.final.siguiente === null, 'final.siguiente es null');
    verificar(!cola.estaVacia(), 'estaVacia() es false');
  }
}

// Turnos de la mañana, en orden de llegada
const turnos = [
  { mascota: 'Lola', tutor: 'Camila Rojas', horaLlegada: '08:05', motivo: 'Control de peso' },
  { mascota: 'Toby', tutor: 'Andrés Pérez', horaLlegada: '08:12', motivo: 'Revisión de pata' },
  { mascota: 'Mía', tutor: 'Laura Gómez', horaLlegada: '08:20', motivo: 'Control posquirúrgico' },
  { mascota: 'Rocky', tutor: 'Julián Torres', horaLlegada: '08:31', motivo: 'Vacunación anual' },
  { mascota: 'Nala', tutor: 'Sofía Martínez', horaLlegada: '08:47', motivo: 'Consulta por vómito' },
];

const describir = (t) => `${t.horaLlegada} ${t.mascota} (${t.tutor}) — ${t.motivo}`;

// ---------------------------------------------------------------
console.log('\nCola vacía');
{
  const cola = new Cola();
  verificarEstado(cola, 0);
  verificar(cola.verFrente() === null, 'verFrente() devuelve null');
  verificar(cola.desencolar() === null, 'desencolar() devuelve null sin lanzar errores');
  verificar(cola.desencolar() === null, 'un segundo desencolar() también devuelve null');
  verificarEstado(cola, 0);
}

// ---------------------------------------------------------------
console.log('\nPrimer turno: frente y final apuntan al mismo nodo');
{
  const cola = new Cola();
  cola.encolar(turnos[0]);
  verificar(cola.frente === cola.final, 'frente === final');
  verificar(cola.verFrente() === turnos[0], 'verFrente() es Lola');
  verificarEstado(cola, 1);
}

// ---------------------------------------------------------------
console.log('\nLlegan los cinco turnos');
const cola = new Cola();
turnos.forEach((turno, i) => {
  cola.encolar(turno);
  verificar(cola.final.dato === turno, `llega ${describir(turno)}`);
  verificar(cola.verFrente() === turnos[0], '  el frente sigue siendo Lola');
});
verificarEstado(cola, 5);

// ---------------------------------------------------------------
console.log('\nverFrente() no saca a nadie de la fila');
{
  const antes = cola.tamanio();
  const primero = cola.verFrente();
  const otraVez = cola.verFrente();
  verificar(primero === otraVez && primero === turnos[0], 'dos llamadas seguidas devuelven a Lola');
  verificar(cola.tamanio() === antes, 'el tamaño no cambió');
}

// ---------------------------------------------------------------
console.log('\nSe atienden en orden de llegada (FIFO)');
const ordenDeAtencion = [];
while (!cola.estaVacia()) {
  const esperados = cola.tamanio();
  const siguiente = cola.verFrente();
  const atendido = cola.desencolar();
  ordenDeAtencion.push(atendido);
  verificar(atendido === siguiente, `atendido: ${describir(atendido)}`);
  verificarEstado(cola, esperados - 1);
}
verificar(
  ordenDeAtencion.length === turnos.length && ordenDeAtencion.every((t, i) => t === turnos[i]),
  `orden de salida = orden de llegada: ${ordenDeAtencion.map((t) => t.mascota).join(' → ')}`,
);

// ---------------------------------------------------------------
console.log('\nDesencolar con la cola recién vaciada');
verificar(cola.desencolar() === null, 'devuelve null');
verificarEstado(cola, 0);

// ---------------------------------------------------------------
console.log('\nLa cola sigue funcionando después de vaciarse');
{
  cola.encolar(turnos[3]).encolar(turnos[4]);
  verificar(cola.frente.dato === turnos[3] && cola.final.dato === turnos[4], 'frente Rocky, final Nala');
  verificarEstado(cola, 2);
}

// ---------------------------------------------------------------
console.log('\nLlegadas y atenciones intercaladas');
{
  const c = new Cola();
  c.encolar(turnos[0]).encolar(turnos[1]);   // Lola, Toby
  const a = c.desencolar();                  // sale Lola
  c.encolar(turnos[2]);                      // Toby, Mía
  const b = c.desencolar();                  // sale Toby
  c.encolar(turnos[3]).encolar(turnos[4]);   // Mía, Rocky, Nala
  const resto = [c.desencolar(), c.desencolar(), c.desencolar()];
  const salida = [a, b, ...resto].map((t) => t.mascota).join(' → ');
  verificar(salida === 'Lola → Toby → Mía → Rocky → Nala', `salida: ${salida}`);
  verificarEstado(c, 0);
}

console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
