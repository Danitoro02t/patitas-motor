# patitas-motor

Motor del historial clínico de la veterinaria **Patitas**, construido como una lista enlazada.

Cada **nodo** guarda una atención clínica y una referencia a la siguiente. La **ListaEnlazada** mantiene referencias a la cabeza y a la cola para agregar atenciones al inicio o al final en tiempo constante.

## Estructura

```
patitas-motor/
├── src/
│   ├── Nodo.js            # Clase Nodo (dato, siguiente)
│   └── ListaEnlazada.js   # Lista con cabeza, cola y tamanio; inserción O(1)
├── pruebas/
│   ├── nodos.js           # Historial de Lola enlazado a mano y recorrido con while
│   ├── lista.js           # Seis casos de inserción verificados
│   └── operaciones.js     # Búsqueda, inserción intermedia, eliminación y casos borde
├── bitacora.md            # Diagramas, enlace perdido y complejidad
└── README.md
```

## Requisitos

- Node.js

## Cómo ejecutar

```bash
node pruebas/nodos.js
node pruebas/lista.js
node pruebas/operaciones.js
```

Salida esperada de `nodos.js`:

```
Historial clínico de Lola (gata, 4 años)
----------------------------------------
02/02 | Vacunación | Dra. Ríos | $85.000
15/03 | Control de peso | Dr. Gómez | $40.000
20/05 | Limpieza dental | Dra. Ríos | $150.000
----------------------------------------
Costo total del historial: $275.000
```

## ListaEnlazada

| Método             | Complejidad |
|--------------------|:-----------:|
| `agregarAlFinal`   | O(1)        |
| `agregarAlInicio`  | O(1)        |
| `buscar(cond)`             | O(n)        |
| `insertarDespuesDe(cond, dato)` | O(n) |
| `eliminar(cond)`           | O(n) (O(1) si es la cabeza) |
| `recorrer(cb)`     | O(n)        |
| `aArreglo()`       | O(n)        |
| `estaVacia()`      | O(1)        |
| `obtenerTamanio()` | O(1)        |

## Conceptos

- Clases en JavaScript (`class`, `constructor`, `this`).
- Módulos con `module.exports` y `require`.
- Referencias entre objetos: cada nodo apunta al siguiente.
- Recorrido con `while (actual !== null)`, sin índices ni arreglos.
- Funciones como parámetros (callbacks) en `recorrer`.
- Funciones de condición en `buscar`, `insertarDespuesDe` y `eliminar`.
- Recorrido con nodo anterior y nodo actual; casos borde de cabeza, cola y lista vacía.
