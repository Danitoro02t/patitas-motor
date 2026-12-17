# patitas-motor · v0.2

Motor de gestión clínica de la veterinaria **Patitas**, construido con estructuras de datos propias (listas enlazadas, colas y pilas) en JavaScript.

La clínica tenía los historiales en carpetas de papel: cada atención apuntaba a la siguiente y, si se perdía una hoja, se perdía todo lo que venía después. Este motor lleva esa idea a código y la extiende al día a día de la clínica:

- **Historiales clínicos**: cada mascota tiene su historial en una lista enlazada, en orden cronológico.
- **Sala de espera con prioridad**: las urgencias se atienden antes que las consultas generales; dentro de cada tipo, por orden de llegada.
- **Deshacer y rehacer**: la recepcionista puede revertir sus errores con dos pilas.
- **Simulación integrada**: una mañana completa en la que llegan mascotas, se atienden, se registran en su historial y se corrige un error con deshacer.

## Novedades de la v0.2

- `Cola` FIFO basada en nodos (encolar y desencolar en O(1)), comparada con `push`/`shift` de un arreglo.
- `Recepcion` con dos colas (urgencias y generales) y una validación de seguridad: llamar al siguiente con la sala vacía muestra un mensaje y no falla.
- `Pila` LIFO basada en nodos y `Editor` con deshacer/rehacer sobre el registro clínico.
- `src/simulacion.js` integra todo: llegadas, atención con prioridad, registro de cada atención terminada a través del `Editor`, y corrección de un error de la recepcionista con deshacer.

## Requisitos

- [Node.js](https://nodejs.org/) (no hay dependencias externas, no hace falta `npm install`)

## Cómo ejecutarlo

```bash
git clone https://github.com/Danitoro02t/patitas-motor.git
cd patitas-motor
```

### Simulación de la mañana del sábado

```bash
node src/simulacion.js
```

Muestra tres partes:

1. **Bitácora de eventos**, minuto a minuto: llegadas, quién pasa al consultorio, en qué historial se registra cada atención, el error de la recepcionista (la atención de Kira registrada en Luna), su detección y la corrección con deshacer. Al final, un intento de "llamar al siguiente" con la sala vacía.
2. **Reporte de atención**: orden, hora de llegada, hora de atención y espera de cada mascota, más la espera promedio de urgencias y de generales.
3. **Historiales actualizados** de las siete mascotas atendidas.

Fragmento de la salida:

```
   9:00  Termina la atención de Kira
         └─ Se registra en el historial de Luna
         ⚠ Error detectado: la atención de Kira quedó en el historial de Luna
         ↶ Deshacer: se quita "Herida en pata" del historial de Luna
         ✓ Se registra correctamente en el historial de Kira
  ...
  10:20  Se presiona "llamar al siguiente" → No hay mascotas en la sala de espera: no hay a quién llamar.

  #  Mascota  Tipo      Motivo                     Llegada  Atención  Espera
  1  Toby     General   Control de vacunas            8:00      8:00    0 min
  2  Luna     Urgencia  Intoxicación                  8:10      8:20   10 min
  3  Kira     Urgencia  Herida en pata                8:25      8:40   15 min
  4  Rocky    Urgencia  Dificultad para respirar      9:00      9:00    0 min
  5  Max      General   Revisión de piel              8:05      9:20   75 min
  6  Simón    General   Corte de uñas                 8:20      9:40   80 min
  7  Nala     General   Desparasitación               8:40     10:00   80 min
  Espera promedio urgencias: 8.33 min (25 min / 3 mascotas)
  Espera promedio generales: 58.75 min (235 min / 4 mascotas)
```

### Catálogo de servicios

```bash
node src/catalogo.js
```

Muestra el catálogo completo con su jerarquía y precios, la cantidad de servicios (9) y de niveles (3). Las funciones `contarServicios`, `listarCatalogo` y `profundidad` son recursivas y funcionan con cualquier profundidad.

### Reporte de historiales (v0.1)

```bash
node src/reporte.js
```

Muestra el historial, el número de atenciones, el costo total y la última vacunación de Lola ($275.000), Toby ($265.000) y Mía ($280.000).

### Pruebas

```bash
node pruebas/nodos.js              # Nodos enlazados a mano y recorrido con while
node pruebas/lista.js              # Inserción al inicio y al final (6 casos)
node pruebas/operaciones.js        # buscar, insertarDespuesDe, eliminar y casos borde
node pruebas/registro.js           # RegistroClinico: carga, orden, totales, última vacunación
node pruebas/cola.js               # Cola FIFO de la sala de espera (5 turnos)
node pruebas/recepcion.js          # Recepción con prioridad y simulación del sábado
node pruebas/pila.js               # Pila LIFO
node pruebas/editor.js             # Deshacer/rehacer: secuencia de 8 pasos con su traza
node pruebas/integracion.js        # Mañana completa: historiales, corrección y sala vacía
node pruebas/catalogo.js           # Funciones recursivas del catálogo (y Oftalmología)
node pruebas/traza-catalogo.js     # Traza de la pila de llamadas de contarServicios("Cirugías")
node pruebas/rendimiento-cola.js   # Cola vs. arreglo con push/shift (100.000 turnos, tarda ~25 s)
```

Cada prueba imprime ✔/✘ por verificación y un resumen final.

## Estructuras

| Estructura        | Archivo                  | Principio | Uso en Patitas |
|-------------------|--------------------------|-----------|----------------|
| `Nodo`            | `src/Nodo.js`            | —         | Pieza mínima: `dato` + `siguiente`. Base de la lista, la cola y la pila. |
| `ListaEnlazada`   | `src/ListaEnlazada.js`   | Secuencial | Historial clínico de cada mascota (con `cabeza`, `cola` y `tamanio`). |
| `RegistroClinico` | `src/RegistroClinico.js` | Índice (`Map`) | Un `Map` de mascota → `ListaEnlazada` con su historial. |
| `Cola`            | `src/Cola.js`            | FIFO      | Sala de espera y llegadas pendientes de la simulación. |
| `Recepcion`       | `src/Recepcion.js`       | FIFO con prioridad | Dos `Cola`: urgencias primero, orden de llegada dentro de cada tipo. |
| `Pila`            | `src/Pila.js`            | LIFO      | Acciones para deshacer y rehacer. |
| `Editor`          | `src/Editor.js`          | LIFO (dos pilas) | Envuelve al `RegistroClinico`; toda modificación pasa por aquí y se puede deshacer. |
| Catálogo          | `src/catalogo.js`        | Recursivo (categorías dentro de categorías) | Catálogo de servicios; se recorre con `contarServicios`, `listarCatalogo` y `profundidad`. |

### Complejidad de las operaciones principales

| Estructura        | Operación | Complejidad |
|-------------------|-----------|:-----------:|
| `ListaEnlazada`   | `agregarAlFinal`, `agregarAlInicio` | O(1) |
|                   | `buscar`, `insertarDespuesDe`, `recorrer`, `aArreglo` | O(n) |
|                   | `eliminar` | O(n) (O(1) si es la cabeza) |
|                   | `estaVacia`, `obtenerTamanio` | O(1) |
| `RegistroClinico` | `registrarAtencion`, `obtenerHistorial`, `eliminarHistorial` | O(1) |
|                   | `costoTotal`, `ultimaVacunacion` | O(n) |
| `Cola`            | `encolar`, `desencolar`, `verFrente`, `estaVacia`, `tamanio` | O(1) |
| `Recepcion`       | `registrarLlegada`, `llamarSiguiente`, `verSiguiente`, `hayEsperando`, `cantidadEsperando` | O(1) |
| `Pila`            | `apilar`, `desapilar`, `verTope`, `estaVacia`, `tamanio`, `vaciar` | O(1) |
| `Editor`          | `agregar` | O(1) |
|                   | `eliminar` | O(n) |
|                   | `deshacer`, `rehacer` | O(1) en las pilas + el costo de modificar la lista (hasta O(n)) |
| Catálogo          | `contarServicios`, `profundidad` | O(c), c = categorías; pila de llamadas O(p), p = profundidad |
|                   | `listarCatalogo` | O(c + s), s = servicios |

La tabla completa, con la justificación de cada complejidad, está en la sesión 8 de la bitácora.

## Estructura del proyecto

```
patitas-motor/
├── src/
│   ├── Nodo.js              # Clase Nodo
│   ├── ListaEnlazada.js     # Lista enlazada con cabeza y cola
│   ├── RegistroClinico.js   # Historiales por mascota (Map + ListaEnlazada)
│   ├── Cola.js              # Cola FIFO
│   ├── Recepcion.js         # Dos colas con prioridad + validación de sala vacía
│   ├── Pila.js              # Pila LIFO
│   ├── Editor.js            # Deshacer/rehacer sobre el registro
│   ├── catalogo.js          # Catálogo de servicios y funciones recursivas
│   ├── datos.js             # Atenciones digitalizadas (historiales previos)
│   ├── reporte.js           # Reporte de historiales (v0.1)
│   └── simulacion.js        # Simulación integrada de la mañana del sábado (v0.2)
├── pruebas/
│   ├── nodos.js
│   ├── lista.js
│   ├── operaciones.js
│   ├── registro.js
│   ├── cola.js
│   ├── recepcion.js
│   ├── pila.js
│   ├── editor.js
│   ├── integracion.js
│   ├── catalogo.js
│   ├── traza-catalogo.js
│   └── rendimiento-cola.js
├── bitacora.md              # Diagramas, trazas, cálculos manuales, complejidades y comparaciones
└── README.md
```

## Bitácora

[`bitacora.md`](bitacora.md) documenta cada etapa:

1. El nodo y el experimento del enlace perdido.
2. Lista con cabeza y cola: dibujos de las inserciones y complejidad.
3. Búsqueda, inserción intermedia y eliminación: dibujos de los casos de eliminación y por qué eliminar la cola es O(n).
4. **v0.1**: registro clínico, reporte y tabla comparativa entre lista enlazada y arreglo.
5. Sala de espera: cola FIFO con nodos y medición contra `push`/`shift` con 100.000 turnos.
6. Recepción con prioridad: traza manual de la mañana del sábado, simulación por eventos y comparación.
7. Deshacer y rehacer: pila con nodos, acciones reversibles con dos pilas y traza de la secuencia de 8 pasos.
8. **v0.2**: simulación integrada, corrección con deshacer, validación de sala vacía y tabla de estructuras del motor.
9. Catálogo de servicios: diseño recursivo (caso base, reducción, combinación) y traza de la pila de llamadas.
