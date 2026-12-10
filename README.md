# Simulador de cargas eléctricas, fuerzas y campo eléctrico

**Integrantes:** 
Nungaray Mendoza Juan Eduardo,
Estrada Madiedo Luis Sergio,
Andrés Aragón Fredy 

**Asignatura:** Mecánica y Electromagnetismo, proyecto final del tercer parcial.

## Descripción
Simulador interactivo de cargas puntuales en 1D o 2D. Calcula con la ley de Coulomb las fuerzas individuales y la fuerza neta sobre una carga elegida, y el campo eléctrico total (superposición) en puntos definidos por el usuario. Muestra vectores de campo, líneas de campo y un mapa de intensidad.

## Lenguaje y librerías
HTML5 Canvas y JavaScript puro. No usa librerías externas ni requiere instalación, es una pagina web ejecutable desde el index en un navegador o usando visual studio code.

## Ejecución
Abrir `index.html` en un navegador, no necesita servidor. Lo puede ejecutar en el navegador, con visual studio code, o bien simplemente entrando al otro link a github que enviamos por classroom

## Estructura
```
index.html              Página principal
css/estilos.css         Estilos
js/nucleo/fisica.js     Modelo físico (Coulomb, superposición, campo). Sin dependencias del navegador
js/datos/casos.js       Datos de los tres casos de prueba
js/vista/lienzo.js      Dibujo en canvas (ejes, vectores, líneas de campo, mapa, fuerzas)
js/vista/resultados.js  Presentación de resultados (resumen y procedimiento paso a paso)
js/vista/interfaz.js    Panel, entrada de datos y eventos

```
El orden de carga en `index.html` importa: `fisica`, `casos`, `lienzo`, `resultados`, `interfaz`.

# Uso
1. Elige **1D** o **2D** y las unidades de carga (nC, µC, mC, C) y longitud (m, cm). Todo se convierte a SI internamente.
2. Edita cargas (con signo) y posiciones, o arrástralas con el ratón. Agrega o quita cargas y puntos de campo.
3. Elige la carga sobre la que se calcula la fuerza neta.
4. Lee los resultados en el panel y activa o desactiva las visualizaciones.

5. **Herramientas:** la *cinta métrica* mide distancias entre dos puntos arrastrables. *Equipotencial* traza, al hacer clic en el lienzo, la línea de igual potencial que pasa por ese punto (solo en 2D). El *mapa de potencial V* colorea el plano (rojo V>0, azul V<0). Cada punto de campo también muestra su potencial V = k·Σq/r.

Los botones **Caso 1, 2 y 3** cargan los casos de prueba del reporte.

**Ejemplo:** q₁ = +2 nC en x = 0 y q₂ = −3 nC en x = 2 m. La fuerza sobre q₁ es F = k·|q₁q₂|/r² = 1.349×10⁻⁸ N, atractiva, hacia +x.

## Validaciones
Rechaza valores vacíos o no numéricos, cargas en la misma posición y campo calculado sobre una carga. Una carga nunca actúa sobre sí misma.

## Modelo
F = k·|q₁q₂|/r², E = k·|q|/r², k = 8.99×10⁹ N·m²/C², suma vectorial y F = qE. Limitación: las cargas son puntuales y el campo diverge cerca de ellas.

## Herramientas de IA utilizadas
Se utilizo claude.ai como apoyo para el apartado visual y lograr una mejor representacion grafica.
