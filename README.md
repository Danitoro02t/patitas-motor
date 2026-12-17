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

# Simulación de la recepción del sábado (urgencias primero)
node src/simulacion.js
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
node pruebas/cola.js          # Cola FIFO de la sala de espera (5 turnos)
node pruebas/recepcion.js     # Recepción con prioridad y simulación del sábado
node pruebas/pila.js          # Pila LIFO
node pruebas/editor.js        # Deshacer/rehacer: secuencia de 8 pasos con su traza
node pruebas/rendimiento-cola.js   # Cola vs. arreglo con push/shift (100.000 turnos, tarda ~25 s)
```

Cada prueba imprime ✔/✘ por verificación y un resumen final.

## Estructuras

| Estructura        | Archivo                 | Qué hace |
|-------------------|-------------------------|----------|
| `Nodo`            | `src/Nodo.js`           | Pieza mínima: guarda un `dato` (una atención) y una referencia `siguiente`. |
| `ListaEnlazada`   | `src/ListaEnlazada.js`  | Lista simplemente enlazada con `cabeza`, `cola` y `tamanio`. |
| `RegistroClinico` | `src/RegistroClinico.js`| Un `Map` de nombre de mascota → `ListaEnlazada` con su historial (composición). |
| `Cola`            | `src/Cola.js`           | Cola FIFO de la sala de espera, con `frente` y `final`; reutiliza `Nodo`. |
| `Recepcion`       | `src/Recepcion.js`      | Dos `Cola` (urgencias y generales): urgencias primero, FIFO dentro de cada tipo. |
| `Pila`            | `src/Pila.js`           | Pila LIFO con `tope`; reutiliza `Nodo`. |
| `Editor`          | `src/Editor.js`         | Envuelve al `RegistroClinico` con deshacer/rehacer usando dos `Pila`. |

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

### Cola

| Método          | Complejidad |
|-----------------|:-----------:|
| `encolar(dato)` | O(1)        |
| `desencolar()`  | O(1)        |
| `verFrente()`   | O(1)        |
| `estaVacia()`   | O(1)        |
| `tamanio()`     | O(1)        |

### Recepcion

| Método                    | Complejidad |
|---------------------------|:-----------:|
| `registrarLlegada(turno)` | O(1)        |
| `llamarSiguiente()`       | O(1)        |
| `verSiguiente()`          | O(1)        |
| `hayEsperando()`          | O(1)        |
| `cantidadEsperando()`     | O(1)        |

### Pila

| Método          | Complejidad |
|-----------------|:-----------:|
| `apilar(dato)`  | O(1)        |
| `desapilar()`   | O(1)        |
| `verTope()`     | O(1)        |
| `estaVacia()`   | O(1)        |
| `tamanio()`     | O(1)        |

### Editor

| Método                       | Qué hace |
|------------------------------|----------|
| `agregar(mascota, atencion)` | Agrega al historial y apila la acción; vacía la pila de rehacer. |
| `eliminar(mascota, condicion)` | Elimina la primera atención que cumple la condición, recordando su posición. |
| `deshacer()`                 | Revierte la última acción y la pasa a la pila de rehacer. |
| `rehacer()`                  | Vuelve a aplicar la última acción deshecha. |

## Estructura del proyecto

```
patitas-motor/
├── src/
│   ├── Nodo.js              # Clase Nodo
│   ├── ListaEnlazada.js     # Lista enlazada con cabeza y cola
│   ├── RegistroClinico.js   # Historiales por mascota (Map + ListaEnlazada)
│   ├── Cola.js              # Cola FIFO de la sala de espera
│   ├── Recepcion.js         # Dos colas con prioridad
│   ├── Pila.js              # Pila LIFO
│   ├── Editor.js            # Deshacer/rehacer sobre el registro
│   ├── datos.js             # Atenciones digitalizadas
│   ├── reporte.js           # Reporte de historiales
│   └── simulacion.js        # Simulación por eventos de la mañana del sábado
├── pruebas/
│   ├── nodos.js
│   ├── lista.js
│   ├── operaciones.js
│   ├── registro.js
│   ├── cola.js
│   ├── recepcion.js
│   ├── pila.js
│   ├── editor.js
│   └── rendimiento-cola.js
├── bitacora.md              # Diagramas, casos borde, complejidades y comparaciones
└── README.md
```

## Bitácora

[`bitacora.md`](bitacora.md) documenta cada etapa:

1. El nodo y el experimento del enlace perdido.
2. Lista con cabeza y cola: dibujos de las inserciones y complejidad.
3. Búsqueda, inserción intermedia y eliminación: dibujos de los casos de eliminación y por qué eliminar la cola es O(n).
4. Registro clínico, reporte y tabla comparativa entre lista enlazada y arreglo.
5. Sala de espera: cola FIFO con nodos y medición contra `push`/`shift` con 100.000 turnos.
6. Recepción con prioridad: traza manual de la mañana del sábado, simulación por eventos y comparación.
7. Deshacer y rehacer: pila con nodos, acciones reversibles con dos pilas y traza de la secuencia de 8 pasos.
