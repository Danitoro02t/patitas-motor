const ListaEnlazada = require('../src/ListaEnlazada');

// Atenciones de prueba
const vacunacion = { fecha: '02/02', motivo: 'Vacunación', veterinario: 'Dra. Ríos', costo: 85000 };
const controlPeso = { fecha: '15/03', motivo: 'Control de peso', veterinario: 'Dr. Gómez', costo: 40000 };
const limpiezaDental = { fecha: '20/05', motivo: 'Limpieza dental', veterinario: 'Dra. Ríos', costo: 150000 };
const desparasitacion = { fecha: '10/04', motivo: 'Desparasitación', veterinario: 'Dr. Gómez', costo: 30000 };
const refuerzo = { fecha: '02/08', motivo: 'Vacunación', veterinario: 'Dra. Ríos', costo: 85000 };
const revision = { fecha: '01/09', motivo: 'Revisión general', veterinario: 'Dr. Gómez', costo: 50000 };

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

function crearLista(...datos) {
  const lista = new ListaEnlazada();
  datos.forEach((dato) => lista.agregarAlFinal(dato));
  return lista;
}

const porFecha = (fecha) => (atencion) => atencion.fecha === fecha;
const describir = (datos) => `[${datos.map((a) => `${a.fecha} ${a.motivo}`).join(', ')}]`;

// Revisa la integridad de la lista siguiendo los enlaces desde la cabeza:
// la cantidad real de nodos, cuál es el último y que coincidan con tamanio y cola.
// Si todos los nodos esperados se alcanzan desde la cabeza, ninguno quedó inalcanzable.
function verificarEstado(lista, esperados) {
  let cantidad = 0;
  let ultimo = null;
  let actual = lista.cabeza;
  while (actual !== null && cantidad <= esperados.length) {
    ultimo = actual;
    cantidad++;
    actual = actual.siguiente;
  }

  if (esperados.length === 0) {
    verificar(lista.cabeza === null, 'cabeza es null');
    verificar(lista.cola === null, 'cola es null');
    verificar(lista.estaVacia(), 'estaVacia() es true');
  } else {
    verificar(lista.cabeza.dato === esperados[0], `cabeza → ${esperados[0].fecha} ${esperados[0].motivo}`);
    const fin = esperados[esperados.length - 1];
    verificar(lista.cola.dato === fin, `cola → ${fin.fecha} ${fin.motivo}`);
    verificar(lista.cola === ultimo, 'cola es el último nodo alcanzable desde la cabeza');
    verificar(lista.cola.siguiente === null, 'cola.siguiente es null');
  }

  verificar(lista.obtenerTamanio() === esperados.length, `tamanio = ${esperados.length}`);
  verificar(cantidad === lista.tamanio, 'tamanio coincide con los nodos alcanzables desde la cabeza');

  const datos = lista.aArreglo();
  const mismoOrden = datos.length === esperados.length && datos.every((d, i) => d === esperados[i]);
  verificar(mismoOrden, `contenido en orden: ${describir(datos)}`);
}

// ===============================================================
// Casos borde
// ===============================================================

console.log('\nCaso borde 1: eliminar en una lista vacía');
{
  const lista = new ListaEnlazada();
  const eliminado = lista.eliminar(porFecha('02/02'));
  verificar(eliminado === null, 'devuelve null');
  verificarEstado(lista, []);
}

console.log('\nCaso borde 2: eliminar el único nodo');
{
  const lista = crearLista(vacunacion);
  const eliminado = lista.eliminar(porFecha('02/02'));
  verificar(eliminado === vacunacion, 'devuelve el dato eliminado');
  verificarEstado(lista, []);
}

console.log('\nCaso borde 3: eliminar la cabeza');
{
  const lista = crearLista(vacunacion, controlPeso, limpiezaDental);
  const segundoNodo = lista.cabeza.siguiente;
  const eliminado = lista.eliminar(porFecha('02/02'));
  verificar(eliminado === vacunacion, 'devuelve el dato eliminado');
  verificar(lista.cabeza === segundoNodo, 'la nueva cabeza es el antiguo segundo nodo');
  verificarEstado(lista, [controlPeso, limpiezaDental]);
}

console.log('\nCaso borde 4: eliminar la cola');
{
  const lista = crearLista(vacunacion, controlPeso, limpiezaDental);
  const penultimo = lista.cabeza.siguiente;
  const eliminado = lista.eliminar(porFecha('20/05'));
  verificar(eliminado === limpiezaDental, 'devuelve el dato eliminado');
  verificar(lista.cola === penultimo, 'la nueva cola es el antiguo penúltimo nodo');
  verificar(lista.cola.siguiente === null, 'la nueva cola tiene siguiente === null');
  verificarEstado(lista, [vacunacion, controlPeso]);
}

console.log('\nCaso borde 5: eliminar algo que no existe');
{
  const lista = crearLista(vacunacion, controlPeso, limpiezaDental);
  const cabezaAntes = lista.cabeza;
  const colaAntes = lista.cola;
  const eliminado = lista.eliminar(porFecha('31/12'));
  verificar(eliminado === null, 'devuelve null');
  verificar(lista.cabeza === cabezaAntes && lista.cola === colaAntes, 'cabeza y cola son los mismos nodos');
  verificarEstado(lista, [vacunacion, controlPeso, limpiezaDental]);
}

console.log('\nCaso borde 6: insertar después de la cola');
{
  const lista = crearLista(vacunacion, controlPeso, limpiezaDental);
  const colaAntes = lista.cola;
  const insertado = lista.insertarDespuesDe(porFecha('20/05'), revision);
  verificar(insertado === true, 'devuelve true');
  verificar(colaAntes.siguiente === lista.cola, 'la cola anterior apunta a la nueva cola');
  verificarEstado(lista, [vacunacion, controlPeso, limpiezaDental, revision]);

  // La cola actualizada debe seguir funcionando con agregarAlFinal (O(1))
  lista.agregarAlFinal(refuerzo);
  verificar(lista.cola.dato === refuerzo, 'agregarAlFinal después de insertar usa la cola nueva');
  verificarEstado(lista, [vacunacion, controlPeso, limpiezaDental, revision, refuerzo]);
}

// ===============================================================
// Casos adicionales
// ===============================================================

console.log('\nEliminar un nodo intermedio');
{
  const lista = crearLista(vacunacion, controlPeso, limpiezaDental);
  const eliminado = lista.eliminar(porFecha('15/03'));
  verificar(eliminado === controlPeso, 'devuelve el dato eliminado');
  verificar(lista.cabeza.siguiente === lista.cola, 'la cabeza ahora apunta directo a la cola');
  verificarEstado(lista, [vacunacion, limpiezaDental]);
}

console.log('\nInsertar después de un nodo intermedio');
{
  const lista = crearLista(vacunacion, controlPeso, limpiezaDental);
  const insertado = lista.insertarDespuesDe(porFecha('15/03'), desparasitacion);
  verificar(insertado === true, 'devuelve true');
  verificarEstado(lista, [vacunacion, controlPeso, desparasitacion, limpiezaDental]);
}

console.log('\nInsertar después de algo que no existe / en lista vacía');
{
  const lista = crearLista(vacunacion, controlPeso);
  verificar(lista.insertarDespuesDe(porFecha('31/12'), revision) === false, 'devuelve false si no hay coincidencia');
  verificarEstado(lista, [vacunacion, controlPeso]);

  const vacia = new ListaEnlazada();
  verificar(vacia.insertarDespuesDe(porFecha('02/02'), revision) === false, 'devuelve false en lista vacía');
  verificarEstado(vacia, []);
}

console.log('\nbuscar(condicion)');
{
  const lista = crearLista(vacunacion, controlPeso, limpiezaDental);
  verificar(lista.buscar((a) => a.veterinario === 'Dr. Gómez') === controlPeso, 'encuentra la primera atención del Dr. Gómez');
  verificar(lista.buscar((a) => a.veterinario === 'Dra. Ríos') === vacunacion, 'con varias coincidencias devuelve la primera');
  verificar(lista.buscar((a) => a.costo > 1000000) === null, 'devuelve null si nada cumple la condición');
  verificar(new ListaEnlazada().buscar(() => true) === null, 'devuelve null en lista vacía');
  verificarEstado(lista, [vacunacion, controlPeso, limpiezaDental]);
}

// ===============================================================
// Escenario de la digitalización
// ===============================================================

console.log('\nEscenario: corrección del historial digitalizado de Lola');
{
  // Así quedó tras digitalizar: la vacunación se registró dos veces
  // y faltó la desparasitación del 10/04 (entre el 15/03 y el 20/05).
  const vacunacionDuplicada = { ...vacunacion };
  const lista = crearLista(vacunacion, vacunacionDuplicada, controlPeso, limpiezaDental, refuerzo);

  // 1. Quitar el registro duplicado (el segundo con fecha 02/02)
  const eliminado = lista.eliminar((a) => a === vacunacionDuplicada);
  verificar(eliminado === vacunacionDuplicada, 'se eliminó el registro duplicado');

  // 2. Insertar la atención olvidada en su lugar cronológico
  lista.insertarDespuesDe(porFecha('15/03'), desparasitacion);

  verificarEstado(lista, [vacunacion, controlPeso, desparasitacion, limpiezaDental, refuerzo]);

  // 3. Última vacunación: buscar devuelve la primera coincidencia,
  //    así que para la última se recorre la lista guardando la más reciente.
  const primera = lista.buscar((a) => a.motivo === 'Vacunación');
  let ultimaVacunacion = null;
  lista.recorrer((a) => {
    if (a.motivo === 'Vacunación') ultimaVacunacion = a;
  });
  verificar(primera === vacunacion, `buscar: primera vacunación ${primera.fecha}`);
  verificar(ultimaVacunacion === refuerzo, `última vacunación ${ultimaVacunacion.fecha}`);
}

console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
