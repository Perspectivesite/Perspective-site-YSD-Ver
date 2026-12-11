// «¿Y si se descubre todo?»: comentarios al pulsar Z frente a un objeto del ambiente (maceta, sillón…), como en Undertale.
// Clave = id del tile (ver docs/tiles-ysd.md). Cada vez que lo miras sale la siguiente línea; al terminar la lista vuelve a empezar.
// Los eventos y las personas de cada sala tienen prioridad: esto solo responde cuando no hay nada más ahí.
// Añadir un objeto nuevo: pon su id aquí con una o varias líneas.
(function () {
  "use strict";
  var Y = window.YSD = window.YSD || {};
  var ESTANTE = ["Libros de siempre. Algunos ni los has abierto.", "Un estante lleno de cosas que «ya leerás».", "Hay un libro que dejaste a la mitad hace meses."];
  var BANCA = ["Una banca de madera. Está tibia por el sol.", "Desde aquí todo se ve más tranquilo."];
  var REJA = ["Una reja. Del otro lado todo se ve igual.", "El metal está frío."];
  var CARTEL = ["Un cartel pegado con cinta. Una esquina se está despegando.", "Avisos con fechas que ya pasaron."];
  var VENTANA = ["La ventana. Afuera el día sigue sin pedirte nada.", "Del otro lado del vidrio hay otra clase de tiempo."];
  var SOFA = ["Es un sillón viejo.", "Está hundido en el medio, justo donde todos se sientan.", "Huele a casa. A veces eso basta."];
  Y.INSPEC = {
    5: VENTANA, 40: VENTANA, 63: VENTANA, 64: VENTANA,
    6: ["Una puerta cerrada."],
    12: ["La mesa. Hay un lugar para cada quien."], 13: ["La mesa. Hay un lugar para cada quien."],
    14: SOFA, 15: SOFA, 43: SOFA,
    16: ["La barra de la cocina. Huele a algo que ya se enfrió.", "Alguien dejó la taza de siempre en su lugar."],
    66: ["El refri. Zumba bajito, como siempre.", "Dentro hay cosas que alguien compró pensando en ti."], 67: ["Un refri chico. Zumba bajito, como siempre."],
    68: ["El fregadero. Los platos esperan."],
    69: ["La estufa, apagada. Todavía huele a algo que se enfrió."],
    70: ["La barra de la cocina.", "Alguien dejó la taza de siempre en su lugar."],
    17: ["Una maceta con una plantita. Alguien se acuerda de regarla.", "Sigue verde. Aguanta como puede.", "La tierra está húmeda: alguien la cuida sin hacer ruido."],
    18: ESTANTE,
    57: ["Un estante con folletos y carpetas de orientación.", "Hay un folleto sobre hablar con alguien de confianza. Lo dejas donde estaba."],
    21: ["Un arbusto. Algo se mueve adentro; seguro es un pájaro.", "Hojas verdes, cada una distinta."],
    22: REJA, 47: REJA, 48: REJA, 79: REJA, 53: REJA, 54: REJA, 55: REJA, 56: REJA,
    23: ["Una farola. Se prende sola cuando oscurece.", "El poste está tibio por el sol."],
    28: CARTEL, 60: ["Un cartel con un sol dibujado. Dice algo sobre cuidar cómo te sientes."], 61: ["Avisos del consejo estudiantil y un par de fechas de exámenes."],
    31: ["El pizarrón. Quedan restos de tiza de la clase anterior."], 32: ["El pizarrón. Quedan restos de tiza de la clase anterior."],
    33: ["Un pupitre con rayones de generaciones de alumnos.", "Alguien dibujó una carita en la esquina.", "Cada quien en su lugar, como si siempre hubiera sido así."],
    34: ["Un casillero cerrado con candado.", "Adentro suena algo metálico cuando lo golpeas sin querer."],
    35: ["La puerta de un aula. Está cerrada."],
    46: ["Una puerta con el letrero de Orientación. Está cerrada."],
    37: BANCA, 62: BANCA,
    38: ["Un árbol. Da buena sombra.", "El tronco tiene unas iniciales rayadas. No son tuyas."],
    41: ["Un escritorio con papeles apilados.", "Cada papel parece importante para alguien."],
    65: ["Un escritorio con papeles apilados.", "Cada papel parece importante para alguien."],
    58: ["La parada del camión."], 59: ["La parada del camión."]
  };
})();
