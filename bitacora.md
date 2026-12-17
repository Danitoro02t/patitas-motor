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

---

## Sesión 3: búsqueda, inserción intermedia y eliminación

### Contexto

En la digitalización aparecieron errores:

- Una atención se registró **dos veces** → hay que **eliminar** un nodo.
- Otra se **olvidó** y debe ir entre dos fechas → hay que **insertar después de** un nodo.
- El veterinario necesita encontrar rápido **la última vacunación** → hay que **buscar**.

Regla de la directora: ninguna corrección puede dejar el historial "cortado". En términos de la lista: ninguna operación puede dejar nodos inalcanzables desde `cabeza`, ni `cola` o `tamanio` desactualizados.

### Funciones de condición

Las tres operaciones reciben una **función de condición** en vez de un valor fijo:

```js
lista.buscar((a) => a.motivo === 'Vacunación');
lista.eliminar((a) => a.fecha === '02/02');
lista.insertarDespuesDe((a) => a.fecha === '15/03', nuevaAtencion);
```

Así la lista no necesita saber cómo es una atención: quien llama decide qué significa "el nodo que busco" (por fecha, veterinario, motivo, costo…).

### Dibujos previos: los tres casos de eliminación

Para eliminar se recorre con **dos referencias**: `anterior` y `actual`. Hace falta `anterior` porque en una lista simplemente enlazada un nodo no sabe quién lo apunta, y el que hay que modificar es justamente el anterior.

#### Caso A: eliminar la cabeza

```
Antes:
            anterior = null
            actual
              │
              ▼
cabeza ──► [A | •] ──► [B | •] ──► [C | null] ◄── cola

Operación: cabeza = actual.siguiente

Después:
           [A | null]   (desenganchado, ya no es parte de la lista)

cabeza* ──────────────► [B | •] ──► [C | null] ◄── cola      tamanio - 1
```

Cambia: `cabeza`. Se detecta porque `anterior === null` (el nodo buscado fue el primero). Si además era la cola (lista de un solo nodo), `cola` pasa a `null` y la lista queda vacía.

#### Caso B: eliminar un nodo intermedio

```
Antes:
            anterior     actual
              │            │
              ▼            ▼
cabeza ──► [A | •] ──► [B | •] ──► [C | null] ◄── cola

Operación: anterior.siguiente = actual.siguiente

Después:
                       [B | null]   (desenganchado)

cabeza ──► [A | •*] ─────────────► [C | null] ◄── cola      tamanio - 1
```

Cambia: solo `A.siguiente`, que "salta" sobre B. Ni `cabeza` ni `cola` cambian.

#### Caso C: eliminar la cola

```
Antes:
                         anterior     actual
                           │            │
                           ▼            ▼
cabeza ──► [A | •] ──► [B | •] ──► [C | null] ◄── cola

Operación: anterior.siguiente = actual.siguiente   (es decir, null)
           cola = anterior

Después:
                                    [C | null]   (desenganchado)

cabeza ──► [A | •] ──► [B | null*] ◄── cola*                 tamanio - 1
```

Cambian: `B.siguiente` (pasa a `null`) y `cola`. Es indispensable que la nueva cola quede con `siguiente === null`: si siguiera apuntando a C, la lista tendría un nodo "fantasma" al final y `agregarAlFinal` engancharía después de B dejando a C en medio.

#### Casos que no modifican la lista

- **Lista vacía:** `actual` empieza en `null`, el ciclo no entra y se devuelve `null`.
- **No existe:** el ciclo llega al final (`actual === null`) sin encontrar coincidencia y se devuelve `null`. No se tocó ninguna referencia.

### Inserción después de un nodo

```
Antes:
                         actual
                           │
                           ▼
cabeza ──► [A | •] ──► [B | •] ──► [C | null] ◄── cola

Paso 1: nuevo.siguiente = actual.siguiente
                       [B | •] ──► [C | null]
                                    ▲
                       [N | •] ─────┘

Paso 2: actual.siguiente = nuevo
cabeza ──► [A | •] ──► [B | •*] ──► [N | •*] ──► [C | null] ◄── cola     tamanio + 1
```

El orden es obligatorio: si se hiciera primero `actual.siguiente = nuevo`, se perdería la única referencia a C (el enlace perdido de la sesión 1).

**Insertar después de la cola:** `actual.siguiente` es `null`, así que `nuevo.siguiente = null` y `B.siguiente = nuevo`. Como `actual === cola`, hay que hacer `cola = nuevo`; si no, `cola` apuntaría al penúltimo nodo y el siguiente `agregarAlFinal` borraría el enlace hacia N.

```
cabeza ──► [A | •] ──► [B | •] ──► [C | •*] ──► [N | null] ◄── cola*
```

### Análisis de complejidad

| Método                          | Mejor caso | Peor caso | Espacio extra | Comentario |
|---------------------------------|:----------:|:---------:|:-------------:|------------|
| `buscar(condicion)`             | O(1)       | O(n)      | O(1)          | Mejor caso: el primer nodo cumple. Peor: no existe o es el último. |
| `insertarDespuesDe(cond, dato)` | O(1)       | O(n)      | O(1)          | Buscar el nodo es O(n); el enlace en sí es O(1). |
| `eliminar(condicion)`           | O(1)       | O(n)      | O(1)          | Eliminar la cabeza es O(1); cualquier otro nodo requiere llegar a su anterior. |
| `agregarAlFinal`                | O(1)       | O(1)      | O(1)          | Usa `cola`. |
| `agregarAlInicio`               | O(1)       | O(1)      | O(1)          | Usa `cabeza`. |
| `recorrer`, `aArreglo`          | O(n)       | O(n)      | O(1) / O(n)   | Siempre visitan todos los nodos. |
| `estaVacia`, `obtenerTamanio`   | O(1)       | O(1)      | O(1)          | Leen `tamanio`. |

(Sin contar el costo de la función de condición, que se asume O(1).)

### ¿Por qué eliminar la cola requiere recorrer la lista?

Tenemos una referencia directa a la cola, así que parecería que eliminarla podría ser O(1). No lo es, porque eliminar la cola obliga a modificar **el penúltimo nodo**:

1. Su `siguiente` debe pasar a `null`.
2. `cola` debe pasar a apuntar a él.

En una lista **simplemente** enlazada cada nodo solo conoce a su siguiente, no a su anterior. La cola no tiene forma de decir quién la apunta. La única manera de encontrar el penúltimo es empezar en `cabeza` y avanzar hasta el nodo cuyo `siguiente` sea la cola: eso son n − 1 pasos, O(n).

Comparación:

| Operación          | Qué se necesita modificar | ¿Lo tenemos a mano?          | Costo |
|--------------------|---------------------------|------------------------------|:-----:|
| Agregar al final   | la cola                   | sí, `this.cola`              | O(1)  |
| Eliminar la cabeza | `cabeza`                  | sí, `this.cabeza`            | O(1)  |
| Eliminar la cola   | el **penúltimo** nodo     | no, hay que buscarlo         | O(n)  |

La solución habitual es una **lista doblemente enlazada**, en la que cada nodo guarda también `anterior`; ahí `cola.anterior` es el penúltimo y eliminar la cola sería O(1), a cambio de una referencia extra por nodo.

### La última vacunación

`buscar` devuelve la **primera** coincidencia. Como el historial está en orden cronológico, la primera vacunación es la más antigua. Para la **última** hay que recorrer toda la lista quedándose con la más reciente:

```js
let ultima = null;
lista.recorrer((a) => { if (a.motivo === 'Vacunación') ultima = a; });
```

Es O(n) siempre, porque no se puede saber que una vacunación es la última sin revisar lo que viene después.

### Pruebas (`pruebas/operaciones.js`)

Los seis casos borde pedidos:

1. Eliminar en una lista vacía → devuelve `null`; `cabeza`, `cola` = `null`; `tamanio` = 0.
2. Eliminar el único nodo → la lista queda vacía (`cabeza` y `cola` en `null`).
3. Eliminar la cabeza → la nueva cabeza es el antiguo segundo nodo.
4. Eliminar la cola → la nueva cola es el antiguo penúltimo y su `siguiente` es `null`.
5. Eliminar algo que no existe → devuelve `null`, mismas `cabeza` y `cola`, mismo contenido.
6. Insertar después de la cola → la cola se actualiza y un `agregarAlFinal` posterior sigue funcionando.

Además: eliminar un nodo intermedio, insertar en medio, insertar cuando no hay coincidencia, `buscar` y un escenario con los errores reales de la digitalización (duplicado, atención olvidada, última vacunación).

Después de cada prueba se recorre la lista desde `cabeza` siguiendo los enlaces y se verifica que:

- La cantidad de nodos alcanzables es igual a `tamanio` (si no, quedó algún nodo inalcanzable o el contador está mal).
- El último nodo alcanzable es `cola` y `cola.siguiente === null`.
- `aArreglo()` devuelve exactamente los datos esperados, en orden.

```bash
node pruebas/operaciones.js
```

---

## Sesión 4: Patitas v0.1 — historiales completos

### Contexto

La clínica quiere ver hoy los historiales de sus pacientes en el motor. Ya no es una sola lista: es **una lista por mascota**, y hace falta algo que las organice.

### Diseño: `RegistroClinico`

```
RegistroClinico
└── historiales: Map
      "Lola" ──► ListaEnlazada:  cabeza → [02/02 Vacunación] → [15/03 Control] → [20/05 Limpieza] ← cola
      "Toby" ──► ListaEnlazada:  cabeza → [10/01 Cojera] → [12/01 Radiografía] → [05/04 Vacunación] ← cola
      "Mía"  ──► ListaEnlazada:  cabeza → [18/02 Esterilización] → [25/02 Control posq.] ← cola
```

- **Composición**: `RegistroClinico` *tiene* listas enlazadas, no *es* una lista. Cada clase mantiene su responsabilidad: la lista sabe enlazar nodos y el registro sabe a qué mascota pertenece cada historial.
- **`Map` como índice**: la clave es el nombre de la mascota y el valor es su `ListaEnlazada`. Encontrar el historial de una mascota es O(1) en promedio, sin recorrer las demás. Se eligió `Map` sobre un objeto plano porque conserva el orden de inserción, tiene `has`/`get`/`set` explícitos y no mezcla claves con propiedades heredadas.

| Método                         | Complejidad | Cómo |
|--------------------------------|:-----------:|------|
| `registrarAtencion(m, a)`      | O(1)        | `Map.get` + `agregarAlFinal` (usa la cola). |
| `obtenerHistorial(m)`          | O(1)        | `Map.get`. |
| `costoTotal(m)`                | O(n)        | `recorrer` sumando costos. |
| `ultimaVacunacion(m)`          | O(n)        | copia invertida + `buscar` (ver abajo). |

(n = atenciones de esa mascota.)

### Última vacunación con `buscar`

`buscar` devuelve la **primera** coincidencia recorriendo desde la cabeza. Como cada historial está en orden cronológico, eso daría la vacunación **más antigua**, no la última. Hoy cada mascota tiene a lo sumo una vacunación, así que daría lo mismo, pero en cuanto Lola reciba un refuerzo el reporte quedaría mal.

Solución, sin índices:

1. Se recorre el historial y cada atención se agrega **al inicio** de una lista auxiliar (`agregarAlInicio`, O(1) cada una). La lista auxiliar queda en orden cronológico inverso.
2. Se llama a `buscar` sobre esa lista: la primera vacunación que encuentra es la más reciente.

```
historial:  [02/02 Vacuna] → [15/03 Control] → [02/08 Refuerzo]
invertido:  [02/08 Refuerzo] → [15/03 Control] → [02/02 Vacuna]
buscar(esVacuna) sobre invertido → 02/08 ✔
```

Costo: O(n) en tiempo y O(n) en espacio para la copia. El historial original no se modifica (está verificado en `pruebas/registro.js`). Con una lista doblemente enlazada se podría buscar desde la cola hacia atrás sin copia.

Resultado en el reporte: Lola 02/02, Toby 05/04, Mía "sin registro".

### Tabla comparativa: ListaEnlazada vs. arreglo

n = cantidad de atenciones del historial.

| Operación                         | ListaEnlazada (con cabeza y cola) | Arreglo de JavaScript | Explicación |
|-----------------------------------|:---------------------------------:|:---------------------:|-------------|
| Agregar al final                  | **O(1)**                          | **O(1)** amortizado   | Lista: se engancha después de `cola`. Arreglo: `push` escribe en la siguiente posición libre; a veces debe crecer y copiar todo (O(n)), pero repartido entre muchas inserciones sale O(1). |
| Agregar al inicio                 | **O(1)**                          | O(n)                  | Lista: el nuevo nodo apunta a la cabeza anterior. Arreglo: `unshift` debe correr todos los elementos una posición a la derecha. |
| Acceder a la atención número k    | O(k) → O(n)                       | **O(1)**              | Lista: no hay posiciones, hay que dar k saltos desde la cabeza. Arreglo: `arr[k]` calcula la dirección directamente. |
| Buscar (por condición)            | O(n)                              | O(n)                  | En ambos hay que revisar elemento por elemento hasta encontrarlo (`buscar` / `find`), si no están ordenados ni indexados. |
| Eliminar la primera               | **O(1)**                          | O(n)                  | Lista: `cabeza = cabeza.siguiente`. Arreglo: `shift` debe correr todos los demás elementos una posición a la izquierda. |

**Conclusión para Patitas:**

- Un historial clínico crece sobre todo **al final** (atenciones nuevas) y a veces **al inicio** (digitalización de atenciones antiguas), y se consulta **completo y en orden** (reportes). La lista enlazada hace todo eso en O(1) por inserción y O(n) por recorrido.
- El arreglo gana cuando se necesita **acceso por posición** ("la tercera atención de Toby"), algo que el reporte no necesita.
- La lista paga un costo en memoria: cada dato lleva además una referencia `siguiente`.

### Verificación

```bash
node src/reporte.js        # Lola $275.000, Toby $265.000, Mía $280.000
node pruebas/registro.js   # 18 verificaciones: carga, orden, totales, última vacunación
```

---

## Sesión 5: la sala de espera (cola FIFO)

### Contexto

En recepción, quien llega primero es atendido primero (**FIFO**: *first in, first out*). La recepcionista necesita:

| Necesidad                          | Operación      |
|------------------------------------|----------------|
| Registrar una llegada              | `encolar(dato)`|
| Llamar al siguiente                | `desencolar()` |
| Ver quién sigue sin sacarlo        | `verFrente()`  |
| Saber cuántos esperan              | `tamanio()`    |
| Saber si no hay nadie              | `estaVacia()`  |

La cola reutiliza la clase `Nodo` de la sesión 1. Tiene dos referencias:

- `frente`: el nodo que sale en el próximo `desencolar`.
- `final`: el último que llegó; ahí se engancha el próximo `encolar`.

Se entra por el final y se sale por el frente. Las dos operaciones tocan solo un extremo, que tenemos a mano, así que ninguna necesita recorrer.

### Dibujos previos: encolar Lola, Toby y Mía, y desencolar una vez

```
Estado inicial (vacía)
  frente = null    final = null    tamanio = 0
```

```
encolar(Lola)        — cola vacía: frente y final apuntan al mismo nodo
  frente*
    │
    ▼
  [Lola | null]
    ▲
    │
  final*                                                   tamanio* = 1
```

```
encolar(Toby)        — final.siguiente = Toby; final = Toby
  frente
    │
    ▼
  [Lola | •*] ──► [Toby | null]
                    ▲
                    │
                  final*                                   tamanio* = 2
```

```
encolar(Mía)         — final.siguiente = Mía; final = Mía
  frente
    │
    ▼
  [Lola | •] ──► [Toby | •*] ──► [Mía | null]
                                   ▲
                                   │
                                 final*                    tamanio* = 3
```

```
desencolar()  → devuelve Lola   — frente = frente.siguiente
                 [Lola | null]  (atendida, sale de la fila)

               frente*
                 │
                 ▼
               [Toby | •] ──► [Mía | null]
                                ▲
                                │
                              final                        tamanio* = 2
```

`final` no cambia al desencolar, salvo en un caso: si sale el **último** turno, `frente` pasa a `null` y `final` también debe ponerse en `null`. Si no, `final` seguiría apuntando a un nodo que ya salió y el próximo `encolar` lo engancharía ahí, fuera de la fila.

```
Con un solo turno en la fila:
  frente ──► [Mía | null] ◄── final
desencolar() → Mía
  frente* = null    final* = null    tamanio* = 0
```

Y si la cola ya está vacía, `desencolar()` devuelve `null` sin tocar nada.

### Implementación (`src/Cola.js`)

```js
encolar(dato) {
  const nuevo = new Nodo(dato);
  if (this.estaVacia()) {
    this.frente = nuevo;
    this.final = nuevo;
  } else {
    this.final.siguiente = nuevo;
    this.final = nuevo;
  }
  this.cantidad++;
}

desencolar() {
  if (this.estaVacia()) return null;
  const atendido = this.frente;
  this.frente = atendido.siguiente;
  if (this.frente === null) this.final = null;
  atendido.siguiente = null;
  this.cantidad--;
  return atendido.dato;
}
```

Ninguna de las dos tiene ciclos. El contador interno se llama `cantidad` porque el enunciado pide un **método** `tamanio()`, y en JavaScript una propiedad y un método con el mismo nombre se pisan.

### Pruebas (`pruebas/cola.js`)

Cada turno es `{ mascota, tutor, horaLlegada, motivo }`. Se prueban cinco turnos (Lola 08:05, Toby 08:12, Mía 08:20, Rocky 08:31, Nala 08:47):

- Cola vacía: `desencolar()` y `verFrente()` devuelven `null` sin errores, y `frente` y `final` son `null`.
- Primer turno: `frente === final`.
- `verFrente()` no saca a nadie (dos llamadas seguidas devuelven lo mismo y el tamaño no cambia).
- Los cinco salen en el mismo orden en que llegaron: Lola → Toby → Mía → Rocky → Nala.
- Al vaciarse, `frente` y `final` vuelven a `null`; un `desencolar()` extra devuelve `null`, y la cola sigue funcionando si llegan más turnos.
- Llegadas y atenciones intercaladas también respetan FIFO.
- Después de cada operación se verifica que `tamanio()` coincide con los nodos alcanzables desde `frente` y que `final` es el último nodo, con `siguiente === null`.

Resultado: 81 verificaciones aprobadas, 0 fallidas.

### Comparación: `Cola` vs. arreglo con `push` / `shift`

Script: `pruebas/rendimiento-cola.js`. Encola N turnos y luego los desencola todos, midiendo cada fase con `console.time`. Los turnos se crean antes de medir para que solo se cuente el trabajo de la estructura.

```bash
node pruebas/rendimiento-cola.js            # 100.000 turnos
node pruebas/rendimiento-cola.js 50000      # otra cantidad
```

#### Medición con 100.000 turnos

Node.js v24.19.0, Windows 11. Tres ejecuciones:

| Ejecución | Cola: encolar | Cola: desencolar | Arreglo: push | Arreglo: shift |
|:---------:|--------------:|-----------------:|--------------:|---------------:|
| 1         | 10,5 ms       | 3,0 ms           | 4,2 ms        | **24.781 ms** (24,8 s) |
| 2         | 10,0 ms       | 2,3 ms           | 2,9 ms        | **24.556 ms** (24,6 s) |
| 3         | 9,1 ms        | 2,1 ms           | 3,1 ms        | **24.530 ms** (24,5 s) |

Atender a los 100.000 turnos con `shift()` tardó unos **24,5 segundos**. Con la `Cola` de nodos tardó unos **2–3 milisegundos**: alrededor de **10.000 veces más rápido**.

Encolar es parecido en ambas (milisegundos). La `Cola` es un poco más lenta que `push` porque crea un objeto `Nodo` por turno, mientras que `push` solo escribe en un espacio del arreglo.

#### ¿Cómo crece el tiempo de `shift`?

| Turnos  | Cola: desencolar | Arreglo: shift |
|--------:|-----------------:|---------------:|
| 10.000  | 1,0 ms           | 6 ms           |
| 25.000  | 1,8 ms           | 1.445 ms       |
| 50.000  | 2,2 ms           | 5.752 ms       |
| 100.000 | 2,3 ms           | 24.556 ms      |

De 25.000 a 50.000 a 100.000 turnos (cada vez el doble), el tiempo de `shift` se multiplica aproximadamente por **4** (1,4 s → 5,8 s → 24,6 s). Ese es el comportamiento de un costo total **cuadrático**, O(n²). La `Cola` apenas cambia: crece de forma **lineal**, O(n) en total.

Con 10.000 turnos `shift` todavía es rápido. V8, el motor de Node, tiene una optimización para arreglos pequeños: en vez de mover los elementos, "recorta" el inicio del arreglo en memoria. En arreglos grandes no puede aplicarla y vuelve a copiar todos los elementos en cada `shift`. Es decir, el O(n) por operación está ahí siempre; la optimización solo lo esconde mientras el arreglo es chico.

### Complejidad de cada operación

| Operación       | `Cola` (nodos) | Arreglo (`push`/`shift`) | Justificación |
|-----------------|:--------------:|:------------------------:|---------------|
| `encolar`       | **O(1)**       | **O(1)** amortizado      | Cola: se engancha después de `final`, sin importar cuántos hay. Arreglo: `push` escribe en la siguiente posición libre; cuando se llena reserva un bloque más grande y copia todo (O(n)), pero eso pasa cada vez menos seguido, así que en promedio es O(1). |
| `desencolar`    | **O(1)**       | **O(n)**                 | Cola: `frente = frente.siguiente`, nadie más se mueve. Arreglo: `shift` saca el elemento 0 y debe correr **todos** los demás una posición (`arr[0] = arr[1]`, `arr[1] = arr[2]`, …) para que el nuevo primero quede en el índice 0. |
| `verFrente`     | O(1)           | O(1)                     | `frente.dato` / `arr[0]`. |
| `tamanio`       | O(1)           | O(1)                     | Contador / `arr.length`. |
| `estaVacia`     | O(1)           | O(1)                     | Compara con 0. |
| Atender a n turnos | O(n)        | O(n²)                    | Cola: n × O(1). Arreglo: (n−1) + (n−2) + … + 1 ≈ n²/2 movimientos. |
| Memoria por turno | dato + referencia `siguiente` | solo el dato | La cola paga un objeto extra por turno. |

### Explicación de la diferencia

La diferencia está en **cómo se sabe quién es el primero**:

- En el **arreglo**, el primero es *siempre* quien está en la posición 0. Cuando sale, alguien tiene que ocupar esa posición, así que todos avanzan un lugar. Es como una fila en la que, cada vez que atienden a alguien, las 99.999 personas restantes dan un paso adelante.
- En la **cola de nodos** no hay posiciones. El primero es *a quien apunta `frente`*. Cuando sale, solo se mueve la flecha `frente` al siguiente; nadie más se entera. Es como si la recepcionista simplemente pasara el dedo al siguiente nombre de la lista.

Con pocos pacientes no se nota. Pero el costo de cada `shift` crece con el tamaño de la fila, mientras que el de `desencolar` es siempre el mismo. Por eso, para una estructura FIFO que puede crecer, la cola con referencias a `frente` y `final` es la opción correcta. Era exactamente lo que señalaba el líder técnico: *"cada shift() mueve todos los elementos. Tú ya tienes nodos"*.
