// Ruta 3: Chistes (disimular).
// Colores más vivos y música alegre con una nota desentonada. Cuando MC está solo, el fondo se apaga.
// Personas: Iker (bloquea al primer intento, funciona al segundo), psicóloga (funciona), maestra (a medias), grupo (bloquea).

## r3_intro
> Algo cambia. Los colores se ven más vivos. Un poco de más.
MC(forzada): Todo bien. Todo perfecto.
> Sonríes. Nadie nota cuánto cuesta.

// ---------- Acto 1: tres momentos de sostenerte ----------

## r3_m1
> Receso. Los del grupo se ríen en la banca del patio. Iker se sienta a tu lado.
Iker(preocupado): Oye, en serio. ¿Estás bien?
- Soltar un chiste -> r3_m1_chiste {carga:+1}
- Hacer como si nada -> r3_m1_nada {carga:+1}
- Decir cómo te sientes -> r3_m1_ok {sost:1}

## r3_m1_chiste
MC(forzada): Perfecto. Soy una máquina. Una máquina de dormir poco.
> Todos ríen. Hay un destello. Algo se queda pesado.
Iker(preocupado): Ja... qué bueno.
> Iker te mira un segundo de más. No insiste.

## r3_m1_nada
MC: Sí, sí. Todo bien.
Iker: Ok.
> La plática sigue en otro lado. Tú te quedas un poquito atrás.

## r3_m1_ok
MC(cansado): Más o menos. Hoy todo pesa un poco.
Iker(sonrie): Gracias por decirlo. No tienes que explicarlo.
> Nadie se ríe. Por un momento el patio se siente menos ruidoso.

## r3_m2
> Cumpleaños de un compañero, en el patio. Música, pastel, mucha gente.
Compañero: ¡MC! Anda, una de las tuyas. Anima esto.
- Subirte a una silla y hacer el show -> r3_m2_chiste {carga:+1}
- Reírte con todos y no decir nada -> r3_m2_nada {carga:+1}
- Pedir un minuto y alejarte tantito -> r3_m2_ok {sost:1}

## r3_m2_chiste
MC(forzada): Damas y caballeros, llegó el pastel. Yo también. Tarde, como siempre.
> Aplausos. Risas. Un destello.
Compañero: ¡Eres lo máximo!
> El ruido te llena. Después se va, y no deja nada.

## r3_m2_nada
> Te ríes cuando todos se ríen. Aplaudes cuando todos aplauden.
> Nadie nota que no escuchaste nada.

## r3_m2_ok
MC: Dame un minuto. Ahorita me uno.
Compañero: ¿Todo bien?
MC: Sí. Nada más necesito aire.
> Te sientas en el borde de la jardinera. El ruido llega más lejos. Respiras despacio.
> Cuando regresas, nadie notó que te fuiste. Pero tú sí, y estuvo bien.

## r3_m3
> Camino a casa. No hay nadie. La sonrisa se apaga sola.
> El fondo también. Todo se ve un poco más gris.
- Ensayar la sonrisa para cuando llegues -> r3_m3_chiste {carga:+1}
- Ponerte los audífonos y apurar el paso -> r3_m3_nada {carga:+1}
- Sentarte en la banca y anotarlo en el celular -> r3_m3_ok {sost:1}

## r3_m3_chiste
MC(forzada): Hola, ma. Todo bien.
> Lo ensayas dos veces. Te sale perfecto. Eso es lo raro.

## r3_m3_nada
> La música tapa todo. Llegas a la esquina sin darte cuenta de cómo.

## r3_m3_ok
> Te sientas en la banca. Abres las notas del celular.
MC: Hoy me cansé de hacerme el gracioso.
> Lo guardas. Es poco, pero ya está escrito en algún lado.

// ---------- Acto 2 ----------

## r3_acto2
> Pasan los días. Los chistes salen casi solos.
> Lo que cargas debajo, no tanto.
> Quedan tres días por delante.

## r3_d1
> Suena la alarma. El celular ya tiene mensajes.
MC: Cinco minutos más. Siempre son cinco minutos más.
> Ensayas el primer chiste del día antes de pararte. Sale bien.

## r3_d2
> Amaneces con la cabeza pesada. La mañana se ve brillante de todos modos.
MC(forzada): Hoy va a estar buenísimo.
> Lo dices en voz baja, a ver si se lo cree alguien.

## r3_d3
> Tercer día. La sonrisa tarda un poco más en prender.
MC(cansado): Vamos otra vez.
> Hoy no se te ocurre ningún chiste. Todavía.

// ---------- Recaídas pequeñas ----------

## r3_recaida_a
> Receso. Todos hablan al mismo tiempo. Alguien te mira.
Alguien: Qué raro que hoy no hagas chistes.
- Decir que hoy andas más callado -> r3_recaida_a_ok {sost:1}
- Soltar un chiste malo para taparlo -> r3_recaida_a_chiste {carga:+1}
- No contestar -> r3_recaida_a_cierra

## r3_recaida_a_ok
MC: Hoy ando más callado. Ya se me pasará.
Alguien: Va. Aquí andamos.
> No es mucho. Pero no tuviste que fingir.

## r3_recaida_a_chiste
MC(forzada): Es que se me acabó el presupuesto de chistes.
> Nadie se ríe tanto. Se escucha más fuerte de lo que debería.

## r3_recaida_a_cierra
> Sientes que algo se cierra por dentro. La sonrisa se va.
> No contestas. La plática sigue sin ti.

## r3_recaida_d3
> Salida. El grupo te alcanza en la puerta.
Compañero: ¿Y el chiste del día? Ya me acostumbré.
- Decir que hoy no traes uno -> r3_recaida_d3_ok {sost:1}
- Inventar algo rápido -> r3_recaida_d3_chiste {carga:+1}
- Encogerte de hombros y seguir -> r3_recaida_d3_cierra

## r3_recaida_d3_ok
MC: Hoy no traigo. Mañana, quizá.
Compañero: Ah, va. Descansa.
> Se siente raro no cumplir. Pero no pasó nada.

## r3_recaida_d3_chiste
MC(forzada): Mi chiste del día es que ya me voy.
> Se ríen por compromiso. Tú también.

## r3_recaida_d3_cierra
> Te encoges de hombros y sigues caminando.
> Atrás se escucha: "Qué raro, ¿no?" Y la plática sigue sin ti.

// ---------- Conversaciones libres ----------

## r3_hb_iker
Iker: Siempre me haces reír.
MC(forzada): Es mi trabajo.
Iker(preocupado): Y siempre me quedo con la duda.
MC: ¿De qué?
Iker: Nada. Cuando quieras en serio, aquí estoy.

## r3_hb_psicologa
Psicóloga(amable): Hola, MC. ¿Quieres pasar? No es obligatorio.
MC(forzada): ¿Hay café? Es requisito.
Psicóloga: Hay agua y una silla cómoda.
MC: Con eso me convence.
Psicóloga: Cuando quieras. Con chiste o sin chiste.

## r3_hb_maestra
Maestra: Das la clase más alegre del día. Gracias.
MC(forzada): Es mi personalidad, maestra.
Maestra(amable): Qué bueno. Si algún día quieres platicar de otra cosa, me avisas.
MC: Va.

## r3_hb_grupo
Amigos: ¡Llegó el cómico oficial!
MC(forzada): Gracias, gracias. Toda la semana, aquí.
Compañero: Cuéntanos uno de los tuyos.
MC: Uno rápido: yo, a las siete de la mañana.
Todos: ¡Jajaja!
> Te ríes con ellos. Por fuera, igualito que siempre.

// ---------- Pedir ayuda ----------

## r3_ay_iker_bloquea
MC(forzada): Iker, necesito ayuda. Con todo. ¿Tienes el teléfono de la vida?
Iker: Jaja. Ah, ok. Me asustaste.
MC: Era broma, obvio.
Iker(preocupado): Ah. Qué bueno.
> Te ríes. Él también. La puerta se cierra con un chiste.

## r3_ay_iker_funciona
MC(cansado): Iker. Esta vez no es chiste.
Iker(preocupado): Okey. Te escucho.
MC: Hace tiempo que no estoy bien. Y me da pena decirlo.
Iker: Gracias por decírmelo. No sabía cómo preguntarte sin que lo volvieras broma.
MC: Lo sé. Perdón.
Iker(sonrie): No hay de qué. ¿Quieres que vayamos con la psicóloga? Voy contigo.
MC: Tal vez. Déjame pensarlo.
Iker: Va. Sin presión.

## r3_ay_psicologa_funciona
Psicóloga(amable): Pasa. Siéntate donde quieras.
MC(forzada): ¿Cobra por chiste o por hora?
Psicóloga: Aquí no se cobra. Y puedes bromear, si te ayuda.
MC(cansado): Es que ya no sé cómo no hacerlo.
Psicóloga: Entonces empezamos por ahí. Sin prisa.
> Hablas más de lo que pensabas. Ella no te corrige. Solo escucha.
Psicóloga: Gracias por venir. Si quieres, nos vemos otro día.

## r3_ay_maestra_medias
MC(cansado): Maestra, ¿tiene un minuto? No es de la tarea.
Maestra: Claro. Dime.
MC: Últimamente no la estoy pasando bien.
Maestra(amable): Gracias por decírmelo. Qué pena que te sientas así.
> Suena el timbre. La maestra mira el reloj, apenada.
Maestra: Tengo que cubrir otro grupo. ¿Lo seguimos mañana? Y si quieres, habla con la psicóloga.
> No se resolvió nada. Pero alguien ya lo sabe.

## r3_ay_grupo_bloquea
MC: Chavos, en serio. No ando bien.
Amigos: ¡Jajaja! Ya empezó el show.
Compañero: Bájale al drama, ¿no?
MC(forzada): Pues sí, ¿no? Estuvo bueno.
> Nadie escuchó. Tú tampoco insistes.

// ---------- Finales ----------

## r3_fin_falso
> Nadie contesta tu último chiste. El grupo sigue sin ti.
MC: Ya nadie se lo cree.
@fade negro
@final falso

## r3_fin_recaida
Alguien: Qué raro que hoy no hagas chistes.
> MC se cierra. La sonrisa no llega.
> Hoy no sale ninguna broma.
@final recaida

## r3_fin_bueno
> Atardecer. La banca del patio, casi vacía. Iker se sienta a tu lado.
MC: No estoy bien. Y no es broma.
Iker(sonrie): Lo sé. Aquí estoy.
> No se arregla todo. Pero esta vez no hay chiste después.
MC(esperanzado): Gracias. ¿Me acompañas con la psicóloga mañana?
Iker: Claro. Y si te da pena, yo hablo primero.
> El fondo no se apaga tan rápido esta vez.
@final bueno

## r3_fin_abierto
> Termina el día. Hiciste reír a medio salón.
> Nadie te preguntó cómo estabas. O alguien sí, y dijiste que bien.
MC(cansado): Mañana será otro día.
> Todavía puedes decirlo en serio. No se acabó el tiempo.
@final abierto

## r3_fin_secreto
> Atardecer en el patio. Están Iker, los del grupo y, a lo lejos, la psicóloga.
MC: Quiero contarles qué pasó estas semanas. No sé cómo decirlo bien.
Iker(sonrie): No tiene que salir bien. Solo dilo.
Amigos: ¿Es otro chiste?
MC: No. Esta vez no.
> MC cuenta lo que pasó. Las sonrisas que costaban, los chistes para taparlo, el camino a casa.
Compañero: Yo pensé que eras así de feliz.
MC: Yo también quería que lo pensaran.
Iker: Gracias por decirlo.
> Nadie arregla nada. Todos escuchan.
MC(esperanzado): Gracias por quedarse.
@fade negro
@final secreto

// ---------- Celular ----------

## msg_3_d1_a
@de Los del grupo
@msg jajaja mira, eres tú cuando sale el examen
- Jajaja, muy yo -> .
- Ya lo vi, qué bueno -> .

## msg_3_d1_b
@de Iker
@msg ya en serio, ¿todo bien?
@confianza
- Más o menos. Hoy pesa un poco -> .
- Todo bien, soy una máquina -> .

## msg_3_d2_a
@de Los del grupo
@inv Cumple de Dani el sábado, habrá pastel y fiesta. ¿Vienes?
@comida
- Ahí estoy, llevo los chistes -> .
- No puedo, tengo cosas -> .

## msg_3_d2_b
@de Iker
@inv ¿Un café saliendo de la escuela? Yo invito
- Va, ahí nos vemos -> .
- Otro día -> .

## msg_3_d3_a
@de Los del grupo
@msg oye, hoy no mandaste ningún meme. ¿te cayó mal el día?
- Jaja, algo así -> .
- Se me acabó el presupuesto -> .

## msg_3_d3_b
@de Iker
@msg ¿sigues ahí?
@ultimo
- Sigo aquí -> .
- Sigo. Hoy me costó -> .
