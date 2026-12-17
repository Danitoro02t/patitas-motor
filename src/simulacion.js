const Cola = require('./Cola');
const Recepcion = require('./Recepcion');

// Horas expresadas en minutos desde la medianoche: "8:05" -> 485
const aMinutos = (hora) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};
const aHora = (minutos) =>
  `${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, '0')}`;

// Mañana del sábado pasado (en orden de llegada)
const llegadasDelSabado = [
  { hora: '8:00', mascota: 'Toby', tipo: 'General', motivo: 'Control de vacunas' },
  { hora: '8:05', mascota: 'Max', tipo: 'General', motivo: 'Revisión de piel' },
  { hora: '8:10', mascota: 'Luna', tipo: 'Urgencia', motivo: 'Intoxicación' },
  { hora: '8:20', mascota: 'Simón', tipo: 'General', motivo: 'Corte de uñas' },
  { hora: '8:25', mascota: 'Kira', tipo: 'Urgencia', motivo: 'Herida en pata' },
  { hora: '8:40', mascota: 'Nala', tipo: 'General', motivo: 'Desparasitación' },
  { hora: '9:00', mascota: 'Rocky', tipo: 'Urgencia', motivo: 'Dificultad para respirar' },
];

// Simulación por eventos con un solo consultorio.
// Solo hay dos tipos de evento: "llega una mascota" y "el consultorio queda libre".
// El reloj salta directamente al próximo evento; no avanza minuto a minuto.
//
// Regla de empate: si una mascota llega en el mismo minuto en que se libera
// el consultorio, primero se registra la llegada y después se llama al siguiente.
// Así una urgencia que llega justo a tiempo no queda detrás de una general.
function simular(llegadas, duracionAtencion = 20) {
  // Llegadas pendientes, en orden cronológico, como una Cola de eventos
  const pendientes = new Cola();
  llegadas
    .map((t) => ({ ...t, llegada: aMinutos(t.hora) }))
    .sort((a, b) => a.llegada - b.llegada)
    .forEach((t) => pendientes.encolar(t));

  const recepcion = new Recepcion();
  const atendidos = [];
  let reloj = pendientes.estaVacia() ? 0 : pendientes.verFrente().llegada;
  let consultorioLibreDesde = reloj;

  while (!pendientes.estaVacia() || recepcion.hayEsperando()) {
    // 1. Registrar todas las llegadas que ya ocurrieron (hora <= reloj)
    while (!pendientes.estaVacia() && pendientes.verFrente().llegada <= reloj) {
      recepcion.registrarLlegada(pendientes.desencolar());
    }

    // 2. Si el consultorio está libre y hay alguien esperando, atenderlo
    if (consultorioLibreDesde <= reloj && recepcion.hayEsperando()) {
      const turno = recepcion.llamarSiguiente();
      const inicio = reloj;
      const fin = inicio + duracionAtencion;
      atendidos.push({ ...turno, inicio, fin, espera: inicio - turno.llegada });
      consultorioLibreDesde = fin;
    }

    // 3. Avanzar el reloj al próximo evento
    const proximaLlegada = pendientes.estaVacia() ? Infinity : pendientes.verFrente().llegada;
    if (recepcion.hayEsperando()) {
      // Hay gente esperando: lo próximo relevante es que se libere el consultorio
      reloj = consultorioLibreDesde;
    } else {
      // Nadie espera: saltar a la próxima llegada (o a que se libere, si es después)
      reloj = Math.max(proximaLlegada, consultorioLibreDesde);
    }
  }

  return atendidos;
}

// Acumuladores de espera por tipo
function calcularPromedios(atendidos) {
  const acumulado = {
    Urgencia: { suma: 0, cantidad: 0 },
    General: { suma: 0, cantidad: 0 },
  };
  for (const { tipo, espera } of atendidos) {
    acumulado[tipo].suma += espera;
    acumulado[tipo].cantidad++;
  }
  const promedio = ({ suma, cantidad }) => (cantidad === 0 ? 0 : suma / cantidad);
  return {
    urgencias: promedio(acumulado.Urgencia),
    generales: promedio(acumulado.General),
    acumulado,
  };
}

function imprimirReporte(atendidos) {
  const linea = '='.repeat(78);
  console.log(linea);
  console.log('  PATITAS — Simulación de la mañana del sábado (1 consultorio, 20 min)');
  console.log(linea);
  console.log(
    '  #  Mascota  Tipo      Motivo                     Llegada  Atención  Espera');
  console.log('-'.repeat(78));

  atendidos.forEach((a, i) => {
    console.log(
      `  ${String(i + 1).padStart(1)}  ${a.mascota.padEnd(7)}  ${a.tipo.padEnd(8)}  ` +
      `${a.motivo.padEnd(25)}  ${aHora(a.llegada).padStart(7)}  ${aHora(a.inicio).padStart(8)}  ` +
      `${String(a.espera).padStart(3)} min`,
    );
  });

  const { urgencias, generales, acumulado } = calcularPromedios(atendidos);
  console.log('-'.repeat(78));
  console.log(
    `  Espera promedio urgencias: ${urgencias.toFixed(2)} min ` +
    `(${acumulado.Urgencia.suma} min / ${acumulado.Urgencia.cantidad} mascotas)`);
  console.log(
    `  Espera promedio generales: ${generales.toFixed(2)} min ` +
    `(${acumulado.General.suma} min / ${acumulado.General.cantidad} mascotas)`);
  const ultimo = atendidos[atendidos.length - 1];
  console.log(`  El consultorio termina a las ${aHora(ultimo.fin)}`);
  console.log(linea);
}

if (require.main === module) {
  imprimirReporte(simular(llegadasDelSabado));
}

module.exports = { simular, calcularPromedios, llegadasDelSabado, aMinutos, aHora };
