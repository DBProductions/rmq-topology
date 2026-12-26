import Scene from '../scene'
import Exchange from '../exchange'
import Producer from '../producer'
import Queue from '../queue'
import Binding from '../binding'
import { mouseMoveOnCanvas } from '../utils/canvas'

const makeCtx = () =>
  new Proxy(
    {},
    {
      get: (target, prop) => {
        if (prop in target) return target[prop]
        return () => {}
      },
      set: (target, prop, value) => {
        target[prop] = value
        return true
      }
    }
  )

const mouseEvent = (x, y) => ({
  clientX: x,
  clientY: y,
  target: { offsetLeft: 0, offsetTop: 0 },
  preventDefault: vi.fn(),
  stopPropagation: vi.fn()
})

describe('canvas mouse move', () => {
  beforeEach(() => {
    document.body.style.cursor = ''
    globalThis.scene = new Scene(makeCtx(), 1000, 500)
    globalThis.timer = { running: false }
  })

  afterEach(() => {
    globalThis.scene = undefined
    globalThis.timer = undefined
  })

  it('hovers only the topmost overlapping actor', () => {
    const exchange = new Exchange(100, 100, 'ex', 'direct')
    const producer = new Producer(80, 80, 'p')
    exchange.addToScene(globalThis.scene)
    producer.addToScene(globalThis.scene)

    mouseMoveOnCanvas(mouseEvent(100, 100))

    expect(producer.hover).toBe(true)
    expect(exchange.hover).toBe(false)
    expect(document.body.style.cursor).toBe('pointer')

    mouseMoveOnCanvas(mouseEvent(900, 400))

    expect(producer.hover).toBe(false)
    expect(exchange.hover).toBe(false)
    expect(document.body.style.cursor).toBe('default')
  })

  it('hovers bindings when the cursor is near them', () => {
    const source = new Exchange(100, 100, 'source', 'direct')
    const queue = new Queue(300, 100, 'queue')
    const binding = new Binding(source, queue, 'rk')
    source.addToScene(globalThis.scene)
    queue.addToScene(globalThis.scene)
    binding.addToScene(globalThis.scene)

    mouseMoveOnCanvas(mouseEvent(200, 101))

    expect(binding.hover).toBe(true)
    expect(source.hover).toBe(false)
    expect(queue.hover).toBe(false)
    expect(document.body.style.cursor).toBe('pointer')
  })
})
