# Bitácora — patitas-motor

## Sesión 1: el nodo

### Contexto

La directora médica de Patitas describe el historial así: *"Cada atención apunta a la siguiente en una carpeta; si alguien saca una hoja, ya no sabemos qué pasó después"*. Esa descripción corresponde a una **lista enlazada**: cada elemento sabe cuál es el siguiente, pero no hay un índice general que permita saltar directamente a una posición.

### La pieza mínima: `Nodo`

Un nodo tiene dos propiedades:

- `dato`: la atención clínica (`fecha`, `motivo`, `veterinario`, `costo`).
- `siguiente`: referencia al próximo nodo; empieza en `null`.

### Diagrama del historial de Lola

```
 cabeza
   │
   ▼
┌──────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
│ dato:                │     │ dato:                │     │ dato:                │
│  02/02 Vacunación    │     │  15/03 Control peso  │     │  20/05 Limpieza dent.│
│  Dra. Ríos  $85.000  │     │  Dr. Gómez  $40.000  │     │  Dra. Ríos $150.000  │
│ siguiente: ──────────┼────►│ siguiente: ──────────┼────►│ siguiente: null      │
└──────────────────────┘     └──────────────────────┘     └──────────────────────┘
```

Versión corta:

```
cabeza → [Vacunación | •] → [Control de peso | •] → [Limpieza dental | null]
```

### Recorrido

```js
let actual = cabeza;
while (actual !== null) {
  // usar actual.dato
  actual = actual.siguiente;
}
```

El recorrido empieza en `cabeza` y en cada vuelta salta a `actual.siguiente`. Se detiene cuando llega a `null`, que marca el final. No se usan índices ni arreglos: la única forma de llegar a un nodo es seguir las flechas desde el primero.

Resultado: se imprimen las tres atenciones en orden y el costo total es **$275.000** (85.000 + 40.000 + 150.000).

### Experimento: perder un enlace a propósito

Se rompe el enlace del primer nodo:

```js
vacunacion.siguiente = null;
```

Diagrama después del cambio:

```
cabeza
  │
  ▼
[Vacunación | null]        [Control de peso | •] → [Limpieza dental | null]
                            (inalcanzables desde cabeza)
```

**Qué ocurre con el recorrido:**

- Solo se imprime la vacunación (02/02).
- El costo total pasa a ser **$85.000** en lugar de $275.000.
- No hay ningún error ni advertencia: el programa termina "normalmente".

**Por qué:**

1. El ciclo `while (actual !== null)` interpreta `null` como "fin de la lista". Al poner `null` en el `siguiente` del primer nodo, el recorrido cree que la lista termina ahí.
2. Los nodos de control de peso y limpieza dental **siguen existiendo** en memoria y siguen enlazados entre sí, pero ya nadie apunta a ellos desde la cadena que empieza en `cabeza`. Quedan inalcanzables.
3. En una lista enlazada no hay índice general; la única información de "qué viene después" está dentro de cada nodo. Si se pierde ese enlace, se pierde todo lo que venía detrás.
4. En JavaScript, si tampoco quedaran otras variables apuntando a esos nodos (aquí siguen `controlPeso` y `limpiezaDental`), el recolector de basura los eliminaría y la información se perdería por completo.

Es exactamente el problema que describe la directora: **"si alguien saca una hoja, ya no sabemos qué pasó después"**. El enlace roto es la hoja que se sacó de la carpeta.

### Conclusiones

- El nodo es la unidad básica: guarda un dato y una referencia.
- `cabeza` es la única puerta de entrada a la lista; perderla es perder la lista completa.
- Cualquier operación futura (insertar, eliminar) tendrá que actualizar los enlaces con cuidado para no dejar nodos huérfanos.
