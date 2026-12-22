# Duelo al ocaso

Juego de lucha 2D para un jugador contra la máquina. Elige a Kaíro, Naya, Roko o Rin, selecciona a tu rival y juega un asalto de 60 segundos en dificultad fácil, normal o difícil.

**[Descargar el juego completo en ZIP](https://raw.githubusercontent.com/cronos880-lang/Juego-street-fight/main/Duelo-jugable.zip)** · [Vídeo de demostración](demo/Combate.mp4)

Descomprime el ZIP y abre **Duelo-jugable.html** con Chrome, Edge o Firefox. Funciona sin conexión. Si descargas el repositorio completo, también puedes abrir **index.html**.

![Kaíro y Naya en el escenario del juego](demo/Duelo.jpg)

## Controles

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

En móvil usa los botones táctiles. Para hacer un gancho, mantén pulsado **Cubrir** y toca **Puño**. Para el rodillazo, mantén la flecha derecha y toca **Patada**.

## Poderes especiales

Pulsa **A** o toca **Poder** con los pies en el suelo y al menos 40 de energía.

| Personaje | Ataque | Defensa |
| --- | --- | --- |
| Kaíro | Sol ardiente lanza una bola de fuego a distancia. | Salta sobre ella o bloquea para reducir el daño. |
| Naya | Rayo azul avanza a toda velocidad y golpea a media distancia. | Salta, bloquea o mantente fuera de su alcance. |
| Roko | Falla sísmica recorre el suelo y rompe la guardia. | Salta cuando se acerque la onda. |
| Rin | Flor carmesí marca la posición del rival y estalla medio segundo después. | Sal del círculo antes del impacto. |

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
- `assets/art/` contiene los dibujos originales de los personajes y el escenario.
- `assets/audio/` contiene la pista musical y el programa que genera el audio WAV con NumPy y SciPy.
- `scripts/` contiene el generador del HTML y el ZIP.
- `tests/` incluye pruebas de controles, ataques y enfrentamientos.
- `demo/` conserva la simulación inicial de 30 segundos entre Kaíro y Naya, anterior a la incorporación de Roko. La partida real se decide con los controles y la IA.
