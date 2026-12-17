const Pila = require('./Pila');

// Editor con deshacer/rehacer sobre un RegistroClinico, usando dos pilas.
//
// Cada acción se guarda como un objeto que describe qué se hizo y lo necesario
// para revertirlo:
//   { tipo: 'agregar',  mascota, atencion, creoHistorial }
//   { tipo: 'eliminar', mascota, atencion, anterior }
//     - creoHistorial: la atención fue la primera de la mascota; al deshacer
//       se quita también el historial vacío.
//     - anterior: el dato que estaba justo antes de la atención eliminada
//       (null si era la cabeza); al deshacer se vuelve a insertar después de él,
//       en su posición original.
//
// Reglas:
// - Una acción nueva se apila en "deshacer" y vacía "rehacer".
// - deshacer(): saca la acción del tope de "deshacer", la revierte y la apila en "rehacer".
// - rehacer(): saca la acción del tope de "rehacer", la vuelve a aplicar y la apila en "deshacer".
class Editor {
  constructor(registro) {
    this.registro = registro;
    this.pilaDeshacer = new Pila();
    this.pilaRehacer = new Pila();
  }

  // Agrega una atención al final del historial de la mascota.
  // Se guarda una copia, para que cada atención del registro sea un objeto único
  // y se pueda identificar por referencia al deshacer o rehacer.
  agregar(mascota, atencion) {
    const accion = {
      tipo: 'agregar',
      mascota,
      atencion: { ...atencion },
      creoHistorial: this.registro.obtenerHistorial(mascota) === null,
    };
    this.registro.registrarAtencion(mascota, accion.atencion);
    this.registrarAccionNueva(accion);
    return accion.atencion;
  }

  // Elimina la primera atención de la mascota que cumple la condición.
  // Si no hay ninguna, no hace nada: no es una acción, no se apila
  // y no vacía la pila de rehacer. Devuelve la atención eliminada o null.
  eliminar(mascota, condicion) {
    const historial = this.registro.obtenerHistorial(mascota);
    if (historial === null) return null;

    // Recorrido con anterior/actual para saber qué había antes del eliminado
    let anterior = null;
    let actual = historial.cabeza;
    while (actual !== null && !condicion(actual.dato)) {
      anterior = actual;
      actual = actual.siguiente;
    }
    if (actual === null) return null;

    const atencion = actual.dato;
    historial.eliminar((a) => a === atencion);

    this.registrarAccionNueva({
      tipo: 'eliminar',
      mascota,
      atencion,
      anterior: anterior === null ? null : anterior.dato,
    });
    return atencion;
  }

  // Revierte la última acción. Pila vacía: devuelve null sin errores.
  deshacer() {
    const accion = this.pilaDeshacer.desapilar();
    if (accion === null) return null;
    this.revertir(accion);
    this.pilaRehacer.apilar(accion);
    return accion;
  }

  // Vuelve a aplicar la última acción deshecha. Pila vacía: devuelve null sin errores.
  rehacer() {
    const accion = this.pilaRehacer.desapilar();
    if (accion === null) return null;
    this.aplicar(accion);
    this.pilaDeshacer.apilar(accion);
    return accion;
  }

  puedeDeshacer() {
    return !this.pilaDeshacer.estaVacia();
  }

  puedeRehacer() {
    return !this.pilaRehacer.estaVacia();
  }

  // ---------------------------------------------------------------

  // Regla de cualquier editor: una acción nueva invalida lo que se podía rehacer.
  registrarAccionNueva(accion) {
    this.pilaDeshacer.apilar(accion);
    this.pilaRehacer.vaciar();
  }

  // Aplica (o vuelve a aplicar) una acción sobre el registro.
  aplicar(accion) {
    const { tipo, mascota, atencion } = accion;
    if (tipo === 'agregar') {
      this.registro.registrarAtencion(mascota, atencion);
    } else if (tipo === 'eliminar') {
      this.registro.obtenerHistorial(mascota).eliminar((a) => a === atencion);
    }
  }

  // Hace lo contrario de la acción.
  revertir(accion) {
    const { tipo, mascota, atencion } = accion;
    if (tipo === 'agregar') {
      // Lo contrario de agregar es quitar esa misma atención
      const historial = this.registro.obtenerHistorial(mascota);
      historial.eliminar((a) => a === atencion);
      if (accion.creoHistorial && historial.estaVacia()) {
        this.registro.eliminarHistorial(mascota);
      }
    } else if (tipo === 'eliminar') {
      // Lo contrario de eliminar es volver a ponerla donde estaba
      if (this.registro.obtenerHistorial(mascota) === null) {
        this.registro.registrarAtencion(mascota, atencion);
      } else if (accion.anterior === null) {
        this.registro.obtenerHistorial(mascota).agregarAlInicio(atencion);
      } else {
        this.registro.obtenerHistorial(mascota)
          .insertarDespuesDe((a) => a === accion.anterior, atencion);
      }
    }
  }
}

module.exports = Editor;
