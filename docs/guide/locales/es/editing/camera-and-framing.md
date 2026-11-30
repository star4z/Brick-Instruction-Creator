[Manual de usuario](../README.md) › Edición de tu manual

# Cámara y encuadre de pasos

Ajusta el ángulo de vista, giro inferior, zoom y recorte de cualquier paso —o copia un punto de vista a un rango de pasos— sin alterar el diseño de las páginas siguientes.

---

## Optimización automática de cámara

Al generar tu manual, Brick Instruction Works ejecuta una optimización global de Viterbi para elegir puntos de vista isométricos 3/4 canónicos (incluidos giros inferiores cuando hace falta) que mantienen claramente visibles las piezas nuevas y minimizan rotaciones innecesarias. Los iconos indicadores de rotación aparecen automáticamente cuando cambia el ángulo entre pasos.

---

## Ajustar la cámara de un solo paso

1. Ve a una página de pasos y haz clic en **Paso** en la barra inferior de modos (o pulsa `3`).
2. En páginas con varios pasos, haz clic en un chip de paso (`Paso 1`, `Paso 2`, …) o pulsa `[` / `]` para elegir el paso a editar.
3. Asegúrate de tener seleccionada la pestaña **Cámara**:

![Tarjeta flotante del modo Paso con órbita 3D en vivo, vista Superior/Inferior, botones de rotación, zoom, encuadre y Aplicar cámara a los pasos](../../../../images/guide/desktop/step-mode.png)

Desde la pestaña **Cámara** puedes:

- **Arrastrar el modelo 3D para orbitar** — Haz clic y arrastra directamente sobre el modelo 3D del paso para fijar cualquier ángulo personalizado.
- **Vista (`Superior` / `Inferior`)** (`F`) — Alterna entre vista superior (`+30°`) e inferior (`−30°`).
- **Rotar (`−90°` / `+90°`)** (`Q` / `E`) — Gira con suavidad entre vistas isométricas canónicas de 90°.
- **Zoom (`−` / `+`)** — Acerca o aleja el modelo activo dentro de su casilla de paso.
- **Encuadre** — Elige entre **Auto**, **Primer plano**, **Recorte regional** (se centra en la zona donde se colocan las piezas nuevas) o **Modelo completo**.
- **Restablecer** (`R`) — Aparece junto a los botones de rotación cuando hay una cámara personalizada activa para restaurar la cámara automática con un clic.

> **Nota:** Fíjate en la insignia `Este paso`: las ediciones de cámara quedan ligadas al `StepId` semántico del paso, por lo que añadir o dividir pasos anteriores nunca desplaza tu cámara al paso equivocado.

---

## Aplicar una cámara a varios pasos

Para mantener un ángulo uniforme en una secuencia de pasos, haz clic en **Aplicar cámara a los pasos…** en la parte inferior de la tarjeta Cámara:

![Diálogo Aplicar cámara a los pasos para copiar un punto de vista a un rango de pasos](../../../../images/guide/desktop/apply-camera-range.png)

- Usa el **control deslizante de rango doble**, los botones rápidos (**Desde este paso en adelante**, **Este submodelo**, **Todos los pasos**), o haz clic / `Shift+clic` en filas individuales para crear selecciones contiguas o discontinuas.
- Opcionalmente marca **Copiar también zoom y encuadre** para replicar tanto el ángulo como el encuadre.
- Haz clic en **Aplicar cámara a N pasos** para aplicarlo en una sola acción que se puede deshacer.

---

## Temas relacionados

- [Saltos de página, fusión y notas de paso](./page-breaks-and-layout.md)
- [Portada y páginas de construcción completada](./cover-and-complete-pages.md)
- [Atajos de teclado](../reference/keyboard-shortcuts.md)

---

[← Anterior: Navegación por páginas y pasos](../getting-started/navigating-pages.md) · [Manual de usuario](../README.md) · [Siguiente: Saltos de página, fusión y notas de paso →](./page-breaks-and-layout.md)
