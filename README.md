# patitas-motor · v0.1

Motor del historial clínico de la veterinaria **Patitas**.

La clínica tenía los historiales en carpetas de papel: cada atención apuntaba a la siguiente y, si se perdía una hoja, se perdía todo lo que venía después. Este proyecto lleva esa idea a código con una **lista enlazada**. Cada mascota tiene su historial de atenciones en orden cronológico, y un **registro clínico** organiza los historiales de todas las mascotas para generar reportes.

## Requisitos

- [Node.js](https://nodejs.org/) (no hay dependencias externas, no hace falta `npm install`)

## Cómo ejecutarlo

```bash
git clone https://github.com/Danitoro02t/patitas-motor.git
cd patitas-motor

# Reporte de historiales de todas las mascotas
node src/reporte.js
```

Salida (resumen):

```
Lola (gata)    3 atenciones   Costo total: $275.000   Última vacunación: 02/02
Toby (perro)   3 atenciones   Costo total: $265.000   Última vacunación: 05/04
Mía (gata)     2 atenciones   Costo total: $280.000   Última vacunación: sin registro
```

### Pruebas

```bash
node pruebas/nodos.js         # Nodos enlazados a mano y recorrido con while
node pruebas/lista.js         # Inserción al inicio y al final (6 casos)
node pruebas/operaciones.js   # buscar, insertarDespuesDe, eliminar y casos borde
node pruebas/registro.js      # RegistroClinico: carga, orden, totales, última vacunación
```

Cada prueba imprime ✔/✘ por verificación y un resumen final.

## Estructuras

| Estructura        | Archivo                 | Qué hace |
|-------------------|-------------------------|----------|
| `Nodo`            | `src/Nodo.js`           | Pieza mínima: guarda un `dato` (una atención) y una referencia `siguiente`. |
| `ListaEnlazada`   | `src/ListaEnlazada.js`  | Lista simplemente enlazada con `cabeza`, `cola` y `tamanio`. |
| `RegistroClinico` | `src/RegistroClinico.js`| Un `Map` de nombre de mascota → `ListaEnlazada` con su historial (composición). |

### ListaEnlazada

| Método                          | Complejidad |
|---------------------------------|:-----------:|
| `agregarAlFinal(dato)`          | O(1)        |
| `agregarAlInicio(dato)`         | O(1)        |
| `buscar(condicion)`             | O(n)        |
| `insertarDespuesDe(cond, dato)` | O(n)        |
| `eliminar(condicion)`           | O(n) (O(1) si es la cabeza) |
| `recorrer(callback)`            | O(n)        |
| `aArreglo()`                    | O(n)        |
| `estaVacia()`                   | O(1)        |
| `obtenerTamanio()`              | O(1)        |

### RegistroClinico

| Método                          | Complejidad |
|---------------------------------|:-----------:|
| `registrarAtencion(mascota, a)` | O(1)        |
| `obtenerHistorial(mascota)`     | O(1)        |
| `obtenerMascotas()`             | O(m), m = mascotas |
| `costoTotal(mascota)`           | O(n)        |
| `ultimaVacunacion(mascota)`     | O(n)        |

## Estructura del proyecto

```
patitas-motor/
├── src/
│   ├── Nodo.js              # Clase Nodo
│   ├── ListaEnlazada.js     # Lista enlazada con cabeza y cola
│   ├── RegistroClinico.js   # Historiales por mascota (Map + ListaEnlazada)
│   ├── datos.js             # Atenciones digitalizadas
│   └── reporte.js           # Reporte de historiales
├── pruebas/
│   ├── nodos.js
│   ├── lista.js
│   ├── operaciones.js
│   └── registro.js
├── bitacora.md              # Diagramas, casos borde, complejidades y lista vs. arreglo
└── README.md
```

## Bitácora

[`bitacora.md`](bitacora.md) documenta cada etapa:

1. El nodo y el experimento del enlace perdido.
2. Lista con cabeza y cola: dibujos de las inserciones y complejidad.
3. Búsqueda, inserción intermedia y eliminación: dibujos de los casos de eliminación y por qué eliminar la cola es O(n).
4. Registro clínico, reporte y tabla comparativa entre lista enlazada y arreglo.
