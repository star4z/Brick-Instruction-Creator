[Manual do Utilizador](../README.md) › Biblioteca, projetos e exportação

# Guardar projetos e reimportação inteligente

Mantenha o seu trabalho protegido automaticamente no navegador, arquive ficheiros de projeto `.biw` portáteis e reimporte modelos atualizados sem perder o esquema do manual.

---

## Gravação automática no navegador

Enquanto trabalha, o Brick Instruction Works guarda automaticamente o manual ativo no armazenamento local **IndexedDB** do navegador. Se atualizar a página ou fechar e reabrir o separador do navegador, o manual reabre exatamente onde ficou.

> **Dica:** A gravação automática do navegador é prática para sessões ativas, mas exporte sempre um ficheiro de projeto `.biw` para cópias de segurança a longo prazo ou partilha entre dispositivos.

---

## Exportar e abrir projetos `.biw`

1. Clique em **Exportar projeto (.biw)** no menu lateral esquerdo (ou prima `Ctrl/⌘+S`).
2. Para reabrir um projeto guardado mais tarde, clique em **Importar projeto** no ecrã inicial, clique em **Importar modelo ou projeto…** no menu lateral (`Ctrl/⌘+O`) ou arraste e largue o ficheiro `.biw` na janela.

### O que é guardado num ficheiro `.biw`?

Um ficheiro `.biw` é um arquivo portátil autónomo que contém:

- O modelo de peças de origem e a hierarquia de passos gerada.
- Todas as substituições semânticas por passo (ângulos de câmara personalizados, zoom/enquadramento, deslocamentos explodidos `X/Y/Z`, setas de colocação forçadas/ocultas, posições de dobradiças, quebras de página fixadas e notas de passo).
- Configuração da página, Grupos de intervalos de passos, metadados de Capa/Contracapa, logótipos do criador e tema personalizado ativo (incluindo tipos de letra personalizados carregados).
- Formas `.dat` das peças e decorações impressas incorporadas usadas pelo modelo, para que o projeto abra perfeitamente noutro computador—mesmo offline.

---

## Reimportação inteligente

Detetou uma pequena correção estrutural no seu MOC depois de passar uma hora a afinar ângulos de câmara e quebras de página? Não precisa de recomeçar:

1. Atualize e guarde o seu ficheiro `.io`, `.ldr` ou `.mpd` no BrickLink Studio ou no editor LDraw.
2. Com o manual existente aberto no Brick Instruction Works, clique em **Importar modelo ou projeto…** (`Ctrl/⌘+O`) e selecione o ficheiro atualizado.
3. O Brick Instruction Works associa semanticamente os passos inalterados pela sua composição de peças e preserva ângulos de câmara, quebras de página, deslocamentos de apresentação e definições de tema em cada passo correspondente.

---

## Tópicos relacionados

- [Importar modelos e o Assistente de importação](../getting-started/importing-models.md)
- [Exportação e impressão](./exporting-and-printing.md)
- [Câmara e enquadramento do passo](../editing/camera-and-framing.md)

---

[← Anterior: Exportação e impressão](./exporting-and-printing.md) · [Manual do Utilizador](../README.md) · [Seguinte: Definições da aplicação →](../reference/app-settings.md)
