# Revisão dos componentes: redundâncias e nomes

- **Data:** 31/12/2026
- **PuniUI:** commit `719f565`
- **O que foi visto:** os componentes de `src/components/ui`, as páginas da documentação e onde cada um é usado dentro do repositório. Uso em outros projetos não foi verificado.

> **Aplicado em 31/12/2026**
>
> - **Nomes:** `DateTime` virou `FormattedDate`, `Compact` virou `InputGroup` e a página "Notification" virou "Toast".
> - **Juntar:** as seis linhas da tabela. O `Paper` saiu e o `Card` ganhou `disablePadding`.
> - **Em aberto:** a lista "Remover" e os outros nomes (`Diff`, `Anchor`, `ToggleSwitch`, as partes do `Layout`).
>
> O texto abaixo descreve o estado anterior.

## Resumo

A maior parte dos componentes tem um papel claro. **Seis pares fazem quase a mesma coisa** e **sete nomes confundem**. Nada foi lançado ainda, então este é o momento mais barato para mudar.

O que eu faria primeiro:

1. Remover `RangeFields`, `Box` e `ClickAwayListener`.
2. Juntar `TextareaAutosize` ao `TextField` e o `Snackbar` ao `toast`.
3. Usar um só topo de página: `Header` e `AppBar` são quase iguais.
4. Renomear `DateTime`, `Diff` e `Anchor`.

## Redundâncias

### Remover

| Componente          | Por quê                                                                                                    | Usar no lugar           |
| ------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------- |
| `RangeFields`       | Dois `DateField` soltos, que não impedem o fim antes do início. O `DateRangePicker` veio depois e faz mais | `DateRangePicker`       |
| `Box`               | É um `<div>` com `className`. Existe pelo `sx` do MUI, que não temos                                       | O próprio elemento HTML |
| `ClickAwayListener` | Só chama o `useClickAway` e cria um elemento a mais. Nenhum componente nosso o usa                         | `useClickAway`          |

### Juntar

| Hoje                              | O que se repete                                                                                                             | Sugestão                                                                                         |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `TextareaAutosize` e `TextField`  | Mesma caixa, rótulo e mensagens. A diferença é crescer com o texto                                                          | `<TextField multiline minRows maxRows>`                                                          |
| `Snackbar` e `toast` (`Toaster`)  | Aviso curto que some sozinho e aceita uma ação. O `toast` também empilha, mostra carregamento e é chamado de qualquer lugar | Ficar com o `toast`                                                                              |
| `Header` (do `Layout`) e `AppBar` | Barra de 56px, mesma superfície, borda e fixação no topo. Só o `AppBar` respeita o recorte do iPhone                        | O `Layout` usar o `AppBar`                                                                       |
| `BottomSheet` e `Drawer`          | `<Drawer placement="bottom">` já sobe um painel de baixo. As APIs diferem: um usa `open`, o outro é montado e desmontado    | Manter o `BottomSheet`, com a mesma API e a mesma base (`Modal`) do `Drawer`                     |
| `DateField` e `DatePicker`        | `DateField` é um `DatePicker` com `trigger="button"`                                                                        | Ficar com o `DatePicker`                                                                         |
| `Paper` e `Card`                  | A documentação diz que `Paper` é a base do `Card`, mas o `Card` não o usa. A superfície está escrita duas vezes             | Fazer o `Card` usar o `Paper`, ou remover o `Paper` e dar ao `Card` uma opção sem espaço interno |

O `ImageList variant="masonry"` também repete o `Masonry`, mas com legendas e só para imagens. Pode ficar; vale uma ligação entre as duas páginas.

### Código repetido por dentro

Não muda nada para quem usa, só facilita a manutenção:

- O destaque que desliza é o mesmo trecho em `Segmented` e `ToggleSwitch`. Caberia num hook interno.
- Os ícones de sucesso, erro, aviso e informação são desenhados de novo em `Alert`, `Result` e `Toaster`, embora `icons.tsx` já tenha ícones para isso.

### Parecidos, mas devem ficar separados

| Grupo                                              | A diferença                                                                                       |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `Tag`, `Chip`, `Badge`, `Status`                   | Valor com rótulo; categoria, que pode ser fechada; contador no canto de algo; ponto com um estado |
| `Tooltip`, `HoverCard`, `Popover`, `Popconfirm`    | Texto curto; prévia de um link; painel que recebe foco; confirmação                               |
| `Popper`, `Portal`, `Modal`                        | Bases dos outros. Na documentação, poderiam ficar juntas como "peças internas"                    |
| `Empty` e `Result`                                 | Não há dados; uma tarefa terminou ou a página falhou                                              |
| `Ellipsis`, `Spoiler`, `Accordion`                 | Corta texto numa linha; corta conteúdo por altura; esconde tudo atrás de um título                |
| `OverflowList` e `AvatarGroup`                     | Mede o espaço; mostra um número fixo e sobrepõe as fotos                                          |
| `Select`, `Autocomplete`, `Cascader`, `TreeSelect` | Lista; digitação livre com sugestões; níveis em colunas; árvore                                   |
| `ChipInput` e `Autocomplete multiple`              | Textos livres, com validação e colagem de vários; escolhas com sugestões                          |
| `ButtonGroup` e `Compact`                          | Só botões, com base 3D; campos e botões colados, sem 3D                                           |

## Nomes

### Trocaria

| Hoje                                   | Sugestão                                                         | Por quê                                                                                                                  |
| -------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `DateTime`                             | `FormattedDate`                                                  | Parece campo de formulário, ao lado de `DateTimeField` e `TimeField`, e é o nome da classe principal da biblioteca Luxon |
| `Diff`                                 | `CompareSlider`                                                  | Quem lê "diff" espera diferença entre textos ou código. O nosso é um divisor que se arrasta entre duas imagens           |
| `Anchor`                               | `TableOfContents`                                                | "Anchor" é o elemento `<a>`, e já temos `Link`. O componente é um índice da página                                       |
| `ToggleSwitch`                         | `SegmentedToggle`                                                | Fácil de confundir com `Switch`. Ele alterna entre duas opções, com a aparência do `Segmented`                           |
| `Compact`                              | `InputGroup`                                                     | "Compact" sugere tamanho menor. `InputGroup` faz par com `ButtonGroup` e é o nome usado por Bootstrap e shadcn/ui        |
| `Header`, `Content`, `Footer`, `Sider` | `LayoutHeader`, `LayoutContent`, `LayoutFooter`, `LayoutSidebar` | Genéricos demais: colidem com componentes de qualquer app. "Sider" só existe no Ant Design                               |
| Página "Notification"                  | "Toast"                                                          | O código é `toast` e `Toaster`; quem busca pelo que importa não acha a página                                            |

### Opcional

| Hoje           | Sugestão          | Por quê                                                                       |
| -------------- | ----------------- | ----------------------------------------------------------------------------- |
| `Spoiler`      | `ShowMore`        | "Spoiler" sugere segredo. É, porém, o nome usado pelo Mantine                 |
| `Descriptions` | `DescriptionList` | Diz que é a lista `<dl>`. O nome atual vem do Ant Design                      |
| `Empty`        | `EmptyState`      | É um adjetivo solto; "empty state" é o termo comum                            |
| `FabBar`       | `CollapsibleBar`  | O principal é a barra que se recolhe; o botão flutuante é só o que sobra dela |

### Manteria

`OverflowList`, `Ellipsis`, `Aura`, `Swap`, `Kbd`, `Segmented`, `Splitter`, `Statistic`, `CommandPalette`, `ChoiceCards`, `HoverCard` e `ScrollShadow`: ou são o termo mais conhecido, ou descrevem bem o que se vê.

## Regras para os próximos nomes

1. Um substantivo que diz o que aparece na tela.
2. `…Field` é um campo com rótulo; `…Picker` abre algo para escolher; `…Group` junta iguais; `…List` é uma lista.
3. Uma parte leva o nome do todo: `TableCell`, `CardHeader`.
4. Antes de criar, ver se cabe como opção de um que já existe.

O `DatePicker` já segue a regra 2. O `ColorPicker` também, mas o `PeriodField` abre um calendário e seria um `PeriodPicker`, nome que hoje é da versão embutida na página, sem campo.

## Ordem sugerida

| Passo | O que                                                                         | Risco                                                                      |
| ----- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1     | Nomes de componentes criados hoje: `DateTime`, `Diff` e, se quiser, `Spoiler` | Baixo                                                                      |
| 2     | Remover `RangeFields`, `Box` e `ClickAwayListener`                            | Baixo                                                                      |
| 3     | Demais nomes                                                                  | Médio: muda os endereços das páginas e os imports de quem já copiou        |
| 4     | Juntar `TextareaAutosize`, `DateField`, `Header`/`AppBar` e `Paper`/`Card`    | Médio                                                                      |
| 5     | `Snackbar` para `toast`, e `BottomSheet` com a API do `Drawer`                | Maior: muda o comportamento, e os campos de data dependem do `BottomSheet` |

Cada mudança precisa de uma linha no changelog e, quando o nome vem do MUI, na página de migração.
