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

---

## Sesión 2: lista enlazada con cabeza y cola

### Contexto

Enlazar nodos a mano funcionó, pero no sirve en el día a día. Patitas necesita:

- **Agregar al final** las atenciones nuevas, al instante, sin importar cuántas haya.
- **Agregar al inicio** las atenciones antiguas que se están digitalizando desde papel.

Si solo guardáramos `cabeza`, agregar al final obligaría a recorrer toda la lista para encontrar el último nodo (O(n)). Por eso la lista guarda también una referencia a la **cola**.

### Dibujos previos: qué referencias cambian

Notación: `[A | •]` es un nodo con dato A cuyo `siguiente` apunta a otro nodo; `[A | null]` es el último nodo. Lo marcado con `*` es lo que cambia en la operación.

#### Caso 1: agregarAlFinal(A) en lista vacía

```
Antes:   cabeza = null   cola = null   tamanio = 0

Después: cabeza* ──► [A | null] ◄── cola*          tamanio* = 1
```

Cambian: `cabeza`, `cola` y `tamanio`. Las dos referencias apuntan al **mismo** nodo.

#### Caso 2: agregarAlInicio(A) en lista vacía

```
Antes:   cabeza = null   cola = null   tamanio = 0

Después: cabeza* ──► [A | null] ◄── cola*          tamanio* = 1
```

Cambian: `cabeza`, `cola` y `tamanio`. Queda igual que el caso 1: con un solo nodo, el inicio y el final son el mismo.

#### Caso 3: agregarAlFinal(B) en lista con un nodo

```
Antes:   cabeza ──► [A | null] ◄── cola            tamanio = 1

Paso 1:  cola.siguiente = B
         cabeza ──► [A | •*] ──► [B | null]
                     ▲
                    cola

Paso 2:  cola = B
         cabeza ──► [A | •] ──► [B | null] ◄── cola*   tamanio* = 2
```

Cambian: `A.siguiente` (que era también `cola.siguiente`), `cola` y `tamanio`. **`cabeza` no cambia.**

#### Caso 4: agregarAlInicio(Z) en lista con un nodo

```
Antes:   cabeza ──► [A | null] ◄── cola            tamanio = 1

Paso 1:  Z.siguiente = cabeza
         [Z | •*] ──► [A | null] ◄── cola
                       ▲
                     cabeza

Paso 2:  cabeza = Z
         cabeza* ──► [Z | •] ──► [A | null] ◄── cola   tamanio* = 2
```

Cambian: `Z.siguiente` (el nodo nuevo), `cabeza` y `tamanio`. **`cola` no cambia.**

#### Caso 5: agregarAlFinal(D) en lista con varios nodos

```
Antes:   cabeza ──► [A | •] ──► [B | •] ──► [C | null] ◄── cola     tamanio = 3

Después: cabeza ──► [A | •] ──► [B | •] ──► [C | •*] ──► [D | null] ◄── cola*
                                                                    tamanio* = 4
```

Cambian: `C.siguiente`, `cola` y `tamanio`. A y B no se tocan: por eso no hace falta recorrer la lista. Se llega a C directamente por la referencia `cola`.

#### Caso 6: agregarAlInicio(Z) en lista con varios nodos

```
Antes:   cabeza ──► [A | •] ──► [B | •] ──► [C | null] ◄── cola     tamanio = 3

Después: cabeza* ──► [Z | •*] ──► [A | •] ──► [B | •] ──► [C | null] ◄── cola
                                                                    tamanio* = 4
```

Cambian: `Z.siguiente`, `cabeza` y `tamanio`. Ningún nodo existente se modifica.

#### Resumen de los dibujos

| Caso | Operación      | Lista antes | cabeza | cola | siguiente que cambia     | tamanio |
|------|----------------|-------------|:------:|:----:|--------------------------|:-------:|
| 1    | agregarAlFinal | vacía       | sí     | sí   | ninguno                  | +1      |
| 2    | agregarAlInicio| vacía       | sí     | sí   | ninguno                  | +1      |
| 3    | agregarAlFinal | 1 nodo      | no     | sí   | el de la cola anterior   | +1      |
| 4    | agregarAlInicio| 1 nodo      | sí     | no   | el del nodo nuevo        | +1      |
| 5    | agregarAlFinal | varios      | no     | sí   | el de la cola anterior   | +1      |
| 6    | agregarAlInicio| varios      | sí     | no   | el del nodo nuevo        | +1      |

Observación: los casos 3 y 5 son el mismo algoritmo, y también el 4 y el 6. Solo la lista vacía necesita un caso especial, porque ahí no existe una cola ni una cabeza que enlazar.

### Implementación (`src/ListaEnlazada.js`)

```js
agregarAlFinal(dato) {
  const nuevo = new Nodo(dato);
  if (this.estaVacia()) {
    this.cabeza = nuevo;
    this.cola = nuevo;
  } else {
    this.cola.siguiente = nuevo;
    this.cola = nuevo;
  }
  this.tamanio++;
}

agregarAlInicio(dato) {
  const nuevo = new Nodo(dato);
  if (this.estaVacia()) {
    this.cabeza = nuevo;
    this.cola = nuevo;
  } else {
    nuevo.siguiente = this.cabeza;
    this.cabeza = nuevo;
  }
  this.tamanio++;
}
```

**El orden importa.** En `agregarAlInicio`, si primero se hiciera `this.cabeza = nuevo` y después `nuevo.siguiente = this.cabeza`, el nodo apuntaría a sí mismo y se perdería el resto de la lista: sería el "enlace perdido" de la sesión 1. Lo mismo pasa en `agregarAlFinal` si se mueve `cola` antes de enlazar la cola anterior.

`recorrer(callback)` recibe una **función como parámetro** y la ejecuta con cada dato (y su posición). Así la lista no necesita saber qué se quiere hacer con los datos (imprimir, sumar costos, filtrar): eso lo decide quien llama. `aArreglo()` reutiliza `recorrer` pasando un callback que hace `push`.

### Análisis de complejidad

| Método             | Tiempo | Espacio extra | Por qué |
|--------------------|:------:|:-------------:|---------|
| `constructor()`    | O(1)   | O(1)          | Tres asignaciones. |
| `agregarAlFinal`   | O(1)   | O(1)          | Llega al último nodo por `cola` sin recorrer; hace un número fijo de asignaciones. No tiene ciclos. |
| `agregarAlInicio`  | O(1)   | O(1)          | Solo toca `cabeza` y el nodo nuevo. No tiene ciclos. |
| `recorrer(cb)`     | O(n)   | O(1)          | Visita cada uno de los n nodos una vez (sin contar lo que haga el callback). |
| `aArreglo()`       | O(n)   | O(n)          | Recorre la lista y crea un arreglo de n elementos. |
| `estaVacia()`      | O(1)   | O(1)          | Compara `tamanio` con 0. |
| `obtenerTamanio()` | O(1)   | O(1)          | Devuelve el contador; no cuenta nodos. |

Sin la referencia `cola`, `agregarAlFinal` sería O(n): tendría que avanzar desde `cabeza` hasta encontrar `siguiente === null`. Con 10 atenciones no se nota, pero con el historial completo de una clínica, cada nueva atención costaría más que la anterior.

Mantener `tamanio` actualizado en cada inserción hace que `obtenerTamanio()` sea O(1) en vez de O(n).

### Pruebas (`pruebas/lista.js`)

Se prueban los seis casos del dibujo. Después de cada operación se verifica:

- `cabeza` y `cola` apuntan al dato esperado.
- `cola` es realmente el último nodo de la cadena (se comprueba siguiendo los enlaces) y `cola.siguiente === null`.
- `tamanio` coincide con la cantidad real de nodos (contados recorriendo la cadena, sin usar el contador).
- `aArreglo()` devuelve los datos en el orden correcto.
- En los casos de lista vacía, `cabeza === cola` (el mismo nodo).
- En los demás, la referencia que no debía cambiar (cabeza o cola) sigue siendo el mismo nodo.

También se prueba la lista recién creada y `recorrer` con un callback que suma el costo del historial de Lola ($275.000).

```bash
node pruebas/lista.js
```
