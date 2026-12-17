const ListaEnlazada = require('../src/ListaEnlazada');

// Atenciones de Lola usadas en las pruebas
const vacunacion = { fecha: '02/02', motivo: 'Vacunación', veterinario: 'Dra. Ríos', costo: 85000 };
const controlPeso = { fecha: '15/03', motivo: 'Control de peso', veterinario: 'Dr. Gómez', costo: 40000 };
const limpiezaDental = { fecha: '20/05', motivo: 'Limpieza dental', veterinario: 'Dra. Ríos', costo: 150000 };
const desparasitacion = { fecha: '10/01', motivo: 'Desparasitación', veterinario: 'Dr. Gómez', costo: 30000 };
const esterilizacion = { fecha: '05/11', motivo: 'Esterilización (año anterior, digitalizada)', veterinario: 'Dra. Ríos', costo: 320000 };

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

// Cuenta los nodos siguiendo los enlaces (sin usar tamanio)
function contarNodos(lista) {
  let cantidad = 0;
  let actual = lista.cabeza;
  while (actual !== null) {
    cantidad++;
    actual = actual.siguiente;
  }
  return cantidad;
}

// Último nodo real, encontrado siguiendo los enlaces
function ultimoNodo(lista) {
  let actual = lista.cabeza;
  while (actual !== null && actual.siguiente !== null) {
    actual = actual.siguiente;
  }
  return actual;
}

const motivos = (lista) => lista.aArreglo().map((a) => a.motivo);

function mismoOrden(lista, esperados) {
  const obtenidos = motivos(lista);
  return obtenidos.length === esperados.length &&
    obtenidos.every((motivo, i) => motivo === esperados[i].motivo);
}

// Verifica cabeza, cola, tamaño y orden después de una operación
function verificarEstado(lista, esperados) {
  const primero = esperados[0];
  const ultimo = esperados[esperados.length - 1];

  verificar(lista.cabeza.dato === primero, `cabeza → ${primero.motivo}`);
  verificar(lista.cola.dato === ultimo, `cola → ${ultimo.motivo}`);
  verificar(lista.cola === ultimoNodo(lista), 'cola es realmente el último nodo de la cadena');
  verificar(lista.cola.siguiente === null, 'cola.siguiente es null');
  verificar(lista.obtenerTamanio() === esperados.length, `tamanio = ${esperados.length}`);
  verificar(contarNodos(lista) === lista.tamanio, 'tamanio coincide con la cantidad real de nodos');
  verificar(!lista.estaVacia(), 'estaVacia() es false');
  verificar(mismoOrden(lista, esperados), `aArreglo() en orden: [${motivos(lista).join(', ')}]`);
}

// ---------------------------------------------------------------
// Lista vacía recién creada
// ---------------------------------------------------------------
console.log('\nLista recién creada');
{
  const lista = new ListaEnlazada();
  verificar(lista.cabeza === null, 'cabeza es null');
  verificar(lista.cola === null, 'cola es null');
  verificar(lista.obtenerTamanio() === 0, 'tamanio = 0');
  verificar(lista.estaVacia(), 'estaVacia() es true');
  verificar(lista.aArreglo().length === 0, 'aArreglo() devuelve []');
}

// ---------------------------------------------------------------
// Caso 1: agregarAlFinal en lista vacía
// ---------------------------------------------------------------
console.log('\nCaso 1: agregarAlFinal en lista vacía');
{
  const lista = new ListaEnlazada();
  lista.agregarAlFinal(vacunacion);
  verificar(lista.cabeza === lista.cola, 'cabeza y cola apuntan al mismo nodo');
  verificarEstado(lista, [vacunacion]);
}

// ---------------------------------------------------------------
// Caso 2: agregarAlInicio en lista vacía
// ---------------------------------------------------------------
console.log('\nCaso 2: agregarAlInicio en lista vacía');
{
  const lista = new ListaEnlazada();
  lista.agregarAlInicio(vacunacion);
  verificar(lista.cabeza === lista.cola, 'cabeza y cola apuntan al mismo nodo');
  verificarEstado(lista, [vacunacion]);
}

// ---------------------------------------------------------------
// Caso 3: agregarAlFinal en lista con un nodo
// ---------------------------------------------------------------
console.log('\nCaso 3: agregarAlFinal en lista con un nodo');
{
  const lista = new ListaEnlazada();
  lista.agregarAlFinal(vacunacion);
  const nodoOriginal = lista.cabeza;

  lista.agregarAlFinal(controlPeso);
  verificar(lista.cabeza === nodoOriginal, 'la cabeza no cambió');
  verificar(lista.cabeza !== lista.cola, 'cabeza y cola ya son nodos distintos');
  verificar(lista.cabeza.siguiente === lista.cola, 'cabeza.siguiente apunta a la nueva cola');
  verificarEstado(lista, [vacunacion, controlPeso]);
}

// ---------------------------------------------------------------
// Caso 4: agregarAlInicio en lista con un nodo
// ---------------------------------------------------------------
console.log('\nCaso 4: agregarAlInicio en lista con un nodo');
{
  const lista = new ListaEnlazada();
  lista.agregarAlFinal(vacunacion);
  const nodoOriginal = lista.cola;

  lista.agregarAlInicio(desparasitacion);
  verificar(lista.cola === nodoOriginal, 'la cola no cambió');
  verificar(lista.cabeza !== lista.cola, 'cabeza y cola ya son nodos distintos');
  verificar(lista.cabeza.siguiente === lista.cola, 'la nueva cabeza apunta a la cola');
  verificarEstado(lista, [desparasitacion, vacunacion]);
}

// ---------------------------------------------------------------
// Caso 5: agregarAlFinal en lista con varios nodos
// ---------------------------------------------------------------
console.log('\nCaso 5: agregarAlFinal en lista con varios nodos');
{
  const lista = new ListaEnlazada();
  lista.agregarAlFinal(vacunacion).agregarAlFinal(controlPeso);
  const cabezaOriginal = lista.cabeza;
  const colaAnterior = lista.cola;

  lista.agregarAlFinal(limpiezaDental);
  verificar(lista.cabeza === cabezaOriginal, 'la cabeza no cambió');
  verificar(colaAnterior.siguiente === lista.cola, 'la cola anterior apunta a la nueva cola');
  verificarEstado(lista, [vacunacion, controlPeso, limpiezaDental]);
}

// ---------------------------------------------------------------
// Caso 6: agregarAlInicio en lista con varios nodos
// ---------------------------------------------------------------
console.log('\nCaso 6: agregarAlInicio en lista con varios nodos');
{
  const lista = new ListaEnlazada();
  lista.agregarAlFinal(vacunacion).agregarAlFinal(controlPeso).agregarAlFinal(limpiezaDental);
  const cabezaAnterior = lista.cabeza;
  const colaOriginal = lista.cola;

  lista.agregarAlInicio(esterilizacion);
  verificar(lista.cola === colaOriginal, 'la cola no cambió');
  verificar(lista.cabeza.siguiente === cabezaAnterior, 'la nueva cabeza apunta a la cabeza anterior');
  verificarEstado(lista, [esterilizacion, vacunacion, controlPeso, limpiezaDental]);
}

// ---------------------------------------------------------------
// recorrer(callback): costo total del historial de Lola
// ---------------------------------------------------------------
console.log('\nrecorrer(callback)');
{
  const lista = new ListaEnlazada();
  lista.agregarAlFinal(vacunacion).agregarAlFinal(controlPeso).agregarAlFinal(limpiezaDental);

  let total = 0;
  const posiciones = [];
  lista.recorrer((atencion, posicion) => {
    total += atencion.costo;
    posiciones.push(posicion);
  });
  verificar(total === 275000, `costo total = $${total.toLocaleString('es-CO')}`);
  verificar(posiciones.join(',') === '0,1,2', 'el callback se ejecutó una vez por nodo, en orden');
}

// ---------------------------------------------------------------
console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
