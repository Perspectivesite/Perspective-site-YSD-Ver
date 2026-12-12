-- Generado por tools/sembrar_logros_sql.js. No lo edites a mano.
INSERT INTO logros (clave, juego, oculto) VALUES
('depresion_terminar', 'depresion', 0),
('alzheimer_terminar', 'alzheimer', 0),
('autismo_terminar', 'autismo', 0),
('ysd_lunes', 'ysd', 0),
('ysd_primera_palabra', 'ysd', 0),
('ysd_alguien_escucho', 'ysd', 0),
('ysd_sostener', 'ysd', 0),
('ysd_pausa', 'ysd', 0),
('ysd_sin_recaidas', 'ysd', 0),
('ysd_estabilizar', 'ysd', 0),
('ysd_monotono', 'ysd', 0),
('ysd_cuatro_caminos', 'ysd', 0),
('ysd_ultimo_mensaje', 'ysd', 1),
('ysd_segundo_intento', 'ysd', 1),
('ysd_lo_guarde', 'ysd', 1),
('ysd_contarlo', 'ysd', 1),
('ysd_album', 'ysd', 1),
('ysd_lo_extrano', 'ysd', 1)
ON DUPLICATE KEY UPDATE juego = VALUES(juego), oculto = VALUES(oculto);
