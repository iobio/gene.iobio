import { describe, it, expect } from 'vitest'
import * as d3 from 'd3'
import { d3rebind, symbolTypeFromV3Name } from '../../app/d3/d3Compat.js'

describe('d3Compat', () => {
  it('d3rebind forwards getter/setters and returns the target when setting', () => {
    const source = { value: 1, width(v) { if (!arguments.length) return this.value; this.value = v; return this } }
    const target = {}
    d3rebind(target, source, 'width')
    expect(target.width()).toBe(1)
    expect(target.width(5)).toBe(target)
    expect(source.value).toBe(5)
  })

  it('maps d3 v3 symbol names to v7 symbol types', () => {
    expect(symbolTypeFromV3Name('circle')).toBe(d3.symbolCircle)
    expect(symbolTypeFromV3Name('square')).toBe(d3.symbolSquare)
  })
})
