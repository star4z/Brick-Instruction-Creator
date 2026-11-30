[Manual do Utilizador](../README.md) › Editar o manual

# Câmara e enquadramento do passo

Ajuste o ângulo de visão, a inversão inferior, o zoom e o recorte de qualquer passo—ou copie um ponto de vista para um intervalo de passos—sem afetar a paginação seguinte.

---

## Otimização automática da câmara

Quando o manual é gerado, o Brick Instruction Works executa uma otimização global de Viterbi para escolher pontos de vista isométricos canónicos de 3/4 (incluindo vistas inferiores quando necessário) que mantêm as peças novas bem visíveis e reduzem rotações desnecessárias. Os ícones de rotação surgem automaticamente sempre que o ponto de vista muda entre passos.

---

## Ajustar a câmara de um único passo

1. Navegue até uma página de passos e clique em **Passo** na barra de modos inferior (ou prima `3`).
2. Em páginas multipasso, clique no separador do passo (`Passo 1`, `Passo 2`, …) ou prima `[` / `]` para escolher o passo a editar.
3. Certifique-se de que o separador **Câmara** está selecionado:

![Cartão flutuante do modo Passo com rotação 3D ao vivo, vista Superior/Inferior, botões de rotação, zoom, enquadramento e Aplicar câmara aos passos](../../../../images/guide/desktop/step-mode.png)

No separador **Câmara**, pode:

- **Arrastar o modelo 3D para rodar** — Clique e arraste diretamente sobre o modelo 3D do passo para fixar qualquer ângulo personalizado.
- **Vista (`Superior` / `Inferior`)** (`F`) — Alternar entre vista superior (`+30°`) e inferior (`−30°`).
- **Rodar (`−90°` / `+90°`)** (`Q` / `E`) — Rodar suavemente entre vistas isométricas canónicas de 90°.
- **Zoom (`−` / `+`)** — Aproximar ou afastar o modelo ativo dentro do espaço do passo.
- **Enquadramento** — Escolher entre **Auto**, **Grande plano**, **Recorte regional** (foca a área onde as peças novas encaixam) ou **Modelo completo**.
- **Repor** (`R`) — Surge junto aos botões de rotação sempre que existe uma câmara personalizada, permitindo restaurar a câmara automática num clique.

> **Nota:** Repare na etiqueta `Este passo`—as edições da câmara ficam ligadas ao `StepId` semântico desse passo, pelo que adicionar ou dividir passos anteriores nunca desloca a câmara para o passo errado.

---

## Aplicar uma câmara a vários passos

Para manter um ângulo consistente numa sequência de passos, clique em **Aplicar câmara aos passos…** na parte inferior do cartão Câmara:

![Janela Aplicar câmara aos passos para copiar um ponto de vista para um intervalo de passos](../../../../images/guide/desktop/apply-camera-range.png)

- Use o **controlo deslizante duplo**, os botões de seleção rápida (**Deste passo em diante**, **Este submodelo**, **Todos os passos**) ou clique / `Shift+clique` em linhas individuais para criar seleções contíguas ou descontínuas.
- Opcionalmente, marque **Copiar também zoom e enquadramento** para replicar tanto o ângulo como o enquadramento nos passos selecionados.
- Clique em **Aplicar câmara a N passos** para aplicar numa única ação reversível.

---

## Tópicos relacionados

- [Quebras de página, fusão e notas de passo](./page-breaks-and-layout.md)
- [Capa e página Construção concluída](./cover-and-complete-pages.md)
- [Atalhos de teclado](../reference/keyboard-shortcuts.md)

---

[← Anterior: Navegar por páginas e passos](../getting-started/navigating-pages.md) · [Manual do Utilizador](../README.md) · [Seguinte: Quebras de página, fusão e notas de passo →](./page-breaks-and-layout.md)
