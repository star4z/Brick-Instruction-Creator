[Manual do Utilizador](../README.md) › Biblioteca, projetos e exportação

# Exportação e impressão

Exporte o seu manual concluído como PDF pronto para impressão, visualizador HTML 3D interativo offline autónomo, impressão no navegador ou ficheiros de modelo LDraw / Studio com passos.

---

## Abrir Exportar e imprimir

Clique em **Exportar** na barra superior direita (ou em **Exportar e imprimir** no menu lateral, ou prima `Ctrl/⌘+P`):

![Janela Exportar e imprimir mostrando opções PDF, HTML 3D interativo, Pré-visualizar visualizador 3D, Imprimir, LDraw MPD e Studio IO](../../../../images/guide/desktop/export-modal.png)

O cabeçalho apresenta um resumo ao vivo do formato de papel ativo, dimensões, total de páginas e definições de folheto (como *Números de página na margem exterior*).

---

## Formatos de exportação

### Exportar para PDF

Gera diretamente no navegador um documento **PDF 1.4** em streaming de alta resolução pronto para impressão:

- Inclui marcadores de índice PDF, ligações clicáveis (incluindo ligações de atribuição na Capa/Contracapa) e **texto pesquisável com `Ctrl+F`** (números de passo e IDs de peças).
- Processa página a página para manter o uso de memória seguro tanto em navegadores de computador como em iOS Safari / WebViews.
- Em dispositivos móveis, disponibiliza um botão nativo **Partilhar / Guardar / AirPrint** a par da transferência direta.

### Exportar visualizador 3D interativo (HTML)

Exporta um único ficheiro `.html` offline autónomo que qualquer pessoa pode abrir num navegador—sem instalação nem ligação à Internet:

- Remove duplicados de malhas WebGL das peças e incorpora decorações impressas para manter o ficheiro compacto.
- Permite aos construtores **rodar, mover e ampliar livremente em 3D** em cada página de passos, Capa e Construção concluída, incluindo um **Localizador de peças** interativo.

### Pré-visualizar visualizador 3D interativo

Abre de imediato o visualizador 3D interativo exato numa pré-visualização em ecrã inteiro dentro do Brick Instruction Works (também acessível diretamente a partir do menu lateral), com um botão **Transferir HTML** no canto superior direito.

### Imprimir

Abre a caixa de diálogo de impressão nativa do navegador com estilos `@media print` limpos que ocultam toda a interface do editor e mantêm as dimensões exatas da página.

### LDraw (`.mpd`) e Studio (`.io`)

Exporta novamente o modelo de peças com todos os passos calculados, capítulos de submodelos e organização preservados para poder continuar a editar em ferramentas LDraw ou no BrickLink Studio.

---

## Tópicos relacionados

- [Guardar projetos e reimportação inteligente](./saving-and-reimporting.md)
- [Configuração da página e esquema de folheto](../styling-and-layout/page-setup.md)
- [Ergonomia móvel e tátil](../reference/mobile-and-touch.md)

---

[← Anterior: Biblioteca de peças](./bricks-library.md) · [Manual do Utilizador](../README.md) · [Seguinte: Guardar projetos e reimportação inteligente →](./saving-and-reimporting.md)
