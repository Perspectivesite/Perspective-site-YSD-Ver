// Expansión a 5 días: escenas de los días 4 y 5, la grieta grande del día 4, los tres sueños y los mensajes nuevos.
// Ruta 1 = Escuela, 2 = Casa y notas, 3 = Chistes, 4 = Mínimo.
// Los sueños (sueno_N_R) pasan las noches 2, 3 y 4, al llegar a la meta del sueño. En el segundo, después, llega rec_funeral.
// La voz del tercer sueño es la del abuelo: hace la pregunta que nadie le hace a MC.

// ====================== Ruta 1: Escuela ======================

## r1_d4
> Hoy la maestra arma los equipos para el proyecto.
MC(cansado): Que no me toque con ellos. Que no me toque con ellos.

## r1_d5
> Último día de la semana. La mochila pesa lo mismo. Tú no.
MC: Nomás hoy. Y ya.

## r1_grieta
> La maestra arma los equipos para el proyecto. Dice tu nombre.
> En la mesa de atrás alguien se queja en voz alta: «No manches, ¿con él?».
> Risas. La maestra no alcanza a oír. O hace como que no.
> Abres tu cuaderno. Hay un dibujo tuyo con una flecha que dice «invisible».
- Cerrar el cuaderno, respirar y pedirle a la maestra cambiarte de equipo -> r1_grieta_ok {sost:1}
- Arrancar la hoja, hacerla bolita y no decir nada en toda la clase -> r1_grieta_no

## r1_grieta_ok
MC: Maestra… ¿me puedo cambiar de equipo?
Maestra(serio): ¿Pasó algo?
MC: Luego le cuento. ¿Sí?
Maestra(amable): Va. Te pongo con Iker.
> No es mucho. Pero lo dijiste en voz alta y no se cayó el techo.

## r1_grieta_no
> Arrancas la hoja. La haces bolita. Te la guardas en la bolsa.
> El resto de la clase no dices nada. Nadie te pregunta nada.
> A la salida, la bolita sigue en tu bolsa. Pesa.

## sueno_1_1
> Llegas a tu banca. Está llena de notas dobladas.
> Todas dicen lo mismo, con letras distintas.
Voz: Nadie se va a dar cuenta si no vienes.
MC: …Ya sé.
> Una silueta se ríe. Luego todas. Luego ninguna.

## sueno_2_1
> Tu banca no está. En su lugar hay una silla de madera vieja, de otro lado.
> Huele a flores. A muchas flores.
Voz: Aguanta.
MC: ¿Quién dijo eso?
> Las siluetas se hacen a un lado. Al fondo hay alguien que conoces de antes.

## sueno_3_1
> La banca ya está bien. Limpia. Sin notas.
> Queda una sola silueta. Tiene tu tamaño. Tu mochila.
Pensamiento: Si me quedo callado, se acaba solo.
Voz: ¿Y tú cómo estás, chamaco? Pero de verdad.
> Esa voz. Hace cinco años que nadie te pregunta así.
MC: …No sé.
Voz: Ya es algo.

## msg_1_d4_a
@de Iker
@msg hoy arman los equipos del proyecto. si quieres te apunto conmigo
- va, gracias -> .
- da igual -> .

## msg_1_d4_b
@de Mamá
@msg ¿Cómo vas en la escuela, mijo? Hace mucho que no me cuentas nada
- bien -> .
- luego te cuento -> .

## msg_1_d5_a
@de Iker
@msg te guardé lugar en el salón. por si acaso
- gracias -> .
- no hacía falta -> .

// ====================== Ruta 2: Casa y notas ======================

## r2_d4
> Hoy dan boletas. Lo sabes porque Papá lo dijo tres veces en la cena.
MC(cansado): Tres veces.

## r2_d5
> La casa amanece callada. Nadie ha dicho nada de la boleta. Todavía.
MC: Un día más.

## r2_grieta
> La boleta está en medio de la mesa. Nadie ha tocado la cena.
Papá(serio): ¿Un siete en física? ¿Para eso te la pasas encerrado?
Mamá(preocupado): No le hables así.
Papá: Le hablo como se debe. Con todo lo que uno trabaja.
> El cuarto se hace chiquito. El aire no alcanza.
- Decir, aunque te tiemble la voz: «Me está costando mucho. No es flojera.» -> r2_grieta_ok {sost:1}
- Decir «ya, voy a estudiar más» y encerrarte en tu cuarto -> r2_grieta_no

## r2_grieta_ok
MC: Me está costando mucho. No es flojera.
> Papá abre la boca. La cierra.
Mamá(triste): ¿Desde cuándo, mijo?
MC: Desde hace rato.
> Nadie sabe qué decir. Pero nadie se levanta de la mesa.

## r2_grieta_no
MC: Ya. Voy a estudiar más.
> Te encierras. Metes la boleta debajo de todas las hojas.
> Del otro lado de la puerta, la tele vuelve a sonar como si nada.

## sueno_1_2
> La mesa de la cocina es más larga de lo normal. No se le ve el final.
> En cada lugar hay una boleta. Todas con tu nombre.
Voz: Con todo lo que hacemos por ti.
MC: Ya sé. Ya sé.
> Las siluetas no comen. Nomás te miran.

## sueno_2_2
> Hay un mantel blanco sobre la mesa. Encima, flores.
> No son para la cena.
Voz: Aguanta, mijo.
MC: Esa voz…
> Las siluetas se levantan. Te dejan pasar.

## sueno_3_2
> La mesa vuelve a su tamaño. Hay dos platos servidos. Uno es el tuyo.
> En el otro lugar no hay nadie. Pero la silla está tibia.
Voz: ¿Y tú cómo estás, chamaco? Pero de verdad. No me digas calificaciones.
MC: …Cansado. Muy cansado.
Voz: Ah, pues eso. Eso es lo que te pregunté.

## msg_2_d4_a
@de Papá
@msg Hoy dan boletas. Avísame en cuanto la tengas.
- ok -> .
- sí, pa -> .

## msg_2_d4_b
@de Tía
@msg ¿Cómo sigues, mijo? Acá tu tía se acuerda de ti
- bien, tía -> .
- más o menos, la verdad -> .

## msg_2_d5_a
@de Mamá
@msg ¿Platicamos en la noche? Sin tu papá, nomás tú y yo
- va -> .
- no hace falta -> .

// ====================== Ruta 3: Chistes ======================

## r3_d4
> Hoy es el cumpleaños de Dani. El grupo quiere que tú armes la sorpresa.
MC(forzada): Obvio. Para eso estoy.

## r3_d5
> Último día. Ensayas la sonrisa frente al espejo. Tarda en salir.
MC(cansado): Ándale. Una más.

## r3_grieta
> La sorpresa sale bien. Todos aplauden. Alguien grita: «¡Que hable MC!».
Compañero: Y luego que haga su cara de triste, jajaja. Como si se pudiera.
> Todos se ríen. Tú también, por reflejo.
> Pero la risa se te atora. Se te va el aire.
- Dejar de reírte y decir: «La neta, hoy no estoy para chistes.» -> r3_grieta_ok {sost:1}
- Hacer el chiste más grande del día para que nadie note nada -> r3_grieta_no

## r3_grieta_ok
MC: La neta… hoy no estoy para chistes.
> Silencio. De los raros, de los que no sabes cuánto van a durar.
Amigos: …¿Neta?
MC: Neta.
> Iker se para junto a ti. No dice nada. No hace falta.

## r3_grieta_no
> Haces el chiste más grande del día. Todos se doblan de risa.
> Dani te abraza. «Eres el mejor.»
> En el camino a casa no te sale ni una palabra.

## sueno_1_3
> El patio está lleno. Todos te miran y se ríen antes de que digas nada.
> Abres la boca. No sale ningún chiste. Se siguen riendo.
Voz: Sin chistes no eres nadie.
MC: Espérenme. Tengo uno. Tengo uno…
> No tienes ninguno.

## sueno_2_3
> Las risas se apagan de golpe. En la banca hay alguien sentado de espaldas.
> Huele a loción de señor. Tú conoces ese olor.
Voz: El que se ríe primero de sus chistes… ¿te acuerdas?
MC: …Abuelo.

## sueno_3_3
> La banca está vacía. Ya nadie se ríe. Por fin.
> En el silencio se oye un silbido. Desafinado. Conocido.
Voz: ¿Y tú cómo estás, chamaco? Pero de verdad. Sin chiste.
MC: …Mal. Estoy mal.
Voz: Gracias por no hacerme reír con eso.

## msg_3_d4_a
@de Grupo 3°B
@msg mc tú te encargas de hacer reír a dani eh
- obvio -> .
- no sé si pueda -> .

## msg_3_d4_b
@de Iker
@msg el otro día te reíste raro. todo bien?
- jaja sí -> .
- no sé -> .

## msg_3_d5_a
@de Iker
@msg si quieres hoy no hacemos nada. nomás estar
- va -> .
- ¿y eso? -> .

// ====================== Ruta 4: Mínimo ======================

## r4_d4
> Alarma. Mochila. Puerta.
> Hoy alguien te va a preguntar algo. Todavía no lo sabes.

## r4_d5
> Último día. Alarma.
MC: …
> Te quedas viendo el techo un minuto de más.

## r4_grieta
> En el pasillo, el compañero que te aparta lugar se te para enfrente.
Compañero: Oye. ¿Neta estás bien? Llevas semanas así.
> Te quedas en blanco. No sabes qué cara poner. Hace mucho que no pones ninguna.
- Decir: «No sé. Creo que no.» -> r4_grieta_ok {sost:1}
- Decir «ok» y pasar de largo -> r4_grieta_no

## r4_grieta_ok
MC: No sé. Creo que no.
Compañero: …Ok. Gracias por decirme.
Compañero: ¿Quieres que vayamos con la maestra? Te acompaño.
> No dices que sí. Pero tampoco que no.

## r4_grieta_no
MC: Ok.
> Pasas de largo. Él se queda ahí un momento. Luego se va.
> Mañana ya no va a preguntar. Lo sabes.

## sueno_1_4
> El pasillo no se acaba. Las puertas son todas iguales. Las siluetas también.
> Ninguna voltea a verte.
Voz: ¿Quién era?
Voz: Ni idea.
MC: …Ok.

## sueno_2_4
> Al final del pasillo hay una puerta distinta. De madera vieja. Con flores en el piso.
Voz: Aguanta, mijo.
MC: Ya aguanté. Llevo aguantando un montón.
> La puerta se abre sola.

## sueno_3_4
> El pasillo se acaba. Al fondo hay una banca, como la de la parada de tu casa.
> Alguien está sentado. Te hace un lugar.
Voz: ¿Y tú cómo estás, chamaco? Pero de verdad.
MC: Gris. Todo está gris.
Voz: Bueno. El gris también se platica.

## msg_4_d4_a
@de Maestra
@msg MC, ¿tienes cinco minutos mañana después de clase? Nada malo.
- ok -> .
- no sé -> .
