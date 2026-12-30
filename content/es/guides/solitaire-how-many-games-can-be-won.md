path: cuantos-solitarios-se-pueden-ganar
title: ¿Cuántos solitarios se pueden ganar? Jugamos 10.000
desc: Una computadora jugó 10.000 partidas de Klondike. Se pueden ganar al menos el 77,5% robando una carta y el 66,3% robando tres. Esto es lo que aprendimos.
---
Todo el que juega al solitario ha culpado alguna vez a las cartas. A veces con razón. Para saber cuántas, escribimos un programa que juega al Klondike y le dimos 10.000 partidas: 5.000 robando una carta y 5.000 robando tres.

## El resultado
| | Robar una | Robar tres |
|---|---|---|
| Partidas jugadas | 5.000 | 5.000 |
| Ganadas por el programa | 3.876 | 3.315 |
| Porcentaje | 77,5% | 66,3% |
| Movimientos de cartas habituales | 86 | 89 |

Son cifras mínimas. El programa sabe dónde está cada carta, prueba muchos caminos y se rinde después de 30.000 posiciones. Seguro que algunas de las que dejó también se podían ganar. La respuesta honesta es: al menos tres de cada cuatro partidas robando una, y al menos dos de cada tres robando tres.

## Por qué tú ganas menos
El programa ve las cartas tapadas y tú no. Cuando hay que elegir cuál de dos sietes rojos mover, él sabe cuál esconde el as. Tú solo puedes suponerlo.

Por eso deshacer no es hacer trampa en nuestra versión. Te da un poco de lo que tiene el programa: la posibilidad de mirar y elegir otra vez.

## Qué tenían en común las partidas ganadas
**Abrieron pronto las columnas largas.** La última columna empieza con seis cartas tapadas. Si siguen ahí, la partida casi siempre se pierde.

**Dejaron el mazo para después.** Robando una, las cartas del mazo siempre están a mano. Las tapadas no. Si un movimiento en las columnas da la vuelta a una carta, hazlo antes de tocar el mazo.

**No subieron cartas con prisa.** Los ases y los doses pueden subir enseguida. Un cinco quizá haga falta para sostener un cuatro. Una regla segura: sube una carta cuando ya estén arriba las dos del otro color que valen uno menos.

**No vaciaron columnas sin un plan.** Una columna vacía solo sirve si hay un rey esperando.

## Qué hicimos con esto
Guardamos 1.000 partidas ganables para cada regla y tiramos el resto. Todas las partidas de [nuestro solitario](/games/solitaire/) salen de esa lista. Si te atascas, había un camino, y deshacer te lleva de vuelta a él.
