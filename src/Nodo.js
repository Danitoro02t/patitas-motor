// Nodo: pieza mínima de una lista enlazada.
// Guarda un dato (una atención clínica) y una referencia al siguiente nodo.
class Nodo {
  constructor(dato) {
    this.dato = dato;       // la atención: { fecha, motivo, veterinario, costo }
    this.siguiente = null;  // al crearse, todavía no apunta a ningún otro nodo
  }
}

module.exports = Nodo;
