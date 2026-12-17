const Cola = require('../src/Cola');

// Compara la Cola basada en nodos con un arreglo usando push/shift.
// Uso: node pruebas/rendimiento-cola.js [cantidad]   (por defecto 100000)
const N = Number(process.argv[2]) || 100000;

const crearTurno = (i) => ({
  mascota: `Mascota ${i}`,
  tutor: `Tutor ${i}`,
  horaLlegada: '08:00',
  motivo: 'Consulta',
});

// Turnos creados de antemano para medir solo la estructura
const turnos = Array.from({ length: N }, (_, i) => crearTurno(i));

console.log(`Comparación con ${N.toLocaleString('es-CO')} turnos\n`);

// ---------------------- Cola (nodos) ----------------------
const cola = new Cola();

console.time('Cola   - encolar   ');
for (let i = 0; i < N; i++) cola.encolar(turnos[i]);
console.timeEnd('Cola   - encolar   ');

let ordenCola = true;
console.time('Cola   - desencolar');
for (let i = 0; i < N; i++) {
  if (cola.desencolar() !== turnos[i]) ordenCola = false;
}
console.timeEnd('Cola   - desencolar');

// ------------------- Arreglo push/shift -------------------
const arreglo = [];

console.time('Arreglo - push     ');
for (let i = 0; i < N; i++) arreglo.push(turnos[i]);
console.timeEnd('Arreglo - push     ');

let ordenArreglo = true;
console.time('Arreglo - shift    ');
for (let i = 0; i < N; i++) {
  if (arreglo.shift() !== turnos[i]) ordenArreglo = false;
}
console.timeEnd('Arreglo - shift    ');

console.log(`\nOrden FIFO correcto → Cola: ${ordenCola}, Arreglo: ${ordenArreglo}`);
console.log(`Estructuras vacías al final → Cola: ${cola.estaVacia()}, Arreglo: ${arreglo.length === 0}`);
