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

---

## Sesión 6: recepción con prioridad

### Contexto y política

La directora definió la política de atención:

1. Las **urgencias** se atienden antes que cualquier **consulta general**.
2. Entre urgencias se respeta el orden de llegada; entre generales, también.
3. Hay **un solo consultorio** y cada atención dura **20 minutos**.
4. Una atención que ya empezó no se interrumpe. Si llega una urgencia mientras se atiende una general, espera a que el consultorio se libere y entonces pasa primera.

Diseño: `Recepcion` tiene **dos instancias de `Cola`**, `urgencias` y `generales`. `llamarSiguiente()` desencola de `urgencias` y solo mira `generales` si la de urgencias está vacía. Las dos operaciones siguen siendo O(1).

```
urgencias:  frente → [Luna] → [Kira] ← final        ┐
                                                    ├─► llamarSiguiente(): primero urgencias
generales:  frente → [Max] → [Simón] → [Nala] ← final ┘
```

### Cálculo manual (antes de programar)

**Horas en minutos.** Para poder restar horas, se expresan en minutos desde la medianoche: `8:05 → 8 × 60 + 5 = 485`.

| Mascota | Tipo     | Llegada | En minutos |
|---------|----------|:-------:|:----------:|
| Toby    | General  | 8:00    | 480        |
| Max     | General  | 8:05    | 485        |
| Luna    | Urgencia | 8:10    | 490        |
| Simón   | General  | 8:20    | 500        |
| Kira    | Urgencia | 8:25    | 505        |
| Nala    | General  | 8:40    | 520        |
| Rocky   | Urgencia | 9:00    | 540        |

**Regla de empate:** si alguien llega en el mismo minuto en que se libera el consultorio, se considera que ya llegó: primero se registra su llegada y después se llama al siguiente. Pasa dos veces esta mañana: Simón a las 8:20 y Rocky a las 9:00.

**Traza.** En cada momento en que el consultorio queda libre: quién ya llegó y está esperando, y a quién se llama.

| Reloj | Evento | Urgencias esperando | Generales esperando | Se llama a | Atención |
|:-----:|--------|---------------------|---------------------|:----------:|:--------:|
| 8:00 | Llega Toby; consultorio libre | — | Toby | **Toby** (única en espera) | 8:00–8:20 |
| 8:05 | Llega Max (consultorio ocupado) | — | Max | — | — |
| 8:10 | Llega Luna (consultorio ocupado) | Luna | Max | — | — |
| 8:20 | Llega Simón **y** se libera el consultorio | Luna | Max, Simón | **Luna** (urgencia) | 8:20–8:40 |
| 8:25 | Llega Kira (consultorio ocupado) | Kira | Max, Simón | — | — |
| 8:40 | Llega Nala **y** se libera el consultorio | Kira | Max, Simón, Nala | **Kira** (urgencia) | 8:40–9:00 |
| 9:00 | Llega Rocky **y** se libera el consultorio | Rocky | Max, Simón, Nala | **Rocky** (urgencia) | 9:00–9:20 |
| 9:20 | Se libera el consultorio | — | Max, Simón, Nala | **Max** (primera general en llegar) | 9:20–9:40 |
| 9:40 | Se libera el consultorio | — | Simón, Nala | **Simón** | 9:40–10:00 |
| 10:00 | Se libera el consultorio | — | Nala | **Nala** | 10:00–10:20 |

Detalles a tener en cuenta:

- A las 8:00 **Toby se atiende aunque es general**: es el único que ha llegado. La prioridad solo decide entre quienes **ya están esperando**.
- A las 8:20, Max lleva 15 minutos esperando, pero Luna es urgencia y pasa antes.
- A las 9:00, Rocky llega exactamente cuando se libera el consultorio. Por la regla de empate ya está en la cola de urgencias y entra sin esperar.

**Resultado manual:**

| # | Mascota | Tipo     | Llegada | Atención | Espera (min) |
|:-:|---------|----------|:-------:|:--------:|:------------:|
| 1 | Toby    | General  | 8:00    | 8:00     | 0            |
| 2 | Luna    | Urgencia | 8:10    | 8:20     | 10           |
| 3 | Kira    | Urgencia | 8:25    | 8:40     | 15           |
| 4 | Rocky   | Urgencia | 9:00    | 9:00     | 0            |
| 5 | Max     | General  | 8:05    | 9:20     | 75           |
| 6 | Simón   | General  | 8:20    | 9:40     | 80           |
| 7 | Nala    | General  | 8:40    | 10:00    | 80           |

Espera = hora de atención − hora de llegada (en minutos).

- **Promedio urgencias:** (10 + 15 + 0) / 3 = 25 / 3 ≈ **8,33 min**
- **Promedio generales:** (0 + 75 + 80 + 80) / 4 = 235 / 4 = **58,75 min**
- El consultorio termina a las **10:20**.

### Simulación por eventos (`src/simulacion.js`)

La simulación no avanza minuto a minuto. Solo importan dos tipos de evento: **llega una mascota** y **el consultorio queda libre**. El reloj salta de un evento al siguiente.

Las llegadas pendientes también se guardan en una `Cola` ordenada por hora (son FIFO en el tiempo). En cada paso:

1. **Registrar llegadas**: se desencolan de `pendientes` todas las que tienen `llegada <= reloj` y se pasan a `recepcion.registrarLlegada`.
2. **Atender**: si el consultorio está libre y hay alguien esperando, `recepcion.llamarSiguiente()`; se guardan su inicio, su fin (inicio + 20) y su espera (inicio − llegada).
3. **Avanzar el reloj**: si hay gente esperando, al momento en que se libera el consultorio; si no, a la próxima llegada.

El ciclo termina cuando no quedan llegadas pendientes ni nadie esperando. Los promedios se calculan con **acumuladores** por tipo (`suma` y `cantidad`) y al final `suma / cantidad`.

```bash
node src/simulacion.js
```

### Comparación: programa vs. cálculo manual

Salida del programa:

```
  #  Mascota  Tipo      Motivo                     Llegada  Atención  Espera
------------------------------------------------------------------------------
  1  Toby     General   Control de vacunas            8:00      8:00    0 min
  2  Luna     Urgencia  Intoxicación                  8:10      8:20   10 min
  3  Kira     Urgencia  Herida en pata                8:25      8:40   15 min
  4  Rocky    Urgencia  Dificultad para respirar      9:00      9:00    0 min
  5  Max      General   Revisión de piel              8:05      9:20   75 min
  6  Simón    General   Corte de uñas                 8:20      9:40   80 min
  7  Nala     General   Desparasitación               8:40     10:00   80 min
------------------------------------------------------------------------------
  Espera promedio urgencias: 8.33 min (25 min / 3 mascotas)
  Espera promedio generales: 58.75 min (235 min / 4 mascotas)
  El consultorio termina a las 10:20
```

**Coincide** con el cálculo manual en el orden, las horas de atención, las esperas y los dos promedios. `pruebas/recepcion.js` lo verifica automáticamente, comparando cada fila con la traza manual.

### Caso límite analizado: el orden entre "registrar" y "llamar"

En la traza manual, el resultado dependía de la regla de empate (Simón a las 8:20 y Rocky a las 9:00). Para comprobar que el programa la respeta por la razón correcta, ejecuté una versión con los pasos 1 y 2 **invertidos**: primero llamar al siguiente y después registrar las llegadas.

- **Síntoma:** el orden cambia a Toby → Luna → **Max** → Kira → Rocky → Simón → Nala. Max (general) se atiende a las 8:40 aunque Kira (urgencia) había llegado a las 8:25. La espera promedio de urgencias sube a **21,67 min** (Kira 35, Rocky 20).
- **Hipótesis:** si se llama antes de registrar, en el instante en que se libera el consultorio las colas todavía no tienen a quienes llegaron desde el último evento. A las 8:40 la cola de urgencias estaba vacía porque Kira no se había registrado; entonces se tomó la siguiente general. Es la versión en código de "la recepcionista llama al siguiente sin mirar quién acaba de entrar".
- **Corrección:** el orden correcto es **registrar todas las llegadas con `llegada <= reloj` y recién después llamar**. Así quedó `src/simulacion.js`. El `<=` (y no `<`) es lo que hace que una llegada en el mismo minuto, como Rocky a las 9:00, cuente como presente. Una prueba dedicada en `pruebas/recepcion.js` lo cubre ("una urgencia llega justo cuando se libera el consultorio").

### Pruebas (`pruebas/recepcion.js`)

- `Recepcion`: vacía devuelve `null`; las urgencias salen antes que las generales; FIFO dentro de cada tipo; una urgencia que llega tarde pasa adelante de las generales que esperan; un tipo desconocido lanza un error.
- Simulación del sábado: cada fila coincide con la traza manual y los promedios son 25/3 y 58,75.
- Criterios de la política, verificados sobre el resultado:
  - Ninguna mascota se atiende antes de su llegada.
  - Ninguna general se atiende mientras haya una urgencia que ya llegó y no ha sido atendida.
  - Dentro de cada tipo se respeta el orden de llegada.
  - Nunca hay dos atenciones a la vez.
- Casos límite: empate llegada/consultorio libre, consultorio inactivo (el reloj salta a la próxima llegada) y una mañana sin llegadas.

Resultado: 31 verificaciones aprobadas, 0 fallidas.

### Observación sobre la política

La prioridad estricta funciona como se pidió: ninguna urgencia esperó más de 15 minutos. El costo lo pagan las generales: Max esperó 75 minutos aunque fue el segundo en llegar. Si llegaran urgencias de forma continua, una consulta general podría no atenderse nunca (**inanición**). Si eso llegara a pasar, una mejora posible sería subir de prioridad a una general cuando su espera supere cierto límite.

### Complejidad

| Operación                         | Complejidad | Por qué |
|-----------------------------------|:-----------:|---------|
| `registrarLlegada(turno)`         | O(1)        | Un `encolar` en la cola de su tipo. |
| `llamarSiguiente()`               | O(1)        | A lo sumo dos `estaVacia` y un `desencolar`. |
| `verSiguiente()`, `hayEsperando()`, `cantidadEsperando()` | O(1) | Leen el frente o los contadores de las colas. |
| `simular(llegadas)`               | O(n log n)  | Ordenar las llegadas es O(n log n); después cada mascota se encola, se registra y se atiende una sola vez (O(1) cada operación) y el reloj salta solo entre eventos. Si las llegadas ya vienen ordenadas, el trabajo de la simulación es O(n). |

---

## Sesión 7: deshacer y rehacer con dos pilas

### Contexto

La recepcionista registra y elimina atenciones todo el día y a veces se equivoca. Pide:

- **Deshacer**: revertir la última acción.
- **Rehacer**: volver a aplicar lo que deshizo, por si deshizo de más.
- La regla de cualquier editor: si después de deshacer se hace una **acción nueva**, ya no se puede rehacer lo anterior.

"Revertir **la última** acción" es exactamente el principio **LIFO** (*last in, first out*): la estructura es una **pila**.

### La pila (`src/Pila.js`)

```
apilar(C)          desapilar() → C
  tope               tope
   │                  │
   ▼                  ▼
 [C | •] ──► [B | •] ──► [A | null]       [B | •] ──► [A | null]
```

Todo ocurre en un solo extremo, el **tope**:

| Método        | Complejidad | Cómo |
|---------------|:-----------:|------|
| `apilar(dato)`| O(1)        | `nuevo.siguiente = tope; tope = nuevo` |
| `desapilar()` | O(1)        | `tope = tope.siguiente`; pila vacía → `null` |
| `verTope()`   | O(1)        | `tope.dato`; pila vacía → `null` |
| `estaVacia()` | O(1)        | `cantidad === 0` |
| `tamanio()`   | O(1)        | devuelve el contador |
| `vaciar()`    | O(1)        | `tope = null; cantidad = 0` (los nodos quedan para el recolector de basura) |
| `aArreglo()`  | O(n)        | solo para mostrar la traza y probar; no es parte de la pila |

### Decisión: nodos o arreglo

Las dos opciones dan O(1) para las operaciones de una pila, porque `push` y `pop` trabajan en el **final** del arreglo y no mueven a nadie (a diferencia de `shift`, sesión 5).

| Criterio                  | Con nodos                   | Con arreglo (`push`/`pop`)      |
|---------------------------|-----------------------------|---------------------------------|
| `apilar`                  | O(1) siempre                | O(1) **amortizado**: cuando se llena, reserva un bloque más grande y copia todo (O(n) esa vez) |
| `desapilar`               | O(1)                        | O(1)                            |
| Memoria por elemento      | dato + referencia `siguiente` | solo el dato                  |
| Reutiliza lo construido   | sí, `Nodo`                  | no                              |

**Decisión: nodos.** Garantizan O(1) en *cada* operación, no solo en promedio. Además, la pila queda construida igual que `ListaEnlazada` y `Cola` sobre la misma clase `Nodo`, y el proyecto mantiene un solo modelo: una pila es una lista en la que solo se toca la cabeza. El costo extra en memoria (un objeto por acción) no importa: la recepcionista hace decenas o cientos de acciones por día, no millones. Con un arreglo también habría funcionado bien.

### El editor (`src/Editor.js`)

El `Editor` **envuelve** al `RegistroClinico` (composición). Las modificaciones pasan por el editor, que las aplica al registro y las anota:

```
           agregar / eliminar
usuario ─────────────────────► Editor ──► RegistroClinico ──► ListaEnlazada (por mascota)
                                  │
                    ┌─────────────┴─────────────┐
               pilaDeshacer                 pilaRehacer
```

#### Acciones reversibles

Cada acción es un objeto que describe **qué se hizo** y guarda lo necesario para **revertirlo**:

| Acción      | Objeto guardado                                   | Aplicar (y rehacer)                 | Revertir (deshacer) |
|-------------|---------------------------------------------------|-------------------------------------|---------------------|
| `agregar`   | `{ tipo, mascota, atencion, creoHistorial }`      | `registrarAtencion` (al final)      | Eliminar esa misma atención. Si la acción había creado el historial de la mascota, también se quita el historial vacío. |
| `eliminar`  | `{ tipo, mascota, atencion, anterior }`           | Eliminar esa misma atención         | Volver a insertarla **en su posición original**: `agregarAlInicio` si `anterior` es `null` (era la cabeza), o `insertarDespuesDe(anterior)` si no. |

Detalles de diseño:

- **Identidad por referencia.** Para deshacer hay que quitar o reinsertar *exactamente* esa atención, no "cualquiera con la misma fecha". Por eso las condiciones son `a => a === atencion`. `agregar` guarda una **copia** del objeto recibido, para que cada atención registrada sea un objeto único aunque se cargue dos veces el mismo dato.
- **Posición original.** Deshacer una eliminación no puede simplemente agregar al final: el historial quedaría en otro orden. Por eso `eliminar` recorre con **anterior/actual** (como en la sesión 3) y guarda qué atención estaba justo antes. Al deshacer se reutilizan `agregarAlInicio` e `insertarDespuesDe` de `ListaEnlazada`, que ya mantienen bien la cabeza y la cola.
- **Eliminar algo que no existe no es una acción.** No cambia nada, así que no se apila y no vacía la pila de rehacer. Devuelve `null`.

#### Reglas de las dos pilas

```
acción nueva:  aplicar  → apilar en DESHACER → vaciar REHACER
deshacer():    desapilar de DESHACER → revertir → apilar en REHACER
rehacer():     desapilar de REHACER  → aplicar  → apilar en DESHACER
```

Si la pila de la que se desapila está vacía, `desapilar()` devuelve `null` y `deshacer()`/`rehacer()` devuelven `null` sin hacer nada ni lanzar errores.

**¿Por qué una acción nueva vacía rehacer?** Las acciones en rehacer fueron registradas sobre un estado del historial que ya no existe. Por ejemplo, "eliminar A, cuyo anterior era X" supone que X sigue ahí y que A está en su lugar. Si después se hizo otra cosa, aplicarlas podría dar un resultado sin sentido. Al vaciar rehacer, cada acción que se rehace se aplica siempre sobre el mismo estado en el que se hizo originalmente.

### Traza de la secuencia

Atenciones de Lola: **A** = 02/02 Vacunación anual, **B** = 15/03 Control de peso, **C** = 20/05 Limpieza dental. Las pilas se escriben **de tope a base** (el primer elemento es el tope).

| Paso | Operación    | Qué pasa | Historial de Lola | Pila deshacer (tope → base) | Pila rehacer (tope → base) |
|:----:|--------------|----------|-------------------|-----------------------------|----------------------------|
| 0    | —            | Estado inicial | (sin historial) | [] | [] |
| 1    | agregar A    | Se agrega A; se apila la acción; rehacer se vacía (ya estaba vacía) | [A] | [agregar A] | [] |
| 2    | agregar B    | Se agrega B al final | [A, B] | [agregar B, agregar A] | [] |
| 3    | eliminar A   | Se elimina A (era la cabeza: `anterior = null`) | [B] | [eliminar A, agregar B, agregar A] | [] |
| 4    | deshacer     | Tope de deshacer = "eliminar A". Se revierte: A vuelve **al inicio**. La acción pasa a rehacer | [A, B] | [agregar B, agregar A] | [eliminar A] |
| 5    | deshacer     | Tope = "agregar B". Se revierte: se quita B. Pasa a rehacer, **encima** de "eliminar A" | [A] | [agregar A] | [agregar B, eliminar A] |
| 6    | rehacer      | Tope de rehacer = "agregar B". Se vuelve a aplicar: B al final. Vuelve a deshacer | [A, B] | [agregar B, agregar A] | [eliminar A] |
| 7    | agregar C    | **Acción nueva**: se agrega C, se apila, y **rehacer se vacía** ("eliminar A" se pierde) | [A, B, C] | [agregar C, agregar B, agregar A] | [] |
| 8    | rehacer      | Rehacer está vacía: `desapilar()` → `null`. **No hace nada** | [A, B, C] | [agregar C, agregar B, agregar A] | [] |

Lo que muestra la traza:

- **LIFO en acción.** En los pasos 4 y 5 se deshace en orden inverso: primero "eliminar A" (la más reciente) y después "agregar B".
- **Simetría.** Después de deshacer y rehacer (pasos 5 → 6), el historial y las pilas vuelven exactamente a como estaban en el paso 4.
- **Paso 4.** A vuelve al **inicio**, no al final: el historial queda [A, B] y no [B, A]. Es gracias a que la acción guardó `anterior = null`.
- **Paso 8.** El último "rehacer" no hace nada porque la acción nueva del paso 7 vació la pila de rehacer. Si no existiera esa regla, rehacer "eliminar A" habría borrado A de un historial [A, B, C] que la recepcionista ya había seguido editando.

Salida de `node pruebas/editor.js` (coincide con la tabla):

```
  Paso           Historial   Pila deshacer                            Pila rehacer
  1. agregar A   [A]         [agregar A]                              []
  2. agregar B   [A, B]      [agregar B, agregar A]                   []
  3. eliminar A  [B]         [eliminar A, agregar B, agregar A]       []
  4. deshacer    [A, B]      [agregar B, agregar A]                   [eliminar A]
  5. deshacer    [A]         [agregar A]                              [agregar B, eliminar A]
  6. rehacer     [A, B]      [agregar B, agregar A]                   [eliminar A]
  7. agregar C   [A, B, C]   [agregar C, agregar B, agregar A]        []
  8. rehacer     [A, B, C]   [agregar C, agregar B, agregar A]        []
```

### Pruebas

- `pruebas/pila.js` (39 verificaciones): pila vacía (`desapilar` y `verTope` devuelven `null`), orden LIFO, operaciones intercaladas, `vaciar()`. Después de cada paso se comprueba que `tamanio()` coincide con los nodos alcanzables desde el tope.
- `pruebas/editor.js` (56 verificaciones):
  - Los ocho pasos de la secuencia: en cada uno se verifican el historial, las dos pilas, y la cabeza, la cola y el tamaño de la lista. También que cada deshacer o rehacer actúa sobre la acción correcta y que el paso 8 devuelve `null`.
  - Deshacer y rehacer con las pilas vacías no lanzan errores.
  - Deshacer de más: deshacer "agregar A" también quita el historial que esa acción había creado.
  - Deshacer una eliminación **en medio** devuelve la atención entre sus vecinos, y deshacer la eliminación de la cola deja la cola bien actualizada.
  - Eliminar algo que no existe no apila nada y no vacía rehacer.
  - Con varias mascotas, cada acción se deshace en el historial correcto.
  - El editor guarda copias de las atenciones.

### Complejidad del editor

n = atenciones en el historial de la mascota afectada.

| Operación        | Complejidad | Por qué |
|------------------|:-----------:|---------|
| `agregar`        | O(1)        | `registrarAtencion` (cola de la lista) + `apilar` + `vaciar`. |
| `eliminar`       | O(n)        | Hay que encontrar el nodo (recorrido anterior/actual). |
| `deshacer` de un agregar  | O(n) | Quitar la atención: está al final y, en una lista simple, llegar al penúltimo nodo requiere recorrer (sesión 3). |
| `deshacer` de un eliminar | O(1) si era la cabeza; O(n) si no | `agregarAlInicio`, o `insertarDespuesDe`, que busca al anterior. |
| `rehacer` de un agregar   | O(1) | `agregarAlFinal`. |
| `rehacer` de un eliminar  | O(n) | `eliminar` por referencia. |

Las operaciones sobre las **pilas** son siempre O(1). Lo que cuesta O(n) es tocar la **lista enlazada**, no las pilas.

---

## Sesión 8: Patitas v0.2 — la mañana completa

### Contexto

Antes de aprobar el paso a producción, la directora quiere ver todo funcionando junto: llegan mascotas, se atienden con la política de urgencias, cada atención queda en su historial y la recepcionista corrige un error con deshacer.

### Cómo se conectan las piezas

```
 llegadasDelSabado
        │  (ordenadas por hora)
        ▼
 Cola "pendientes" ──► Recepcion ──────────────► consultorio (1, 20 min)
  (eventos futuros)    ├─ Cola urgencias  ┐             │
                       └─ Cola generales  ┘ llamarSiguiente()
                                                         │ termina la atención
                                                         ▼
                                    Editor ── agregar(mascota, atención)
                                    ├─ Pila deshacer          │
                                    └─ Pila rehacer           ▼
                                                     RegistroClinico (Map)
                                                     └─ "Toby" → ListaEnlazada → Nodo → Nodo …
```

1. Las llegadas del día se ordenan y se encolan en una `Cola` de **pendientes**.
2. La simulación por eventos (sesión 6) mueve cada llegada a la `Recepcion` en su minuto. Las urgencias van a una cola y las generales a otra.
3. Cuando el consultorio se libera, `llamarSiguiente()` elige: urgencias primero y FIFO dentro de cada tipo.
4. **Cuando una atención termina**, se registra en el historial de la mascota **a través del `Editor`**, nunca directamente en el registro. Así queda en la pila de deshacer y se puede corregir.
5. El `RegistroClinico` arranca con los historiales que ya existían (sesión 4). Por eso a Toby se le agrega la atención del sábado al final de sus tres atenciones previas.

### Cambios en `src/simulacion.js`

- `simular()` acepta tres funciones opcionales que la simulación llama en momentos clave:
  - `alEvento(minuto, texto)`: cada llegada, inicio y fin de atención, para la bitácora de eventos.
  - `alTerminar(atencion)`: cuando termina una atención. Aquí se registra en el historial.
  - `alFinal(recepcion, minuto)`: al cerrar la mañana.

  Con esto la simulación no sabe nada del editor ni del registro, y las pruebas de la sesión 6 siguen funcionando sin cambios.
- `simularMananaCompleta()` arma el registro, el editor y la recepción y los conecta con esas tres funciones.
- **Corrección del reloj.** En la versión de la sesión 6, cuando había gente esperando, el reloj saltaba directamente al momento en que se liberaba el consultorio. Las llegadas intermedias (Max 8:05, Luna 8:10) se registraban recién a las 8:20. El **resultado** era correcto, porque se registraban antes de llamar al siguiente. Pero al imprimir la bitácora de eventos aparecían desordenadas: "8:20 termina Toby" salía antes que "8:05 llega Max". Ahora el reloj avanza al **evento más cercano**, sea la próxima llegada o el fin de la atención en curso, y cada llegada se registra en su minuto. Una prueba verifica que la bitácora de eventos sale en orden cronológico.

### El error de la recepcionista

**Escenario:** a las 9:00 termina la atención de **Kira** (herida en pata), pero la recepcionista la registra por equivocación en el historial de **Luna**, que acababa de salir antes.

**Detección:** después de cada registro, se mira el **tope de la pila de deshacer** (`verTope()`, sin sacarlo) y se compara su mascota con la que acaba de salir del consultorio. Si no coinciden, hubo un error.

**Corrección:**

```
9:00  Termina la atención de Kira
      └─ Se registra en el historial de Luna                     ← error
      ⚠ Error detectado: la atención de Kira quedó en el historial de Luna
      ↶ Deshacer: se quita "Herida en pata" del historial de Luna
      ✓ Se registra correctamente en el historial de Kira
```

Estado de las pilas durante la corrección:

| Momento                        | Historial de Luna (sábado) | Historial de Kira | Pila deshacer (tope → base) | Pila rehacer |
|--------------------------------|----------------------------|-------------------|-----------------------------|--------------|
| Antes (8:40, terminó Luna)     | [Intoxicación]             | —                 | [agregar Luna, agregar Toby] | [] |
| Registro equivocado            | [Intoxicación, **Herida en pata**] | —         | [**agregar Luna (Herida)**, agregar Luna, agregar Toby] | [] |
| `deshacer()`                   | [Intoxicación]             | —                 | [agregar Luna, agregar Toby] | [agregar Luna (Herida)] |
| `agregar('Kira', …)`           | [Intoxicación]             | [Herida en pata]  | [agregar Kira, agregar Luna, agregar Toby] | [] ← la acción nueva vació rehacer |

Al final de la mañana, la pila de deshacer tiene **7 acciones**, una por cada atención bien registrada, y la de rehacer está vacía. El registro equivocado no dejó rastro en ningún historial.

### Validación: llamar al siguiente con la sala vacía

`Recepcion.llamarSiguiente(avisar)` comprueba primero si hay alguien esperando. Si la sala está vacía, devuelve `null` y, si recibió una función `avisar`, le pasa el mensaje *"No hay mascotas en la sala de espera: no hay a quién llamar."*. No lanza ningún error. En la simulación, al cerrar la mañana (10:20) la recepcionista presiona "llamar al siguiente" una vez más:

```
10:20  Se presiona "llamar al siguiente" → No hay mascotas en la sala de espera: no hay a quién llamar.
       (devolvió null; la simulación continúa sin errores)
```

Sin el argumento `avisar`, el método se comporta igual que antes: devuelve `null` en silencio. Las pruebas de la sesión 6 siguen pasando.

### Resultado de la mañana

El reporte de atención coincide con el cálculo manual de la sesión 6: Toby → Luna → Kira → Rocky → Max → Simón → Nala, con una espera promedio de **8,33 min** en urgencias y **58,75 min** en generales. Las siete atenciones quedan en su historial:

| Mascota | Atenciones en el historial | Atención del sábado |
|---------|:--------------------------:|---------------------|
| Toby    | 4 (3 previas + 1)          | 8:00 Control de vacunas |
| Luna    | 1                          | 8:20 Intoxicación |
| Kira    | 1                          | 8:40 Herida en pata (corregida) |
| Rocky   | 1                          | 9:00 Dificultad para respirar |
| Max     | 1                          | 9:20 Revisión de piel |
| Simón   | 1                          | 9:40 Corte de uñas |
| Nala    | 1                          | 10:00 Desparasitación |

### Pruebas (`pruebas/integracion.js`, 31 verificaciones)

- La mañana completa termina sin lanzar errores.
- El orden de atención y los promedios coinciden con la sesión 6.
- Cada una de las siete mascotas tiene **exactamente una** atención del sábado, con el motivo y la espera correctos, y en total hay 7 en todo el registro.
- Se detectó y corrigió un error. Luna no conserva la atención equivocada. Quedan 7 acciones en la pila de deshacer, todas "agregar", y la de rehacer está vacía.
- Los historiales previos no se alteran (Toby conserva sus 3 atenciones anteriores; Lola y Mía no cambian).
- Llamar al siguiente con la sala vacía devuelve `null`, muestra el mensaje y no lanza errores; después de una llegada vuelve a funcionar.
- La bitácora de eventos sale en orden cronológico.
- La mañana sin el error y una mañana sin llegadas también funcionan.

### Tabla de estructuras del motor

n = elementos en la estructura (atenciones de una mascota, turnos en espera o acciones en la pila); m = mascotas en el registro.

| Estructura        | Principio | Base | Uso en Patitas | Operaciones principales y complejidad |
|-------------------|-----------|------|----------------|----------------------------------------|
| `Nodo`            | — (pieza mínima) | `dato` + `siguiente` | Unidad con la que se construyen la lista, la cola y la pila | crear y enlazar: O(1) |
| `ListaEnlazada`   | **Secuencial** (orden de inserción; cabeza → cola) | Nodos, `cabeza`, `cola`, `tamanio` | Historial clínico de cada mascota en orden cronológico | `agregarAlFinal` O(1) · `agregarAlInicio` O(1) · `buscar` O(n) · `insertarDespuesDe` O(n) · `eliminar` O(n) (O(1) si es la cabeza) · `recorrer` / `aArreglo` O(n) · `estaVacia` / `obtenerTamanio` O(1) |
| `RegistroClinico` | Índice por clave (`Map`) de listas secuenciales | `Map<mascota, ListaEnlazada>` | Todos los historiales de la clínica; reporte de costos y vacunaciones | `registrarAtencion` O(1) · `obtenerHistorial` O(1) · `eliminarHistorial` O(1) · `costoTotal` O(n) · `ultimaVacunacion` O(n) · `obtenerMascotas` O(m) |
| `Cola`            | **FIFO** | Nodos, `frente`, `final` | Sala de espera; llegadas pendientes de la simulación | `encolar` O(1) · `desencolar` O(1) · `verFrente` O(1) · `estaVacia` / `tamanio` O(1) |
| `Recepcion`       | **FIFO con prioridad** (dos colas) | `Cola` urgencias + `Cola` generales | Decide a quién se atiende: urgencias primero, orden de llegada dentro de cada tipo | `registrarLlegada` O(1) · `llamarSiguiente` O(1) · `verSiguiente` / `hayEsperando` / `cantidadEsperando` O(1) |
| `Pila`            | **LIFO** | Nodos, `tope` | Acciones para deshacer y rehacer | `apilar` O(1) · `desapilar` O(1) · `verTope` O(1) · `estaVacia` / `tamanio` / `vaciar` O(1) |
| `Editor`          | **LIFO** (dos pilas) sobre listas secuenciales | `RegistroClinico` + `Pila` deshacer + `Pila` rehacer | Toda modificación de historiales; corrección de errores de la recepcionista | `agregar` O(1) · `eliminar` O(n) · `deshacer` / `rehacer`: O(1) en las pilas, más el costo de tocar la lista (hasta O(n)) |
| `simular`         | Simulación por eventos | `Cola` de pendientes + `Recepcion` | Mañana del sábado: orden real, horas y esperas | O(k log k) para k llegadas (por ordenarlas); el resto es O(k) |

**Por qué cada principio:**

- **Secuencial** para el historial, porque importa el orden cronológico completo y se recorre de principio a fin para los reportes.
- **FIFO** para la sala de espera, porque quien llega primero se atiende primero. Con dos colas se agrega la prioridad sin perder el orden dentro de cada tipo.
- **LIFO** para deshacer, porque lo que se revierte primero es lo último que se hizo.
- Las tres se construyeron sobre el mismo `Nodo`. Cambia **por dónde se entra y por dónde se sale**: la lista entra y sale por cualquier punto, la cola entra por un extremo y sale por el otro, y la pila entra y sale por el mismo extremo.

---

## Sesión 9: el catálogo de servicios (recursión)

### Contexto

La directora entregó el catálogo de servicios en JSON. Cada categoría tiene la misma forma:

```js
{ nombre, servicios: [{ nombre, precio }], subcategorias: [ /* categorías con la misma forma */ ] }
```

Es una estructura **recursiva**: una categoría contiene categorías. Algunas ramas tienen tres niveles y otras uno solo, así que no se puede recorrer con un número fijo de ciclos anidados (`for` dentro de `for` dentro de `for`): habría que saber la profundidad de antemano, y cambiaría cada vez que la directora agregue un nivel. La recursión resuelve esto porque cada llamada procesa **un** nivel y delega los de abajo a nuevas llamadas de la misma función.

```
Patitas                                  nivel 1
├── Consultas                            nivel 2   (2 servicios)
│   └── Especializada                    nivel 3   (2 servicios)
├── Cirugías                             nivel 2   (0 servicios)
│   ├── Esterilización                   nivel 3   (2 servicios)
│   └── Limpieza dental                  nivel 3   (1 servicio)
└── Vacunas                              nivel 2   (2 servicios)
```

### Diseño (antes de programar)

Para cada función: **caso base** (cuándo la respuesta sale directo, sin llamarse otra vez), **reducción** (en qué problema más pequeño se convierte) y **combinación** (cómo se arma el resultado con lo que devuelven las llamadas recursivas).

#### `contarServicios(categoria)`

- **Caso base:** una categoría **sin subcategorías** (`subcategorias` vacía). La respuesta es `categoria.servicios.length`. Es implícito: el `for...of` sobre un arreglo vacío no hace ninguna llamada recursiva.
- **Reducción:** cada subcategoría es una categoría más pequeña (un nivel menos de profundidad) y con la misma forma. Se llama `contarServicios(sub)` para cada una.
- **Combinación:** **suma**. Los servicios propios más lo que devolvió cada subcategoría.

```
contarServicios(c) = c.servicios.length + Σ contarServicios(sub)   para cada sub en c.subcategorias
```

#### `listarCatalogo(categoria, nivel)`

- **Caso base:** una categoría sin subcategorías. Se imprime su nombre y sus servicios, y no hay más llamadas (de nuevo, el `for...of` vacío).
- **Reducción:** cada subcategoría se lista con `listarCatalogo(sub, nivel + 1)`. El **nivel crece** al bajar para que la sangría aumente.
- **Combinación:** no se devuelve un valor sino que se **imprime en orden**: primero el nombre de la categoría con sangría `"  ".repeat(nivel)`, luego sus servicios con un nivel más de sangría y su precio, y luego cada subcategoría completa en su turno (recorrido **en preorden**: el padre antes que sus hijos).

```
listarCatalogo(c, n):
    imprimir  "  ".repeat(n) + c.nombre
    para cada servicio s:  imprimir "  ".repeat(n + 1) + s.nombre + s.precio
    para cada sub:         listarCatalogo(sub, n + 1)
```

#### `profundidad(categoria)`

- **Caso base:** una categoría sin subcategorías tiene profundidad **1** (ella misma es un nivel).
- **Reducción:** se calcula `profundidad(sub)` para cada subcategoría.
- **Combinación:** **1 + el máximo** de las profundidades de las subcategorías. Se usa el máximo y no la suma porque la profundidad la decide la rama **más larga**, no el total de ramas.

```
profundidad(c) = 1 + max(profundidad(sub)  para cada sub)     (max de nada = 0  →  hoja = 1)
```

**Predicciones con el catálogo original:**

| Función                      | Resultado esperado | Cálculo |
|------------------------------|:------------------:|---------|
| `contarServicios(catalogo)`  | **9**              | Patitas 0 + Consultas 2 + Especializada 2 + Cirugías 0 + Esterilización 2 + Limpieza dental 1 + Vacunas 2 |
| `profundidad(catalogo)`      | **3**              | Patitas → Consultas → Especializada (o Patitas → Cirugías → Esterilización) |
| Tras agregar "Oftalmología" dentro de "Especializada", con 1 servicio | 10 servicios, profundidad **4** | Se suma 1 servicio y la rama Patitas → Consultas → Especializada → Oftalmología pasa a tener 4 niveles |

### Implementación (`src/catalogo.js`)

El catálogo y las tres funciones están en el mismo archivo. Las tres siguen el mismo patrón: **procesar el nivel actual + `for...of` sobre `subcategorias` con una llamada recursiva**. Ninguna tiene `if` explícito para el caso base: cuando `subcategorias` está vacía, el `for...of` no itera y la función termina sola.

```js
function contarServicios(categoria) {
  let total = categoria.servicios.length;
  for (const sub of categoria.subcategorias) {
    total += contarServicios(sub);
  }
  return total;
}

function listarCatalogo(categoria, nivel = 0, imprimir = console.log) {
  imprimir(`${'  '.repeat(nivel)}${categoria.nombre}`);
  for (const servicio of categoria.servicios) {
    imprimir(`${'  '.repeat(nivel + 1)}- ${servicio.nombre}: ${formatearPrecio(servicio.precio)}`);
  }
  for (const sub of categoria.subcategorias) {
    listarCatalogo(sub, nivel + 1, imprimir);
  }
}

function profundidad(categoria) {
  let mayor = 0;
  for (const sub of categoria.subcategorias) {
    mayor = Math.max(mayor, profundidad(sub));
  }
  return 1 + mayor;
}
```

- La sangría es `'  '.repeat(nivel)`: 2 espacios por nivel. Los servicios llevan un nivel más que su categoría, para que se vea que le pertenecen.
- `listarCatalogo` recibe un tercer parámetro opcional, `imprimir`, que por defecto es `console.log`. Las pruebas lo usan para capturar las líneas y compararlas.
- El único `for` dentro de otro en `listarCatalogo` recorre los **servicios** de una misma categoría, no niveles. Los niveles los recorre **la recursión**, así que no hay ciclos anidados de profundidad fija.

Salida de `node src/catalogo.js`:

```
Patitas
  Consultas
    - Consulta general: $60.000
    - Consulta a domicilio: $90.000
    Especializada
      - Dermatología: $110.000
      - Cardiología: $130.000
  Cirugías
    Esterilización
      - Gata: $280.000
      - Perra: $350.000
    Limpieza dental
      - Con anestesia: $150.000
  Vacunas
    - Rabia: $45.000
    - Triple felina: $85.000

Servicios: 9
Niveles:   3
```

Coincide con las predicciones: **9 servicios** y **3 niveles**.

### Agregar "Oftalmología" sin cambiar el código

En `pruebas/catalogo.js` se agrega dentro de "Especializada" la subcategoría:

```js
{ nombre: 'Oftalmología', servicios: [{ nombre: 'Examen de fondo de ojo', precio: 120000 }], subcategorias: [] }
```

Se hace sobre una **copia** del catálogo (`structuredClone`), para que el catálogo exportado siga siendo el original de la directora y las demás pruebas no dependan del orden en que se ejecutan.

| Función           | Antes | Después | ¿Cambió el código? |
|-------------------|:-----:|:-------:|:------------------:|
| `contarServicios` | 9     | **10**  | No |
| `profundidad`     | 3     | **4**   | No |
| `listarCatalogo`  | 16 líneas | 18 líneas: aparece Oftalmología con 6 espacios (nivel 3) y su servicio con 8 (nivel 4) | No |

```
Patitas
  Consultas
    ...
    Especializada
      - Dermatología: $110.000
      - Cardiología: $130.000
      Oftalmología
        - Examen de fondo de ojo: $120.000
  Cirugías
  ...
```

Esto pasa porque ninguna función **sabe** cuántos niveles hay. Cada llamada solo conoce su categoría y les pide lo mismo a sus subcategorías. Con ciclos anidados escritos a mano (uno por nivel), el cuarto nivel nunca se habría visitado y Oftalmología habría quedado fuera del conteo y del listado.

### Traza de la pila de llamadas: `contarServicios(Cirugías)`

```
Cirugías                (0 servicios propios)
├── Esterilización      (2 servicios, sin subcategorías)
└── Limpieza dental     (1 servicio, sin subcategorías)
```

Cada llamada recursiva **apila** un marco nuevo (con su propia variable `total`). Cuando una llamada termina, su marco **se desapila** y el valor que devuelve se suma al `total` de quien la llamó. Es la misma estructura LIFO de la sesión 7: la última llamada en abrirse es la primera en terminar.

| Paso | Qué ocurre | Pila de llamadas (base → tope) | `total` de cada marco |
|:----:|------------|--------------------------------|-----------------------|
| 1 | Se llama `contarServicios(Cirugías)`. `total = 0` (sin servicios propios). Empieza el `for...of`. | [Cirugías] | Cirugías: 0 |
| 2 | Primera subcategoría: se llama `contarServicios(Esterilización)`. `total = 2`. | [Cirugías, **Esterilización**] | Cirugías: 0 · Esterilización: 2 |
| 3 | Esterilización no tiene subcategorías: el `for...of` no itera (**caso base**). Devuelve **2** y se desapila. | [Cirugías] | Cirugías: 0 + 2 = **2** |
| 4 | Segunda subcategoría: se llama `contarServicios(Limpieza dental)`. `total = 1`. | [Cirugías, **Limpieza dental**] | Cirugías: 2 · Limpieza dental: 1 |
| 5 | Limpieza dental no tiene subcategorías (**caso base**). Devuelve **1** y se desapila. | [Cirugías] | Cirugías: 2 + 1 = **3** |
| 6 | Terminó el `for...of` de Cirugías. Devuelve **3** y se desapila. | [] (vacía) | — |

```
          ┌──────────────────┐                 ┌──────────────────┐
          │ Esterilización   │ → 2             │ Limpieza dental  │ → 1
          │ total = 2        │                 │ total = 1        │
┌─────────┴──────────────────┴─┐     ┌─────────┴──────────────────┴─┐     ┌────────────────────┐
│ Cirugías   total = 0         │ ──► │ Cirugías   total = 2         │ ──► │ Cirugías  total = 3│ → 3
└──────────────────────────────┘     └──────────────────────────────┘     └────────────────────┘
      pasos 1-3                             pasos 4-5                            paso 6
```

- **Profundidad máxima de la pila: 2 marcos.** Coincide con `profundidad(Cirugías) = 2`. En general, la pila de llamadas crece hasta tantos marcos como niveles tenga la rama más profunda.
- **Combinación:** 0 (propios) + 2 (Esterilización) + 1 (Limpieza dental) = **3**.

La traza se generó con `node pruebas/traza-catalogo.js`, una copia de `contarServicios` con mensajes al entrar y salir de cada llamada. Se le puede pasar otra categoría como argumento, por ejemplo `node pruebas/traza-catalogo.js Patitas`.

```
 1. → contarServicios("Cirugías")   propios: 0, subcategorías: 2   pila: [Cirugías]
 2.   → contarServicios("Esterilización")   propios: 2, subcategorías: 0   pila: [Cirugías > Esterilización]
 3.   ← "Esterilización" devuelve 2 (caso base)   pila: [Cirugías]
 4.   → contarServicios("Limpieza dental")   propios: 1, subcategorías: 0   pila: [Cirugías > Limpieza dental]
 5.   ← "Limpieza dental" devuelve 1 (caso base)   pila: [Cirugías]
 6. ← "Cirugías" devuelve 3   pila: [vacía]

Resultado: 3 (contarServicios real: 3)
```

### Complejidad

Con c = número total de categorías, s = número total de servicios y p = profundidad:

| Función           | Tiempo    | Espacio (pila de llamadas) | Por qué |
|-------------------|:---------:|:--------------------------:|---------|
| `contarServicios` | O(c)      | O(p)                       | Cada categoría se visita una vez; `servicios.length` es O(1). |
| `listarCatalogo`  | O(c + s)  | O(p)                       | Cada categoría y cada servicio se imprime una vez. |
| `profundidad`     | O(c)      | O(p)                       | Cada categoría se visita una vez. |

El espacio no depende de cuántas categorías haya en total, sino de **cuán profunda** es la rama más larga: en cada momento solo están abiertas las llamadas del camino desde la raíz hasta la categoría actual.

### Pruebas (`pruebas/catalogo.js`, 21 verificaciones)

- Catálogo original: 9 servicios, 3 niveles, y el listado completo comparado línea por línea (16 líneas con su sangría exacta).
- Cada categoría por separado (Consultas 4 servicios y 2 niveles, Cirugías 3 y 2, Vacunas 2 y 1, etc.).
- `listarCatalogo` con un nivel inicial distinto de 0.
- Casos borde: una categoría vacía (0 servicios, 1 nivel) y una cadena de **6 niveles** con un servicio al fondo. La cadena demuestra que no hay un límite fijo de profundidad.
- Oftalmología: 10 servicios, 4 niveles, ubicación y sangría correctas en el listado, y el catálogo original sin cambios.
