import type { Visual } from '~/content/schema'
import {
  AlertVisual,
  CodeVisual,
  FactVisual,
  GridVisual,
  LogVisual,
  SplitVisual,
  StepsVisual,
  TableVisual,
} from './Cards'
import { BarsVisual, LineVisual } from './Charts'
import { DiagramsVisual, DiagramVisual } from './Diagram'
import { RingVisual } from './Ring'
import { StatesVisual } from './States'
import { TablesVisual } from './Tables'

export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.template) {
    case 'bars':
      return <BarsVisual visual={visual} />
    case 'diagram':
      return <DiagramVisual visual={visual} />
    case 'diagrams':
      return <DiagramsVisual visual={visual} />
    case 'ring':
      return <RingVisual visual={visual} />
    case 'code':
      return <CodeVisual visual={visual} />
    case 'split':
      return <SplitVisual visual={visual} />
    case 'table':
      return <TableVisual visual={visual} />
    case 'tables':
      return <TablesVisual visual={visual} />
    case 'steps':
      return <StepsVisual visual={visual} />
    case 'fact':
      return <FactVisual visual={visual} />
    case 'states':
      return <StatesVisual visual={visual} />
    case 'line':
      return <LineVisual visual={visual} />
    case 'grid':
      return <GridVisual visual={visual} />
    case 'log':
      return <LogVisual visual={visual} />
    case 'alert':
      return <AlertVisual visual={visual} />
  }
}
