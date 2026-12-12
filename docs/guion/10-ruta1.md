# Ruta 1: Escuela (hostigamiento silencioso)

Notas para el diseñador: ambiente frío y gris. Murmullos que se cortan, caras que voltean, tu lugar ocupado. Nada de golpes ni insultos directos.

## r1_intro
> El salón baja el volumen cuando entras. No es la primera vez.
> Hoy el pasillo se siente más largo que ayer.
MC(cansado): Da igual. Camino y ya.

## r1_m1
> Tu banca tiene una nota pegada con cinta: "Este lugar ya tiene dueño."
> Al entrar, las pláticas bajan de volumen. Alguien se ríe bajito y se calla.
- Despegar la nota con cuidado y guardarla en el cuaderno -> r1_m1_ok {sost:1, nota=1}
- Hacerla bolita, sentarte hasta atrás y no levantar la mirada -> r1_m1_no

## r1_m1_ok
MC: Por si algún día la necesito.
> Te sientas en una banca libre. Empieza la clase.

## r1_m1_no
> Haces bolita la nota. Te sientas hasta atrás.
> No levantas la mirada en toda la clase.

## r1_m2
> Tu casillero está abierto. Tus cosas están movidas: el libro arriba, la chamarra en el piso.
> En el pasillo nadie voltea. Todos tienen algo muy importante que hacer en el celular.
- Respirar, acomodar todo y anotar la fecha en el cuaderno -> r1_m2_ok {sost:1}
- Cerrar el casillero de un golpe y seguir de largo -> r1_m2_no

## r1_m2_ok
MC: Ya está. Un día más anotado.
> Es poco. Pero esta vez no te vas con el estómago hecho nudo.

## r1_m2_no
> Lo cierras de un golpe. El ruido retumba en el pasillo.
> Nadie se mueve. Tú caminas más rápido.

## r1_m3
> Abres la puerta del salón. Las voces se cortan de golpe.
> Todos voltean para otro lado. Tu lugar sigue ahí, pero se siente lejos.
- Quedarte un segundo en la puerta, respirar y entrar a tu paso -> r1_m3_ok {sost:1}
- Entrar rápido, viendo al piso -> r1_m3_no

## r1_m3_ok
> Cuentas hasta tres. Entras caminando normal.
MC: Buenos días.
> Nadie contesta. Pero lo dijiste.

## r1_m3_no
> Cruzas el salón casi corriendo.
> Te sientas y haces como que buscas algo en la mochila.

## r1_acto2
> Pasan los días. Los pasillos, los murmullos, la banca. Todo se repite.
> Ya te sabes por dónde pasa menos gente y a qué hora hay menos ruido.
MC(cansado): Cinco días más. A ver cómo salen.

## r1_d1
> Suena la alarma. Afuera hay una luz gris.
MC(cansado): Cinco minutos más.
MC: ...No. Hoy intento llegar sin toparme con nadie.

## r1_d2
> Abres los ojos antes de la alarma. El techo está igual que ayer.
MC: Si salgo temprano, a lo mejor me libro del pasillo.

## r1_d3
> Tu mochila está lista desde anoche.
MC(cansado): Nomás hoy. Un día a la vez.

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
> Caminas más rápido, sin voltear atrás.

## r1_recaida_d3
> Das la vuelta en el pasillo. Se te vuelve a resbalar el cuaderno.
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
Orientadora(amable): Si algo cambia, aquí estoy. Y si ves la puerta cerrada, tócale.
> En el pasillo espera otra persona. Tiene prisa.

## r1_hb_iker
Iker: Qué onda. ¿Qué vas a hacer a la salida?
MC: No sé. Ahorita veo.
Iker(preocupado): Oye… ¿ya no te han hecho nada?
MC: Nah. Equis.
Iker: Ah, va. Pues… si quieres, nos vamos juntos hasta la puerta.
> Antes de decirlo, Iker voltea para los lados.

## r1_hb_mama
Mamá: ¿Cómo te fue en la escuela?
MC: Normal.
Mamá(preocupado): Te noto muy callado, mijo.
MC(cansado): Nomás estoy cansado.
Mamá: Pues descansa. Mañana es otro día.

## r1_hb_grupo
> Los compañeros platican en el patio. Al verte, el círculo se cierra un poco.
Compañera: Ahorita no, ¿sí?
Compañero: Ya nos íbamos.
> Se van todos juntos. Te quedas parado en el hueco que dejaron.

## r1_ay_orientadora_funciona
> Tocas la puerta. Esta vez no hay nadie más esperando.
Orientadora(amable): Pasa, MC. Siéntate donde quieras.
MC(cansado): Le quería contar algo. No sé ni cómo empezar.
Orientadora(amable): Empieza por donde quieras. Aquí te escucho.
MC: En el salón pasan cosas. Me dejan notas, me mueven mis cosas. Y todos se callan cuando entro.
Orientadora(amable): Gracias por contármelo. No es cualquier cosa.
Orientadora(amable): Esto no se arregla de hoy para mañana. Pero ya no lo vas a cargar tú solo.
> Se siente raro decirlo en voz alta. Pero el pecho pesa un poco menos.

## r1_ay_iker_medias
MC: Oye, Iker. Sí me están haciendo cosas en el salón.
Iker(preocupado): ¿Neta? ¿Y por qué no me habías dicho?
MC: No quería meterte en broncas.
Iker: Es que si me meto, luego me lo hacen a mí. No sé si pueda, we.
Iker: Pero a la salida me voy contigo. Eso sí.
MC: Va. Ya con eso.
> No es todo. Pero es algo.

## r1_ay_mama_bloquea
MC(cansado): Ma, en la escuela hay cosas que me tienen mal.
Mamá: ¿Qué cosas? ¿Te hicieron algo?
MC: Me dejan notas. Se callan cuando entro.
Mamá(preocupado): Ay, mijo. Ignóralos. Si no les haces caso, solitos se cansan.
MC: Ya lo intenté.
Mamá: Pues sigue intentándole. Y ándale, come algo.
> No lo dijo de mala fe. Solo no alcanzó.

## r1_ay_grupo_bloquea
MC: Oigan, ¿les puedo preguntar algo?
Compañera: ¿Qué?
MC: Lo de las notas en mi banca.
Compañero: Yo no sé nada.
Compañera: Ay, ya, no empieces.
> Nadie te mira. Alguien se pone los audífonos.

## r1_fin_falso
MC(cansado): Ya no tiene caso intentarle.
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
MC: Están pasando cosas en el salón. No sé bien cómo decirlo.
Orientadora(amable): Dime lo que puedas. Con calma.
MC: Me dejan notas. Me mueven mis cosas. Y cuando entro, todos se callan.
Orientadora(amable): Qué bueno que viniste. Vamos a ver cómo te echamos la mano, ¿sí?
> No se arregla todo ese día. Pero ya no lo cargas solo.

## r1_fin_bueno_nota
> Cuando suena el timbre, no te vas por el patio. Vas a la oficina de orientación.
Orientadora(amable): Pasa, MC. ¿Qué pasó?
MC: Están pasando cosas en el salón. Le traje algo.
> Sacas del cuaderno la nota, todavía con su cinta. Y las otras que fuiste guardando.
Orientadora(amable): Gracias por traérmelas. Vamos a ver cómo te echamos la mano, ¿sí?
> No se arregla todo ese día. Pero ya no lo cargas solo.

## r1_fin_abierto
@si nota==1 -> r1_fin_abierto_nota
> Pasa el día. En el salón nadie dice nada. Ni tú.
> Mañana la banca va a seguir ahí.
> La puerta de orientación también.

## r1_fin_abierto_nota
> Pasa el día. En el salón nadie dice nada. Ni tú.
> En el cuaderno sigue la nota guardada. La tocas con el dedo.
MC: Por si algún día la necesito.
> La puerta de orientación sigue ahí.

## r1_fin_secreto
> Atardecer en el patio. Están las personas que se acercaron y las que no, cada quien en su lugar.
MC: Les quiero contar lo que me pasó estas semanas. No sé ni cómo decirlo.
Iker(preocupado): No tiene que salir bonito. Nomás dilo.
MC: Me dejaban notas en la banca. Me movían mis cosas. Entraba al salón y todos se callaban.
MC: Yo hacía como que no pasaba nada. Me daba la vuelta larga para no toparme con nadie.
> Nadie interrumpe. Algunos bajan la mirada.
Compañero: ...
Iker: Yo tenía que haber dicho algo antes. Perdón.
Orientadora(amable): Gracias por contarlo, MC.
> Nadie arregla nada. Todos escuchan.
MC: Gracias por quedarse.
@fade negro

## msg_1_d1_a
@de Grupo del salón
@msg Te eliminaron del grupo.

## msg_1_d1_b
@de Iker
@msg q onda, vienes a hacer la tarea?
@confianza
- sí, ahorita voy -> .
- hoy no puedo -> .

## msg_1_d2_a
@de Chat de la clase
@msg el sábado nos vemos todos en el parque, yo llevo la bocina

## msg_1_d2_b
@de Iker
@inv voy a estudiar en mi casa y mi mamá hizo pizza, te lanzas?
@comida
- va, voy -> .
- hoy no -> .

## msg_1_d2_c
@de Mamá
@msg ¿Cómo te fue, mijo? Avísame cuando llegues
- bien, ya llegué -> .
- luego te cuento -> .

## msg_1_d3_a
@de Iker
@msg oye hoy te vi medio apagado, todo bien?
- más o menos -> .
- todo bien -> .

## msg_1_d5_b
@de Iker
@msg sigues ahí?
@ultimo
- aquí ando -> .
- perdón, me quedé dormido -> .
