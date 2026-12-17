const Nodo = require('./Nodo');

// Pila LIFO (último en entrar, primero en salir) basada en nodos.
// Todo ocurre en un solo extremo: el tope.
//
//   tope
//    │
//    ▼
//  [C | •] ──► [B | •] ──► [A | null]
//  (último en entrar,        (primero en entrar,
//   primero en salir)         último en salir)
//
// Decisión: nodos en vez de arreglo.
// - Con nodos, apilar y desapilar son O(1) siempre: solo se mueve la referencia tope.
// - Con un arreglo, push/pop también serían O(1), pero amortizado: cuando el arreglo
//   se llena, push reserva un bloque más grande y copia todo (O(n) en ese momento).
// - Reutiliza la clase Nodo, igual que ListaEnlazada y Cola.
// - El costo es memoria: un objeto Nodo extra por elemento. Para el historial de
//   acciones de una recepcionista (decenas o cientos) eso es irrelevante.
class Pila {
  constructor() {
    this.tope = null;   // el último elemento apilado
    this.cantidad = 0;  // "cantidad" porque tamanio() es un método
  }

  // O(1): el nuevo nodo apunta al tope anterior y pasa a ser el tope.
  apilar(dato) {
    const nuevo = new Nodo(dato);
    nuevo.siguiente = this.tope;
    this.tope = nuevo;
    this.cantidad++;
    return this;
  }

  // O(1): saca el tope y lo devuelve. Pila vacía: devuelve null.
  desapilar() {
    if (this.estaVacia()) {
      return null;
    }
    const sacado = this.tope;
    this.tope = sacado.siguiente;
    sacado.siguiente = null;
    this.cantidad--;
    return sacado.dato;
  }

  // O(1): el dato del tope sin sacarlo. Pila vacía: null.
  verTope() {
    return this.estaVacia() ? null : this.tope.dato;
  }

  // O(1)
  estaVacia() {
    return this.cantidad === 0;
  }

  // O(1)
  tamanio() {
    return this.cantidad;
  }

  // O(1): vacía la pila soltando la referencia al tope.
  vaciar() {
    this.tope = null;
    this.cantidad = 0;
  }

  // O(n): datos desde el tope hasta la base. Solo para mostrar y probar.
  aArreglo() {
    const datos = [];
    let actual = this.tope;
    while (actual !== null) {
      datos.push(actual.dato);
      actual = actual.siguiente;
    }
    return datos;
  }
}

module.exports = Pila;
