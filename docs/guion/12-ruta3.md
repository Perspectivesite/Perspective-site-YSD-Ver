// Ruta 3: Chistes (disimular).
// Colores más vivos y música alegre con una nota desentonada. Cuando MC está solo, el fondo se apaga.
// Personas: Iker (bloquea al primer intento, funciona al segundo), psicóloga (funciona), maestra (a medias), grupo (bloquea).

## r3_intro
> Algo cambia. Los colores se ven más vivos. Un poco de más.
MC(forzada): Todo bien. Todo perfecto.
> Sonríes. Nadie nota cuánto te cuesta.

// ---------- Acto 1: tres momentos de sostenerte ----------

## r3_m1
> Receso. Los del grupo se ríen en la banca del patio. Iker se sienta a tu lado.
Iker(preocupado): Oye, ya en serio. ¿Estás bien?
- Soltar un chiste -> r3_m1_chiste {carga:+1}
- Hacer como si nada -> r3_m1_nada {carga:+1}
- Decirle cómo te sientes -> r3_m1_ok {sost:1}

## r3_m1_chiste
MC(forzada): Al cien. Soy una máquina. Una máquina de dormir poquito.
> Todos se ríen. Hay un destello. Algo se queda pesado.
Iker(preocupado): Ja… qué bueno.
> Iker te mira un segundo de más. No insiste.

## r3_m1_nada
MC: Sí, sí. Todo bien.
Iker: Va.
> La plática sigue en otro lado. Tú te quedas un poquito atrás.

## r3_m1_ok
MC(cansado): Más o menos. Hoy todo me pesa.
Iker(sonrie): Gracias por decirme, we. No tienes que explicar nada.
> Nadie se ríe. Por un momento el patio se siente menos ruidoso.

## r3_m2
> Cumpleaños de un compañero, en el patio. Música, pastel, mucha gente.
Compañero: ¡MC! Échate una de las tuyas. Anima esto.
- Subirte a una silla y hacer el show -> r3_m2_chiste {carga:+1}
- Reírte con todos y no decir nada -> r3_m2_nada {carga:+1}
- Pedir un minuto y alejarte tantito -> r3_m2_ok {sost:1}

## r3_m2_chiste
MC(forzada): Damas y caballeros, llegó el pastel. Y yo también. Tarde, como siempre.
> Aplausos. Risas. Un destello.
Compañero: ¡Eres un crack, we!
> El ruido te llena. Después se va, y no deja nada.

## r3_m2_nada
> Te ríes cuando todos se ríen. Aplaudes cuando todos aplauden.
> Nadie nota que no escuchaste nada.

## r3_m2_ok
MC: Dame chance tantito. Ahorita regreso.
Compañero: ¿Todo bien?
MC: Sí. Nomás necesito aire.
> Te sientas en la orilla de la jardinera. El ruido se oye más lejos. Respiras despacio.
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
> Quedan cinco días por delante.

## r3_d1
> Suena la alarma. El celular ya tiene mensajes.
MC: Cinco minutos más. Siempre son cinco minutos más.
@emote mc idea
> Antes de levantarte, ensayas el primer chiste del día. Sale bien.

## r3_d2
> Amaneces con la cabeza pesada. La mañana se ve brillante de todos modos.
MC(forzada): Hoy va a estar buenísimo.
> Lo dices en voz baja, a ver si alguien se lo cree.

## r3_d3
> Tercer día. La sonrisa tarda un poco más en prender.
MC(cansado): Vamos otra vez.
> Hoy no se te ocurre ningún chiste. Todavía.

// ---------- Recaídas pequeñas ----------

## r3_recaida_a
> Receso. Todos hablan al mismo tiempo. Alguien te mira.
Alguien: Qué raro, hoy no has hecho ni un chiste.
- Decir que hoy andas más callado -> r3_recaida_a_ok {sost:1}
- Soltar un chiste malo para taparlo -> r3_recaida_a_chiste {carga:+1}
- No contestar -> r3_recaida_a_cierra

## r3_recaida_a_ok
MC: Hoy ando más callado. Ya se me pasa.
Alguien: Va. Aquí andamos.
> No es mucho. Pero no tuviste que fingir.

## r3_recaida_a_chiste
MC(forzada): Es que se me acabó el presupuesto de chistes.
> Nadie se ríe mucho. Suena más fuerte de lo que debería.

## r3_recaida_a_cierra
> Sientes que algo se cierra por dentro. La sonrisa se va.
> No contestas. La plática sigue sin ti.

## r3_recaida_d3
> Salida. El grupo te alcanza en la puerta.
Compañero: ¿Y el chiste del día? Ya me tienes mal acostumbrado.
- Decir que hoy no traes uno -> r3_recaida_d3_ok {sost:1}
- Inventar algo rápido -> r3_recaida_d3_chiste {carga:+1}
- Encogerte de hombros y seguir -> r3_recaida_d3_cierra

## r3_recaida_d3_ok
MC: Hoy no traigo. Mañana, a lo mejor.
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
Iker: Neta, siempre me haces reír.
MC(forzada): Es mi trabajo.
Iker(preocupado): Pero siempre me quedo con la duda.
MC: ¿De qué?
Iker: Nada. Cuando quieras hablar en serio, aquí ando.

## r3_hb_psicologa
Psicóloga(amable): Hola, MC. ¿Quieres pasar? No es a fuerza.
MC(forzada): ¿Hay café? Es requisito.
Psicóloga: Hay agua y una silla cómoda.
MC: Mmm. Me convenció.
Psicóloga: Cuando quieras. Con chiste o sin chiste.

## r3_hb_maestra
Maestra: Contigo la clase se pone más alegre. Gracias, ¿eh?
MC(forzada): Es mi talento natural, maestra.
Maestra(amable): Qué bueno. Si algún día quieres platicar de otra cosa, me avisas.
MC: Va.

## r3_hb_grupo
Amigos: ¡Ya llegó el comediante!
MC(forzada): Gracias, gracias. Aquí toda la semana.
Compañero: Échate uno de los tuyos.
MC: Uno rápido: yo, a las siete de la mañana.
Todos: ¡Jajaja!
> Te ríes con ellos. Por fuera, igualito que siempre.

// ---------- Pedir ayuda ----------

## r3_ay_iker_bloquea
MC(forzada): Iker, necesito ayuda. Con todo. ¿No tienes el número de soporte técnico de la vida?
Iker: Jaja. Ah, ok. Me espantaste, we.
MC: Era broma, obvio.
Iker(preocupado): Ah. Qué bueno.
> Te ríes. Él también. La puerta se cierra con un chiste.

## r3_ay_iker_funciona
MC(cansado): Iker. Esta vez no es chiste.
Iker(preocupado): Va. Te escucho.
MC: Hace tiempo que no estoy bien. Y me da pena decirlo.
Iker: Qué bueno que me dices. No sabía cómo preguntarte sin que lo hicieras chiste.
MC: Ya sé. Perdón.
Iker(sonrie): Nada de perdón. ¿Quieres que vayamos con la psicóloga? Te acompaño.
MC: A lo mejor. Déjame pensarlo.
Iker: Va. Sin presión.

## r3_ay_psicologa_funciona
Psicóloga(amable): Pasa. Siéntate donde quieras.
MC(forzada): ¿Cobra por chiste o por hora?
Psicóloga: Aquí no se cobra nada. Y si te ayuda bromear, bromea.
MC(cansado): Es que ya no sé cómo dejar de hacerlo.
Psicóloga: Entonces empezamos por ahí. Sin prisa.
> Hablas más de lo que pensabas. Ella no te corrige. Solo escucha.
Psicóloga: Qué bueno que viniste. Si quieres, nos vemos otro día.

## r3_ay_maestra_medias
MC(cansado): Maestra, ¿tiene un minuto? No es de la tarea.
Maestra: Claro. Dime.
MC: Últimamente no la estoy pasando bien.
Maestra(amable): Gracias por contarme, MC. Siento mucho que estés así.
> Suena el timbre. La maestra mira el reloj, apenada.
Maestra: Me toca cubrir otro grupo. ¿Lo platicamos mañana? Y si quieres, ve con la psicóloga.
> No se resolvió nada. Pero alguien ya lo sabe.

## r3_ay_grupo_bloquea
MC: Chavos, ya en serio. No ando bien.
Amigos: ¡Jajaja! Ya empezó el show.
Compañero: Bájale al drama, ¿no?
MC(forzada): Jaja, sí, ¿verdad? Estuvo bueno.
> Nadie escuchó. Y no insistes.

// ---------- Finales ----------

## r3_fin_falso
> Nadie contesta tu último chiste. El grupo sigue sin ti.
MC: Ya ni quien se lo crea.
@fade negro
@final falso

## r3_fin_recaida
Alguien: Qué raro, hoy no has hecho ni un chiste.
> Te cierras. La sonrisa no llega.
> Hoy no sale ni una broma.
@final recaida

## r3_fin_bueno
> Atardecer. La banca del patio, casi vacía. Iker se sienta a tu lado.
MC: No estoy bien. Y no es broma.
Iker(sonrie): Ya sé. Aquí estoy.
> No se arregla todo. Pero esta vez no hay chiste después.
MC(esperanzado): Gracias. ¿Me acompañas mañana con la psicóloga?
Iker: Va. Y si te da pena, yo hablo primero.
> El fondo no se apaga tan rápido esta vez.
@final bueno

## r3_fin_abierto
> Termina el día. Hiciste reír a medio salón.
> Nadie te preguntó cómo estabas. O alguien sí, y dijiste que bien.
MC(cansado): Mañana es otro día.
> Todavía puedes decirlo en serio. No se acabó el tiempo.
@final abierto

## r3_fin_secreto
> Atardecer en el patio. Están Iker, los del grupo y, a lo lejos, la psicóloga.
MC: Les quiero contar lo que me pasó estas semanas. No sé ni cómo decirlo.
Iker(sonrie): No tiene que salir bien. Nomás dilo.
Amigos: ¿Es otro de tus chistes?
MC: No. Esta vez no.
> Cuentas lo que pasó. Las sonrisas que costaban, los chistes para taparlo, el camino a casa.
Compañero: Neta, yo pensé que siempre estabas feliz.
MC: Esa era la idea. Que eso pensaran.
Iker: Gracias por contarnos.
> Nadie arregla nada. Todos escuchan.
MC(esperanzado): Gracias por quedarse.
@fade negro
@final secreto

// ---------- Celular ----------

## msg_3_d1_a
@de Los del grupo
@msg jajaja mira, eres tú cuando entregan el examen
- jajaja muy yo -> .
- jaja ya lo había visto -> .

## msg_3_d1_b
@de Iker
@msg ya en serio, todo bien?
@confianza
- más o menos. hoy pesa un poco -> .
- todo bien, soy una máquina -> .

## msg_3_d2_a
@de Los del grupo
@inv cumple de dani el sábado, va a haber pastel y fiesta. vienes?
@comida
- ahí estoy, yo llevo los chistes -> .
- no puedo, tengo cosas -> .

## msg_3_d2_b
@de Iker
@inv vamos por un café saliendo? yo invito
- va, ahí nos vemos -> .
- otro día -> .

## msg_3_d3_a
@de Los del grupo
@msg oye hoy no mandaste ni un meme, día pesado?
- jaja algo así -> .
- se me acabó el presupuesto -> .

## msg_3_d5_b
@de Iker
@msg sigues ahí?
@ultimo
- aquí sigo -> .
- sigo. hoy me costó -> .
