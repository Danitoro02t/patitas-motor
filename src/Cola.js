const Nodo = require('./Nodo');

// Cola FIFO (primero en llegar, primero en salir) basada en nodos.
// Se encola por el final y se desencola por el frente.
//
//   frente                          final
//     │                               │
//     ▼                               ▼
//   [Lola | •] ──► [Toby | •] ──► [Mía | null]
//   (sale primero)               (llegó último)
class Cola {
  constructor() {
    this.frente = null;  // el próximo en ser atendido
    this.final = null;   // el último en llegar
    this.cantidad = 0;   // se llama "cantidad" porque tamanio() es un método
  }

  // O(1): el nuevo turno se engancha después del final.
  encolar(dato) {
    const nuevo = new Nodo(dato);

    if (this.estaVacia()) {
      this.frente = nuevo;
      this.final = nuevo;
    } else {
      this.final.siguiente = nuevo;
      this.final = nuevo;
    }

    this.cantidad++;
    return this;
  }

  // O(1): saca el turno del frente y lo devuelve. Cola vacía: devuelve null.
  desencolar() {
    if (this.estaVacia()) {
      return null;
    }

    const atendido = this.frente;
    this.frente = atendido.siguiente;

    if (this.frente === null) {
      // Salió el último turno: la cola queda vacía y final también debe ser null
      this.final = null;
    }

    atendido.siguiente = null; // el nodo atendido ya no apunta a la fila
    this.cantidad--;
    return atendido.dato;
  }

  // O(1): devuelve quién sigue sin sacarlo de la fila. Cola vacía: null.
  verFrente() {
    return this.estaVacia() ? null : this.frente.dato;
  }

  // O(1)
  estaVacia() {
    return this.cantidad === 0;
  }

  // O(1)
  tamanio() {
    return this.cantidad;
  }
}

module.exports = Cola;
