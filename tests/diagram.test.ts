import { describe, expect, it } from 'vitest'
import { edgeLabelPosition } from '../src/components/visuals/Diagram'
import { pillLines } from '../src/components/visuals/States'

const centre = { x: 200, y: 100 }

describe('edgeLabelPosition', () => {
  it('puts a horizontal edge label above the line', () => {
    const p = edgeLabelPosition({ x: 100, y: 50 }, { x: 300, y: 50 }, 'reads', centre, [])
    expect(p?.x).toBe(200)
    expect(p?.y).toBeLessThan(50 - 7)
  })

  it('keeps a diagonal label clear of the line, on the side away from the centre', () => {
    // From the top middle down to the bottom left: the outer side is up and to the left.
    const s = { x: 200, y: 30 }
    const t = { x: 60, y: 170 }
    const label = '1. get / 3. set'
    const p = edgeLabelPosition(s, t, label, centre, [])
    expect(p).toBeDefined()
    if (!p) return
    expect(p.x).toBeLessThan(130)
    expect(p.y).toBeLessThan(100)
    // Every corner of the label box is on the same side of the line.
    const w = label.length * 7
    const side = (x: number, y: number) =>
      Math.sign((t.x - s.x) * (y - s.y) - (t.y - s.y) * (x - s.x))
    const corners = [
      side(p.x - w / 2, p.y - 7),
      side(p.x + w / 2, p.y - 7),
      side(p.x - w / 2, p.y + 7),
      side(p.x + w / 2, p.y + 7),
    ]
    expect(new Set(corners).size).toBe(1)
  })

  it('moves the label to avoid nodes, and gives up when there is no room', () => {
    const s = { x: 100, y: 50 }
    const t = { x: 300, y: 50 }
    const above = { x: 200, y: 30, w: 60, h: 20 }
    const below = { x: 200, y: 70, w: 60, h: 20 }
    // The other side of the line.
    expect(edgeLabelPosition(s, t, 'x', centre, [above])?.y).toBeGreaterThan(50)
    // Further along the line when both sides of the middle are taken.
    expect(edgeLabelPosition(s, t, 'x', centre, [above, below])?.x).not.toBe(200)
    const wall = { x: 200, y: 50, w: 400, h: 100 }
    expect(edgeLabelPosition(s, t, 'x', centre, [wall])).toBeUndefined()
  })
})

describe('pillLines', () => {
  it('keeps short state labels on one line', () => {
    expect(pillLines('healthy')).toEqual(['healthy'])
    expect(pillLines('picked up')).toEqual(['picked up'])
  })

  it('wraps long labels at the space nearest the middle', () => {
    expect(pillLines('replica promoted')).toEqual(['replica', 'promoted'])
    expect(pillLines('stuck: retries')).toEqual(['stuck:', 'retries'])
  })
})
