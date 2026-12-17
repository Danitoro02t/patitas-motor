const Pila = require('../src/Pila');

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

function verificarEstado(pila, esperadosDesdeTope) {
  const datos = pila.aArreglo();
  verificar(pila.tamanio() === esperadosDesdeTope.length, `tamanio() = ${esperadosDesdeTope.length}`);
  verificar(datos.length === pila.tamanio(), 'tamanio coincide con los nodos alcanzables desde el tope');
  verificar(datos.join(',') === esperadosDesdeTope.join(','), `contenido (tope → base): [${datos.join(', ')}]`);
  verificar(pila.estaVacia() === (esperadosDesdeTope.length === 0), `estaVacia() = ${pila.estaVacia()}`);
  if (esperadosDesdeTope.length === 0) verificar(pila.tope === null, 'tope es null');
}

console.log('\nPila vacía');
{
  const p = new Pila();
  verificarEstado(p, []);
  verificar(p.desapilar() === null, 'desapilar() devuelve null sin errores');
  verificar(p.verTope() === null, 'verTope() devuelve null');
  verificarEstado(p, []);
}

console.log('\nLIFO: el último en entrar es el primero en salir');
{
  const p = new Pila();
  p.apilar('A').apilar('B').apilar('C');
  verificarEstado(p, ['C', 'B', 'A']);
  verificar(p.verTope() === 'C', 'verTope() es C');
  verificar(p.tamanio() === 3, 'verTope() no saca nada');

  const salida = [p.desapilar(), p.desapilar(), p.desapilar()];
  verificar(salida.join(' → ') === 'C → B → A', `salida: ${salida.join(' → ')}`);
  verificarEstado(p, []);
  verificar(p.desapilar() === null, 'desapilar() de más devuelve null');
}

console.log('\nApilar y desapilar intercalados');
{
  const p = new Pila();
  p.apilar(1).apilar(2);
  verificar(p.desapilar() === 2, 'sale 2');
  p.apilar(3);
  verificarEstado(p, [3, 1]);
}

console.log('\nvaciar()');
{
  const p = new Pila();
  p.apilar('x').apilar('y');
  p.vaciar();
  verificarEstado(p, []);
  p.apilar('z');
  verificarEstado(p, ['z']);
}

console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
