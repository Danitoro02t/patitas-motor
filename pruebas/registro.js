const RegistroClinico = require('../src/RegistroClinico');
const atenciones = require('../src/datos');

let aprobadas = 0;
let fallidas = 0;

function verificar(condicion, descripcion) {
  if (condicion) {
    aprobadas++;
    console.log(`  ✔ ${descripcion}`);
  } else {
    fallidas++;
    console.log(`  ✘ ${descripcion}`);
  }
}

const registro = new RegistroClinico();
for (const { mascota, ...atencion } of atenciones) {
  registro.registrarAtencion(mascota, atencion);
}

console.log('\nCarga de datos');
verificar(registro.obtenerMascotas().join(',') === 'Lola,Toby,Mía', 'tres mascotas, en orden de registro');
verificar(registro.obtenerHistorial('Lola').obtenerTamanio() === 3, 'Lola tiene 3 atenciones');
verificar(registro.obtenerHistorial('Toby').obtenerTamanio() === 3, 'Toby tiene 3 atenciones');
verificar(registro.obtenerHistorial('Mía').obtenerTamanio() === 2, 'Mía tiene 2 atenciones');
verificar(registro.obtenerHistorial('Rocky') === null, 'una mascota sin registro devuelve null');

console.log('\nOrden cronológico');
const fechas = (m) => registro.obtenerHistorial(m).aArreglo().map((a) => a.fecha).join(' → ');
verificar(fechas('Lola') === '02/02 → 15/03 → 20/05', `Lola: ${fechas('Lola')}`);
verificar(fechas('Toby') === '10/01 → 12/01 → 05/04', `Toby: ${fechas('Toby')}`);
verificar(fechas('Mía') === '18/02 → 25/02', `Mía: ${fechas('Mía')}`);

console.log('\nCostos totales');
verificar(registro.costoTotal('Lola') === 275000, 'Lola $275.000');
verificar(registro.costoTotal('Toby') === 265000, 'Toby $265.000');
verificar(registro.costoTotal('Mía') === 280000, 'Mía $280.000');
verificar(registro.costoTotal('Rocky') === 0, 'mascota inexistente: $0');

console.log('\nÚltima vacunación');
verificar(registro.ultimaVacunacion('Lola').fecha === '02/02', 'Lola: 02/02');
verificar(registro.ultimaVacunacion('Toby').fecha === '05/04', 'Toby: 05/04');
verificar(registro.ultimaVacunacion('Mía') === null, 'Mía: sin registro (null)');
verificar(registro.ultimaVacunacion('Rocky') === null, 'mascota inexistente: null');

console.log('\nCon dos vacunaciones devuelve la más reciente');
{
  const r = new RegistroClinico();
  r.registrarAtencion('Lola', { fecha: '02/02', motivo: 'Vacunación anual', veterinario: 'Dra. Ríos', costo: 85000 });
  r.registrarAtencion('Lola', { fecha: '15/03', motivo: 'Control de peso', veterinario: 'Dr. Gómez', costo: 40000 });
  r.registrarAtencion('Lola', { fecha: '02/08', motivo: 'Vacunación de refuerzo', veterinario: 'Dra. Ríos', costo: 85000 });
  verificar(r.ultimaVacunacion('Lola').fecha === '02/08', 'devuelve la del 02/08, no la del 02/02');
  verificar(r.obtenerHistorial('Lola').aArreglo().map((a) => a.fecha).join(',') === '02/02,15/03,02/08',
    'el historial original no se modificó');
}

console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
