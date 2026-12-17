const ListaEnlazada = require('./ListaEnlazada');

// Registro de la clínica: un historial (ListaEnlazada) por mascota.
// Composición: RegistroClinico no hereda de ListaEnlazada, la usa.
// El Map funciona como índice: nombre de la mascota -> su historial.
class RegistroClinico {
  constructor() {
    this.historiales = new Map();
  }

  // O(1): crea el historial si no existe y agrega la atención al final.
  registrarAtencion(mascota, atencion) {
    if (!this.historiales.has(mascota)) {
      this.historiales.set(mascota, new ListaEnlazada());
    }
    this.historiales.get(mascota).agregarAlFinal(atencion);
    return this;
  }

  // O(1): devuelve la ListaEnlazada de la mascota, o null si no tiene historial.
  obtenerHistorial(mascota) {
    return this.historiales.get(mascota) || null;
  }

  // O(1): quita el historial completo de una mascota. Devuelve true si existía.
  eliminarHistorial(mascota) {
    return this.historiales.delete(mascota);
  }

  // O(1): nombres de las mascotas registradas, en orden de registro.
  obtenerMascotas() {
    return [...this.historiales.keys()];
  }

  // O(n): suma de los costos del historial de una mascota.
  costoTotal(mascota) {
    const historial = this.obtenerHistorial(mascota);
    if (historial === null) return 0;

    let total = 0;
    historial.recorrer((atencion) => {
      total += atencion.costo;
    });
    return total;
  }

  // O(n): última atención (la más reciente) que cumple la condición, o null.
  // El historial está en orden cronológico, así que buscar() sobre él
  // encontraría la más antigua. Por eso se arma una copia invertida
  // (agregando cada atención al inicio, O(1) cada una) y se busca ahí:
  // la primera coincidencia en la copia es la última del historial.
  buscarUltima(mascota, condicion) {
    const historial = this.obtenerHistorial(mascota);
    if (historial === null) return null;

    const invertido = new ListaEnlazada();
    historial.recorrer((atencion) => invertido.agregarAlInicio(atencion));
    return invertido.buscar(condicion);
  }

  // O(n): última vacunación de la mascota, o null si no tiene.
  ultimaVacunacion(mascota) {
    return this.buscarUltima(mascota, (atencion) =>
      atencion.motivo.toLowerCase().includes('vacunación'));
  }
}

module.exports = RegistroClinico;
