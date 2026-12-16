# Acto 1 — La persecució dels ingredients
## Subfase 1.1: Avinguda Mestre Serrano

La paella iba a prepararse al final de la Avinguda Mestre Serrano en Sueca. Los ingredientes son robados y el Llaurador sale tras los ladrones.

**Alcance de este prototipo:** un recorrido horizontal de 4.260 px con decorado ilustrado, cámara que acompaña al jugador, dos encuentros en la avenida y una emboscada en la rotonda y aviso **«TIRA-LI! →»** cuando se despeja el camino. No hay oleadas automáticas por temporizador. Los 2 y 3 Pèsols que se encuentran respectivamente comparten la IA y el atlas aprobado 04C. Sus corbelladas y el Remolí pueden alcanzar a varios objetivos, cada uno una sola vez por impacto.

**Reglas:** los dos encuentros de la avenida se activan cuando el primer Pèsol de cada grupo entra en el borde derecho de la pantalla, gracias al avance horizontal del jugador (nunca por temporizador ni por proximidad muy corta). La IA lo persigue desde ese mismo momento. El avance queda bloqueado temporalmente en X=1040 y X=2010 hasta derrotar a todos. La cámara sigue horizontalmente al Llaurador durante los dos encuentros. Se permite retroceder, pero los encuentros completados no reaparecen. Tras GO! y El Terrat, dos Pèsols Cabuts y un Pèsol Groc cortan el paso. Tras vencerlos y alcanzar X=3300, tres verdes entran por la izquierda en carriles separados y un segundo amarillo entra por la derecha. La barrera de X=3660 se abre cuando caen los cuatro. El progreso termina en una pantalla de transición «Cap a l’Església de Sales». El saco de arroz todavía **no** se recupera: eso corresponde al final del acto en La Via.

**Controles:** cruceta táctil en iPad, combo ×4 y Remolí; flechas/WASD, J/espacio y K en escritorio. El menú de ajustes permanece disponible.

### 1.1m · La rotonda dels Jutjats

La [referencia local del cruce](https://riberabaixa.blogspot.com/2009/09/?m=0) sitúa la placeta del Convent en la confluencia de Mestre Serrano y la ronda d’Espanya. Para reconocer el lugar desde la cámara lateral sirven la [sede judicial de la plaza](https://www.elperiodic.com/sueca/generalitat-invierte-millon-euros-para-acondicionar-nueva-sede-juzgados-sueca_764102), la [entrada con ventanales estrechos, banderas y escalones](https://www.levante-emv.com/ribera/2024/07/31/dispersion-carencias-sedes-agravan-colapso-106338798.html) y la [iglesia de Sales](https://suecaturisme.org/museus/museu-de-nostra-senyora-de-sales/). La [vista de la iglesia y su entorno](https://callejeandocallejeando.blogspot.com/2016/11/callejeando-por-sueca-valencia.html) orienta el color de la cúpula y la vegetación.

La ilustración original generada para el juego reúne las fachadas en un plano con el mismo desplazamiento que los locales. El rótulo se abrevia a «JUTJATS». La isleta, las flores, los pasos de peatones y las distancias son decisiones artísticas. No se ha podido confirmar la geometría actual de la rotonda. El jardín termina a la altura del primer carril y la calzada conserva la anchura jugable. Sales asoma por la derecha antes de la transición a la 1.2.

El **Pèsol Groc** reutiliza la animación 04C con una paleta amarilla en memoria. Al alinearse, infla los mofletes y avisa «ARRÒS!» durante 0,74 s. Un golpe durante ese aviso lo interrumpe. Una vez en vuelo, el grano recorre su carril en línea recta. Moverse arriba o abajo permite esquivarlo. Un impacto resta un corazón y comparte con las cabotadas la protección de 0,85 s. El tirador necesita estar a la vista y al alcance desde la barrera para empezar a cargar.

| Primer aviso al salir de GO! | Segundo tirador junto a los juzgados |
| --- | --- |
| ![El Pèsol Groc prepara el disparo](mestre-serrano/avis-arros.webp) | ![Grano en vuelo en la rotonda](mestre-serrano/placa-convent.webp) |

### Recorrido acordado para el acto completo
1. Avinguda Mestre Serrano y rotonda
2. Església de Sales
3. Carrer Mare de Déu
4. Plaça de l’Ajuntament
5. Carrer Sequial
6. La Via (jefe del acto)

**Fuera de alcance:** la persecución en Derbi hacia la playa, la Albufera y las PR #30 y #31, todavía independientes.

### Pruebas
Ejecutar `npm test`. `tests/avenida.test.cjs` valida con un reloj manual la transición de estados, que los encuentros no aparecen sin avanzar, el límite del escenario, la cámara, el daño múltiple, el mensaje «TIRA-LI!», el reinicio y el cierre del primer tramo. Sigue pendiente una prueba manual en un iPad físico.

### Ajuste de cámara y enemigos precolocados
Los cinco Pèsols de la avenida están situados en sus coordenadas desde el inicio del tramo. Están en reposo hasta que comienzan a asomar por el borde visible de la cámara: entonces se activa su IA y comienzan a perseguir al Llaurador sin teleportarse. La cámara únicamente desplaza X y nunca aplica temblores verticales; también en combate sigue lateralmente al Llaurador con movimiento suavizado. Se redondea la posición de la cámara al dibujar para evitar parpadeos del pixel art.

### Corrección 1.1c — cabecera estable
Título visible abreviado a «Mestre Serrano», con objetivo breve y anchuras/alturas de cabecera predefinidas. La aparición del combate ya no cambia el número de líneas ni desplaza el Canvas o los controles táctiles.


### 1.1d · Escenario ilustrado

El recorrido arranca junto a la parada de paella y los banderines. La placa de cerámica identifica la avenida durante el segundo encuentro. Al final aparece la flecha de madera hacia Sales. La recreación interpreta la calle para el juego. Como referencia de ambientación, la prensa local documenta la celebración de una paella gigante en la avenida. [Hemeroteca de El Seis Doble](https://hemeroteca.e6d.es/noticias/hui-a-sueca-paella-gegant-a-lavinguda-mestre-serrano)

Las cuatro ilustraciones generadas para esta misión se recuperaron de la sesión artística anterior. Los PNG de juego se han recortado, rotulado y reducido a su resolución de uso. Las dos hileras de fachadas y los seis adornos comparten sus respectivos atlas.

| PNG en `assets/escenarios/mestre-serrano/` | Contenido | Movimiento |
| --- | --- | --- |
| `horitzo.png` | Cielo, nubes, arrozales, tejados y campanario | 11 % de la cámara |
| `facanes.png` | Bloques con balcones, casas bajas, persianas, toldos y comercios | 76 % |
| `paviment.png` | Acera trasera, bordillo, calzada y acera delantera. El módulo enlaza horizontalmente y el bordillo delantero queda por debajo del límite de los pies | 100 % |
| `decorats.png` | Árbol, farola, parada con paella, banderines, placa «Avinguda Mestre Serrano» y flecha «Sales» | 100 % |

`src/avenida.js` define los recortes y sus posiciones en el mundo. `src/escenario.js` carga cada PNG una vez, redondea el desplazamiento de cada plano y solo dibuja piezas visibles. Los cuatro archivos suman 401.838 bytes. El motor sigue dibujando después los actores por su posición Y y, al final, el HUD. Los rótulos llevan un contorno para conservar su lectura sobre las fachadas. Otro escenario puede reutilizar el mismo dibujante cambiando las láminas, los recortes y las capas.

| Fiesta de la paella | Segundo encuentro | Salida hacia Sales |
| --- | --- | --- |
| ![Parada de paella al inicio](mestre-serrano/festa.webp) | ![Combate contra tres Pèsols junto a la placa](mestre-serrano/combat.webp) | ![Llaurador y señal hacia Sales](mestre-serrano/cap-a-sales.webp) |

Las capturas proceden del bucle real de juego en Canvas 2D. La [suite de navegador](desarrollo.md) comprueba las láminas actuales y las animaciones de Mestre Serrano, el combate, la posición del Canvas y la botonera y el reinicio. La fluidez y el tacto con dos pulgares quedan para la revisión física.
