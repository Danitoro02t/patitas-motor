const Nodo = require('./Nodo');

// Lista enlazada simple con referencias a cabeza y cola.
// Mantener la cola permite agregar al final sin recorrer la lista.
class ListaEnlazada {
  constructor() {
    this.cabeza = null;  // primer nodo
    this.cola = null;    // último nodo
    this.tamanio = 0;    // cantidad de nodos
  }

  // O(1): crea un nodo y lo engancha después de la cola actual.
  agregarAlFinal(dato) {
    const nuevo = new Nodo(dato);

    if (this.estaVacia()) {
      // Lista vacía: el nuevo nodo es a la vez el primero y el último
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      // La cola actual apunta al nuevo y el nuevo pasa a ser la cola
      this.cola.siguiente = nuevo;
      this.cola = nuevo;
    }

    this.tamanio++;
    return this;
  }

  // O(1): crea un nodo que apunta a la cabeza actual y lo vuelve la cabeza.
  agregarAlInicio(dato) {
    const nuevo = new Nodo(dato);

    if (this.estaVacia()) {
      this.cabeza = nuevo;
      this.cola = nuevo;
    } else {
      // El nuevo apunta a la cabeza actual; la cola no cambia
      nuevo.siguiente = this.cabeza;
      this.cabeza = nuevo;
    }

    this.tamanio++;
    return this;
  }

  // O(n): ejecuta callback(dato, posicion) por cada nodo, de cabeza a cola.
  recorrer(callback) {
    let actual = this.cabeza;
    let posicion = 0;
    while (actual !== null) {
      callback(actual.dato, posicion);
      actual = actual.siguiente;
      posicion++;
    }
  }

  // O(n): devuelve los datos en un arreglo, en orden. Útil para pruebas.
  aArreglo() {
    const datos = [];
    this.recorrer((dato) => datos.push(dato));
    return datos;
  }

  // O(n): devuelve el primer dato que cumple condicion(dato), o null.
  buscar(condicion) {
    let actual = this.cabeza;
    while (actual !== null) {
      if (condicion(actual.dato)) {
        return actual.dato;
      }
      actual = actual.siguiente;
    }
    return null;
  }

  // O(n): inserta un nodo nuevo después del primer nodo que cumple la condición.
  // Devuelve true si insertó y false si ningún nodo cumplía la condición.
  insertarDespuesDe(condicion, dato) {
    let actual = this.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      actual = actual.siguiente;
    }

    if (actual === null) {
      return false; // no se encontró: la lista no cambia
    }

    const nuevo = new Nodo(dato);
    nuevo.siguiente = actual.siguiente; // primero enlazar el nuevo con el resto
    actual.siguiente = nuevo;           // luego engancharlo después de actual

    if (actual === this.cola) {
      this.cola = nuevo; // se insertó después de la cola: el nuevo es la cola
    }

    this.tamanio++;
    return true;
  }

  // O(n): elimina el primer nodo que cumple la condición y devuelve su dato,
  // o null si la lista está vacía o ningún nodo la cumple.
  eliminar(condicion) {
    let anterior = null;
    let actual = this.cabeza;

    while (actual !== null && !condicion(actual.dato)) {
      anterior = actual;
      actual = actual.siguiente;
    }

    if (actual === null) {
      return null; // lista vacía o no existe: la lista no cambia
    }

    if (anterior === null) {
      // Se elimina la cabeza
      this.cabeza = actual.siguiente;
    } else {
      // Se elimina un nodo intermedio o la cola: el anterior salta sobre actual
      anterior.siguiente = actual.siguiente;
    }

    if (actual === this.cola) {
      // Se eliminó la cola: la nueva cola es el anterior (null si quedó vacía)
      this.cola = anterior;
    }

    actual.siguiente = null; // el nodo eliminado ya no apunta a la lista
    this.tamanio--;
    return actual.dato;
  }

  // O(1)
  estaVacia() {
    return this.tamanio === 0;
  }

  // O(1)
  obtenerTamanio() {
    return this.tamanio;
  }
}

module.exports = ListaEnlazada;
