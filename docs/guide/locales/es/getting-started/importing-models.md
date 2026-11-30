[Manual de usuario](../README.md) › Primeros pasos

# Importación de modelos y asistente de importación

Trae archivos de BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) o proyectos `.biw` guardados a **Brick Instruction Works** y revisa los valores predeterminados antes de generar pasos.

---

## Formatos de archivo compatibles

| Formato | Descripción |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Compatibilidad total con modelos de Studio, submodelos, piezas personalizadas integradas y decoraciones impresas (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Archivos LDraw simples y multipieza, incluidas decoraciones `!TEXMAP` / `!DATA` y marcadores `0 STEP` existentes. |
| **Proyecto Brick Instruction Works (`.biw`)** | Archivo de proyecto portátil con tu modelo, anulaciones de pasos, ángulos de cámara, temas personalizados, fuentes y geometría en caché. |

### Cómo importar un archivo

1. En la pantalla de bienvenida, haz clic en **Importar archivo de modelo** o arrastra y suelta un archivo sobre la hoja.
2. Si ya hay un modelo abierto, haz clic en **Importar modelo o proyecto…** en el menú lateral (o pulsa `Ctrl/⌘+O`).

> **Consejo:** Importar un archivo `.io`/`.ldr`/`.mpd` revisado sobre un proyecto abierto activa la [Reimportación inteligente](../library-and-export/saving-and-reimporting.md), conservando ángulos de cámara, saltos de página y anulaciones en los pasos sin cambios.

---

## Comprobación de piezas faltantes

Antes de analizar los pasos, Brick Instruction Works verifica si cada forma de pieza y decoración referenciada está disponible en la Biblioteca de ladrillos local de tu navegador. Si falta algo, aparece el diálogo **Piezas faltantes**:

![Diálogo Piezas faltantes con la lista de piezas no disponibles antes de generar pasos](../../../../images/guide/desktop/missing-parts.png)

Desde este diálogo puedes:

- **Obtener piezas faltantes** — Descargar automáticamente formas oficiales y no oficiales de LDraw desde réplicas en línea (guardadas en caché local para futuras importaciones).
- **Omitir y continuar** — Continuar de inmediato usando geometría provisional limpia para las piezas faltantes (siempre podrás obtener o importar archivos `.dat` después en la [Biblioteca de ladrillos](../library-and-export/bricks-library.md)).
- **Cancelar** — Cancelar la importación sin modificar ningún proyecto abierto.

> **Nota:** Puedes cambiar este aviso a **Obtener automáticamente** o **No obtener nunca** en [Ajustes de la aplicación](../reference/app-settings.md).

---

## El asistente de importación

Al importar modelos nuevos, el **Asistente de importación** muestra un resumen de solo lectura de los valores predeterminados del proyecto que se aplicarán a tu nuevo manual:

![Asistente de importación mostrando los valores predeterminados de división, tema, texto y etiquetas, estilo de renderizado y formato de página](../../../../images/guide/desktop/import-wizard.png)

Haz clic en cualquier fila para personalizarla antes de generar pasos (cada página de configuración incluye una flecha `←` arriba a la izquierda para volver al asistente):

1. **División** — Abre [Generación de pasos](./step-generation.md) para elegir la organización de montaje y las opciones de minifiguras.
2. **Tema** — Abre el [Selector y editor de temas](../styling-and-layout/themes-and-styles.md) para elegir un preajuste visual o un tema personalizado.
3. **Texto y etiquetas** — Abre [Configuración de página](../styling-and-layout/page-setup.md) para alternar entre **Sin texto** (modo oficial predeterminado solo con iconos) y **Con etiquetas de texto**.
4. **Estilo de renderizado** — Abre [Estilo y temas](../styling-and-layout/themes-and-styles.md) para configurar la iluminación (`Plano`, `Estándar`, `Studio`), contornos de piezas, atenuación de piezas anteriores y flechas de colocación.
5. **Formato de página** — Abre [Configuración de página](../styling-and-layout/page-setup.md) para elegir `Ajustar a pantalla` o un tamaño de impresión físico (`Letter`, `A4`, personalizado) y su orientación.

Cuando todo esté listo, haz clic en **Generar manual**.

> **Consejo:** ¿Quieres omitir el asistente en modelos sencillos o ir siempre directo al espacio de trabajo? Configura **Mostrar asistente de importación al importar** (`Siempre`, `Cuando sea necesario` o `Nunca`) en [Ajustes de la aplicación](../reference/app-settings.md).

---

## Temas relacionados

- [Generación y división de pasos](./step-generation.md)
- [Biblioteca de ladrillos](../library-and-export/bricks-library.md)
- [Guardar proyectos y reimportación inteligente](../library-and-export/saving-and-reimporting.md)

---

[← Anterior: Bienvenida y recorrido por el espacio de trabajo](./welcome-and-workspace.md) · [Manual de usuario](../README.md) · [Siguiente: Generación y división de pasos →](./step-generation.md)
