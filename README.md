# 1942 Force · Alas del Pacífico

![Pantalla de inicio](force/captures/menu1280.jpg)

Arcade aéreo vertical original. Diez misiones, oleadas de cazas y bombarderos, diez enfrentamientos con fortalezas y mejoras que se recogen en vuelo. El progreso se comparte entre dificultades y el récord se guarda por separado en cada dispositivo con almacenamiento local.

## Versión 2.0

Elige Fácil, Normal o Difícil antes de despegar. Empiezas con cinco, cuatro o tres vidas respectivamente. También cambian la resistencia enemiga, la frecuencia de disparo y la velocidad de los proyectiles. El disparo automático alterna seis sonidos de cañón de tono grave.

Después de Cabo Nocturno te esperan Costa de Ceniza, Arrecife Rojo, Canal del Viento, Tormenta Negra y Último Bastión. Al reiniciar una de estas misiones, el avión lleva el cañón triple. Para actualizar en Android, instala el nuevo APK sobre la versión anterior.

## Descargas

- [Instalador para Windows x64](https://raw.githubusercontent.com/cronos880-lang/Juego-street-fight/1942_Force/force/releases/1942-Force-Setup.exe). Instala en la cuenta actual y abre el juego local en una ventana de Edge. Si falta Edge, se intenta usar el navegador predeterminado. El instalador no lleva firma digital.
- [APK para Android](https://raw.githubusercontent.com/cronos880-lang/Juego-street-fight/1942_Force/force/releases/1942-Force.apk). Android 8 o posterior con WebView actualizado. Aplicación firmada con certificado propio, distribuida fuera de Google Play. Funciona sin conexión.
- [ZIP portátil](https://raw.githubusercontent.com/cronos880-lang/Juego-street-fight/1942_Force/force/releases/1942-Force-Portable.zip). Extrae todo y abre web/index.html en un navegador moderno.
- En Safari para iPhone, abre la web servida por HTTPS y usa Compartir → Añadir a pantalla de inicio. La caché sin conexión depende del navegador.

## Mandos

El avión dispara automáticamente. El punto azul del centro de la cabina indica la zona vulnerable al fuego enemigo. Encadena derribos antes de que pasen 2,3 segundos para multiplicar los puntos hasta ×5.

| Acción | Teclado | Mando estándar | Pantalla |
| --- | --- | --- | --- |
| Cambiar dificultad | ↑ en el menú | Arriba en la cruceta | Seleccionar nivel |
| Despegar | Intro | Botón inferior | Cambiar dificultad | ↑ en el menú | Arriba en la cruceta | Seleccionar nivel |
| Despegar |
| Volar | Flechas o WASD | Stick izquierdo o cruceta | Arrastrar |
| Tonel evasivo | Espacio | Botón inferior | Tonel |
| Bomba | X | Botón derecho | Bomba |
| Pausa | P o Esc | Start | II |
| Precisión | Mayús izquierda | Inclinar ligeramente el stick | Arrastrar despacio |

El tonel protege durante 0,85 segundos y vuelve a estar disponible a los cuatro segundos. Las bombas se reservan para destructores y baterías costeras. Acércate al objetivo para mover la mira amarilla y pulsa X. La explosión despeja los proyectiles cercanos. Si no hay blanco, no gastas munición. Cada dos objetivos destruidos se suelta una recarga B que debes recoger. Recoge P para mejorar el cañón, ✦ para añadir escoltas, B para reponer bombas y + para reparar el avión. Usa F para pantalla completa y M para sonido.

![Combate](force/captures/mission1280.jpg)

## Desarrollo

El juego está en `force/web`. Se puede servir por HTTPS como aplicación web instalable. La simulación se actualiza a 120 pasos por segundo y el dibujo se sincroniza con la pantalla, hasta 16,6 millones de píxeles. La resolución de las ilustraciones es fija. El motor reproduce la música y los efectos mediante Web Audio.

Desde `force/` se puede ejecutar `bash packaging/build.sh` con NSIS 3.11 y Python 3 para Windows y ZIP. Para Android, `bash packaging/android.sh` usa Java 21 y necesita las variables TOOLS (ruta absoluta a Android Build Tools 35), ANDROID_JAR (plataforma 35), ECJ (compilador Eclipse 3.38), KEYSTORE y FORCE_PASS. Las claves de firma se mantienen fuera del repositorio. Usa un certificado de firma propio para las compilaciones independientes.

Tras instalar las dependencias del repositorio con npm ci, ejecuta `node packaging/test.cjs` desde `force/` con Chromium de Playwright o CHROMIUM_PATH. Las pruebas automatizadas simulan controles, progresión, derrota, desbloqueos y recarga sin conexión. Para verificar las transiciones de misión se fuerza la derrota de los jefes.

La rama [main](https://github.com/cronos880-lang/Juego-street-fight/tree/main) conserva Duelo al ocaso.
