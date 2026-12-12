// Ruta 4: Lo mínimo (el speedrun).
// Tinte plano, música mínima, pocos NPC. Las respuestas de MC son de una línea. Nadie se sorprende, y aun así hay gestos pequeños.
// Personas: maestra (funciona), orientadora (a medias), grupo (bloquea: ya están acostumbrados).

## r4_intro
> Todo se vuelve plano. Los colores bajan de volumen.
MC: Ok.
> Haces lo mínimo. Rápido. Para que nadie pregunte.

// ---------- Acto 1: tres momentos de sostenerte ----------

## r4_m1
> Suena el timbre. La maestra te detiene en la puerta.
Maestra(amable): MC, ¿te puedes quedar un minuto? No es regaño, ¿eh?
- Quedarte -> r4_m1_ok {sost:1}
- Decir que tienes prisa -> r4_m1_salta

## r4_m1_ok
Maestra: Entregas todo, pero hace semanas que ya no levantas la mano. ¿Está pasando algo?
MC: No... nada.
Maestra: Está bien. Si un día te sientes mal, la puerta del salón está abierta.
MC: Ok.

## r4_m1_salta
MC: Tengo prisa.
> Sales. La maestra se queda con la puerta abierta.

## r4_m2
> Hora de comer. El salón está medio vacío.
Compañero: Te aparté lugar.
- Sentarte con él -> r4_m2_ok {sost:1}
- Ignorarlo y sentarte solo -> r4_m2_ignora
- Decirle que luego -> r4_m2_luego

## r4_m2_ok
MC: Gracias.
Compañero: Ni de qué.
> No hablan mucho. No hace falta.

## r4_m2_ignora
> Te sientas solo, hasta atrás. El lugar apartado se queda vacío.

## r4_m2_luego
MC: Luego.
Compañero: Va.
> El lugar sigue ahí. Ya se hace tarde.

## r4_m3
> Llegas a casa. Todo está igual que en la mañana.
> Te sientas en la orilla de la cama. Pasa el tiempo.
- Seguir sentado, mirando la pared -> r4_m3_pared
- Prender la tele sin verla -> r4_m3_tele
- Anotar en el celular: "mañana pasar con la maestra" -> r4_m3_ok {sost:1}

## r4_m3_pared
> La luz de la ventana cambia de lugar. Tú no.

## r4_m3_tele
> Alguien habla en la tele. No sabes de qué.

## r4_m3_ok
> Escribes cinco palabras. Guardas.
MC: Mañana.
> Es lo más que hiciste en todo el día.

// ---------- Acto 2 ----------

## r4_acto2
> Pasan los días. Todos iguales, y todos rápidos.
> Nadie te pide más. Ni tú mismo.

## r4_d1
> Alarma. Te levantas. Mochila. Puerta.
MC: Ok.

## r4_d2
> Otra vez la alarma. El mismo camino. Casi lo haces sin pensar.

## r4_d3
> Tercer día. Alarma. Mochila. Puerta.
MC: ...
> Hoy la puerta se siente un poco más pesada.

// ---------- Recaídas pequeñas ----------

## r4_recaida_a
> En clase, la maestra te mira.
Maestra: MC, ¿tú qué opinas?
- Pedir un minuto -> r4_recaida_a_ok {sost:1}
- Decir "paso" -> r4_recaida_a_paso
- Quedarte callado -> r4_recaida_a_calla

## r4_recaida_a_ok
MC: ¿Me da un minuto?
Maestra: Los que necesites.
> Piensas. No sale gran cosa. Pero dijiste algo.

## r4_recaida_a_paso
MC: Paso.
Maestra: Va. Al rato te vuelvo a preguntar.
> Nadie se sorprende. Eso es lo que pesa.

## r4_recaida_a_calla
> Abres la boca. No sale nada.
> Pasan los segundos. Nadie te apura.

## r4_recaida_d3
> Trabajo en equipo. Todos se miran.
Compañera: ¿Y tú qué parte agarras?
- Decir que no sabes y pedir ayuda para escoger -> r4_recaida_d3_ok {sost:1}
- Decir "la que sea" -> r4_recaida_d3_sea
- No contestar -> r4_recaida_d3_calla

## r4_recaida_d3_ok
MC: No sé. ¿Me ayudas a escoger?
Compañera: Va. Mira, esta está fácil.
> Pides ayuda para algo chiquito. Se siente menos chiquito.

## r4_recaida_d3_sea
MC: La que sea.
Compañera: Ok... te pongo la última.
> Tampoco te pregunta por qué.

## r4_recaida_d3_calla
> Buscas qué decir. No hay nada.
Compañera: Yo la hago. No pasa nada.
> Eso es lo que más pesa: que ya no pase nada.

// ---------- Conversaciones libres ----------

## r4_hb_maestra
Maestra(amable): Qué gusto verte. Hoy hasta entregaste la tarea antes.
MC: Ajá.
Maestra: Si algún día quieres entregar algo más que tarea, aquí estoy.
MC: Ok.
Maestra: Con calma. Sin prisa.

## r4_hb_orientadora
Orientadora(amable): MC, qué gusto. ¿Cómo va todo?
MC: Bien.
Orientadora: "Bien" es buena respuesta. Pero no tiene que ser la única.
MC: Ok.
> Te sonríe. No te pide más.

## r4_hb_grupo
Compañero: ¿Vienes?
MC: No.
Compañera: Ya ni le insistas, ya sabes cómo es.
Compañero: Igual te apartamos lugar.
MC: Ok.
> Es poco. Pero ahí está.

// ---------- Pedir ayuda ----------

## r4_ay_maestra_funciona
MC: Maestra. ¿Tiene un minuto?
Maestra(amable): Todos los que quieras.
MC: No sé cómo decirlo.
Maestra: Empieza por donde puedas.
MC(cansado): Estoy cansado. Todo el tiempo.
Maestra: Te escucho. No hay prisa.
> Hablan un rato. Ella no te corrige ni intenta arreglarte. Escucha.
Maestra: Mañana me dices cómo amaneciste, ¿va? Aquí voy a estar.

## r4_ay_orientadora_medias
MC: Oiga. ¿Podemos hablar?
Orientadora(amable): Claro. Dime qué pasa.
MC: Estoy cansado. No sé de qué.
Orientadora: Gracias por venir. Quiero escucharte con calma.
> Mira el reloj. Tiene una junta en diez minutos.
Orientadora: ¿Te parece mañana a las diez? Anótalo, ¿eh?
MC: Ok.
> No se resolvió. Pero hay una hora anotada.

## r4_ay_grupo_bloquea
MC: Estoy mal.
Compañero: Tú siempre andas así, we. Ya te conocemos.
Compañera: Ya se te pasará. Es la tarea, nada más.
MC: Ok.
> Nadie lo dice con mala intención. Pero nadie alcanza a escucharlo.

// ---------- Finales ----------

## r4_fin_falso
> Pasa el día y no pasa nada. Ese es el problema.
> Nadie preguntó. Y tú no dijiste nada.
@fade negro
@final falso

## r4_fin_recaida
Maestra: MC, ¿tú qué opinas?
> Abres la boca. No sale nada.
> Pasan los segundos. Nadie te apura. Eso es lo que más pesa.
@final recaida

## r4_fin_bueno
> Después de clase. El salón ya se vació. La maestra no dice nada. Espera.
MC: Maestra… sí me está pasando algo.
Maestra(amable): Gracias por decírmelo. Vamos paso a paso.
> No se arregla todo. Pero hoy hablaste de más, y no pasó nada malo.
MC(esperanzado): Mañana me quedo otro minuto.
Maestra: Aquí voy a estar.
> El color regresa un poco. Solo un poco.
@final bueno

## r4_fin_abierto
> Pasa el día. Alguien te apartó lugar. La puerta del salón sigue abierta.
> No entraste. Todavía.
MC: Mañana.
> Mañana puede ser distinto. Solo hace falta un minuto.
@final abierto

## r4_fin_secreto
> Atardecer en el patio. Están la maestra, la orientadora y el compañero que te apartaba lugar.
MC: Les quiero contar lo que me pasó estas semanas. No sé cómo.
Compañero: Dilo como te salga.
> Hablas despacio. De los días iguales. De hacer lo mínimo para que nadie preguntara.
Compañero: Se notaba. No sabíamos cómo decírtelo.
Maestra(amable): Gracias por contárnoslo.
MC(cansado): No sé qué más decir.
Orientadora: No hace falta decir más.
> Nadie arregla nada. Todos escuchan.
MC(esperanzado): Gracias por quedarse.
@fade negro
@final secreto

// ---------- Celular (muy pocos mensajes) ----------

## msg_4_d1_a
@de Compañero
@msg vienes?
- va -> .
- ahorita no -> .

## msg_4_d2_a
@de Maestra
@msg Pásate cuando puedas. Sin prisa.
@confianza
- ok -> .
- mañana paso -> .

## msg_4_d2_b
@de Compañero
@inv vamos a ir a comer saliendo, vienes?
@comida
- va -> .
- no puedo -> .

## msg_4_d5_a
@de Compañero
@msg sigues ahí?
@ultimo
- sí -> .
- sigo. gracias por preguntar -> .
