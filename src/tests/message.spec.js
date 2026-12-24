import {
  cloneMessage,
  createDefaultMessage,
  isNormalizedMessage,
  normalizeMessage
} from '../messages/message'

describe('shared message helpers', () => {
  it('creates independent default messages', () => {
    const first = createDefaultMessage()
    const second = createDefaultMessage()
    first.headers.changed = true
    expect(second).toEqual({ headers: {}, body: {} })
  })

  it('clones messages without sharing nested references', () => {
    const original = { headers: { custom: 'value' }, body: { nested: [1] } }
    const cloned = cloneMessage(original)
    cloned.body.nested.push(2)
    expect(original.body.nested).toEqual([1])
  })

  it('falls back to a default message when cloning fails', () => {
    expect(normalizeMessage(() => {})).toEqual({ headers: {}, body: {} })
  })

  it('normalizes missing or invalid headers and body', () => {
    expect(normalizeMessage(undefined)).toEqual({ headers: {}, body: {} })
    expect(normalizeMessage({ headers: [], body: null })).toEqual({
      headers: {},
      body: {}
    })
    expect(normalizeMessage('raw')).toEqual({ headers: {}, body: {} })
  })

  it('preserves valid custom headers and body while cloning', () => {
    const original = { headers: { custom: 'value' }, body: { count: 2 } }
    const normalized = normalizeMessage(original)
    expect(normalized).toEqual(original)
    expect(normalized).not.toBe(original)
  })

  it('detects normalized and unnormalized messages', () => {
    expect(isNormalizedMessage({ headers: {}, body: {} })).toBe(true)
    expect(isNormalizedMessage({ headers: [], body: {} })).toBe(false)
    expect(isNormalizedMessage({ headers: {}, body: null })).toBe(false)
    expect(isNormalizedMessage(null)).toBe(false)
  })
})
