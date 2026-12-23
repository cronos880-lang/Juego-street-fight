# Duelo al ocaso

Juego de lucha 2D con diez personajes, diez escenarios y diez temas musicales. La música depende del personaje de J1. También determina el escenario salvo en Campeonato. Cada asalto dura hasta 60 segundos.

- **Contra CPU** permite elegir entre dificultad fácil, normal o difícil.
- **Campeonato 1J** enfrenta a los diez luchadores en una liga de nueve jornadas.
- **Campeonato 2J** permite disputar la liga por turnos y jugar directamente uno contra otro cuando coincidan los dos jugadores.
- **Duelo 2J** permite jugar en la misma pantalla. Elige a J1 en la cuadrícula y pulsa el botón Jugador 2 para recorrer los rivales. No incluye partidas por Internet.

**[Descargar el juego completo en ZIP](https://raw.githubusercontent.com/cronos880-lang/Juego-street-fight/main/Duelo-jugable.zip)** · [Vídeo de demostración](demo/Combate.mp4)

Descomprime el ZIP y abre **Duelo-jugable.html** con Chrome, Edge o Firefox. Funciona sin conexión. Si descargas el repositorio completo, también puedes abrir **index.html**.

![Kaíro y Naya en el escenario del juego](demo/Duelo.jpg)

## Nuevos luchadores

- **Zahra** combate en la Terraza del Nilo, con arena en movimiento y el tema instrumental *Danza de las dunas*.
- **Mako** combate bajo la lluvia en el Puerto de la tormenta, con el tema instrumental *Acero y trueno*.

Los campeonatos de diez participantes tienen su propio guardado. Para terminar una liga de ocho, utiliza la versión 5.5 en el mismo navegador y origen.

## Campeonato

Elige personaje y dificultad. Te enfrentas una vez a cada uno de los otros nueve luchadores. Se sortean nueve escenarios distintos para la liga. El motor simula los encuentros entre rivales controlados por la máquina. Perder un combate no te elimina.

En **Campeonato 2J**, elige a J1 en la cuadrícula y pulsa **Jugador 2** hasta elegir al segundo luchador. J1 juega a la izquierda y J2 a la derecha, cada uno con sus controles. En ocho jornadas juega primero J1 contra la máquina y después J2 contra la máquina. En la jornada en que coinciden, ambos juegan a la vez. Cada participante disputa nueve combates y ambos comparten clasificación.

Los controles táctiles pasan al jugador que tenga el turno. Para el enfrentamiento directo podéis utilizar un teclado compartido, dos mandos o la pantalla táctil de J1 y un mando para J2.

En la clasificación, las fichas de J1 (dorado) y J2 (turquesa) permanecen arriba y coinciden con sus filas. Quien todavía no ha jugado aparece sin puesto. El panel de la jornada indica a quién le toca luchar y cuándo se enfrentan J1 y J2. Tras ese duelo muestra el resultado.

Después de cada jornada verás los cinco resultados con la vida restante y la clasificación por victorias (V), empates (E), derrotas (D) y diferencia de vida. Gana quien acumule más victorias. En caso de empate se compara la suma de vida propia menos la del rival en cada combate y luego el daño total causado. Si todo coincide, se comparte el título.

Para continuar elige el mismo modo, personajes en el mismo orden y dificultad en el mismo navegador. Se guarda cada combate terminado hasta completar la liga, incluso entre los turnos de J1 y J2. Si el navegador bloquea el almacenamiento local, el progreso solo dura mientras mantengas la página abierta.

## Mandos y teclado

Conecta el DualShock 4 mediante USB o mantén pulsados SHARE y PS hasta que parpadee y empareja Wireless Controller por Bluetooth. Pulsa un botón en la ventana del juego y abre **Controles** para verificar la asignación del navegador. Se recomienda Chrome o Edge con el mapa estándar.

Contra la CPU, el mando controla a J1. En versus local, un solo mando controla a J2 y J1 usa el teclado. Con dos mandos, el primero controla a J1 y el segundo a J2. También podéis compartir teclado.

| Acción | J1 | J2 | DualShock 4 |
| --- | --- | --- | --- |
| Mover | ← → | J L | Cruceta o stick izquierdo |
| Salto | ↑ | I | Arriba |
| Guardia | ↓ | K | Abajo o círculo |
| Puño | F | U | Cuadrado |
| Patada | D | O | Cruz |
| Patada única | E | Y | R2 |
| Poder | A | H | Triángulo |
| Pausa | P | Retroceso | Options |

En el menú, L1 cambia de modo, R1 cambia de rival y Options inicia la partida. Si el navegador bloquea el audio, haz clic en la página antes de jugar.

## Personalización

Abre **Controles** y elige el jugador y la pestaña **Teclado** o **Mandos**. Pulsa una asignación y luego la tecla, el botón o el eje que quieras usar. Si ya estaba asignado se intercambia con el anterior. Esc cancela la captura. El navegador guarda los cambios automáticamente si permite almacenamiento local. Para probarlos, pulsa los botones sin seleccionar ninguna asignación.

En **Mandos**, el desplegable permite asignar cada dispositivo, usar el reparto automático o dejar al jugador sin mando. Pulsa un botón de cada mando para que el navegador lo detecte. Los dispositivos sin distribución estándar pueden necesitar una asignación manual. Dos mandos idénticos se distinguen por el orden en que los presenta el navegador.

## Patadas únicas

Pulsa **E** (J1), **Y** (J2), **R2** o **Única** en la pantalla táctil. Se inician en el suelo y no consumen energía. La patada normal, el barrido y el rodillazo mantienen sus controles.

| Personaje | Patada | Efecto |
| --- | --- | --- |
| Kaíro | Mortal de fuego | Golpea y retrocede con una voltereta. |
| Naya | Remolino azul | Salta hacia delante girando en el aire. |
| Roko | Talón sísmico | Levanta la pierna y golpea al descender. |
| Rin | Luna roja | Hace un mortal hacia delante antes de extender la pierna. |
| Zhen | Grulla ascendente | Lanza al rival hacia arriba. |
| Sol | Rueda solar | Enlaza un golpe bajo y un giro. |
| Nexo | Tijera fugaz | Atraviesa rápidamente la distancia con un salto bajo. |
| Ira | Avalancha | Se eleva y cae en diagonal sobre el rival. |
| Zahra | Media luna | Gira la pierna desde abajo y remata en alto con un arco dorado. |
| Mako | Ancla | Recoge la rodilla y baja con una patada eléctrica. |

## Técnicas del jugador 1

| Tecla | Acción |
| --- | --- |
| ← y → | Desplazarse |
| ↑ | Saltar |
| ↓ o espacio | Bloquear |
| F | Puñetazo |
| D | Patada |
| A | Poder especial, consume 40 de energía |
| ↓ + F | Gancho ascendente |
| → + D | Rodillazo de avance |
| ↓ + D | Barrido |
| F o D durante un salto | Puñetazo o patada aérea |
| P o Esc | Pausar o continuar |

En móvil abre el juego en el navegador y gira la pantalla en horizontal. Al iniciar el combate aparecen los botones táctiles. Para hacer un gancho, mantén pulsado **Cubrir** y toca **Puño**. Para el rodillazo, mantén la flecha derecha y toca **Patada**.

## Poderes especiales

Pulsa **A** (J1), **H** (J2), **Triángulo** o **Poder** en la pantalla táctil con los pies en el suelo y al menos 40 de energía. Mantén el botón un segundo para disparar automáticamente con un 50 % más de daño, redondeado al entero más cercano. Soltar antes lanza el ataque normal. Ambas versiones gastan 40 de energía y puedes recibir golpes mientras cargas.

| Personaje | Ataque | Defensa |
| --- | --- | --- |
| Kaíro | Sol ardiente lanza una bola de fuego a distancia. | Salta sobre ella o bloquea para reducir el daño. |
| Naya | Rayo azul avanza a toda velocidad y golpea a media distancia. | Salta, bloquea o mantente fuera de su alcance. |
| Roko | Falla sísmica recorre el suelo y rompe la guardia. | Salta cuando se acerque la onda. |
| Rin | Flor carmesí marca la posición del rival y estalla medio segundo después. | Sal del círculo antes del impacto. |
| Zhen | Vendaval levanta un ciclón que alcanza al rival en el aire. | Bloquea en el suelo. |
| Sol | Disco solar rebota en el extremo de la pantalla. | Salta y vigila el regreso. |
| Nexo | Pulso láser cruza la arena a gran velocidad. | Anticipa el salto o bloquea. |
| Ira | Cometa polar cae sobre la posición inicial del rival. | Muévete en cuanto aparezca la marca. |
| Zahra | Cobra de arena se desliza por el suelo y acelera. | Salta cuando se acerque o bloquea. |
| Mako | Trueno gemelo marca el suelo y descarga dos rayos. | Sal de la zona marcada o bloquea. |

## Desarrollo

El juego está escrito en JavaScript y se dibuja con Canvas 2D. La versión descargable lleva los gráficos y la música integrados. Para jugar no necesitas las herramientas de desarrollo.

Para regenerar los archivos con Node.js 22, npm y Python 3, ejecuta desde la raíz del proyecto

```sh
npm ci
npm run build
```

Para probar el juego en Chromium con Playwright

```sh
npx playwright install chromium
npm test
```

Puedes indicar la ruta de un navegador ya instalado mediante la variable de entorno `CHROMIUM_PATH`.

- `src/` contiene la pantalla del juego, el motor de combate, el dibujo y los efectos de sonido.
- `assets/art/` contiene los dibujos originales de los personajes y los escenarios.
- `assets/audio/` contiene las diez pistas. Para regenerar los temas 1 a 7 ejecuta `python assets/audio/themes.py` con NumPy, SciPy y FFmpeg.
- `scripts/` contiene el generador del HTML y el ZIP.
- `tests/` incluye pruebas de controles, ataques y enfrentamientos.
- `demo/` conserva la simulación inicial de 30 segundos entre Kaíro y Naya, anterior a la incorporación de Roko. La partida real se decide con los controles y la IA.

## Windows 11 de 64 bits

[Descargar el instalador de Duelo al ocaso](https://raw.githubusercontent.com/cronos880-lang/Juego-street-fight/main/Duelo-al-Ocaso-Setup.exe)

Ejecuta el instalador y abre el juego desde el escritorio o Inicio. Se instala para tu cuenta sin permisos de administrador. El instalador no lleva firma digital, por lo que SmartScreen puede mostrar un aviso.

El juego funciona sin conexión en una ventana de Microsoft Edge. Si no encuentra Edge, intenta abrir el archivo local con el navegador predeterminado. Los ajustes del navegador de la versión web no se transfieren automáticamente. Para quitarlo, busca Duelo al ocaso en Configuración → Aplicaciones → Aplicaciones instaladas.

Para generar el instalador, instala las dependencias con `npm ci` y añade NSIS 3.11 con soporte amd64-unicode al PATH. Ejecuta `npm run windows` desde la raíz del proyecto. El icono está incluido en `windows/duelo.ico`.
