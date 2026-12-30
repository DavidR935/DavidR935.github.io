# design.md — página de David Rangel

Lenguaje de diseño de `davidr935.github.io` y de la portada del perfil de GitHub. Se lee antes de construir o cambiar cualquier pantalla. Aprobado por David el 2026-12-29, con su regla de mayúsculas del mismo día. Sustituye a la primera propuesta (una pista de coches), que David descartó.

## Qué es y para quién
Una sola página que presenta a David con sus proyectos públicos. Está en inglés. Es para alguien que no lo conoce (un reclutador, un compañero) y le da diez segundos: tiene que quedarse con la escena y abrir un proyecto.

El público lo supuse yo; David no lo ha dicho.

## Género: Atmosphere
No se usa, se entra en ella. La página es una escena en 3D a pantalla completa, de noche, con movimiento lento y casi sin texto. Es el género de la referencia que mandó David (Night Owl, de GitSkins).

## El estilo: ciudad de neón
David lo pidió así: el boceto del callejón en 3D, con edificios como los de Cyberpunk y Tron, colores principales morado, rojo, negro y blanco, y en inglés.

- Edificios negros y escalonados, dibujados por su contorno de luz morada.
- Suelo de espejo negro con rejilla: toda la ciudad se refleja.
- Lluvia fina, cables entre torres, antenas con luz roja que respira despacio.
- Cielo negro con un resplandor morado en el horizonte y, al fondo, la silueta de una ciudad lejana.
- La escena es original. Toma el género, no copia edificios, logotipos ni personajes de esos juegos.

## El hueco: el laboratorio de la esquina
Una ciudad cyberpunk sola podría ser de cualquiera. Lo que la hace de David:

- **El local de la esquina** es su taller: en el mostrador hay un brazo robótico y unas tornamesas.
- **Sobre el local, dibujada en luz, la red de Zero to Driver:** siete entradas, dos decisiones y los catorce números entre ellas, con señales que viajan de lo que el coche siente a lo que hace. Es el rumbo de David (IA y machine learning) contado con un proyecto suyo, no con un dibujo genérico de IA.
- **Los rótulos de la ciudad hablan de él:** `@DAVIDR935` sobre el local, `機械学習` (machine learning) en la torre roja, `ロボット` (robot) y `機械 × 電子 × ソフト × AI` (mecánica × electrónica × software × IA: los proyectos donde todo se junta) en la azotea del fondo.
- **Rumbo (David, 2026-12-30):** sigue en mecatrónica, pero le gusta más la IA y el machine learning y va hacia allá, sin soltar la idea de proyectos donde todo se junte. La página lo dice en ese orden. Hasta ese día la torre roja decía `メカトロニクス` (mecatrónica).
- **Momento firma:** al elegir un letrero, la cámara vuela hasta la torre de letreros desde un ángulo distinto para cada uno, y la sección entra cuando la cámara llega.
- **Prueba:** si se borran el local y su red, queda una ciudad genérica.

## Mayúsculas (regla de David)
**Los letreros y las cosas importantes van en MAYÚSCULAS.** David, 2026-12-29.

Qué cuenta como importante lo decidí yo, y se puede corregir:

| En mayúsculas | Como se escribe normal |
|---|---|
| Los letreros de la escena | Los párrafos |
| El nombre (`DAVID RANGEL`) | El usuario bajo el nombre (`@DavidR935`) |
| Los títulos de sección y los nombres de proyecto | La frase "Pick a sign." |
| Los botones | Los avisos |

En el código el texto se escribe normal y las mayúsculas las pone el estilo (`text-transform`), salvo los letreros de la escena, que se pintan ya en mayúsculas. Los rótulos en japonés no tienen mayúsculas.

## Color
Un fondo, y cada color con un solo trabajo.

| Token | Hex | Qué significa |
|---|---|---|
| `--black` | `#050308` | La noche. Fondo y cuerpo de los edificios |
| `--purple` | `#9b4dff` | La ciudad: contornos, rejilla, ventanas. Es el color principal |
| `--purple-soft` | `#c9a6ff` | Texto secundario con brillo (el usuario, con qué está hecho un proyecto) |
| `--red` | `#ff2444` | Señal: lo que se puede abrir (letreros, enlaces) y las luces de aviso |
| `--white` | `#f6f2ff` | Texto y luz de lámpara. También: un letrero que ya abriste |

`--white-dim` y `--white-off` son el mismo blanco con menos fuerza (párrafos y letrero apagado). No hay otros colores. Si algo es rojo y no es una luz de aviso, se puede tocar.

## Tipografía
Una familia: **Chakra Petch**, de cortes angulares. Va guardada dentro del sitio (licencia OFL).

| Token | Uso | Tamaño | Peso |
|---|---|---|---|
| `--f-name` | Nombre | 48 a 90 px, según la pantalla | 700 |
| `--f-title` | Título de sección | 32 px | 700 |
| `--f-lead` | Usuario, frase y nombre de proyecto | 20 a 21 px | 400 a 700 |
| `--f-body` | Texto de sección | 17 px | 400 |
| `--f-sign` | Letreros como botón (celular) | 16 px | 700 |
| `--f-ui` | Botones, notas y avisos | 15 px | 500 |

Sin etiquetas encima de los títulos.

## Espaciado, esquinas y líneas
- Espaciado: 4 / 8 / 16 / 24 / 32, más 48 y 64 (`--s1` a `--s7`).
- Esquinas: en vez de radio, un corte diagonal de 10 px (`--cut`). En botones va en dos esquinas opuestas; en la hoja del celular, en la esquina de arriba.
- Líneas de marco: 1.5 px (`--line`).

## Movimiento
- Es lento y todo se asienta: nada rebota ni aparece de la nada.
- La cámara se mece despacio para que se note la profundidad. La lluvia cae sin cortes y las estelas recorren la avenida.
- Al elegir un letrero la cámara viaja hacia él y frena sola (más o menos 1.2 s). La sección entra cuando la cámara llega.
- La interfaz usa una sola duración (`--t`, 500 ms) y una sola curva (`--settle`).
- Botón **PAUSE THE CITY** / **WAKE THE CITY**. Con "reducir movimiento" activado en el sistema, la ciudad arranca en pausa y los cambios de cámara son un corte.
- La escena se detiene sola cuando la pestaña no está a la vista.

## Iconos
Ninguno. Los controles y los letreros son palabras.

## Sonido
Solo si David pone un loop suyo; él produce música, así que el sonido tiene que ser de él. Sin loop no hay botón de sonido.

## Voz
En inglés. Directa, curiosa, de humor seco.

**La frase bajo el nombre tiene que sonar profesional** (David, 2026-12-30): dice qué es y en qué trabaja, con sustantivos concretos, sin metáforas. Abarca mecatrónica, IA, machine learning y sistemas embebidos, y es breve.

1. "Mechatronics student. AI, machine learning and embedded systems."
2. "Pick a sign."
3. "PAUSE THE CITY" y "WAKE THE CITY" (los botones dicen lo que hacen).
4. "No signal from this one yet." (proyecto sin descripción)
5. "The city didn't load. Everything is still here, just without the neon."

## Los tres momentos
- **Vacío:** un proyecto sin descripción sale como letrero apagado, con "No signal from this one yet.". Hoy es Victor Module Robot.
- **Error:** si el navegador no puede con el 3D, queda una imagen fija de la ciudad, los cuatro letreros pasan a ser botones y aparece el aviso de la frase 5. Todo lo demás funciona igual.
- **Victoria:** un letrero ya abierto se queda encendido en blanco. Con los cuatro abiertos, el rótulo del local cambia a "THANKS FOR LOOKING AROUND".

## Las piezas

### 1. La página (`davidr935.github.io`)
Un trabajo: que el visitante abra un proyecto.

```
+----------------------------------------------------------------+
|                         |torre|   [PROJECTS]      |torre roja| |
|  DAVID                  |     |   [ABOUT]         | 機械      | |
|  RANGEL                 |     |   [MUSIC]         | 学習      | |
|  @DavidR935             |     |   [CONTACT]                    |
|                               [ @DAVIDR935 ]   (la red)        |
|  Mechatronics student. AI...  | el local  |  [máquina]         |
|  Pick a sign.            ____________________                  |
|  [PAUSE THE CITY] [GITHUB]   reflejo en el suelo               |
+----------------------------------------------------------------+
```

- **Computadora** (900 px de ancho o más, apaisada y con 560 px de alto o más): texto a la izquierda, escena a la derecha. Los cuatro letreros rojos de la escena son el menú; se abren con clic o con teclado (Tab y Enter). La sección ocupa el lugar del texto y se cierra con BACK TO THE CITY o con Esc.
- **Celular:** la escena arriba, el nombre debajo y los cuatro letreros como botones. La sección sube desde abajo como una hoja. Mientras está abierta, el nombre y los botones se retiran para que la ciudad se vea sobre la hoja.
- **Sin 3D o sin scripts:** la página es un documento normal, con la imagen fija y las cuatro secciones una debajo de otra.
- Cada sección tiene su dirección (`#projects`, `#about`, `#music`, `#contact`), así que el botón de atrás del navegador funciona.

### 2. La portada del perfil (`github.com/DavidR935`)
GitHub solo deja texto e imágenes. Va una portada con la ciudad vista de frente, el nombre y la misma frase de la página, y debajo un tablero de seis paneles con datos públicos de GitHub; toda la portada lleva a la página. Lo dibuja `herramientas/tablero.py` del repositorio del perfil. Si cambia la ciudad o la frase, se saca otra vista y se vuelve a dibujar.

## Contenido
Solo lo que ya es público en GitHub.

| Letrero | Qué muestra | Estado |
|---|---|---|
| PROJECTS | Zero to Driver, Track Inspector, LoL Player Card, Victor Module Robot | Los dos primeros salen de sus repositorios. La línea de LoL Player Card la propuse yo. Victor Module Robot sale apagado hasta que David diga qué es |
| ABOUT | Estudiante de Ingeniería Mecatrónica en el Tec de Monterrey; que va hacia IA y machine learning, con Zero to Driver como ejemplo; Python, NumPy, C, C++, C#; Arduino, ESP32, sistemas embebidos | Sale del perfil y de lo que David dijo el 2026-12-30. Las frases en inglés sobre el rumbo las redacté yo |
| MUSIC | Que hace DJ y produce música, y que Track Inspector salió de ahí | Solo hay una línea pública. Con un enlace (SoundCloud, Spotify) gana contenido |
| CONTACT | LinkedIn y GitHub | El LinkedIn es el que David ya tiene público en su perfil de GitHub. El correo no se publica |

## Cómo está hecho
Un sitio estático, sin paso de compilación.

| Archivo | Qué hace |
|---|---|
| `index.html` | Todo el contenido, como documento normal |
| `css/site.css` | El sistema (variables en `:root`) y las tres disposiciones |
| `js/main.js` | Secciones, direcciones, teclado, pausa y el respaldo sin 3D |
| `js/city.js` | La escena: edificios, letreros, cámara, lluvia |
| `vendor/three/` | three.js 0.160 (licencia MIT), guardado en el sitio |
| `assets/` | Tipografía, imagen fija (`city.jpg`), tarjeta de enlace (`card.jpg`) e icono |

- La página no pide nada a otros servidores.
- En pantallas chicas o equipos modestos la escena baja de calidad sola (menos resolución, menos lluvia, menos edificios al fondo).
- Para probar: `?city=off` muestra la página sin 3D y `?city=fail` ensaya el error.
- `bocetos/` y los archivos `boceto*` son los bocetos descartados: no se publican (`.gitignore`).
- Las imágenes fijas y la portada salen de la misma escena, con las herramientas de la carpeta `herramientas/` (no se publica).

## Rendimiento
Medido el 2026-12-30 en la laptop de David, con la ventana de 1920 × 1060. Ahí el navegador dibuja la escena con la gráfica integrada (Intel UHD), no con la dedicada, y la versión anterior la ocupaba casi entera: por eso la página se trababa en cuanto había otra cosa abierta.

| | Antes | Ahora |
|---|---|---|
| Tiempo por cuadro | 32 a 36 ms | 14.5 ms |
| Gráfica integrada ocupada con la página abierta | 95 % | 41 % |
| Cuadros por segundo en reposo | los que alcance (unos 28, a tirones) | 30 parejos |
| Cuadros por segundo en el vuelo de cámara | los que alcance | 60 |

Qué cambió, todo en `js/city.js`:
- El suavizado de bordes se aplica solo a la escena; el brillo y la salida trabajan sobre una copia sin él. El espejo del suelo va sin suavizado y a media resolución, y el brillo a media resolución. La imagen es la misma y el cuadro a todos los píxeles baja de 36 a 23 ms.
- En reposo la ciudad se dibuja 30 veces por segundo; en el vuelo de cámara, tantas como dé la pantalla.
- En gráficas integradas Intel la escena se dibuja con 1.1 millones de píxeles como máximo (`MODEST`) y el navegador la estira. En 1920 × 1060 son 1411 × 779: se ve algo más suave. El texto de la página no cambia.
- Red de seguridad para cualquier equipo: si en los primeros segundos no llega a 25 cuadros por segundo, pasa a la mitad de píxeles, una sola vez.
- `createCity(…, { full: true })` dibuja todos los píxeles; es para las capturas.

Probado y descartado:
- Quitar el suavizado del todo: 13.7 ms, pero con bordes dentados y líneas finas cortadas.
- Suavizado ×2 en vez de ×4: casi no ahorra.
- Sacar la ciudad lejana del espejo del suelo: la diferencia quedó dentro del ruido de la medida.
- Que la página mida sus cuadros y ajuste sola la nitidez: la gráfica integrada baja su reloj cuando descansa, la medida sale inflada y la escena terminaba en la nitidez mínima.

Ciudad ampliada el 2026-12-30 (cielo en cúpula con resplandor en el horizonte, ciudad lejana pintada en una banda, red sobre el local, luces de aviso que respiran). Pesa lo mismo que la anterior:

| | Anterior | Ampliada |
|---|---|---|
| Tiempo por cuadro, las dos vivas y en tandas alternadas de 8 cuadros | 13.63 ms; en otra pasada, 11.86 ms | 13.62 ms; en otra pasada, 12.01 ms |
| Llamadas de dibujo por cuadro | 255 | 266 |
| Gráfica integrada ocupada, alternando cada 9 s | 39 % | 41 % (cada segundo varía entre 27 y 53 %) |
| Lo mismo más tarde, con la laptop en otro estado, alternando cada 13 s | 62 y 57 % | 59 y 60 % |

Para comparar dos versiones en esta laptop hay que tenerlas vivas a la vez y alternarlas (`comparar` en `medir.html`): medir una y luego la otra no sirve, porque de una corrida a la siguiente el mismo código pasa de 13 a 24 ms por cuadro. Todo lo nuevo se mueve con el reloj de la escena, así que la pausa lo detiene.

Sin medir: un celular real y otras gráficas integradas (AMD, Intel Iris). Las cifras salen de las páginas de prueba de `herramientas/` (`medir.html`, `bucle.html`) y del contador de uso de la gráfica de Windows, con el panel del navegador oculto: falta verla en pantalla.

## Enfoques considerados
1. **GitSkins.** Lo más rápido, pero queda en su dominio, con la plantilla que usan todos, y publicar es de paga o limitado. Descartado.
2. **Solo mejorar el perfil.** GitHub no permite 3D ni interacción ahí. Se queda corto.
3. **Pista de coches de Zero_to_Driver, vista desde arriba.** Descartado por David: plano, y las tarjetas encimadas se veían mal.
4. **Tres bocetos retro cyberpunk:** pixel art, synthwave y callejón en 3D. David eligió el 3D y pidió llevarlo al estilo Cyberpunk y Tron, en morado, rojo, negro y blanco, y en inglés. Es lo construido.

## Decisiones mías, por corregir
- **Qué va en mayúsculas** (la tabla de arriba).
- **Letrero abierto en blanco:** funciona como el enlace visitado de toda la vida, y de paso marca en cuál estás.
- **Japonés en los rótulos:** es ambientación. Si el equipo de quien visita no puede dibujar japonés, salen en inglés.
- **Los botones miden 47 px de alto** para que se toquen bien con el dedo.
- **Las frases del rumbo** (2026-12-30): la del nombre, el segundo párrafo de ABOUT y «Neuroevolution from scratch» en Zero to Driver las redacté yo a partir de lo que dijo David. La del nombre no pasa de unas 74 letras: con más ocupa un cuarto renglón en celular y sube el nombre 28 px sobre el local.
- **La torre roja no se abre** aunque sea roja: es el rótulo grande del barrio, como antes.

## Límites conocidos
- La velocidad en un celular real no está medida: las pruebas se hicieron en la computadora, emulando la pantalla.
- El modo "reducir movimiento" se probó con el botón de pausa, que usa el mismo camino; no con el ajuste del sistema.
- El vuelo de cámara se midió en vivo el 2026-12-29, en tamaño de computadora: la sección entra 0.7 s después del clic, a entre 35 y 53 cuadros por segundo en la laptop. Después de aligerar la escena (ver «Rendimiento») no se ha vuelto a medir en pantalla.
- En pantallas muy bajas (un celular acostado) el primer pantallazo se desplaza y el nombre queda encima de la escena.

## Lista de comprobación
La de las reglas de interfaz de David. Pasada el 2026-12-29:

- Género: Atmosphere, y encaja porque la página se recorre, no se usa.
- Un fondo y un acento (morado); el rojo y el blanco significan algo.
- Una familia, cero iconos, una escala de espaciado, un corte de esquina.
- Un trabajo (abrir un proyecto) y un protagonista (el local con su torre de letreros).
- Sin emojis. Los dos degradados que hay oscurecen el fondo para que el texto se lea.
- El movimiento se asienta.
- Vacío, error y victoria diseñados.
- El texto suena a persona.
- Momento firma: el vuelo de cámara al letrero.
- Sin el local y su red, la ciudad es genérica.
