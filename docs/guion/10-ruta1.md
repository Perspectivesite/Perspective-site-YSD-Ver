# Ruta 1: Escuela (hostigamiento silencioso)

Notas para el diseñador: ambiente frío y gris. Murmullos que se cortan, caras que voltean, tu lugar ocupado. Nada de golpes ni insultos directos.

## r1_intro
> El salón baja el volumen cuando entras. No es la primera vez.
> Hoy el pasillo se siente más largo que ayer.
MC(cansado): Da igual. Camino y ya.

## r1_m1
> Tu banca tiene una nota pegada con cinta: "Este lugar ya es de alguien más."
> Al entrar, las conversaciones bajan de volumen. Alguien se ríe bajito y se calla.
- Despegar la nota con cuidado y guardarla en el cuaderno -> r1_m1_ok {sost:1, nota=1}
- Arrugarla, sentarte en el fondo y no levantar la mirada -> r1_m1_no

## r1_m1_ok
MC: Por si algún día la necesito.
> Te sientas en una banca libre. La clase empieza.

## r1_m1_no
> Arrugas la nota. Te sientas en el fondo.
> No levantas la mirada en toda la clase.

## r1_m2
> Tu casillero está abierto. Tus cosas están movidas: el libro arriba, la chamarra en el piso.
> En el pasillo nadie voltea. Todos tienen algo muy importante que hacer en el celular.
- Respirar, acomodar todo y anotar la fecha en el cuaderno -> r1_m2_ok {sost:1}
- Cerrar el casillero de golpe y seguir de largo -> r1_m2_no

## r1_m2_ok
MC: Ya está. Un día más anotado.
> Es poco. Pero esta vez no te vas con el estómago apretado.

## r1_m2_no
> Cierras de golpe. El ruido hace eco en el pasillo.
> Nadie se mueve. Tú caminas más rápido.

## r1_m3
> Abres la puerta del salón. Las voces se cortan de golpe.
> Todos voltean la cara hacia otro lado. Tu lugar sigue ahí, pero se siente lejos.
- Quedarte un segundo en la puerta, respirar y entrar a tu paso -> r1_m3_ok {sost:1}
- Entrar rápido, con la mirada en el piso -> r1_m3_no

## r1_m3_ok
> Cuentas hasta tres. Entras caminando normal.
MC: Buenos días.
> Nadie contesta. Pero lo dijiste.

## r1_m3_no
> Cruzas el salón casi corriendo.
> Te sientas y haces como que buscas algo en la mochila.

## r1_acto2
> Pasan los días. Los pasillos, los murmullos, la banca. Todo se repite.
> Ya sabes qué camino evita a más gente y a qué hora hay menos ruido.
MC(cansado): Tres días más. A ver cómo salen.

## r1_d1
> Suena la alarma. Afuera hay una luz gris.
MC(cansado): Cinco minutos más.
MC: ...No. Hoy intento llegar sin cruzarme con nadie.

## r1_d2
> Abres los ojos antes de la alarma. El techo está igual que ayer.
MC: Si salgo temprano, quizá me ahorro el pasillo.

## r1_d3
> Tu mochila ya está lista desde anoche.
MC(cansado): Solo hoy. Un día a la vez.

## r1_recaida_a
> Vas con prisa por el pasillo. Se te cae el cuaderno.
> Alguien lo pisa sin voltear y dice: "Ya ni sirve."
- Levantarlo, sacudirlo y guardarlo con calma -> r1_recaida_a_ok {sost:1}
- Dejarlo ahí y seguir caminando -> r1_recaida_a_no

## r1_recaida_a_ok
MC: Está doblado. Pero todavía sirve.
> Lo guardas. Caminas más despacio el resto del pasillo.

## r1_recaida_a_no
> Dejas el cuaderno en el piso.
> Caminas más rápido, sin mirar atrás.

## r1_recaida_d3
> Doblas la esquina del pasillo. El cuaderno se te resbala otra vez.
> Alguien lo empuja con el pie y dice, bajito: "Ya ni se nota que estás."
- Agacharte, recogerlo y respirar un momento -> r1_recaida_d3_ok {sost:1}
- Dejarlo y meterte al salón sin decir nada -> r1_recaida_d3_no

## r1_recaida_d3_ok
MC: Sí estoy.
> Lo dices bajito, para ti. Lo guardas y sigues.

## r1_recaida_d3_no
> Te metes al salón. El cuaderno se queda atrás, en medio del pasillo.

## r1_hb_orientadora
> La oficina de orientación huele a café. Hay un cartel de colores en la pared.
Orientadora(amable): Hola, MC. ¿Cómo vas?
MC(cansado): Bien. Normal.
Orientadora(amable): Aquí estoy si algo cambia. Si la puerta está cerrada, toca.
> En el pasillo espera otra persona. Tiene prisa.

## r1_hb_iker
Iker: Qué onda. ¿Vienes a la salida?
MC: Ahorita veo.
Iker(preocupado): Oye, ¿no te han vuelto a hacer algo?
MC: No es nada.
Iker: Ah, ok. Pues... si quieres, camina conmigo hasta la puerta.
> Iker mira a los lados antes de decir lo último.

## r1_hb_mama
Mamá: ¿Cómo te fue en la escuela?
MC: Normal.
Mamá(preocupado): Te noto callado, MC.
MC(cansado): Es que estoy cansado.
Mamá: Pues descansa. Mañana será otro día.

## r1_hb_grupo
> Los compañeros hablan en el patio. Al verte, el círculo se cierra un poco.
Compañera: Ahorita no, ¿sí?
Compañero: Se nos hace tarde.
> Se van todos juntos. Donde estabas queda un hueco.

## r1_ay_orientadora_funciona
> Tocas la puerta. Esta vez no hay nadie más esperando.
Orientadora(amable): Pasa, MC. Siéntate donde quieras.
MC(cansado): Quería decirle algo. No sé cómo empezar.
Orientadora(amable): Empieza por lo que sea. Yo escucho.
MC: En el salón pasan cosas. Notas. Mis cosas movidas. Todos se callan cuando entro.
Orientadora(amable): Gracias por decírmelo. No es poca cosa.
Orientadora(amable): No se arregla hoy. Pero ya no estás solo con esto.
> Se siente raro decirlo en voz alta. Pero el pecho pesa un poco menos.

## r1_ay_iker_medias
MC: Oye, Iker. Sí me pasa algo en el salón.
Iker(preocupado): ¿En serio? ¿Y por qué no me dijiste?
MC: No quería que te metieras.
Iker: Es que si me meto, me hacen lo mismo. No sé si pueda.
Iker: Pero a la salida puedo caminar contigo. Eso sí.
MC: Con eso ayudas.
> No es todo. Pero es algo.

## r1_ay_mama_bloquea
MC(cansado): Mamá, en la escuela hay cosas que me pesan.
Mamá: ¿Qué cosas? ¿Te hicieron algo?
MC: Me dejan notas. Se callan cuando entro.
Mamá(preocupado): Ay, hijo. Ignóralos. Si no les haces caso, se les pasa.
MC: Ya intenté.
Mamá: Pues sigue intentando. Y come algo, ¿sí?
> No fue mala. Solo no alcanzó.

## r1_ay_grupo_bloquea
MC: Oigan, ¿les puedo preguntar algo?
Compañera: ¿De qué?
MC: De las notas en mi banca.
Compañero: Yo no sé nada.
Compañera: Ay, ya, no empieces.
> Nadie te mira. Alguien se pone los audífonos.

## r1_fin_falso
MC(cansado): Ya no tiene caso intentar.
> Cierras la puerta, apagas la luz y la pantalla se queda en silencio.
@fade negro

## r1_fin_recaida
> Pierdes tu lugar otra vez.
> Esta vez no dices nada.
@fade negro

## r1_fin_bueno
@si nota==1 -> r1_fin_bueno_nota
> Cuando suena el timbre, no te vas por el patio. Vas a la oficina de orientación.
Orientadora(amable): Pasa, MC. ¿Qué pasó?
MC: Hay cosas que pasan en el salón. No sé cómo decirlo bien.
Orientadora(amable): Dime lo que puedas. Con calma.
MC: Me dejan notas. Me mueven las cosas. Y hay un silencio cuando entro.
Orientadora(amable): Gracias por traerme esto. Vamos a ver cómo te acompañamos.
> No se arregla todo ese día. Pero ya no lo cargas solo.

## r1_fin_bueno_nota
> Cuando suena el timbre, no te vas por el patio. Vas a la oficina de orientación.
Orientadora(amable): Pasa, MC. ¿Qué pasó?
MC: Hay cosas que pasan en el salón. Traje algo.
> Sacas del cuaderno la nota arrugada con cinta. Y las otras que guardaste.
Orientadora(amable): Gracias por traerme esto. Vamos a ver cómo te acompañamos.
> No se arregla todo ese día. Pero ya no lo cargas solo.

## r1_fin_abierto
@si nota==1 -> r1_fin_abierto_nota
> Pasa el día. En el salón nadie dice nada y tú tampoco.
> Mañana la banca va a seguir ahí.
> La puerta de orientación también.

## r1_fin_abierto_nota
> Pasa el día. En el salón nadie dice nada y tú tampoco.
> En el cuaderno sigue la nota guardada. La tocas con el dedo.
MC: Por si algún día la necesito.
> La puerta de orientación sigue ahí.

## r1_fin_secreto
> Atardecer en el patio. Aparecen las personas que se acercaron y las que no, cada quien en su lugar.
MC: Quiero contarles qué pasó estas semanas. No sé cómo decirlo bien.
Iker(preocupado): No tiene que salir bien. Solo dilo.
MC: Había notas en mi banca. Mis cosas aparecían movidas. Cuando entraba al salón, todos se callaban.
MC: Yo me hacía el que no pasaba nada. Daba la vuelta para no cruzarme con nadie.
> Nadie interrumpe. Algunos bajan la mirada.
Compañero: ...
Iker: Yo debí decir algo antes. Perdón.
Orientadora(amable): Gracias por contarlo, MC.
> Nadie arregla nada. Todos escuchan.
MC: Gracias por quedarse.
@fade negro

## msg_1_d1_a
@de Grupo del salón
@msg Se eliminó a MC del grupo.

## msg_1_d1_b
@de Iker
@msg ¿vienes a hacer tarea?
@confianza
- Sí, ahorita voy -> .
- Hoy no puedo -> .

## msg_1_d2_a
@de Chat de la clase
@msg El sábado nos vemos todos en el parque. Yo llevo la bocina.

## msg_1_d2_b
@de Iker
@inv Voy a estudiar a mi casa y mi mamá hizo pizza. ¿Te vienes?
@comida
- Sí, voy -> .
- Hoy no -> .

## msg_1_d2_c
@de Mamá
@msg ¿Cómo te fue hoy? Avísame cuando llegues.
- Bien, ya llegué -> .
- Luego te cuento -> .

## msg_1_d3_a
@de Iker
@msg Oye, hoy te vi medio apagado. ¿Todo bien?
- Más o menos -> .
- Todo bien -> .

## msg_1_d3_b
@de Iker
@msg ¿Sigues ahí?
@ultimo
- Aquí estoy -> .
- Perdón, me quedé dormido -> .
