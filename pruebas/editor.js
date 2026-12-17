const RegistroClinico = require('../src/RegistroClinico');
const Editor = require('../src/Editor');

let aprobadas = 0;
let fallidas = 0;

function verificar(condicion, descripcion) {
  if (condicion) {
    aprobadas++;
    console.log(`    ✔ ${descripcion}`);
  } else {
    fallidas++;
    console.log(`    ✘ ${descripcion}`);
  }
}

// Atenciones de Lola usadas como A, B y C
const A = { fecha: '02/02', motivo: 'Vacunación anual', veterinario: 'Dra. Ríos', costo: 85000, id: 'A' };
const B = { fecha: '15/03', motivo: 'Control de peso', veterinario: 'Dr. Gómez', costo: 40000, id: 'B' };
const C = { fecha: '20/05', motivo: 'Limpieza dental', veterinario: 'Dra. Ríos', costo: 150000, id: 'C' };

const ids = (datos) => datos.map((a) => a.id);
const historialDe = (registro, mascota) => {
  const h = registro.obtenerHistorial(mascota);
  return h === null ? [] : ids(h.aArreglo());
};
const describirAccion = (acc) => (acc.tipo === 'agregar' ? `agregar ${acc.atencion.id}` : `eliminar ${acc.atencion.id}`);
const pila = (p) => p.aArreglo().map(describirAccion);
const lista = (xs) => `[${xs.join(', ')}]`;

// Verifica historial y ambas pilas; además la integridad cabeza/cola/tamanio de la lista
function verificarEstado(registro, editor, mascota, { historial, deshacer, rehacer }) {
  const h = registro.obtenerHistorial(mascota);
  verificar(lista(historialDe(registro, mascota)) === lista(historial), `historial ${lista(historial)}`);
  verificar(lista(pila(editor.pilaDeshacer)) === lista(deshacer), `deshacer (tope → base) ${lista(deshacer)}`);
  verificar(lista(pila(editor.pilaRehacer)) === lista(rehacer), `rehacer  (tope → base) ${lista(rehacer)}`);
  if (h !== null && !h.estaVacia()) {
    verificar(h.cola.siguiente === null && h.aArreglo().length === h.tamanio &&
      h.cabeza.dato.id === historial[0] && h.cola.dato.id === historial[historial.length - 1],
    'cabeza, cola y tamanio de la lista son correctos');
  }
}

// ===============================================================
// Secuencia del enunciado
// ===============================================================

console.log('\nSecuencia: agregar A, agregar B, eliminar A, deshacer, deshacer, rehacer, agregar C, rehacer');

const registro = new RegistroClinico();
const editor = new Editor(registro);
const porId = (id) => (a) => a.id === id;

const pasos = [
  {
    nombre: '1. agregar A',
    ejecutar: () => editor.agregar('Lola', A),
    esperado: { historial: ['A'], deshacer: ['agregar A'], rehacer: [] },
  },
  {
    nombre: '2. agregar B',
    ejecutar: () => editor.agregar('Lola', B),
    esperado: { historial: ['A', 'B'], deshacer: ['agregar B', 'agregar A'], rehacer: [] },
  },
  {
    nombre: '3. eliminar A',
    ejecutar: () => editor.eliminar('Lola', porId('A')),
    esperado: { historial: ['B'], deshacer: ['eliminar A', 'agregar B', 'agregar A'], rehacer: [] },
  },
  {
    nombre: '4. deshacer',
    ejecutar: () => editor.deshacer(),
    esperado: { historial: ['A', 'B'], deshacer: ['agregar B', 'agregar A'], rehacer: ['eliminar A'] },
  },
  {
    nombre: '5. deshacer',
    ejecutar: () => editor.deshacer(),
    esperado: { historial: ['A'], deshacer: ['agregar A'], rehacer: ['agregar B', 'eliminar A'] },
  },
  {
    nombre: '6. rehacer',
    ejecutar: () => editor.rehacer(),
    esperado: { historial: ['A', 'B'], deshacer: ['agregar B', 'agregar A'], rehacer: ['eliminar A'] },
  },
  {
    nombre: '7. agregar C',
    ejecutar: () => editor.agregar('Lola', C),
    esperado: { historial: ['A', 'B', 'C'], deshacer: ['agregar C', 'agregar B', 'agregar A'], rehacer: [] },
  },
  {
    nombre: '8. rehacer',
    ejecutar: () => editor.rehacer(),
    esperado: { historial: ['A', 'B', 'C'], deshacer: ['agregar C', 'agregar B', 'agregar A'], rehacer: [] },
  },
];

const traza = [];
for (const paso of pasos) {
  console.log(`\n  ${paso.nombre}`);
  const resultado = paso.ejecutar();
  if (paso.nombre === '4. deshacer') verificar(resultado.tipo === 'eliminar' && resultado.atencion.id === 'A', 'revierte "eliminar A"');
  if (paso.nombre === '5. deshacer') verificar(resultado.tipo === 'agregar' && resultado.atencion.id === 'B', 'revierte "agregar B"');
  if (paso.nombre === '6. rehacer') verificar(resultado.tipo === 'agregar' && resultado.atencion.id === 'B', 'vuelve a aplicar "agregar B"');
  if (paso.nombre === '8. rehacer') verificar(resultado === null, 'no hace nada: devuelve null (la acción nueva vació la pila de rehacer)');
  verificarEstado(registro, editor, 'Lola', paso.esperado);
  traza.push([paso.nombre, lista(historialDe(registro, 'Lola')), lista(pila(editor.pilaDeshacer)), lista(pila(editor.pilaRehacer))]);
}

console.log('\n  Traza (pilas de tope → base):');
console.log(`  ${'Paso'.padEnd(14)} ${'Historial'.padEnd(11)} ${'Pila deshacer'.padEnd(40)} Pila rehacer`);
for (const [p, h, d, r] of traza) {
  console.log(`  ${p.padEnd(14)} ${h.padEnd(11)} ${d.padEnd(40)} ${r}`);
}

// ===============================================================
// Casos adicionales
// ===============================================================

console.log('\nDeshacer y rehacer con las pilas vacías');
{
  const r = new RegistroClinico();
  const e = new Editor(r);
  let error = null;
  try {
    verificar(e.deshacer() === null, 'deshacer() devuelve null');
    verificar(e.rehacer() === null, 'rehacer() devuelve null');
  } catch (err) {
    error = err;
  }
  verificar(error === null, 'no se lanzó ningún error');
  verificar(!e.puedeDeshacer() && !e.puedeRehacer(), 'puedeDeshacer() y puedeRehacer() son false');
}

console.log('\nDeshacer de más en la secuencia');
{
  const r = new RegistroClinico();
  const e = new Editor(r);
  e.agregar('Lola', A);
  verificar(e.deshacer() !== null, 'el primer deshacer revierte "agregar A"');
  verificar(e.deshacer() === null, 'el segundo deshacer no hace nada');
  verificar(r.obtenerHistorial('Lola') === null, 'Lola ya no tiene historial (lo había creado "agregar A")');
  e.rehacer();
  verificar(lista(historialDe(r, 'Lola')) === '[A]', 'rehacer lo vuelve a crear con [A]');
}

console.log('\nDeshacer una eliminación en medio la devuelve a su posición original');
{
  const r = new RegistroClinico();
  const e = new Editor(r);
  e.agregar('Lola', A); e.agregar('Lola', B); e.agregar('Lola', C);
  e.eliminar('Lola', porId('B'));
  verificar(lista(historialDe(r, 'Lola')) === '[A, C]', 'tras eliminar B: [A, C]');
  e.deshacer();
  verificar(lista(historialDe(r, 'Lola')) === '[A, B, C]', 'tras deshacer: [A, B, C] (B vuelve entre A y C)');
  e.rehacer();
  verificar(lista(historialDe(r, 'Lola')) === '[A, C]', 'tras rehacer: [A, C]');
}

console.log('\nDeshacer la eliminación de la cola actualiza la cola');
{
  const r = new RegistroClinico();
  const e = new Editor(r);
  e.agregar('Lola', A); e.agregar('Lola', B);
  e.eliminar('Lola', porId('B'));
  e.deshacer();
  const h = r.obtenerHistorial('Lola');
  verificar(h.cola.dato.id === 'B' && h.cola.siguiente === null, 'la cola vuelve a ser B');
  e.agregar('Lola', C);
  verificar(lista(historialDe(r, 'Lola')) === '[A, B, C]', 'agregar después funciona: [A, B, C]');
}

console.log('\nEliminar algo que no existe no es una acción');
{
  const r = new RegistroClinico();
  const e = new Editor(r);
  e.agregar('Lola', A); e.agregar('Lola', B);
  e.deshacer(); // rehacer tiene "agregar B"
  verificar(e.eliminar('Lola', porId('Z')) === null, 'devuelve null');
  verificar(e.eliminar('Rocky', porId('A')) === null, 'mascota sin historial: devuelve null');
  verificar(e.pilaDeshacer.tamanio() === 1, 'no se apiló nada en deshacer');
  verificar(e.pilaRehacer.tamanio() === 1, 'no vació la pila de rehacer');
}

console.log('\nVarias mascotas: deshacer respeta a qué historial pertenecía cada acción');
{
  const r = new RegistroClinico();
  const e = new Editor(r);
  e.agregar('Lola', A);
  e.agregar('Toby', B);
  e.agregar('Lola', C);
  e.deshacer(); // quita C de Lola
  verificar(lista(historialDe(r, 'Lola')) === '[A]' && lista(historialDe(r, 'Toby')) === '[B]', 'Lola [A], Toby [B]');
  e.deshacer(); // quita B de Toby (y su historial)
  verificar(r.obtenerHistorial('Toby') === null && lista(historialDe(r, 'Lola')) === '[A]', 'Toby sin historial, Lola [A]');
}

console.log('\nEl editor guarda copias: modificar el objeto original no altera el registro');
{
  const r = new RegistroClinico();
  const e = new Editor(r);
  const original = { ...A };
  e.agregar('Lola', original);
  original.costo = 0;
  verificar(r.obtenerHistorial('Lola').cabeza.dato.costo === 85000, 'el costo registrado sigue siendo 85.000');
}

console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
