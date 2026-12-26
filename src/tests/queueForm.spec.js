import Scene from '../scene'
import Queue from '../queue'
import { sendQueueForm } from '../utils/queue'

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

describe('queue form', () => {
  let scene

  beforeEach(() => {
    document.body.innerHTML = `
      <input id="queueIdField">
      <input id="queueNameField">
      <select id="queueTypeField">
        <option value="quorum">quorum</option>
        <option value="stream">stream</option>
      </select>
      <input id="queueMsgTtlField">
      <input id="queueMaxLengthField">
      <select id="queueDlxSelect">
        <option value="0">Dead Letter Exchange</option>
      </select>
      <input id="queueDlRoutingKey">
      <div id="queueErr"></div>
      <div id="queuePanel" class="panel-wrap-out"></div>`
    scene = new Scene(makeCtx(), 1000, 450)
    globalThis.scene = scene
  })

  it('applies maxLength when creating a new queue', () => {
    document.querySelector('#queueNameField').value = 'new-queue'
    document.querySelector('#queueTypeField').value = 'quorum'
    document.querySelector('#queueMsgTtlField').value = '5000'
    document.querySelector('#queueMaxLengthField').value = '3'
    document.querySelector('#queueDlxSelect').value = '0'
    document.querySelector('#queueDlRoutingKey').value = ''

    sendQueueForm({ preventDefault: vi.fn(), stopPropagation: vi.fn() })

    const queues = scene.getObjectsInScene('Queue')
    expect(queues.length).toEqual(1)
    expect(queues[0]).toBeInstanceOf(Queue)
    expect(queues[0].msgTtl).toEqual('5000')
    expect(queues[0].maxLength).toEqual('3')
    expect(document.querySelector('#queueNameField').value).toBe('')
    expect(document.querySelector('#queueMsgTtlField').value).toBe('')
    expect(document.querySelector('#queueMaxLengthField').value).toBe('')
  })
})
