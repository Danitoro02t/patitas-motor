const Cola = require('./Cola');
const Recepcion = require('./Recepcion');
const RegistroClinico = require('./RegistroClinico');
const Editor = require('./Editor');
const historialesPrevios = require('./datos');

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
// Eventos: "llega una mascota", "el consultorio queda libre" (termina una atención).
// El reloj salta directamente al próximo evento; no avanza minuto a minuto.
//
// Regla de empate: si una mascota llega en el mismo minuto en que se libera
// el consultorio, primero se registra la llegada y después se llama al siguiente.
//
// Opciones (todas opcionales):
//   alEvento(minuto, texto)  -> se llama con cada llegada, inicio y fin de atención
//   alTerminar(atencion)     -> se llama cuando una atención termina, en orden de tiempo
//   alFinal(recepcion, minuto) -> se llama al cerrar la mañana, con la recepción ya vacía
function simular(llegadas, duracionAtencion = 20, opciones = {}) {
  const { alEvento = () => {}, alTerminar = () => {}, alFinal = () => {} } = opciones;

  // Llegadas pendientes, en orden cronológico, como una Cola de eventos
  const pendientes = new Cola();
  llegadas
    .map((t) => ({ ...t, llegada: aMinutos(t.hora) }))
    .sort((a, b) => a.llegada - b.llegada)
    .forEach((t) => pendientes.encolar(t));

  const recepcion = new Recepcion();
  const atendidos = [];
  let enCurso = null;
  let reloj = pendientes.estaVacia() ? 0 : pendientes.verFrente().llegada;
  let consultorioLibreDesde = reloj;

  const terminarEnCurso = () => {
    alEvento(enCurso.fin, `Termina la atención de ${enCurso.mascota}`);
    alTerminar(enCurso);
    enCurso = null;
  };

  while (!pendientes.estaVacia() || recepcion.hayEsperando()) {
    // 0. Si la atención en curso ya terminó, cerrarla (se registra en el historial)
    if (enCurso !== null && enCurso.fin <= reloj) {
      terminarEnCurso();
    }

    // 1. Registrar todas las llegadas que ya ocurrieron (hora <= reloj)
    while (!pendientes.estaVacia() && pendientes.verFrente().llegada <= reloj) {
      const turno = pendientes.desencolar();
      recepcion.registrarLlegada(turno);
      alEvento(turno.llegada, `Llega ${turno.mascota} (${turno.tipo.toLowerCase()}) — ` +
        `en espera: ${recepcion.urgencias.tamanio()} urg., ${recepcion.generales.tamanio()} gen.`);
    }

    // 2. Si el consultorio está libre y hay alguien esperando, atenderlo
    if (consultorioLibreDesde <= reloj && recepcion.hayEsperando()) {
      const turno = recepcion.llamarSiguiente();
      const inicio = reloj;
      const fin = inicio + duracionAtencion;
      enCurso = { ...turno, inicio, fin, espera: inicio - turno.llegada };
      atendidos.push(enCurso);
      consultorioLibreDesde = fin;
      alEvento(inicio, `Pasa ${turno.mascota} al consultorio (esperó ${enCurso.espera} min)`);
    }

    // 3. Avanzar el reloj al próximo evento: la próxima llegada o el fin de
    //    la atención en curso, lo que ocurra primero. Así cada llegada se
    //    registra en su minuto, aunque el consultorio esté ocupado.
    const proximaLlegada = pendientes.estaVacia() ? Infinity : pendientes.verFrente().llegada;
    const proximoFin = enCurso !== null ? enCurso.fin : Infinity;
    reloj = Math.min(proximaLlegada, proximoFin);
    if (reloj === Infinity) break; // no queda ningún evento
  }

  // La última atención termina después de que ya no queda nadie
  if (enCurso !== null) {
    terminarEnCurso();
  }

  alFinal(recepcion, atendidos.length > 0 ? atendidos[atendidos.length - 1].fin : reloj);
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

// Convierte una atención de la simulación en el registro que va al historial
const aRegistroClinico = (a) => ({
  fecha: 'Sábado',
  hora: aHora(a.inicio),
  motivo: a.motivo,
  tipo: a.tipo,
  espera: a.espera,
});

// ---------------------------------------------------------------
// Mañana completa integrada:
// Cola (llegadas) + Recepcion (2 colas) + Editor (2 pilas) +
// RegistroClinico (Map de ListaEnlazada)
//
// error (opcional): { mascota, registrarEn } — al terminar la atención de
// `mascota`, la recepcionista la registra por equivocación en `registrarEn`.
// ---------------------------------------------------------------
function simularMananaCompleta({
  llegadas = llegadasDelSabado,
  error = { mascota: 'Kira', registrarEn: 'Luna' },
  log = console.log,
} = {}) {
  // Registro con los historiales que ya existían (sesión 4)
  const registro = new RegistroClinico();
  for (const { mascota, especie, ...atencion } of historialesPrevios) {
    registro.registrarAtencion(mascota, atencion);
  }
  const editor = new Editor(registro);
  const correcciones = [];

  const alTerminar = (atencion) => {
    const datos = aRegistroClinico(atencion);
    const cometeError = error !== null && atencion.mascota === error.mascota;
    const destino = cometeError ? error.registrarEn : atencion.mascota;

    editor.agregar(destino, datos);
    log(`         └─ Se registra en el historial de ${destino}`);

    // Verificación de la recepcionista: la última acción debe corresponder
    // a la mascota que acaba de salir del consultorio.
    const ultima = editor.pilaDeshacer.verTope();
    if (ultima.mascota !== atencion.mascota) {
      log(`         ⚠ Error detectado: la atención de ${atencion.mascota} quedó en el historial de ${ultima.mascota}`);
      const deshecha = editor.deshacer();
      log(`         ↶ Deshacer: se quita "${deshecha.atencion.motivo}" del historial de ${deshecha.mascota}`);
      editor.agregar(atencion.mascota, datos);
      log(`         ✓ Se registra correctamente en el historial de ${atencion.mascota}`);
      correcciones.push({ mascota: atencion.mascota, registradaEn: deshecha.mascota, hora: aHora(atencion.fin) });
    }
  };

  const alEvento = (minuto, texto) => log(`  ${aHora(minuto).padStart(5)}  ${texto}`);

  // Validación de seguridad: al cerrar la mañana la recepcionista vuelve a
  // presionar "llamar al siguiente" con la sala vacía. El sistema avisa y no falla.
  let llamadaSalaVacia;
  const alFinal = (recepcion, minuto) => {
    llamadaSalaVacia = recepcion.llamarSiguiente((mensaje) =>
      log(`  ${aHora(minuto).padStart(5)}  Se presiona "llamar al siguiente" → ${mensaje}`));
  };

  const atendidos = simular(llegadas, 20, { alEvento, alTerminar, alFinal });
  return { atendidos, registro, editor, correcciones, llamadaSalaVacia };
}

// ---------------------------------------------------------------
// Reportes
// ---------------------------------------------------------------

function imprimirReporte(atendidos, log = console.log) {
  const linea = '='.repeat(78);
  log(linea);
  log('  REPORTE DE ATENCIÓN — Sábado (1 consultorio, 20 min por atención)');
  log(linea);
  log('  #  Mascota  Tipo      Motivo                     Llegada  Atención  Espera');
  log('-'.repeat(78));

  atendidos.forEach((a, i) => {
    log(
      `  ${i + 1}  ${a.mascota.padEnd(7)}  ${a.tipo.padEnd(8)}  ` +
      `${a.motivo.padEnd(25)}  ${aHora(a.llegada).padStart(7)}  ${aHora(a.inicio).padStart(8)}  ` +
      `${String(a.espera).padStart(3)} min`,
    );
  });

  const { urgencias, generales, acumulado } = calcularPromedios(atendidos);
  log('-'.repeat(78));
  log(`  Espera promedio urgencias: ${urgencias.toFixed(2)} min ` +
    `(${acumulado.Urgencia.suma} min / ${acumulado.Urgencia.cantidad} mascotas)`);
  log(`  Espera promedio generales: ${generales.toFixed(2)} min ` +
    `(${acumulado.General.suma} min / ${acumulado.General.cantidad} mascotas)`);
  if (atendidos.length > 0) {
    log(`  El consultorio termina a las ${aHora(atendidos[atendidos.length - 1].fin)}`);
  }
  log(linea);
}

function imprimirHistoriales(registro, mascotas, log = console.log) {
  const linea = '='.repeat(78);
  log(linea);
  log('  HISTORIALES ACTUALIZADOS DE LAS MASCOTAS ATENDIDAS');
  log(linea);
  for (const mascota of mascotas) {
    const historial = registro.obtenerHistorial(mascota);
    log(`\n  ${mascota} — ${historial.obtenerTamanio()} atención(es)`);
    historial.recorrer((a) => {
      const cuando = a.hora ? `${a.fecha} ${a.hora}` : a.fecha;
      const detalle = a.hora
        ? `${a.tipo}, esperó ${a.espera} min`
        : `${a.veterinario}, $${a.costo.toLocaleString('es-CO')}`;
      log(`    • ${cuando.padEnd(13)} ${a.motivo.padEnd(26)} (${detalle})`);
    });
  }
  log(`\n${linea}`);
}

if (require.main === module) {
  console.log('='.repeat(78));
  console.log('  PATITAS v0.2 — Simulación integrada de la mañana del sábado');
  console.log('='.repeat(78));
  console.log('\n  Bitácora de eventos\n');

  const { atendidos, registro, editor, correcciones, llamadaSalaVacia } = simularMananaCompleta();
  if (llamadaSalaVacia === null) console.log('         (devolvió null; la simulación continúa sin errores)');

  console.log(`\n  Correcciones con deshacer: ${correcciones.length}` +
    correcciones.map((c) => ` — ${c.mascota} (registrada por error en ${c.registradaEn} a las ${c.hora})`).join(''));
  console.log(`  Acciones en la pila de deshacer: ${editor.pilaDeshacer.tamanio()}\n`);

  imprimirReporte(atendidos);
  console.log();
  imprimirHistoriales(registro, atendidos.map((a) => a.mascota));
}

module.exports = {
  simular,
  simularMananaCompleta,
  calcularPromedios,
  llegadasDelSabado,
  aMinutos,
  aHora,
};
