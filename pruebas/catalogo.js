const { catalogo, contarServicios, listarCatalogo, profundidad } = require('../src/catalogo');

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

const capturarListado = (categoria, nivel = 0) => {
  const lineas = [];
  listarCatalogo(categoria, nivel, (linea) => lineas.push(linea));
  return lineas;
};

const buscarCategoria = (categoria, nombre) => {
  if (categoria.nombre === nombre) return categoria;
  for (const sub of categoria.subcategorias) {
    const encontrada = buscarCategoria(sub, nombre);
    if (encontrada !== null) return encontrada;
  }
  return null;
};

// ===============================================================
console.log('\nCatálogo original');
// ===============================================================
verificar(contarServicios(catalogo) === 9, `contarServicios(catalogo) = ${contarServicios(catalogo)}`);
verificar(profundidad(catalogo) === 3, `profundidad(catalogo) = ${profundidad(catalogo)}`);

const listado = capturarListado(catalogo);
const esperado = [
  'Patitas',
  '  Consultas',
  '    - Consulta general: $60.000',
  '    - Consulta a domicilio: $90.000',
  '    Especializada',
  '      - Dermatología: $110.000',
  '      - Cardiología: $130.000',
  '  Cirugías',
  '    Esterilización',
  '      - Gata: $280.000',
  '      - Perra: $350.000',
  '    Limpieza dental',
  '      - Con anestesia: $150.000',
  '  Vacunas',
  '    - Rabia: $45.000',
  '    - Triple felina: $85.000',
];
verificar(listado.length === esperado.length && listado.every((l, i) => l === esperado[i]),
  'listarCatalogo muestra la jerarquía completa con la sangría esperada (16 líneas)');
verificar(listado.filter((l) => l.includes('$')).length === 9, 'el listado muestra los 9 servicios con precio');

console.log('\nCada categoría por separado');
const porCategoria = [
  ['Consultas', 4, 2],
  ['Especializada', 2, 1],
  ['Cirugías', 3, 2],
  ['Esterilización', 2, 1],
  ['Limpieza dental', 1, 1],
  ['Vacunas', 2, 1],
];
for (const [nombre, servicios, niveles] of porCategoria) {
  const c = buscarCategoria(catalogo, nombre);
  verificar(contarServicios(c) === servicios && profundidad(c) === niveles,
    `${nombre}: ${servicios} servicio(s), ${niveles} nivel(es)`);
}

console.log('\nlistarCatalogo con nivel inicial distinto de 0');
{
  const lineas = capturarListado(buscarCategoria(catalogo, 'Cirugías'), 2);
  verificar(lineas[0] === '    Cirugías' && lineas[1] === '      Esterilización' && lineas[2] === '        - Gata: $280.000',
    'la sangría parte del nivel recibido');
}

console.log('\nCasos borde');
{
  const vacia = { nombre: 'Vacía', servicios: [], subcategorias: [] };
  verificar(contarServicios(vacia) === 0, 'categoría vacía: 0 servicios');
  verificar(profundidad(vacia) === 1, 'categoría vacía: 1 nivel');
  verificar(capturarListado(vacia).join('|') === 'Vacía', 'categoría vacía: solo se imprime su nombre');

  // Cadena de 6 niveles con un servicio al fondo: no depende de una profundidad fija
  let profunda = { nombre: 'N6', servicios: [{ nombre: 'Fondo', precio: 1 }], subcategorias: [] };
  for (let i = 5; i >= 1; i--) profunda = { nombre: `N${i}`, servicios: [], subcategorias: [profunda] };
  verificar(contarServicios(profunda) === 1 && profundidad(profunda) === 6, 'cadena de 6 niveles: 1 servicio, 6 niveles');
  verificar(capturarListado(profunda).at(-1) === `${'  '.repeat(6)}- Fondo: $1`, 'el servicio del nivel 6 tiene 12 espacios de sangría');
}

// ===============================================================
console.log('\nSe agrega "Oftalmología" dentro de "Especializada" (sin cambiar las funciones)');
// ===============================================================
// Se trabaja sobre una copia para no modificar el catálogo original exportado
const ampliado = structuredClone(catalogo);
buscarCategoria(ampliado, 'Especializada').subcategorias.push({
  nombre: 'Oftalmología',
  servicios: [{ nombre: 'Examen de fondo de ojo', precio: 120000 }],
  subcategorias: [],
});

verificar(contarServicios(ampliado) === 10, `contarServicios = ${contarServicios(ampliado)} (antes 9)`);
verificar(profundidad(ampliado) === 4, `profundidad = ${profundidad(ampliado)} (antes 3)`);
const listadoAmpliado = capturarListado(ampliado);
verificar(listadoAmpliado.includes('      Oftalmología') &&
  listadoAmpliado.includes('        - Examen de fondo de ojo: $120.000'),
  'listarCatalogo muestra Oftalmología en el nivel 3 y su servicio en el nivel 4');
verificar(listadoAmpliado.indexOf('      Oftalmología') === listadoAmpliado.indexOf('      - Cardiología: $130.000') + 1,
  'Oftalmología aparece justo después de los servicios de Especializada');
verificar(contarServicios(catalogo) === 9 && profundidad(catalogo) === 3, 'el catálogo original no cambió');

console.log('\nListado del catálogo ampliado:');
listarCatalogo(ampliado, 0, (l) => console.log(`    ${l}`));

console.log(`\nResultado: ${aprobadas} verificaciones aprobadas, ${fallidas} fallidas`);
if (fallidas > 0) process.exitCode = 1;
