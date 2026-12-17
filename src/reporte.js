const RegistroClinico = require('./RegistroClinico');
const atenciones = require('./datos');

const formatearCosto = (valor) => '$' + valor.toLocaleString('es-CO');

// Cargar los datos de la tabla en el registro
const registro = new RegistroClinico();
const especies = new Map();

for (const { mascota, especie, fecha, motivo, veterinario, costo } of atenciones) {
  registro.registrarAtencion(mascota, { fecha, motivo, veterinario, costo });
  especies.set(mascota, especie);
}

// Reporte
const linea = '='.repeat(64);

console.log(linea);
console.log('  PATITAS v0.1 — Reporte de historiales clínicos');
console.log(linea);

let totalClinica = 0;

for (const mascota of registro.obtenerMascotas()) {
  const historial = registro.obtenerHistorial(mascota);
  const total = registro.costoTotal(mascota);
  const vacuna = registro.ultimaVacunacion(mascota);
  totalClinica += total;

  console.log(`\n${mascota} (${especies.get(mascota)})`);
  console.log('-'.repeat(64));

  historial.recorrer((atencion) => {
    const { fecha, motivo, veterinario, costo } = atencion;
    console.log(`  ${fecha}  ${motivo.padEnd(24)} ${veterinario.padEnd(11)} ${formatearCosto(costo).padStart(10)}`);
  });

  console.log('-'.repeat(64));
  console.log(`  Atenciones:          ${historial.obtenerTamanio()}`);
  console.log(`  Costo total:         ${formatearCosto(total)}`);
  console.log(`  Última vacunación:   ${vacuna ? `${vacuna.fecha} (${vacuna.veterinario})` : 'sin registro'}`);
}

console.log(`\n${linea}`);
console.log(`  Mascotas: ${registro.obtenerMascotas().length}   Total facturado: ${formatearCosto(totalClinica)}`);
console.log(linea);
