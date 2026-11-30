[Manual de usuario](../README.md) › Edición de tu manual

# Piezas, desplazamientos, flechas y bisagras

Selecciona piezas individuales dentro de un paso para ajustar desplazamientos explosionados, alternar flechas de colocación, ajustar ángulos de bisagra o mover piezas a pasos vecinos, sin alterar la geometría real del modelo.

---

## Entrar en el modo Piezas

1. Ve a cualquier página de pasos y haz clic en **Piezas** en la barra inferior de modos (o pulsa `2`).
2. En páginas con varios pasos, elige qué paso está activo (`Paso 1`, `Paso 2`, …).
3. Toca o haz clic en una o más piezas directamente en la vista 3D del paso, o toca una entrada en la caja de piezas del paso para seleccionar todas las piezas coincidentes:

![Modo Piezas activo en una página de pasos para seleccionar y ajustar piezas individuales](../../../../images/guide/desktop/parts-mode.png)

> **Consejo:** Pulsa `Esc` para limpiar la selección actual de piezas; pulsa `Esc` una segunda vez (o haz clic en el espacio vacío fuera de la página) para volver al modo **Desplazar**.

---

## Qué puedes hacer con las piezas seleccionadas

### 1. Ajustar desplazamientos visuales explosionados (`X / Y / Z`)

- Separa ligeramente las piezas nuevas de su posición final para clarificar inserciones ajustadas o montajes apilados.
- Usa los controles de desplazamiento en pantalla o pulsa **`Shift+↑` / `Shift+↓` / `Shift+←` / `Shift+→`** (`⇧+Flecha` en macOS) para mover las piezas seleccionadas en incrementos de 1 espiga.
- Los desplazamientos son puramente visuales para ese paso; en el paso siguiente las piezas aparecen en sus coordenadas exactas.

### 2. Alternar flechas de colocación (`A`)

- Brick Instruction Works añade automáticamente flechas de colocación al estilo oficial LEGO para uniones del Paso 1, inserciones laterales, conexiones ocultas, camuflaje del mismo color y pequeños detalles.
- Pulsa **`A`** (o usa el interruptor del modo Piezas) para forzar u ocultar explícitamente una flecha de colocación en las piezas seleccionadas.

### 3. Articular bisagras e inclinaciones

- En conjuntos articulados o con bisagras, ajusta el ángulo de inclinación de presentación para mostrar claramente las posiciones abierta y cerrada, con flechas curvas de articulación automáticas.

### 4. Dividir o reasignar piezas entre pasos

- Mueve las piezas seleccionadas a un **nuevo paso anterior** o **nuevo paso posterior** al actual, o muévelas a un paso adyacente.
- Como todas las anulaciones posteriores están vinculadas a `StepId` semánticos, dividir un paso en la página 2 nunca desordenará los ángulos de cámara ni los saltos de página en las páginas 3–199.

---

## Temas relacionados

- [Cámara y encuadre de pasos](./camera-and-framing.md)
- [Saltos de página, fusión y notas de paso](./page-breaks-and-layout.md)
- [Temas y estilos visuales](../styling-and-layout/themes-and-styles.md)

---

[← Anterior: Saltos de página, fusión y notas de paso](./page-breaks-and-layout.md) · [Manual de usuario](../README.md) · [Siguiente: Portada y páginas de construcción completada →](./cover-and-complete-pages.md)
