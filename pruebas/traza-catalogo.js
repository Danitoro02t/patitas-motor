const { catalogo, contarServicios } = require('../src/catalogo');

// Traza de la pila de llamadas de contarServicios.
// Es la misma lógica que src/catalogo.js, con mensajes al entrar y al salir
// de cada llamada y una pila explícita para mostrar qué llamadas están abiertas.
const pila = [];
let paso = 0;

function contarServiciosConTraza(categoria) {
  pila.push(categoria.nombre);
  const sangria = '  '.repeat(pila.length - 1);
  console.log(`${String(++paso).padStart(2)}. ${sangria}→ contarServicios("${categoria.nombre}")` +
    `   propios: ${categoria.servicios.length}, subcategorías: ${categoria.subcategorias.length}` +
    `   pila: [${pila.join(' > ')}]`);

  let total = categoria.servicios.length;
  for (const sub of categoria.subcategorias) {
    const parcial = contarServiciosConTraza(sub);
    total += parcial;
  }

  const caso = categoria.subcategorias.length === 0 ? ' (caso base)' : '';
  console.log(`${String(++paso).padStart(2)}. ${sangria}← "${categoria.nombre}" devuelve ${total}${caso}` +
    `   pila: [${pila.slice(0, -1).join(' > ') || 'vacía'}]`);
  pila.pop();
  return total;
}

const nombre = process.argv[2] || 'Cirugías';
const buscar = (c) => (c.nombre === nombre ? c : c.subcategorias.map(buscar).find(Boolean) || null);
const categoria = buscar(catalogo);

if (categoria === null) {
  console.log(`No existe la categoría "${nombre}"`);
} else {
  console.log(`Traza de contarServicios("${nombre}")\n`);
  const resultado = contarServiciosConTraza(categoria);
  console.log(`\nResultado: ${resultado} (contarServicios real: ${contarServicios(categoria)})`);
}
