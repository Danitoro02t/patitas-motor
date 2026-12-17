const Nodo = require('../src/Nodo');

// Historial clínico de Lola, gata de 4 años
const vacunacion = new Nodo({
  fecha: '02/02',
  motivo: 'Vacunación',
  veterinario: 'Dra. Ríos',
  costo: 85000,
});

const controlPeso = new Nodo({
  fecha: '15/03',
  motivo: 'Control de peso',
  veterinario: 'Dr. Gómez',
  costo: 40000,
});

const limpiezaDental = new Nodo({
  fecha: '20/05',
  motivo: 'Limpieza dental',
  veterinario: 'Dra. Ríos',
  costo: 150000,
});

// Enlace manual en orden cronológico
vacunacion.siguiente = controlPeso;
controlPeso.siguiente = limpiezaDental;
// limpiezaDental.siguiente queda en null: es el final de la cadena

// Referencia al primer nodo
const cabeza = vacunacion;

// Formato de moneda: 85000 -> $85.000
function formatearCosto(valor) {
  return '$' + valor.toLocaleString('es-CO');
}

// Recorrido 1: imprimir cada atención
console.log('Historial clínico de Lola (gata, 4 años)');
console.log('----------------------------------------');

let actual = cabeza;
while (actual !== null) {
  const { fecha, motivo, veterinario, costo } = actual.dato;
  console.log(`${fecha} | ${motivo} | ${veterinario} | ${formatearCosto(costo)}`);
  actual = actual.siguiente;
}

// Recorrido 2: calcular el costo total
let total = 0;
actual = cabeza;
while (actual !== null) {
  total += actual.dato.costo;
  actual = actual.siguiente;
}

console.log('----------------------------------------');
console.log(`Costo total del historial: ${formatearCosto(total)}`);
