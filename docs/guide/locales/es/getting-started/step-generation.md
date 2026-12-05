[Manual de usuario](../README.md) › Primeros pasos

# Generación y división de pasos

Controla cómo **Brick Instruction Works** divide tu modelo de ladrillos en capítulos construibles, subconjuntos e instrucciones de minifiguras.

---

## Abrir Generación de pasos

- **Durante la importación:** Haz clic en la fila **División** dentro del [Asistente de importación](./importing-models.md).
- **Después de importar:** Haz clic en **Generación de pasos** en el menú lateral izquierdo para reorganizar y regenerar los pasos en cualquier momento.

![Modal de Generación de pasos con vista previa 3D del modelo, opciones de organización de montaje y controles de minifiguras](../../../../images/guide/desktop/step-generation.png)

---

## Vista previa 3D interactiva de división

La mitad izquierda del diálogo muestra una vista previa 3D en vivo de tu modelo:

- **Arrastra** para orbitar, usa **rueda / pellizco** para acercar y **desplaza** para inspeccionar cada lado.
- Al seleccionar una propuesta multisección (para modelos grandes o alargados), las secciones se separan suavemente para que veas exactamente dónde caen los límites de cada capítulo.
- Haz clic en el **botón de paleta** en la esquina superior derecha del visor 3D para alternar entre **colores de sección** (resaltando cada capítulo) y **colores de ladrillos**.

---

## Opciones de organización de montaje

Brick Instruction Works analiza el grafo físico de unión del modelo (espigas, antiespigas, espigas laterales SNOT, barras, clips, pines/ejes Technic y bisagras) y propone los modos más adecuados:

- **Montaje continuo único** — Genera pasos limpios sin piezas flotantes en una secuencia continua, extrayendo automáticamente subconjuntos repetidos (`2×`, `4×`) y módulos SNOT en recuadros de detalle.
- **Conservar pasos existentes del archivo** *(visible cuando tu `.io`/`.ldr`/`.mpd` contiene marcadores `STEP`)* — Mantiene exactamente los límites de pasos guardados en el archivo original sin volver a dividir.
- **Propuestas automáticas de subdivisión** *(visibles en modelos grandes, altos o alargados)* — Según la geometría, también puedes ver:
  - **Subconjuntos desmontables** — Separa secciones modulares naturales unidas por pocos puntos de sujeción.
  - **Plantas modulares** — Divide edificios de varias plantas limpiamente por piso.
  - **Mitades delantera y trasera** o **Cuadrantes de planta** — Divide vehículos largos o construcciones anchas en capítulos manejables.
  - **Dividir por placa base** — Organiza modelos con varias placas base una placa a la vez.

---

## Pasos y colocación de minifiguras

Cuando el modelo incluye minifiguras, aparecen dos controles específicos debajo de Organización de montaje:

### Pasos de minifigura

- **Explosionado** *(predeterminado)* — Recuadro oficial de minifigura apilada con flechas de alineación centradas en la espiga del cuello.
- **Paso a paso** — Construye cada minifigura en pasos secuenciales.
- **Clásico** — Montaje compacto de minifigura en un solo paso.

### Colocación de minifiguras

- **Al principio** — Coloca el montaje de minifiguras al inicio del manual, como en los folletos oficiales modernos.
- **Bolsa / Sección** *(predeterminado)* — Agrupa cada minifigura con su sección de montaje o placa base correspondiente.
- **Antes de colocar** — Inserta el montaje de cada minifigura justo antes de colocarla en la escena.

---

## Temas relacionados

- [Importación de modelos y asistente de importación](./importing-models.md)
- [Saltos de página, fusión y notas de paso](../editing/page-breaks-and-layout.md)
- [Solución de problemas y problemas del modelo](../reference/troubleshooting.md)

---

[← Anterior: Importación de modelos y asistente de importación](./importing-models.md) · [Manual de usuario](../README.md) · [Siguiente: Navegación por páginas y pasos →](./navigating-pages.md)
