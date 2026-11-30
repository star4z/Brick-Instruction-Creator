# Brick Instruction Works — Manual do Utilizador

O **Brick Instruction Works** converte modelos BrickLink Studio (`.io`) e LDraw (`.ldr` / `.mpd`) em manuais de instruções limpos, construíveis e prontos para publicação diretamente no navegador. Cada ângulo de câmara, deslocamento de apresentação, caixa de destaque e quebra de página fica associado a um ID de passo semântico estável em vez de um índice de página—assim, editar um passo inicial ou reimportar um modelo atualizado nunca desalinha as páginas seguintes.

> **Aplicação Web ao vivo:** [https://star4z.github.io/Brick-Instruction-Creator/](https://star4z.github.io/Brick-Instruction-Creator/)
>
> **Idiomas:** [English](../../README.md) · [Dansk](../da/README.md) · [Deutsch](../de/README.md) · [Español](../es/README.md) · [Français](../fr/README.md) · [Italiano](../it/README.md) · [Nederlands](../nl/README.md) · **Português** · [Svenska](../sv/README.md) · [Norsk bokmål](../nb/README.md) · [Suomi](../fi/README.md) · [Polski](../pl/README.md) · [Čeština](../cs/README.md) · [Slovenčina](../sk/README.md) · [Magyar](../hu/README.md) · [Română](../ro/README.md) · [Ελληνικά](../el/README.md) · [Türkçe](../tr/README.md) · [Русский](../ru/README.md) · [Українська](../uk/README.md) · [Eesti](../et/README.md) · [Latviešu](../lv/README.md) · [Lietuvių](../lt/README.md) · [日本語](../ja/README.md) · [한국어](../ko/README.md) · [简体中文](../zh-CN/README.md) · [繁體中文](../zh-TW/README.md) · [Bahasa Indonesia](../id/README.md) · [العربية](../ar/README.md)

![Página de capa na área de trabalho ao vivo do Brick Instruction Works](../../../images/guide/desktop/cover-page.png)

---

## Primeiros passos

Conheça a área de trabalho, importe um modelo de peças, escolha como os passos são gerados e navegue facilmente pelo seu manual.

- [Boas-vindas e apresentação da área de trabalho](./getting-started/welcome-and-workspace.md) — O ecrã inicial, o menu lateral fixo, a barra de ações superior e a barra inferior.
- [Importar modelos e o Assistente de importação](./getting-started/importing-models.md) — Abrir ficheiros `.io`, `.ldr`, `.mpd` e `.biw`, gerir peças em falta e rever predefinições do projeto.
- [Geração de passos e divisão](./getting-started/step-generation.md) — Organizar modelos grandes em secções, preservar marcadores `STEP` existentes e configurar a construção de minifiguras.
- [Navegar por páginas e passos](./getting-started/navigating-pages.md) — Virar páginas, deslizar, ampliar e saltar através da visão geral Páginas e passos.

## Editar o manual

Aperfeiçoe passos individuais, câmaras, peças e páginas principais de forma não destrutiva sem afetar as páginas seguintes.

- [Câmara e enquadramento do passo](./editing/camera-and-framing.md) — Rotação 3D ao vivo por arrasto, rotação `−90°` / `+90°`, vista inferior, modos de enquadramento e aplicação de uma câmara a vários passos.
- [Quebras de página, fusão e notas de passo](./editing/page-breaks-and-layout.md) — Fixar quebras de página, unir passos e adicionar notas ou destaques personalizados.
- [Peças, deslocamentos, setas e dobradiças](./editing/parts-and-offsets.md) — Selecionar peças em 3D, ajustar deslocamentos explodidos `X/Y/Z`, alternar setas de colocação, articular dobradiças e dividir passos.
- [Capa e página Construção concluída](./editing/cover-and-complete-pages.md) — Enquadrar renderizações principais e personalizar títulos, subtítulos e logótipos do criador.

## Estilo e paginação

Siga as convenções dos manuais oficiais ou crie a sua própria identidade visual, formato de papel e lista de peças (BOM).

- [Temas e estilos visuais](./styling-and-layout/themes-and-styles.md) — Predefinições integradas, o Editor de temas, fundos, tipografia, estilos de renderização e ficheiros `.biwtheme`.
- [Configuração da página e esquema de folheto](./styling-and-layout/page-setup.md) — Tamanhos de papel, Grelha automática inteligente, divisores de passos, modo Sem texto, números de página de folheto, páginas incluídas e Grupos de intervalos de passos.
- [Configuração da lista de peças (BOM)](./styling-and-layout/parts-list-bom.md) — Esquemas em Grelha vs. Tabela, dimensionamento automático de mosaicos, ordenação, IDs de peças e amostras de cor.

## Biblioteca, projetos e exportação

Gira a sua biblioteca LDraw local, guarde projetos portáteis e exporte manuais prontos para impressão ou interativos.

- [Biblioteca de peças](./library-and-export/bricks-library.md) — Pesquisar ~27 000+ peças, pré-visualização 3D interativa, pacotes iniciais e importação de ficheiros locais `.zip` / `.dat`.
- [Exportação e impressão](./library-and-export/exporting-and-printing.md) — PDF 1.4 em streaming, visualizador HTML 3D interativo offline, impressão no navegador e exportação LDraw `.mpd` / Studio `.io`.
- [Guardar projetos e reimportação inteligente](./library-and-export/saving-and-reimporting.md) — Gravação automática no navegador, ficheiros `.biw` portáteis e reimportação de modelos revistos sem perder edições.

## Definições e referência

Personalize as predefinições da área de trabalho, domine os atalhos de teclado e gestos táteis e resolva diagnósticos do modelo.

- [Definições da aplicação](./reference/app-settings.md) — Predefinições de novos manuais, política do Assistente de importação, aspeto, logótipo predefinido do criador, unidades de medida e gestão de peças em falta.
- [Atalhos de teclado](./reference/keyboard-shortcuts.md) — Personalização de atalhos e mapa completo predefinido para Windows/Linux e macOS.
- [Ergonomia móvel e tátil](./reference/mobile-and-touch.md) — Interface compacta para telemóvel/tablet, pinça rápida para ajustar, virar páginas por deslize e dicas para iOS Safari.
- [Resolução de problemas e diagnóstico do modelo](./reference/troubleshooting.md) — Inspecionar peças flutuantes ou em falta, avisos de escala de impressão e atualização de capturas de ecrã do manual.
