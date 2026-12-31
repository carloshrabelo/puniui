# MUI v10: o que mudou e o que revisar no PuniUI

- **Data:** 31/12/2026
- **MUI estável:** v9.6.0 (23/11/2026), em [mui.com](https://mui.com/material-ui/)
- **MUI comparado:** v10.0.0-alpha.0 (12/10/2026), em [next.mui.com](https://next.mui.com/material-ui/getting-started/), mais os commits da branch `v10.x` até 23/12/2026
- **PuniUI:** commit `1f0e86f`

A v10 ainda é alpha e pode mudar. O PuniUI começou em 22/12/2026, com a v9.6.0 já publicada, então ela é o ponto de partida provável; o repositório não registrava a versão.

## Resumo

A v10 é, até aqui, uma versão de limpeza: remove APIs antigas e troca margens por `gap`. **Nenhuma quebra da v10 obriga o PuniUI a mudar.** Não há componente novo, e a única página nova na documentação é o guia de migração.

O que vale revisar vem quase todo das melhorias de acessibilidade das versões 9.3 a 9.6 e de correções recentes. Comparando com o nosso código, encontrei quatro pontos que eu faria primeiro, **já aplicados**:

1. O anel de foco quase some sobre `Alert` preenchido e `Snackbar`.
2. `Segmented` não responde às setas do teclado.
3. "No options" não é anunciado por leitores de tela em `Autocomplete` e `Select`.
4. `Pagination` perde o foco ao chegar na primeira ou na última página.

## Mudanças que quebram na v10

Fonte: [guia de migração para a v10](https://next.mui.com/material-ui/migration/upgrade-to-v10/) e changelog da alpha.0.

| Mudança no MUI                                                                        | No PuniUI                                                           | Ação    |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------- |
| `Stack` usa `gap`; `useFlexGap`, espaçamento negativo e `'auto'` foram removidos      | `Stack` já usa `gap`, com valores fixos                             | Nenhuma |
| `DialogActions`, `CardActions` e `AccordionActions` usam `gap`                        | `Dialog` e `CardActions` já usam `gap`                              | Nenhuma |
| Ids do `SpeedDial` não vêm mais do `ariaLabel`                                        | Já usamos `useId`                                                   | Nenhuma |
| `role="presentation"` virou `role="none"`                                             | Só em `Divider` e `RichTextEditor`; os dois papéis são equivalentes | Nenhuma |
| `BottomNavigationAction` não aceita `children`                                        | Os itens já são dados (`label`, `icon`)                             | Nenhuma |
| Sombra da lista do `Autocomplete` passou de 1 para 8                                  | Temos visual próprio                                                | Nenhuma |
| `CssVarsProvider`, `extendTheme` e `getInitColorSchemeScript` removidos               | Não temos objeto de tema                                            | Nenhuma |
| `disableInjectingGlobalStyles`, `memoize`, locale `khKH`, tipo `ResponsiveStyleValue` | Não existem aqui                                                    | Nenhuma |

## O que vale revisar

### Prioridade alta (aplicada em 31/12/2026)

Os textos abaixo descrevem o código **antes** da correção.

#### 1. Anel de foco sobre superfícies coloridas

- **MUI:** a 9.4 criou o [`theme.focusVisible`](https://next.mui.com/material-ui/customization/focus-visible/), que põe uma segunda camada atrás do anel dentro de `AppBar`, `Alert` e `SnackbarContent`.
- **PuniUI:** o anel usa sempre `--ring`. Contraste calculado com os tokens do `theme.css` (o mínimo da WCAG 1.4.11 é 3:1):

| Superfície             | Claro | Escuro |
| ---------------------- | ----- | ------ |
| `Alert` filled success | 1,17  | 2,14   |
| `Alert` filled info    | 1,08  | 2,32   |
| `Alert` filled warning | 4,02  | 1,60   |
| `Alert` filled error   | 1,11  | 1,40   |
| `Snackbar`             | 1,40  | 2,30   |

- **Sugestão:** redefinir `--ring` como a cor do texto nessas superfícies. O `AppBar` usa `bg-card` e não tem esse problema.

#### 2. `Segmented` sem setas

- **MUI:** o `ToggleButtonGroup` ganhou navegação por setas na 9.3 ([#48849](https://github.com/mui/material-ui/pull/48849)).
- **PuniUI:** `Segmented` declara `radiogroup` e `radio`, mas cada opção é uma parada do Tab e as setas não fazem nada. Isso contraria a nossa página de Accessibility, que promete uma parada só, com setas.
- **Sugestão:** `tabIndex` móvel com setas, Home e End, como em `Tabs`. No `ToggleGroup` (seleção múltipla) isso é opcional.

#### 3. "No options" silencioso

- **MUI:** desde a 9.3, essas mensagens ficam em uma região anunciada ([#48690](https://github.com/mui/material-ui/pull/48690)).
- **PuniUI:** em `Autocomplete` e na busca do `Select`, a mensagem é um `<li>` comum dentro do `listbox`, sem região `status`.
- **Sugestão:** um `role="status"` fora da lista, sempre montado.

#### 4. `Pagination` perde o foco

- **MUI:** a 9.4 passou a cuidar do foco quando um botão fica desabilitado ([#48877](https://github.com/mui/material-ui/pull/48877)).
- **PuniUI:** ao chegar na última página, o botão "next" que tinha o foco é desabilitado. Com `getHref` é pior: o link é trocado por um botão, e o elemento focado deixa de existir.
- **Sugestão:** mover o foco para a página atual.

### Prioridade média

| Item                                     | MUI                                                                                                            | PuniUI hoje                                                                    | Sugestão                                                       |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `Slider`: marcas com passo decimal       | [#50014](https://github.com/mui/material-ui/pull/50014)                                                        | Bug: de 0 a 0,3 com passo 0,1 gera 3 marcas em vez de 4                        | Tolerar o erro de ponto flutuante na conta                     |
| `Slider`: nome dos dois botões           | [#50022](https://github.com/mui/material-ui/pull/50022)                                                        | No intervalo, se `label` não for texto, sobra só "minimum" e "maximum"         | Combinar os nomes com `aria-labelledby`                        |
| `Tabs`: aba selecionada fora da tela     | [#48489](https://github.com/mui/material-ui/pull/48489)                                                        | Só rola até a aba pelo teclado; não ao montar nem quando `value` muda por fora | Rolar quando a seleção mudar                                   |
| `Autocomplete`: opções com valor e texto | `getOptionValue`, na 9.5 ([#49078](https://github.com/mui/material-ui/pull/49078))                             | `options` só aceita `string[]`; dois itens com o mesmo texto não se distinguem | Aceitar `{ value, label }`, como o `Select`                    |
| `Avatar`: nome que começa com emoji      | [#49862](https://github.com/mui/material-ui/pull/49862)                                                        | `word[0]` corta o emoji ao meio                                                | Usar `[...word][0]`                                            |
| Alto contraste do Windows                | [`enhanceHighContrast`](https://mui.com/material-ui/customization/palette/#windows-high-contrast-mode), na 9.1 | Só os gráficos tratam `forced-colors`; o resto não foi testado                 | Testar `Switch`, `Slider`, `Segmented`, `Tabs` e `ProgressBar` |

### `NumberField` e `Menubar`

Já temos os dois. No MUI eles não são componentes do pacote, e sim exemplos para copiar, feitos com o Base UI. O que os exemplos deles têm e os nossos não:

- **`Menubar`:** submenus, itens de escolha única (`menuitemradio`) e títulos de grupo. Atalhos e itens marcáveis nós já temos.
- **`NumberField`:** formato de moeda e unidade (`format`, com as opções do `Intl.NumberFormat`).

### Prioridade baixa

- **`Select` sem busca, espaço na digitação** ([#49929](https://github.com/mui/material-ui/pull/49929)): digitar "new york" escolhe a opção no espaço. Tratar o espaço como texto enquanto a digitação estiver ativa.
- **`Slider`, `onChangeCommitted`:** o MUI avisa quando o arraste termina; nós não. Útil se cada mudança dispara uma requisição.
- **Backdrop na documentação** ([#49072](https://github.com/mui/material-ui/pull/49072)): a v10 moveu a página de Feedback para Utils. Como seguimos a estrutura deles, podemos acompanhar quando a v10 for estável.
- **Relatórios de conformidade WCAG:** o MUI publica um por componente. Já rodamos axe em todas as stories; um relatório público seria o próximo passo.
- **Densidade:** a 9.6 trouxe `unstable_enhanceDensity`, ainda experimental. Só acompanhar.

## O que já atendemos

- `prefers-reduced-motion` em todo o conjunto (MUI: 9.1).
- `aria-checked` em itens de menu marcáveis (9.3).
- `Badge` com `aria-hidden`; painel de `Tabs` focável; `RadioGroup` com `fieldset` e `legend`.
- `Checkbox` com o estado indeterminado nativo (9.5).
- `aria-sort` só em `<th>`.
- Digitar com o `Select` fechado encontra a opção (9.1).

## Achados fora do MUI

- `customization/dark-mode.mdx` lê a chave `theme` do `localStorage`, mas `useColorMode` grava em `puniui-color-mode`. Quem usar os dois com o padrão verá a tela piscar. O exemplo em `hooks/usecolormode.mdx` está certo.
- `supported-components.mdx` está desatualizada: diz que `Autocomplete` não aceita vários valores e que não há Tree View, Charts nem seletor de hora, mas existem `multiple`, `Tree`, `chart/` e `TimeField`.

## Como esta comparação foi feita

Li o guia de migração da v10, os changelogs da 9.1 à 10.0.0-alpha.0 e os títulos dos commits mais recentes da `v10.x`, e conferi cada item no código do PuniUI. Os pontos vêm da leitura do código e de cálculos (contraste e marcas do `Slider`); não foram reproduzidos em navegador nem com leitor de tela. Não comparei o visual nem todas as props de cada componente.
