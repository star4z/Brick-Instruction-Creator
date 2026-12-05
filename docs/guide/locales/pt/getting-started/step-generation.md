[Manual do Utilizador](../README.md) › Primeiros passos

# Geração de passos e divisão

Controle como o **Brick Instruction Works** divide o seu modelo em capítulos construíveis, subconjuntos e instruções de minifiguras.

---

## Abrir Geração de passos

- **Durante a importação:** Clique na linha **Divisão** dentro do [Assistente de importação](./importing-models.md).
- **Após a importação:** Clique em **Geração de passos** no menu lateral esquerdo para reorganizar e regerar passos a qualquer momento.

![Janela Geração de passos com pré-visualização 3D do modelo, opções de Organização da construção e controlos de Minifiguras](../../../../images/guide/desktop/step-generation.png)

---

## Pré-visualização 3D interativa da divisão

A metade esquerda da janela apresenta uma pré-visualização 3D ao vivo do modelo:

- **Arraste** para rodar, **deslize / belisque** para zoom e **mova** para inspecionar todos os lados.
- Ao escolher uma proposta com várias secções (para modelos grandes ou alongados), as secções afastam-se suavemente para mostrar exatamente onde ficam os limites dos capítulos.
- Clique no **botão de paleta** no canto superior direito da vista 3D para alternar entre **cores das secções** (destacando cada capítulo) e **cores das peças**.

---

## Opções de organização da construção

O Brick Instruction Works analisa o grafo físico de encaixes do modelo (pinos, antipinos, pinos laterais SNOT, barras, clipes, pinos/eixos Technic e dobradiças) e sugere os modos de organização mais adequados:

- **Construção contínua única** — Gera passos limpos e sem peças flutuantes numa sequência contínua, extraindo automaticamente subconjuntos repetidos (`2×`, `4×`) e módulos SNOT para caixas de destaque.
- **Manter passos existentes no ficheiro** *(mostrado quando o ficheiro `.io`/`.ldr`/`.mpd` contém marcadores `STEP`)* — Preserva exatamente os limites de passos guardados no ficheiro de origem sem voltar a dividir.
- **Propostas de subdivisão automática** *(mostradas para modelos grandes, altos ou alongados)* — Consoante a geometria, pode também ver:
  - **Subconjuntos destacáveis** — Separa secções modulares naturais ligadas por pontos mínimos de encaixe.
  - **Pisos modulares** — Divide edifícios de vários pisos de forma limpa por nível de piso.
  - **Metades frontal e traseira** ou **Quadrantes de base** — Divide veículos longos ou estruturas largas em capítulos manejáveis.
  - **Dividir por baseplate** — Organiza construções com várias placas de base uma de cada vez.

---

## Passos e colocação das minifiguras

Quando o modelo inclui minifiguras, aparecem dois controlos dedicados abaixo de Organização da construção:

### Passos das minifiguras

- **Explodido** *(predefinido)* — Caixa oficial empilhada para minifiguras com setas de alinhamento centradas no pino do pescoço.
- **Passo a passo** — Constrói cada minifigura em passos sequenciais.
- **Clássico** — Montagem compacta da minifigura num único passo.

### Colocação das minifiguras

- **No início** — Coloca a construção das minifiguras no início do manual, seguindo os folhetos oficiais modernos.
- **Saco / Secção** *(predefinido)* — Agrupa cada minifigura com a respetiva secção ou placa de base.
- **Antes de colocar** — Insere a construção de cada minifigura imediatamente antes do passo em que é colocada na cena.

---

## Tópicos relacionados

- [Importar modelos e o Assistente de importação](./importing-models.md)
- [Quebras de página, fusão e notas de passo](../editing/page-breaks-and-layout.md)
- [Resolução de problemas e diagnóstico do modelo](../reference/troubleshooting.md)

---

[← Anterior: Importar modelos e o Assistente de importação](./importing-models.md) · [Manual do Utilizador](../README.md) · [Seguinte: Navegar por páginas e passos →](./navigating-pages.md)
