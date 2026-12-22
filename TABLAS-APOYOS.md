# Tablas concretas y cálculo en columnas

## Tablas

Usa **Ninguna** para empezar una selección desde cero y **Todas** para recuperar las diez tablas. Al modificar la selección de multiplicación se activa automáticamente **Practicar tablas**, tanto en el juego como en el PDF. Para volver a los factores por cifras, elige **Según cifras**.

En **Números naturales → Multiplicaciones**, selecciona **Practicar tablas** y despliega **Tablas concretas**. Puedes marcar una o varias tablas del 1 al 10. El otro factor varía aleatoriamente del 1 al 10. **Según cifras** conserva el comportamiento anterior y las cifras elegidas.

En **Divisiones tipo tablas**, la tabla seleccionada es el divisor: para la tabla del 7 pueden aparecer `56 / 7`, `21 / 7`, etc. El cociente es un entero del 1 al 10. Ambas prácticas usan naturales, sin decimales ni signos negativos, con independencia de los ajustes generales. Por defecto están disponibles las diez tablas. Sin ninguna tabla seleccionada, la aplicación avisa antes de empezar; nunca añade tablas que no hayas marcado.

La selección se guarda en el navegador, en las sesiones y en la configuración compartida de las salas online/maestro. Cambiarla para la próxima ronda conserva el código de sala. La dificultad progresiva no amplía las tablas seleccionadas.

El generador PDF incluye estos ajustes propios de cada tipo: se cargan desde la partida y pueden cambiarse sin modificarla.

## Explicaciones visuales

Durante una partida, pulsa **Pista → Ver cálculo en columnas** en una suma, resta o multiplicación de enteros no negativos, de hasta nueve cifras por operando. Puedes avanzar y retroceder sin animaciones obligatorias. La columna activa se resalta; se muestran llevadas, cambios por préstamos (incluidos ceros encadenados) y productos parciales según el valor de posición.

Se mantiene el cálculo mental normal: el apoyo solo aparece si lo solicitas, dentro de la ventana de pistas. Las pistas generales siguen disponibles para decimales, negativos y otros contenidos. Cuando un paso muestra la respuesta, el ejercicio queda marcado como resuelto con ayuda y no da puntos por copiarla. El cronómetro sigue el comportamiento habitual de las pistas.

En el PDF, **Añadir apoyos visuales en las soluciones** permite incluir todos estos pasos en las páginas de soluciones. Está desactivado inicialmente para no alargar las fichas sin pedirlo. Las preguntas no incluyen la respuesta ni los apoyos; las soluciones empiezan en una página nueva. Los productos se calculan con enteros exactos, incluso por encima del límite seguro de `Number`.

Pruebas específicas: `node tests/tablas-apoyos.test.cjs`.
