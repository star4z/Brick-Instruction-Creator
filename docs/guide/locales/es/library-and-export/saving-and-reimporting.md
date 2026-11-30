[Manual de usuario](../README.md) › Biblioteca, proyectos y exportación

# Guardar proyectos y reimportación inteligente

Mantén tu trabajo a salvo automáticamente en el navegador, archiva proyectos portátiles `.biw` y reimporta modelos actualizados sin perder el diseño de tu manual.

---

## Autoguardado automático del navegador

Mientras trabajas, Brick Instruction Works guarda automáticamente tu manual activo en el almacenamiento local **IndexedDB** del navegador. Si recargas la página o cierras y vuelves a abrir la pestaña, tu manual se abre justo donde lo dejaste.

> **Consejo:** El autoguardado del navegador es cómodo para sesiones activas, pero exporta siempre un archivo de proyecto `.biw` para copias de seguridad a largo plazo o para compartir entre dispositivos.

---

## Exportar y abrir proyectos `.biw`

1. Haz clic en **Exportar proyecto (.biw)** en el menú lateral izquierdo (o pulsa `Ctrl/⌘+S`).
2. Para reabrir un proyecto guardado más tarde, haz clic en **Importar proyecto** en la pantalla de bienvenida, haz clic en **Importar modelo o proyecto…** en el menú lateral (`Ctrl/⌘+O`), o arrastra y suelta el archivo `.biw` en la ventana.

### ¿Qué se guarda dentro de un archivo `.biw`?

Un archivo `.biw` es un archivo portátil autónomo que contiene:

- Tu modelo de ladrillos original y la jerarquía de pasos generada.
- Cada anulación semántica por paso (ángulos de cámara personalizados, zoom/encuadre, desplazamientos explosionados `X/Y/Z`, flechas de colocación forzadas/ocultas, ángulos de bisagra, saltos de página fijados y notas de paso).
- Configuración de página, grupos de rangos de pasos, metadatos de portada/contraportada, logotipos del creador y el tema personalizado activo (incluidas las fuentes subidas).
- Formas `.dat` incrustadas y decoraciones impresas usadas por el modelo para que el proyecto se abra limpiamente en otro ordenador, incluso sin conexión.

---

## Reimportación inteligente con comparación

¿Descubriste un pequeño arreglo estructural en tu MOC después de pasar una hora afinando ángulos de cámara y saltos de página? No tienes que empezar de cero:

1. Actualiza y guarda tu archivo `.io`, `.ldr` o `.mpd` en BrickLink Studio o en tu editor LDraw.
2. Con tu manual abierto en Brick Instruction Works, haz clic en **Importar modelo o proyecto…** (`Ctrl/⌘+O`) y selecciona el archivo actualizado.
3. Brick Instruction Works empareja semánticamente los pasos sin cambios según su composición de piezas y conserva tus ángulos de cámara, saltos de página, desplazamientos de presentación y ajustes de tema en cada paso coincidente.

---

## Temas relacionados

- [Importación de modelos y asistente de importación](../getting-started/importing-models.md)
- [Exportación e impresión](./exporting-and-printing.md)
- [Cámara y encuadre de pasos](../editing/camera-and-framing.md)

---

[← Anterior: Exportación e impresión](./exporting-and-printing.md) · [Manual de usuario](../README.md) · [Siguiente: Ajustes de la aplicación →](../reference/app-settings.md)
