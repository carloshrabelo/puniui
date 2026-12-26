// Shared example data for the Tree and Tree Select stories (not a stories file, so it adds no stories).
import type { TreeNode } from '../../../components/ui/tree'

export const venues: TreeNode[] = [
  {
    key: 'lisbon',
    title: 'Lisbon',
    children: [
      {
        key: 'alfama',
        title: 'Alfama',
        children: [
          { key: 'mouraria', title: 'Grupo Desportivo da Mouraria' },
          { key: 'damas', title: 'Damas' },
        ],
      },
      {
        key: 'cais',
        title: 'Cais do Sodré',
        children: [
          { key: 'musicbox', title: 'Musicbox' },
          { key: 'titanic', title: 'Titanic Sur Mer' },
          { key: 'bleza', title: 'B.Leza' },
        ],
      },
      { key: 'santos', title: 'Santos', children: [{ key: 'armazem', title: 'Armazém 16' }] },
    ],
  },
  {
    key: 'porto',
    title: 'Porto',
    children: [
      { key: 'baixa', title: 'Baixa', children: [{ key: 'maus-habitos', title: 'Maus Hábitos' }] },
      { key: 'ribeira', title: 'Ribeira', children: [{ key: 'ribeira-bar', title: 'Ribeira Bar', disabled: true }] },
    ],
  },
  { key: 'coimbra', title: 'Coimbra', children: [{ key: 'salao-brazil', title: 'Salão Brazil' }] },
]
