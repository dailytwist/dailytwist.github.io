path: como-resolver-un-sudoku
title: Cómo resolver un sudoku: dos jugadas para principiantes
desc: Aprende las dos jugadas básicas del sudoku con tableros reales. Con ellas terminas todos los sudokus fáciles y medios de nuestro libro, sin adivinar.
---
El sudoku parece un juego de números, pero nunca sumas nada. La regla es corta: cada fila, cada columna y cada caja de 3 por 3 tiene los números del 1 al 9, una sola vez. De esa regla salen dos jugadas sencillas, y llegan muy lejos.

¿Hasta dónde? Resolvimos paso a paso los 960 sudokus de nuestro libro y apuntamos qué necesitó cada uno. Los 240 fáciles se terminan solo con la primera jugada, mirando únicamente las cajas. Los medios necesitan las mismas dos jugadas, también en filas y columnas.

## Primera jugada: el único lugar posible
Elige un número y una caja. Tacha todas las casillas de la caja que comparten fila o columna con ese número. Si queda una sola casilla, el número va ahí.

{{sudoku:Only place left}}

Hazlo con el número que más aparece en el tablero. Si ves siete veces el 5, los dos últimos casi se regalan. Luego toma el siguiente número más repetido. En un sudoku fácil puedes dar vueltas así hasta llenarlo, y son unos 43 pasos.

## Segunda jugada: el único número posible
Esta parte de la casilla y no del número. Toma una casilla vacía y mira todo lo que hay en su fila, su columna y su caja. Si ya aparecen ocho números distintos, va el noveno.

{{sudoku:Only number left}}

Cuesta más verla, porque hay que mirar en tres direcciones a la vez. Guárdala para casillas con la fila, la columna y la caja bastante llenas.

## Una rutina que funciona
1. Recorre los números del 1 al 9 y coloca todo lo que puedas con la primera jugada.
2. Cada número que pones ayuda a otros, así que da otra vuelta.
3. Cuando una vuelta entera no dé nada, busca casillas muy rodeadas y prueba la segunda jugada.
4. Solo entonces empieza a escribir notas.

## Tres costumbres que conviene dejar
**Adivinar.** Un número al azar puede fallar veinte casillas después, y no sabrás cuál estaba mal. Si tienes ganas de adivinar, hay un paso que todavía no has visto.

**Escribir notas desde el principio.** Un sudoku fácil lleno de notas se lee peor. Úsalas cuando las jugadas sencillas se acaben.

**Mirar siempre la misma esquina.** Si en una caja no pasa nada, déjala. Un número puesto al otro lado del tablero suele abrirla.

Cuando las dos jugadas dejen de funcionar, estás listo para [los pares, los tríos y el X-Wing](/guides/sudoku-hard-techniques/).
