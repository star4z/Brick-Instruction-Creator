# Brick Instruction Works — Manual de usuario

**Brick Instruction Works** convierte modelos de ladrillos de BrickLink Studio (`.io`) y LDraw (`.ldr` / `.mpd`) en manuales de instrucciones limpios, construibles y listos para publicar directamente en tu navegador. Cada ángulo de cámara, desplazamiento de presentación, recuadro de detalle y salto de página se vincula a un ID de paso semántico estable en lugar de a un índice de página, de modo que editar un paso inicial o reimportar un modelo actualizado nunca desordena las páginas siguientes.

> **Aplicación web en vivo:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Idiomas:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · **Español** · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · [Português](../pt/README.md) · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Página de portada en el espacio de trabajo activo de Brick Instruction Works](../../../images/guide/desktop/cover-page.png)

---

## Primeros pasos

Conoce el espacio de trabajo, importa un modelo de ladrillos, elige cómo se generan los pasos y desplázate con fluidez por tu manual.

- [Bienvenida y recorrido por el espacio de trabajo](./getting-started/welcome-and-workspace.md) — Pantalla de bienvenida, menú lateral acoplado, barra superior de acciones y barra inferior.
- [Importación de modelos y asistente de importación](./getting-started/importing-models.md) — Abrir archivos `.io`, `.ldr`, `.mpd` y `.biw`, gestionar piezas faltantes y revisar los valores predeterminados del proyecto.
- [Generación y división de pasos](./getting-started/step-generation.md) — Organizar modelos grandes en secciones, conservar marcadores `STEP` existentes y configurar el montaje de minifiguras.
- [Navegación por páginas y pasos](./getting-started/navigating-pages.md) — Pasar páginas, deslizar, hacer zoom y saltar desde el resumen de Páginas y pasos.

## Edición de tu manual

Perfecciona pasos individuales, cámaras, piezas y páginas principales de forma no destructiva sin alterar las páginas posteriores.

- [Cámara y encuadre de pasos](./editing/camera-and-framing.md) — Órbita 3D en vivo arrastrando, rotación `−90°` / `+90°`, giro inferior, modos de encuadre y aplicación de cámara a varios pasos.
- [Saltos de página, fusión y notas de paso](./editing/page-breaks-and-layout.md) — Fijar saltos de página, fusionar pasos y añadir notas o recuadros de detalle.
- [Piezas, desplazamientos, flechas y bisagras](./editing/parts-and-offsets.md) — Seleccionar piezas en 3D, ajustar desplazamientos `X/Y/Z` explosionados, alternar flechas de colocación, articular bisagras y dividir pasos.
- [Portada y páginas de construcción completada](./editing/cover-and-complete-pages.md) — Encuadrar vistas principales y personalizar títulos, subtítulos y logotipos del creador.

## Estilo y diseño de página

Iguala las convenciones de manuales oficiales o diseña tu propia identidad visual, formato de papel y lista de piezas.

- [Temas y estilos visuales](./styling-and-layout/themes-and-styles.md) — Preajustes integrados, editor de temas, fondos, tipografía, estilos de renderizado y archivos `.biwtheme`.
- [Configuración de página y diseño de folleto](./styling-and-layout/page-setup.md) — Tamaños de papel, cuadrícula automática inteligente, divisores de pasos, modo sin texto, numeración de folleto, páginas incluidas y grupos de rangos de pasos.
- [Configuración de lista de piezas (BOM)](./styling-and-layout/parts-list-bom.md) — Diseños en cuadrícula frente a tabla, tamaño automático de celdas, ordenación, IDs de pieza y muestras de color.

## Biblioteca, proyectos y exportación

Administra tu biblioteca local de piezas LDraw, guarda proyectos portátiles y exporta manuales listos para imprimir o interactivos.

- [Biblioteca de ladrillos](./library-and-export/bricks-library.md) — Buscar entre más de 27.000 piezas, vista previa 3D interactiva, paquetes iniciales e importación de archivos `.zip` / `.dat` locales.
- [Exportación e impresión](./library-and-export/exporting-and-printing.md) — PDF 1.4 en streaming, visor HTML 3D interactivo sin conexión, impresión del navegador y exportación LDraw `.mpd` / Studio `.io`.
- [Guardar proyectos y reimportación inteligente](./library-and-export/saving-and-reimporting.md) — Autoguardado del navegador, archivos `.biw` portátiles y reimportación de modelos revisados sin perder ediciones.

## Ajustes y referencia

Personaliza los valores predeterminados del espacio de trabajo, domina los controles de teclado y táctiles y resuelve diagnósticos del modelo.

- [Ajustes de la aplicación](./reference/app-settings.md) — Predeterminados para nuevos manuales, política del asistente de importación, apariencia, logotipo predeterminado, unidades de medida y política de piezas faltantes.
- [Atajos de teclado](./reference/keyboard-shortcuts.md) — Personalización de atajos y mapa completo de teclas predeterminadas para Windows/Linux y macOS.
- [Ergonomía móvil y táctil](./reference/mobile-and-touch.md) — Interfaz compacta para teléfono y tableta, pellizco rápido para ajustar, cambio de página deslizando y consejos para iOS Safari.
- [Solución de problemas y problemas del modelo](./reference/troubleshooting.md) — Inspeccionar piezas flotantes o faltantes, advertencias de escala de impresión y actualización de capturas del manual.
