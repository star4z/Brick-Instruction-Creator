[Manual do Utilizador](../README.md) › Primeiros passos

# Importar modelos e o Assistente de importação

Traga ficheiros BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) ou projetos `.biw` guardados para o **Brick Instruction Works** e reveja as predefinições do projeto antes de gerar os passos.

---

## Formatos de ficheiro suportados

| Formato | Descrição |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Suporte completo para modelos Studio, submodelos, peças personalizadas incorporadas e decorações impressas (`PE_TEX_PATH` / `PE_TEX_INFO`). |
| **LDraw (`.ldr`, `.mpd`)** | Ficheiros LDraw simples e multiparte, incluindo decorações `!TEXMAP` / `!DATA` e marcadores `0 STEP` existentes. |
| **Projeto Brick Instruction Works (`.biw`)** | Arquivo de projeto portátil com o modelo, substituições por passo, ângulos de câmara, temas personalizados, tipos de letra e geometria de peças em cache. |

### Como importar um ficheiro

1. No ecrã inicial, clique em **Importar ficheiro de modelo** ou arraste e largue um ficheiro na folha.
2. Quando um modelo já está aberto, clique em **Importar modelo ou projeto…** no menu lateral (ou prima `Ctrl/⌘+O`).

> **Dica:** Importar um ficheiro `.io`/`.ldr`/`.mpd` revisto sobre um projeto aberto ativa a [Reimportação inteligente](../library-and-export/saving-and-reimporting.md), preservando ângulos de câmara, quebras de página e edições nos passos inalterados.

---

## Verificação de peças em falta

Antes de analisar os passos, o Brick Instruction Works verifica se cada forma de peça e decoração impressa referenciada está disponível na Biblioteca de peças local do navegador. Se faltar algo, surge a janela **Peças em falta**:

![Janela Peças em falta com a lista de peças indisponíveis antes da geração de passos](../../../../images/guide/desktop/missing-parts.png)

A partir desta janela pode:

- **Obter peças em falta** — Transferir automaticamente formas LDraw oficiais e não oficiais a partir de espelhos online (guardadas em cache local no navegador para futuras importações).
- **Ignorar e continuar** — Prosseguir de imediato usando geometria substituta limpa para peças em falta (pode sempre obter ou importar ficheiros `.dat` mais tarde na [Biblioteca de peças](../library-and-export/bricks-library.md)).
- **Cancelar** — Abortar a importação sem alterar qualquer projeto aberto.

> **Nota:** Pode alterar este comportamento para **Obter automaticamente** ou **Nunca obter** nas [Definições da aplicação](../reference/app-settings.md).

---

## O Assistente de importação

Em novas importações de modelos, o **Assistente de importação** apresenta um resumo das predefinições de projeto que serão aplicadas ao novo manual:

![Assistente de importação mostrando predefinições de Divisão, Tema, Texto e etiquetas, Estilo de renderização e Formato da página](../../../../images/guide/desktop/import-wizard.png)

Clique em qualquer linha para a personalizar antes da geração dos passos (cada página de configuração inclui uma seta `←` no canto superior esquerdo para regressar ao assistente):

1. **Divisão** — Abre [Geração de passos](./step-generation.md) para escolher a Organização da construção e opções de Minifiguras.
2. **Tema** — Abre [Seletor e Editor de temas](../styling-and-layout/themes-and-styles.md) para escolher uma predefinição visual ou tema personalizado.
3. **Texto e etiquetas** — Abre [Configuração da página](../styling-and-layout/page-setup.md) para alternar entre **Sem texto** (modo oficial predefinido apenas com ícones) e **Com etiquetas de texto**.
4. **Estilo de renderização** — Abre [Estilo e temas](../styling-and-layout/themes-and-styles.md) para configurar iluminação (`Plano`, `Padrão`, `Studio`), contornos de peças, esbatimento de peças anteriores e setas de colocação.
5. **Formato da página** — Abre [Configuração da página](../styling-and-layout/page-setup.md) para escolher `Ajustar ao ecrã` ou um tamanho físico de impressão (`Letter`, `A4`, personalizado) e orientação.

Quando tudo estiver correto, clique em **Gerar manual**.

> **Dica:** Quer ignorar o assistente em modelos simples ou ir sempre direto para a área de trabalho? Configure **Mostrar Assistente de importação** (`Sempre`, `Quando necessário` ou `Nunca`) nas [Definições da aplicação](../reference/app-settings.md).

---

## Tópicos relacionados

- [Geração de passos e divisão](./step-generation.md)
- [Biblioteca de peças](../library-and-export/bricks-library.md)
- [Guardar projetos e reimportação inteligente](../library-and-export/saving-and-reimporting.md)

---

[← Anterior: Boas-vindas e apresentação da área de trabalho](./welcome-and-workspace.md) · [Manual do Utilizador](../README.md) · [Seguinte: Geração de passos e divisão →](./step-generation.md)
