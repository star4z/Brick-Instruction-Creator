[Manual de usuario](../README.md) › Ajustes y referencia

# Solución de problemas y problemas del modelo

Diagnostica piezas flotantes, formas LDraw faltantes y advertencias de escala de impresión física, y aprende a regenerar las capturas de este manual.

---

## Inspector de problemas del modelo

Siempre que Brick Instruction Works detecta una advertencia de diagnóstico —como piezas realmente flotantes (sin conectar), formas de piezas faltantes, advertencias de tolerancia de unión o pasos demasiado pequeños para tu tamaño de papel físico— aparece una insignia en el botón **Problemas del modelo** del menú lateral izquierdo (y en el icono del menú plegado).

Abre **Problemas del modelo** para:

- Ver una lista categorizada de cada problema detectado.
- Saltar directamente al paso o pieza afectados.
- Abrir la [Biblioteca de ladrillos](../library-and-export/bricks-library.md) o [Configuración de página](../styling-and-layout/page-setup.md) para resolver la advertencia.

---

## Problemas comunes y soluciones

### Las piezas aparecen como bloques simples o faltan

Si un modelo referencia piezas poco comunes, no oficiales o recién lanzadas que aún no están en la caché de tu navegador:

![Diálogo Piezas faltantes con la lista de piezas no disponibles antes de generar pasos](../../../../images/guide/desktop/missing-parts.png)

1. Haz clic en **Obtener piezas faltantes en línea** cuando se solicite al importar, **o**
2. Abre **Biblioteca de ladrillos → Obtener e importar** para descargar las piezas faltantes del modelo activo, obtener paquetes iniciales o importar un archivo local LDraw `complete.zip` / `.dat`.

### Advertencias de piezas flotantes

Brick Instruction Works construye un grafo físico híbrido de uniones (espigas, antiespigas, espigas laterales SNOT, barras/clips, pines/ejes Technic y bisagras). Si una pieza aparece marcada como flotante:

- Comprueba en BrickLink Studio o tu editor LDraw que la pieza esté bien encajada (sin un pequeño desfase) y vuelve a importar con [Reimportación inteligente](../library-and-export/saving-and-reimporting.md).
- Para accesorios o figuras separados intencionadamente, Brick Instruction Works los separa automáticamente en sus propios pasos ordenados.

### Pasos demasiado pequeños para imprimir

Al cambiar de `Ajustar a pantalla` a un tamaño de papel físico (`Letter`, `A4`, etc.), Configuración de página comprueba que cada paso cumpla una escala de impresión legible (`>= 0,5 cm` por espiga). Si aparece una advertencia:

- Reduce la densidad de cuadrícula (por ejemplo, `1 por página` o `2 por página`) de forma global en [Configuración de página](../styling-and-layout/page-setup.md) o localmente con un **Grupo de rangos de pasos**, **o**
- Cambia a un formato de papel más grande (como `Tabloid` o `A3`).

---

## Regenerar capturas del manual (colaboradores)

Cada captura en `docs/images/manual/` se genera de forma determinista desde la compilación de producción con Playwright. Tras compilar (`npm run build`), actualiza las 23 capturas con:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Temas relacionados

- [Biblioteca de ladrillos](../library-and-export/bricks-library.md)
- [Configuración de página y diseño de folleto](../styling-and-layout/page-setup.md)
- [Guardar proyectos y reimportación inteligente](../library-and-export/saving-and-reimporting.md)

---

[← Anterior: Ergonomía móvil y táctil](./mobile-and-touch.md) · [Manual de usuario](../README.md)
