[Manual do Utilizador](../README.md) › Definições e referência

# Resolução de problemas e diagnóstico do modelo

Diagnostique peças flutuantes, formas LDraw em falta e avisos de escala física de impressão—e saiba como regenerar capturas de ecrã para este manual.

---

## Inspetor de Problemas do modelo

Sempre que o Brick Instruction Works deteta um aviso de diagnóstico—como peças realmente flutuantes (não ligadas), formas em falta, avisos de tolerância de encaixe ou passos demasiado pequenos para o formato de papel físico escolhido—surge um indicador no botão **Problemas do modelo** no menu lateral esquerdo (e no ícone do menu recolhido).

Abra **Problemas do modelo** para:

- Ver uma lista categorizada de cada problema detetado.
- Saltar diretamente para o passo ou peça afetada.
- Abrir a [Biblioteca de peças](../library-and-export/bricks-library.md) ou a [Configuração da página](../styling-and-layout/page-setup.md) para resolver o aviso.

---

## Problemas comuns e soluções

### As peças aparecem em blocos ou em falta

Se um modelo referenciar peças raras, não oficiais ou recentes ainda não guardadas na cache do navegador:

![Janela Peças em falta com a lista de peças indisponíveis antes da geração de passos](../../../../images/guide/desktop/missing-parts.png)

1. Clique em **Obter peças em falta online** quando solicitado durante a importação, **ou**
2. Abra **Biblioteca de peças → Obter e importar** para transferir peças em falta do modelo ativo, transferir pacotes iniciais ou importar um ficheiro LDraw local `complete.zip` / `.dat`.

### Avisos de peças flutuantes

O Brick Instruction Works constrói um grafo físico híbrido de encaixes (pinos, antipinos, pinos laterais SNOT, barras/clipes, pinos/eixos Technic e dobradiças). Se uma peça for sinalizada como flutuante:

- Verifique no BrickLink Studio ou no editor LDraw se a peça está encaixada com precisão (sem desvio de fração de pino) e reimporte através da [Reimportação inteligente](../library-and-export/saving-and-reimporting.md).
- Para acessórios ou figuras intencionalmente separados, o Brick Instruction Works separa-os automaticamente nos seus próprios passos ordenados.

### Passos demasiado pequenos para impressão

Quando muda de `Ajustar ao ecrã` para um tamanho físico de papel (`Letter`, `A4`, etc.), a Configuração da página verifica se cada passo cumpre uma escala confortável de impressão (`>= 0,5 cm` por pino). Se aparecer um aviso:

- Reduza a densidade da grelha (por exemplo, `1-up` ou `2-up`) globalmente na [Configuração da página](../styling-and-layout/page-setup.md) ou localmente através de um **Grupo de intervalos de passos**, **ou**
- Mude para um formato de papel maior (como `Tabloid` ou `A3`).

---

## Regenerar capturas de ecrã do manual (colaboradores)

Cada captura de ecrã em `docs/images/manual/` é gerada de forma determinística a partir da compilação de produção ao vivo com Playwright. Após compilar (`npm run build`), atualize todas as 23 capturas com:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## Tópicos relacionados

- [Biblioteca de peças](../library-and-export/bricks-library.md)
- [Configuração da página e esquema de folheto](../styling-and-layout/page-setup.md)
- [Guardar projetos e reimportação inteligente](../library-and-export/saving-and-reimporting.md)

---

[← Anterior: Ergonomia móvel e tátil](./mobile-and-touch.md) · [Manual do Utilizador](../README.md)
