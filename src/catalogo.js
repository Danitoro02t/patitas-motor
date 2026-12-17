// Catálogo de servicios de Patitas.
// Cada categoría tiene la misma forma: { nombre, servicios: [{ nombre, precio }], subcategorias: [...] }
// Las subcategorías son categorías, por eso se recorren con funciones recursivas.
const catalogo = {
  nombre: 'Patitas',
  servicios: [],
  subcategorias: [
    {
      nombre: 'Consultas',
      servicios: [
        { nombre: 'Consulta general', precio: 60000 },
        { nombre: 'Consulta a domicilio', precio: 90000 },
      ],
      subcategorias: [
        {
          nombre: 'Especializada',
          servicios: [
            { nombre: 'Dermatología', precio: 110000 },
            { nombre: 'Cardiología', precio: 130000 },
          ],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Cirugías',
      servicios: [],
      subcategorias: [
        {
          nombre: 'Esterilización',
          servicios: [
            { nombre: 'Gata', precio: 280000 },
            { nombre: 'Perra', precio: 350000 },
          ],
          subcategorias: [],
        },
        {
          nombre: 'Limpieza dental',
          servicios: [{ nombre: 'Con anestesia', precio: 150000 }],
          subcategorias: [],
        },
      ],
    },
    {
      nombre: 'Vacunas',
      servicios: [
        { nombre: 'Rabia', precio: 45000 },
        { nombre: 'Triple felina', precio: 85000 },
      ],
      subcategorias: [],
    },
  ],
};

const formatearPrecio = (valor) => '$' + valor.toLocaleString('es-CO');

// Cuenta los servicios de la categoría y de todas sus subcategorías, a cualquier profundidad.
// Caso base (implícito): sin subcategorías, el for...of no itera y se devuelven solo los propios.
// Reducción: cada subcategoría es una categoría con un nivel menos.
// Combinación: suma.
function contarServicios(categoria) {
  let total = categoria.servicios.length;
  for (const sub of categoria.subcategorias) {
    total += contarServicios(sub);
  }
  return total;
}

// Imprime la categoría con sangría según su nivel, sus servicios con precio
// y, recursivamente, sus subcategorías un nivel más adentro (preorden).
// `imprimir` permite capturar la salida en las pruebas; por defecto es console.log.
function listarCatalogo(categoria, nivel = 0, imprimir = console.log) {
  imprimir(`${'  '.repeat(nivel)}${categoria.nombre}`);
  for (const servicio of categoria.servicios) {
    imprimir(`${'  '.repeat(nivel + 1)}- ${servicio.nombre}: ${formatearPrecio(servicio.precio)}`);
  }
  for (const sub of categoria.subcategorias) {
    listarCatalogo(sub, nivel + 1, imprimir);
  }
}

// Cantidad de niveles: la categoría cuenta como 1, más la rama más profunda.
// Caso base (implícito): sin subcategorías, mayor queda en 0 y se devuelve 1.
// Combinación: 1 + máximo.
function profundidad(categoria) {
  let mayor = 0;
  for (const sub of categoria.subcategorias) {
    mayor = Math.max(mayor, profundidad(sub));
  }
  return 1 + mayor;
}

if (require.main === module) {
  console.log('Catálogo de servicios de Patitas\n');
  listarCatalogo(catalogo, 0);
  console.log(`\nServicios: ${contarServicios(catalogo)}`);
  console.log(`Niveles:   ${profundidad(catalogo)}`);
}

module.exports = { catalogo, contarServicios, listarCatalogo, profundidad, formatearPrecio };
