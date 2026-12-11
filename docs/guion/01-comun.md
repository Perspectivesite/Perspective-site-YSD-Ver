// Parte común: aviso, apertura, calibración (7 interacciones) y mensaje de recursos.
// La calibración decide la ruta: cada opción suma a un contador oculto (evita, casa, disimula, minimo).

## aviso
> «¿Y si se descubre todo?» es un juego sobre cómo se vive la depresión desde adentro, en un chavo de 16 años.
> No hay nada gráfico, pero sí momentos tristes, de presión y de cansancio. A algunas personas les pueden pesar.
> Desde el menú puedes omitir las escenas sensibles cuando quieras. También puedes pausar o salir en cualquier momento.
> Si algo de esto se parece a lo que estás viviendo, no tienes que cargarlo solo. Aquí abajo hay una línea de ayuda real.

## com_inicio
> Pantalla negra. Suena una alarma.
@sfx alarma
@rotulo Septiembre. Lunes.
MC: …ya sonó.
MC: Cinco minutos más. Siempre son cinco minutos más.
> Cocina. Mamá lava platos.
@ir cal1

## cal1
Mamá: ¿Ya les entregaron lo del examen de mate?
- Esconder la hoja doblada en la mochila -> cal1_a {casa:+1}
- Decir “ahorita no, se me hace tarde” -> cal1_b {minimo:+1}
- Bromear: “fue tan buena que la maestra se desmayó” -> cal1_c {disimula:+1}
- Agarrar tu mochila y salir sin desayunar -> cal1_d {evita:+1}

## cal1_a
> Metes la hoja hasta el fondo de la mochila. Mamá no voltea.
Mamá(preocupado): MC, te ves cansado.
MC: Estoy bien. Es lunes, nada más.
@ir cal2

## cal1_b
Mamá: Siempre se te hace tarde.
Mamá(preocupado): MC, te ves cansado.
MC: Estoy bien. Es lunes, nada más.
@ir cal2

## cal1_c
Mamá: Qué payaso. Y no me contestaste, ¿eh?
Mamá(preocupado): MC, te ves cansado.
MC: Estoy bien. Es lunes, nada más.
@ir cal2

## cal1_d
> Agarras la mochila y sales antes de que termine la pregunta.
Mamá(preocupado): ¡MC! ¿Y el desayuno?
> La puerta se cierra. Ya no oyes lo demás.
@ir cal2

## cal2
> Camino. Árboles, la calle de siempre. Iker aparece a lo lejos.
Iker: ¡MC!
- Cruzar la calle para no verlo -> cal2_a {evita:+1}
- Bromear: “¡qué onda, we!” -> cal2_b {disimula:+1}
- Asentir y seguir -> cal2_c {minimo:+1}
- Decirle que vas con prisa, que tu mamá te encargó algo -> cal2_d {casa:+1}

## cal2_a
> Cruzas sin voltear. Iker se queda con la mano arriba.
Iker: …¿MC?
> Lo oyes. Sigues caminando.
@ir cal3

## cal2_b
Iker(sonrie): ¡Ese! Ya hiciste el chiste del día y ni son las ocho.
> Caminan juntos una cuadra. Tú hablas de cualquier cosa.
@ir cal3

## cal2_c
Iker: Ah… ok. Nos vemos en el salón.
> Él se queda atrás. Tú sigues.
@ir cal3

## cal2_d
Iker: Ah, va. ¿Todo bien en tu casa?
MC: Sí, sí. Cosas de mi mamá.
> No es cierto. Pero suena a algo que no se pregunta dos veces.
@ir cal3

## cal3
> Entrada a la escuela. En un muro hay un cartel de colores sobre pedir ayuda. No lo miras.
- Dar la vuelta por el patio -> cal3_a {evita:+1}
- Ir directo al salón -> cal3_b {minimo:+1}
- Revisar dos veces que traes todo antes de entrar -> cal3_c {casa:+1}
- Saludar a todos con un chiste para que nadie te vea raro -> cal3_d {disimula:+1}

## cal3_a
> Das la vuelta larga por el patio. Así no cruzas por donde hay más gente.
@ir cal4

## cal3_b
> Vas directo al salón. No volteas a ningún lado.
@ir cal4

## cal3_c
> Abres la mochila en la entrada. Cuadernos, lapicera, la hoja doblada. Todo. Otra vez todo.
@ir cal4

## cal3_d
> Saludas a medio mundo. Un chiste aquí, otro allá. Nadie nota nada. Esa es la idea.
@ir cal4

## cal4
> Salón. La maestra reparte los exámenes.
Maestra: Aquí tienen. Revisen y me dicen si hay dudas.
- Guardar la hoja sin mirarla -> cal4_a {casa:+1}
- Mirarla, encogerte de hombros y seguir -> cal4_b {minimo:+1}
- Pedir permiso para ir al baño antes de que llegue a tu lugar -> cal4_c {evita:+1}
- Hacer un chiste del examen en voz alta -> cal4_d {disimula:+1}

## cal4_a
> La hoja se va al cuaderno, boca abajo. Ni la ves.
@ir cal5

## cal4_b
> Miras la calificación. Te encoges de hombros. Es lo que es.
@ir cal5

## cal4_c
> Sales al pasillo. Te quedas ahí más de lo que haría falta.
> Cuando vuelves, la hoja ya está en tu banca. Boca abajo.
@ir cal5

## cal4_d
MC: Maestra, ¿el que saque menos se lleva premio?
> Risas. La maestra sonríe sin ganas. Tú ya no miras la hoja.
@ir cal5

## cal5
> En tu banca hay una nota doblada.
- Guardarla sin leer -> cal5_a {evita:+1}
- Leerla en voz alta como chiste -> cal5_b {disimula:+1}
- Tirarla sin mirar -> cal5_c {minimo:+1}
- Esconderla entre tus apuntes para revisarla en casa -> cal5_d {casa:+1}

## cal5_a
> La metes en el bolsillo sin abrirla. Pesa más de lo que debería.
@ir cal6

## cal5_b
> La lees como si fueras el del noticiero. Alguien se ríe. Tú también, un poquito tarde.
@ir cal6

## cal5_c
> La arrugas y la tiras al bote. Ni la miraste.
@ir cal6

## cal5_d
> La metes entre las hojas del cuaderno, bien al fondo. En tu casa la lees. O no.
@ir cal6

## cal6
Iker(preocupado): ¿Todo bien, bro? Andas raro.
- Hacer un chiste -> cal6_a {disimula:+1}
- Decir solo “sí” -> cal6_b {minimo:+1}
- Cambiar de tema -> cal6_c {evita:+1}
- Decir que en tu casa andan con cosas, nada más -> cal6_d {casa:+1}

## cal6_a
Iker: Jaja, ok, ok.
Iker(preocupado): Pero si pasa algo, me dices.
@ir cal7

## cal6_b
Iker: Ok. Si tú dices.
@ir cal7

## cal6_c
Iker: …Ok. ¿Hiciste la tarea de física?
@ir cal7

## cal6_d
Iker(preocupado): ¿Cosas cómo?
MC: Nada. Lo normal.
Iker: Va. Si quieres hablar, aquí ando.
@ir cal7

## cal7
> En el pasillo, la orientadora te detiene con una sonrisa tranquila.
Orientadora(amable): MC, ¿tienes un minuto?
- “Tengo clase” -> cal7_a {evita:+1}
- “¿Qué pasó? No tengo mucho tiempo” -> cal7_b {minimo:+1}
- “Mi mamá no me deja llegar tarde” -> cal7_c {casa:+1}
- Bromear: “¿ya me van a dar mi premio al mejor alumno?” -> cal7_d {disimula:+1}

## cal7_a
Orientadora(amable): Claro, ve. Mi oficina está abierta cuando quieras.
> Sigues de largo.
@calcular_ruta
@ir_ruta intro

## cal7_b
Orientadora(amable): No es nada urgente. Solo quería saber cómo estás.
MC: Estoy bien.
Orientadora: Está bien. Mi oficina está abierta, ¿sí?
@calcular_ruta
@ir_ruta intro

## cal7_c
Orientadora(amable): Entiendo. No quiero que llegues tarde por mí.
Orientadora: Mi oficina está abierta, ¿sí? Cuando puedas.
@calcular_ruta
@ir_ruta intro

## cal7_d
Orientadora(amable): Jaja. Algo así. Solo quería saber cómo estás.
MC: Bien, bien. Excelente.
Orientadora: Va. Mi oficina está abierta, ¿sí?
@calcular_ruta
@ir_ruta intro

## rec_bueno
> No se arregló todo. Pero esta vez no lo cargaste solo.
> Pedir ayuda cuenta, aunque salga a medias. Si algo de esto te suena, platícalo con alguien de confianza.
> Aquí abajo hay una línea para hablar con una persona.
