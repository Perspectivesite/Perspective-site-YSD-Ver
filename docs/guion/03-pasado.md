// El pasado de MC: su abuelo, el único con el que hablaba de verdad, murió cuando MC tenía once.
// En el funeral le dijeron que aguantara. Desde ahí esconde todo. Estos nodos son comunes a las 4 rutas.
// Recuerdos: rec_foto y rec_reloj (desde el día 3), rec_silbido (desde el día 4) se tocan en el mundo;
// rec_funeral llega solo, al final del segundo sueño. Con los 4 (y el final verdadero abierto) se puede llegar a fin_verdadero.

## rec_foto
> Pegada en la orilla del espejo hay una foto que ya ni veías.
> Tú, de nueve años, con la boca llena de algodón de azúcar. Tu abuelo, con la boca más llena.
MC: Siempre se reía primero de sus propios chistes.
MC: Y luego se reía de que nadie se reía.
> La regresas a su lugar. Con cuidado.

## rec_reloj
> En la repisa está el reloj de tu abuelo.
> Se paró hace cinco años. Nadie le ha cambiado la pila.
MC: Mamá dice que luego. Papá no dice nada.
MC: Creo que nadie quiere que vuelva a caminar sin él.
> Le mueves la perilla. No pasa nada. Ya sabías.

## rec_silbido
> La banca de la parada. Aquí esperabas el camión con tu abuelo.
> Mientras llegaba, te enseñó a silbar. Tardaste una tarde entera.
Voz: Así no, chamaco. La lengua atrás. Otra vez.
MC: Me salió hasta que ya estaba oscuro.
MC: Y él aplaudió como si hubiéramos ganado algo.
> Intentas silbar. Sale aire nada más.

## rec_funeral
> Ya no es el sueño. Es un recuerdo. Tienes once años.
> Una sala con flores. Mucha gente hablando bajito. Tu mamá no para de llorar.
> Tú tampoco puedes parar. Te tiembla todo.
Papá(serio): Mijo. Aguanta.
Papá(cansado): Tu mamá ya tiene suficiente, ¿sí?
> Te limpias la cara con la manga. Y aguantas.
MC: Ese día aprendí a hacerlo.
MC: A que no se note.
> Desde entonces nadie te ha visto llorar. Ni tú.

// ---------- Final verdadero: «Lo extraño» ----------
// Atardecer en la banca de la parada, donde el abuelo le enseñó a silbar.

## fin_verdadero
> Atardecer. La banca de la parada, donde esperabas el camión con tu abuelo. El sol pega de lado, como en las fotos viejas.
> Les pediste que vinieran. Vinieron.
@si ruta==1 -> fin_verdadero_1
@si ruta==2 -> fin_verdadero_2
@si ruta==3 -> fin_verdadero_3
@ir fin_verdadero_4

## fin_verdadero_1
Iker(preocupado): Aquí estamos, bro. Los que tenían que estar.
@ir fin_verdadero_b

## fin_verdadero_2
Tía: Aquí estamos, mijo. Todos.
@ir fin_verdadero_b

## fin_verdadero_3
Iker(sonrie): Si es otro chiste, te juro que esta vez sí me voy.
MC: No es chiste.
@ir fin_verdadero_b

## fin_verdadero_4
Maestra(amable): Aquí estamos. Tómate tu tiempo.
@ir fin_verdadero_b

## fin_verdadero_b
MC: Estos días les conté lo que me estaba pasando.
MC: Pero hay algo de antes que nunca le dije a nadie. Ni a mí.
> Te sientas en la banca. Está tibia del sol.
MC: Aquí me enseñó a silbar mi abuelo.
MC: Cuando se murió, yo tenía once. Y me dijeron que aguantara.
Papá(cansado): …Fui yo.
> Nadie dice nada. Papá se sienta en la otra orilla de la banca.
MC: Y aguanté. Cinco años aguantando.
MC: Todo lo que me pasó después lo guardé en el mismo lugar. Ya no cabía.
Mamá(triste): Mi amor…
MC: Lo extraño.
MC: Lo extraño mucho.
> Por primera vez en cinco años, lloras enfrente de alguien.
> Nadie te pide que pares.
Papá(triste): Yo también, mijo. Todos los días.
> Nadie arregla nada. El sol se va despacio. Se quedan.

// ---------- Después de los créditos ----------

## post_malo
> Tu cuarto. Es de noche. Ya no sabes bien qué día es.
> El celular vibra en el escritorio. Se prende. Se apaga.
> Vuelve a vibrar.
Pensamiento: Ahorita lo veo.
> No lo ves.
> En la pantalla se queda esperando un mensaje: «¿sigues ahí?».
> Mañana también va a sonar la alarma.
> Y el mensaje va a seguir ahí. Alguien sigue preguntando.

## post_bueno
> Suena la alarma.
MC: Cinco minutos más.
MC: …No. Hoy no.
> Te levantas. No es un día fácil. Es un día.
> En el celular hay un mensaje: «¿nos vemos en la entrada?».
MC: Va.

## post_verdadero
> Unos días después. La misma banca de la parada. Vienes solo.
> Intentas silbar. Sale aire. Otra vez. Sale algo parecido.
@sfx silbido2
> Desde la esquina, alguien contesta. Afinado. La misma canción.
@sfx silbido
> Es tu papá.
Papá(cansado): Me la enseñó a mí primero.
Papá: Tú la silbas mejor que yo.
MC: Mentira.
Papá(sonrie): Sí. Es mentira.
> Se quedan ahí hasta que se prenden los postes.
> No se arregló todo. Pero ya no lo aguantas solo.
