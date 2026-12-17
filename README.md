# patitas-motor

Motor del historial clínico de la veterinaria **Patitas**, construido como una lista enlazada.

En esta primera etapa se trabaja la pieza mínima: el **nodo**. Cada nodo guarda una atención clínica y una referencia a la siguiente atención.

## Estructura

```
patitas-motor/
├── src/
│   └── Nodo.js        # Clase Nodo (dato, siguiente)
├── pruebas/
│   └── nodos.js       # Historial de Lola enlazado a mano y recorrido con while
├── bitacora.md        # Diagrama y análisis del enlace perdido
└── README.md
```

## Requisitos

- Node.js

## Cómo ejecutar

```bash
node pruebas/nodos.js
```

Salida esperada:

```
Historial clínico de Lola (gata, 4 años)
----------------------------------------
02/02 | Vacunación | Dra. Ríos | $85.000
15/03 | Control de peso | Dr. Gómez | $40.000
20/05 | Limpieza dental | Dra. Ríos | $150.000
----------------------------------------
Costo total del historial: $275.000
```

## Conceptos

- Clases en JavaScript (`class`, `constructor`, `this`).
- Módulos con `module.exports` y `require`.
- Referencias entre objetos: cada nodo apunta al siguiente.
- Recorrido con `while (actual !== null)`, sin índices ni arreglos.
