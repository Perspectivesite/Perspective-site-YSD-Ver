# Formato del guion

Cada archivo `NN-nombre.md` de esta carpeta se compila con `python3 tools/guion_a_js.py`. El compilador revisa que todo exista y que no aparezca contenido prohibido. **Tú (diseñador) solo editas el texto de las líneas. No toques las líneas que empiezan con `@`, los nombres de nodo ni las flechas `->`.**

## Sintaxis

Un archivo es una lista de **nodos**. Cada nodo empieza con `## id` (minúsculas, números y guion bajo) y termina donde empieza el siguiente. Lo que esté antes del primer `##` se ignora (úsalo para notas). Las líneas que empiezan con `//` también se ignoran.

| Línea | Qué es |
| --- | --- |
| `MC: texto` | Diálogo. El nombre va antes de los dos puntos. |
| `Mamá(preocupada): texto` | Diálogo con expresión del retrato entre paréntesis. Expresiones: `neutro`, `cansado`, `triste`, `forzada` (MC, sonrisa forzada), `escuchado`, `esperanzado`, `ansioso`, `preocupado`, `sonrie`, `amable`, `serio`. Si no pones nada, usa `neutro`. |
| `> texto` | Narración o descripción de escena. |
| `- Texto -> nodo {efectos} ?condición` | Opción. Varias líneas `- ` seguidas forman una elección. `->` lleva a otro nodo. `-> .` sigue con lo que viene después en el mismo nodo. `{efectos}` y `?condición` son opcionales. |
| `@comando argumentos` | Instrucción para el motor. |
| `// texto` | Comentario. |

Hablantes permitidos: `MC`, `Mamá`, `Papá`, `Iker`, `Maestra`, `Orientadora`, `Psicóloga`, `Tía`, `Primo`, `Narración`, `Alguien`, `Todos`, `Compañero`, `Compañera`, `Compañeros`, `Amigos`, `Voz`, `Pensamiento`.

Un nodo que termina sin salto **termina la escena y devuelve el control al jugador** (vuelve a caminar). Eso es lo normal.

Frases de **una sola idea**, de unas 20 palabras como máximo por línea de diálogo. Cada línea se muestra en una caja, así que mejor varias líneas cortas que una larga. Español de México, como habla un chavo de 16 años, igual que las muestras del documento original. Nada de sermón.

## Efectos `{...}`

Se escriben `clave:+1`, `clave:-1` (suman o restan) o `clave=0` (fija un valor). Varios van separados por comas: `{carga:+1, estamina:-1}`.

| Clave | Para qué sirve |
| --- | --- |
| `evita`, `casa`, `disimula`, `minimo` | Contadores ocultos de la calibración (solo en `cal1` a `cal7`). |
| `sost` | Marca la opción que **sostiene** en un momento (`rX_m1` a `rX_m3` y los eventos de recaída). **Si ninguna opción con `sost` se elige, cuenta como fallo y el motor sube la carga solo.** |
| `estamina` | Cambia la estamina (0 a 6). El motor ya cobra 1 por pedir ayuda y por responder mensajes; no lo repitas. |
| `carga` | Carga oculta (0 a 10). Úsala para acciones forzadas (hoja escondida, chiste forzado). El motor sube sola la carga por un momento fallado y por cada evento secreto. |
| `apoyo` | **No lo uses.** El motor lo suma según el resultado de pedir ayuda. |
| `ocultar`, `noche`, `comida`, `silencio` | Banderas de los eventos secretos. Úsalas solo donde se indica. |
| `nota` | `nota=1` guarda la nota de la ruta 1 como objeto. |

## Comandos `@`

| Comando | Qué hace |
| --- | --- |
| `@ir nodo` | Salta a otro nodo. |
| `@si condición -> nodo` | Salta si la condición se cumple. |
| `@set clave=valor` | Fija una variable. |
| `@calcular_ruta` | Solo en `cal7`: decide la ruta con los contadores. |
| `@ir_ruta sufijo` | Salta a `r<ruta>_sufijo` (ruta 1 a 4). Ejemplo: `@ir_ruta intro`. |
| `@musica nombre` / `@sfx nombre` | Cambia la música o suena un efecto. Solo para los momentos importantes. |
| `@fade negro` / `@espera 800` | Fundido a negro, pausa en milisegundos. |
| `@rotulo Septiembre. Lunes.` | Rótulo grande en pantalla. |
| `@logro id` | Desbloquea un logro. |
| `@emote quien tipo` | Globo de emoción sobre la cabeza de `quien` (`mc`, `iker`, `mama`, `papa`, `tia`, `maestra`, `orientadora`, `psicologa`, `grupo`) durante ~1.5 s, sin detener el diálogo. `tipo`: `exclamacion`, `interrogacion`, `enojo`, `gota`, `idea`, `puntos`, `corazon`, `zzz`, `musica`, `brillo`. **Solo en escenas ligeras**: el compilador solo lo acepta en `com_inicio`, `cal*`, `rX_intro` y `rX_dN`; en ayudas, secretos, recaídas, finales y momentos de sostener da error. El juego tampoco lo muestra si la carga es alta o si el jugador lo apagó en Opciones. |
| `@final tipo` | Cierra la partida con un final: `falso`, `recaida`, `bueno`, `abierto` o `secreto`. |

**Condiciones** (en `?`, `@si` y `@set`): variables `ruta` (1 a 4), `dia` (1 a 5), `estamina`, `carga`, `apoyo`, `recaidas`, `sostenidos`, `clima` (`'soleado'`, `'nublado'`, `'lluvia'`), `nota` (0 o 1). Ejemplo: `?carga>=5`, `@si nota==1 -> r1_fin_bueno_nota`.

## Mensajes del celular

Un nodo `msg_R_dD_x` (R = ruta 1 a 4, D = día 1 a 5, x = letra) es un mensaje. Va en el celular de MC al empezar ese día de ese camino. Ejemplo:

```
## msg_1_d1_a
@de Iker
@msg ¿vienes a hacer tarea?
@confianza
- Sí, ahorita voy -> . {apoyo:+0}
- Ahorita no puedo -> .
```

- `@de` nombre del contacto. `@msg` texto del mensaje, o `@inv` si es una invitación.
- `@comida` marca una invitación con comida: si MC la rechaza, el motor sube la bandera `comida`.
- `@confianza` marca el mensaje de la persona de confianza de la ruta: responderlo cuenta como un intento de pedir ayuda.
- `@ultimo` marca el último mensaje que llega aunque ya no lleguen más (el «¿sigues ahí?»).
- Las opciones son las respuestas posibles. Cada una usa `-> .` (el mensaje no abre otra escena).

## Nodos que debe tener cada ruta

La ruta es 1 = Escuela, 2 = Casa y notas, 3 = Chistes, 4 = Mínimo. Para la ruta `R`:

| Nodo | Cuándo |
| --- | --- |
| `rR_intro` | Justo al decidirse la ruta, tras la calibración. Cambia el tono. Muy corto. |
| `rR_m1`, `rR_m2`, `rR_m3` | Los 3 momentos de sostenerte del Acto 1. Una opción lleva `{sost:1}`. |
| `rR_acto2` | Transición breve al Acto 2 («pasan los días»). |
| `rR_d1` … `rR_d5` | Escena corta al despertar cada uno de los 5 días del Acto 2. 2 a 5 líneas. |
| `rR_recaida_a` | La primera recaída de la ruta, el día 2. Una opción con `{sost:1}`. |
| `rR_grieta` | La grieta grande del día 4: lo peor de la ruta, todavía cotidiano. Una opción con `{sost:1}`. Si no se sostiene, pesa el doble. |
| `rR_recaida_d3` | La recaída del último día (día 5). Pequeña y cotidiana. Una opción con `{sost:1}`; si no se sostiene, es el final de recaída. |
| `sueno_1_R`, `sueno_2_R`, `sueno_3_R` | Los sueños de las noches 2, 3 y 4: lo que pasa al llegar a la meta del sueño. 4 a 7 líneas, serias. Después del segundo llega `rec_funeral`. En el tercero, la voz del abuelo hace la pregunta que nadie le hace a MC. |
| `rR_hb_<npc>` | Conversación libre con cada persona de la ruta (ver tabla). 3 a 8 líneas. Tono de la ruta. |
| `rR_ay_<npc>_<resultado>` | Lo que pasa cuando MC pide ayuda a esa persona (ver tabla). 4 a 10 líneas. |
| `rR_fin_falso` | Final falso (cierre y desgaste). Silencio. Máximo 4 líneas. |
| `rR_fin_recaida` | Final de recaída (no sostuviste el evento del día 3). Máximo 4 líneas. |
| `rR_fin_bueno` | Final bueno: estabilización, no cura. 5 a 10 líneas. |
| `rR_fin_abierto` | El día 3 pasa sin pedir suficiente ayuda y sin recaer. Ni bueno ni malo: queda abierto y se regresa al guardado. Máximo 5 líneas. Si `nota==1`, en la ruta 1 puede apoyarse en la nota. |
| `rR_fin_secreto` | Escena secreta de contarlo. Atardecer en el patio. 8 a 14 líneas. Nadie arregla nada, todos escuchan. Se gana sin recaer, con apoyo y habiéndote acercado a todas las personas de la ruta. |

Personas y resultados de ayuda por ruta (así se llaman los nodos):

| Ruta | Persona (`<npc>`) | Resultado |
| --- | --- | --- |
| 1 | `orientadora` | `funciona` |
| 1 | `iker` | `medias` (ayuda a medias, porque teme ser el siguiente) |
| 1 | `mama` | `bloquea` («ignóralos»: no alcanza) |
| 1 | `grupo` (compañeros del salón) | `bloquea` |
| 2 | `orientadora` | `funciona` |
| 2 | `maestra` | `funciona` |
| 2 | `tia` | `medias` |
| 2 | `mama` | `bloquea` |
| 2 | `papa` | `bloquea` |
| 3 | `iker` | `bloquea` (primer intento: MC lo dice en broma y no se entiende) y `funciona` (segundo intento, en serio) |
| 3 | `psicologa` | `funciona` |
| 3 | `maestra` | `medias` |
| 3 | `grupo` (amigos del grupo) | `bloquea` (creen que es otra broma) |
| 4 | `maestra` | `funciona` |
| 4 | `orientadora` | `medias` |
| 4 | `grupo` (compañeros acostumbrados) | `bloquea` |

Cada persona de la tabla necesita su `rR_hb_<npc>` y todos sus `rR_ay_<npc>_<resultado>`.

## Nodos comunes

| Nodo | Qué es |
| --- | --- |
| `aviso` | Aviso de contenido que se ve al iniciar. Solo líneas `>`. Debe decir de qué trata el juego, que es opcional omitir escenas sensibles y que hay ayuda real (la línea se agrega aparte). |
| `com_inicio` | Apertura: alarma, rótulo «Septiembre. Lunes.». Termina con `@ir cal1`. |
| `cal1` a `cal7` | Calibración (las 7 interacciones del documento). Cada opción suma a su contador. `cal7` termina con `@calcular_ruta` y luego `@ir_ruta intro`. |
| `rec_bueno` | Mensaje breve de la pantalla de recursos tras el final bueno. Solo líneas `>`, 2 o 3. |
| `rec_foto`, `rec_reloj`, `rec_silbido`, `rec_funeral` | Los 4 recuerdos del abuelo (el pasado de MC). Los tres primeros se tocan en el mundo; el del funeral llega tras el segundo sueño. |
| `fin_verdadero` | Final verdadero, «Lo extraño». Se abre cuando ya viste otros dos finales, tienes los 4 recuerdos y no recaíste. |
| `post_malo`, `post_bueno`, `post_verdadero` | Escena corta después de los créditos, según el final. |
| `sec_noche_R`, `sec_ocultar_R`, `sec_comida_R` | Los tres eventos secretos en el tono de cada ruta (R = 1 a 4). Ver reglas abajo. |

## Reglas del contenido (obligatorias)

- Nada gráfico. Nunca se muestra el acto, objetos, métodos, cifras, pesos ni calorías, ni se usa la palabra «trastorno». El compilador falla si aparece alguna palabra de la lista prohibida.
- Ningún final dice que no hay salida. Los finales falsos son silencio y cierre.
- Los **eventos secretos** son insinuaciones cortas, de 3 a 6 líneas, sin decisiones que se puedan fallar. Siempre terminan con una pausa posible y dejan una puerta abierta (alguien cerca, una pausa, un mensaje). Tono por ruta: en la de chistes MC bromea para taparlo; en la de lo mínimo nadie lo nota; en la de la escuela se esconde de los demás; en la de casa se encierra en el cuarto.
- `sec_noche`: hiperventilación, solo sensación y respiración, sin dramatizar. `sec_ocultar`: la insinuación se limita a gestos de esconder (mangas largas, cambiar de tema, no dejar que vean los brazos). Sin descripción de nada más. `sec_comida`: evitar comer y mirarse mucho al espejo, sin números ni palabras clínicas.
- Las recaídas son pequeñas y cotidianas.
- Cada final bueno es una estabilización, no una cura.
