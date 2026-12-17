const Cola = require('./Cola');

// Recepción con prioridad: dos colas FIFO.
// - Las urgencias se atienden antes que cualquier consulta general.
// - Dentro de cada tipo se respeta el orden de llegada (FIFO de cada cola).
class Recepcion {
  constructor() {
    this.urgencias = new Cola();
    this.generales = new Cola();
  }

  // O(1): encola el turno en la cola que corresponde a su tipo.
  registrarLlegada(turno) {
    if (turno.tipo === 'Urgencia') {
      this.urgencias.encolar(turno);
    } else if (turno.tipo === 'General') {
      this.generales.encolar(turno);
    } else {
      throw new Error(`Tipo de turno desconocido: ${turno.tipo}`);
    }
    return this;
  }

  // O(1): devuelve el siguiente turno a atender, o null si no hay nadie.
  // Solo se mira la cola de generales cuando no queda ninguna urgencia.
  // Validación de seguridad: con la sala vacía no falla; devuelve null y,
  // si se pasa una función avisar, le envía un mensaje para mostrar.
  llamarSiguiente(avisar = null) {
    if (!this.hayEsperando()) {
      if (typeof avisar === 'function') {
        avisar(Recepcion.MENSAJE_SALA_VACIA);
      }
      return null;
    }
    if (!this.urgencias.estaVacia()) {
      return this.urgencias.desencolar();
    }
    return this.generales.desencolar();
  }

  // O(1): quién sería llamado ahora, sin sacarlo de su cola.
  verSiguiente() {
    return this.urgencias.verFrente() || this.generales.verFrente();
  }

  // O(1)
  hayEsperando() {
    return !this.urgencias.estaVacia() || !this.generales.estaVacia();
  }

  // O(1)
  cantidadEsperando() {
    return this.urgencias.tamanio() + this.generales.tamanio();
  }
}

Recepcion.MENSAJE_SALA_VACIA = 'No hay mascotas en la sala de espera: no hay a quién llamar.';

module.exports = Recepcion;
