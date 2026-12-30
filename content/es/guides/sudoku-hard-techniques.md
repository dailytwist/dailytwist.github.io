path: tecnicas-de-sudoku-dificil
title: Técnicas de sudoku difícil: pares, tríos y X-Wing
desc: Cinco técnicas para sudokus difíciles y expertos, cada una en un tablero real de nuestro libro, con datos de cuántas veces las vas a necesitar.
---
En un sudoku difícil llega un momento en que ningún número tiene un sitio claro. Se avanza tachando posibilidades hasta que una casilla cede. Para eso necesitas notas: números pequeños que muestran lo que cada casilla todavía puede tener.

Revisamos qué técnicas necesitan nuestros sudokus difíciles y expertos. La lista es más corta de lo que mucha gente cree.

| Técnica | Difíciles que la necesitan | Expertos que la necesitan |
|---|---|---|
| Par apuntador | 93% | 91% |
| Par reclamante | 23% | 53% |
| Par desnudo | 22% | 46% |
| Trío desnudo | 0% | 76% |
| Par oculto | 0% | 17% |
| X-Wing | 0% | 16% |

Apréndelas en este orden. La primera abre ella sola casi todos los difíciles.

## Par apuntador
En una caja, todos los lugares de un número están en la misma fila o columna. No sabes cuál es, pero sabes que el número estará en esa línea y dentro de esa caja. Así que no puede ir en ningún otro sitio de la línea.

{{sudoku:Pointing pair}}

El par reclamante es la misma idea vista desde el otro lado. Si en una fila un número solo cabe dentro de una caja, el resto de la caja no puede tenerlo.

## Par desnudo
Dos casillas de la misma fila, columna o caja solo pueden tener los mismos dos números. Una se queda con el primero y la otra con el segundo. Nadie más puede usarlos.

{{sudoku:Naked pair}}

## Trío desnudo
Lo mismo con tres casillas y tres números. Lo que despista es que no hace falta que cada casilla muestre los tres. Casillas con 2 y 3, con 3 y 6 y con 2 y 6 forman un trío perfecto.

{{sudoku:Naked triple}}

## Par oculto
Aquí dos números solo caben en dos casillas de una fila, columna o caja, pero esas casillas llevan también otras notas. Esas otras notas son un disfraz. Táchalas.

{{sudoku:Hidden pair}}

Para encontrarlo, deja de leer casillas y empieza a leer números. Pregunta «¿dónde puede ir el 7 en esta caja?» y luego lo mismo con el 9.

## X-Wing
Esta mira el tablero entero. En dos filas, un número tiene exactamente dos lugares posibles, y están en las mismas dos columnas. El número ocupará dos esquinas opuestas de ese rectángulo, así que las dos columnas quedan servidas. Puedes tacharlo en el resto de ellas. Funciona igual cambiando filas por columnas.

{{sudoku:X-Wing}}

## Qué hacer cuando nada funciona
Primero revisa tus notas. Casi todos los atascos vienen de una nota que debía haberse tachado diez minutos antes. Si están bien, toca **Pista** en [nuestro sudoku](/games/sudoku/). Dice cuál es la técnica más fácil que sirve en ese momento y te enseña las casillas, y la jugada la haces tú.
