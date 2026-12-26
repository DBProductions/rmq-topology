import Scene from '../scene'
import Exchange from '../exchange'
import { displayConsumer, resetConsumerForm } from '../utils/consumer'
import { resetExchangeForm, sendExchangeForm } from '../utils/exchange'
import { resetQueueForm } from '../utils/queue'
import { resetBindingForm } from '../utils/binding'
import { resetProducerForm } from '../utils/producer'
import { resetSettingsForm } from '../utils/settings'

const evt = { preventDefault: vi.fn(), stopPropagation: vi.fn() }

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

describe('form resets', () => {
  it('resets the producer form including custom message state', () => {
    document.body.innerHTML = `
      <button id="deleteProducerForm"></button>
      <input id="producerIdField" value="p1">
      <input id="producerNameField" value="Producer">
      <input id="producerRoutingKeyField" value="rk">
      <div id="producerPublishTo">publishes</div>
      <div id="producerErr">error</div>
      <input type="checkbox" id="producerCustomMsgToggle" checked>
      <div id="producerCustomMsgSection"></div>
      <div id="producerMsgNote">note</div>
      <textarea id="producerMsgHeaders">{"a":1}</textarea>
      <textarea id="producerMsgBody">{"b":2}</textarea>`

    resetProducerForm()

    expect(document.querySelector('#producerIdField').value).toBe('')
    expect(document.querySelector('#producerNameField').value).toBe('')
    expect(document.querySelector('#producerRoutingKeyField').value).toBe('')
    expect(document.querySelector('#producerPublishTo').innerHTML).toBe('')
    expect(document.querySelector('#producerErr').innerHTML).toBe('')
    expect(document.querySelector('#producerCustomMsgToggle').checked).toBe(
      false
    )
    expect(
      document
        .querySelector('#producerCustomMsgSection')
        .classList.contains('is-hidden')
    ).toBe(true)
    expect(
      document.querySelector('#producerMsgNote').classList.contains('is-hidden')
    ).toBe(true)
    expect(document.querySelector('#producerMsgNote').textContent).toBe('')
    expect(document.querySelector('#producerMsgHeaders').value).toBe('')
    expect(document.querySelector('#producerMsgBody').value).toBe('')
    expect(
      document.querySelector('#deleteProducerForm').classList.contains('hidden')
    ).toBe(true)
  })

  it('resets consumer mode radios to ack', () => {
    document.body.innerHTML = `
      <button id="deleteConsumerForm"></button>
      <input id="consumerIdField" value="c1">
      <input id="consumerNameField" value="Consumer">
      <input type="radio" name="consumerMode" value="ack">
      <input type="radio" name="consumerMode" value="reject" checked>
      <select id="consumerConsumesFromSelect"></select>
      <div id="consumerConsumesFrom">queues</div>
      <input type="checkbox" id="consumerShowMessagesToggle" checked>`

    resetConsumerForm()

    expect(
      document.querySelector('input[name="consumerMode"][value="ack"]').checked
    ).toBe(true)
    expect(
      document.querySelector('input[name="consumerMode"][value="reject"]')
        .checked
    ).toBe(false)
    expect(document.querySelector('#consumerShowMessagesToggle').checked).toBe(
      false
    )
    expect(document.querySelector('#consumerConsumesFrom').innerHTML).toBe('')
    expect(
      document.querySelector('#deleteConsumerForm').classList.contains('hidden')
    ).toBe(true)
  })

  it('resets consumer mode when displaying a new consumer', () => {
    document.body.innerHTML = `
      <div id="consumerPanel" class="panel-wrap">
        <button id="deleteConsumerForm" class="hidden"></button>
        <input id="consumerIdField" value="stale">
        <input id="consumerNameField" value="stale">
        <input type="radio" name="consumerMode" value="ack">
        <input type="radio" name="consumerMode" value="reject" checked>
        <select id="consumerConsumesFromSelect"></select>
        <div id="consumerConsumesFrom"></div>
        <input type="checkbox" id="consumerShowMessagesToggle">
      </div>`
    globalThis.scene = { getObjectsInScene: () => [] }

    displayConsumer()

    expect(
      document.querySelector('input[name="consumerMode"][value="ack"]').checked
    ).toBe(true)
    expect(
      document.querySelector('input[name="consumerMode"][value="reject"]')
        .checked
    ).toBe(false)
    expect(document.querySelector('#consumerNameField').value).toBe('')
    expect(
      document
        .querySelector('#consumerPanel')
        .classList.contains('panel-wrap-out')
    ).toBe(true)
  })

  it('resets the exchange form', () => {
    document.body.innerHTML = `
      <button id="deleteExchangeForm"></button>
      <input id="exchangeIdField" value="e1">
      <input id="exchangeNameField" value="Exchange">
      <select id="exchangeTypeSelect">
        <option value="direct">direct</option>
        <option value="topic">topic</option>
      </select>
      <div id="exchangeErr">error</div>`

    const typeSelect = document.querySelector('#exchangeTypeSelect')
    typeSelect.value = 'topic'
    resetExchangeForm()

    expect(document.querySelector('#exchangeIdField').value).toBe('')
    expect(document.querySelector('#exchangeNameField').value).toBe('')
    expect(typeSelect.value).toBe('direct')
    expect(document.querySelector('#exchangeErr').innerHTML).toBe('')
    expect(
      document.querySelector('#deleteExchangeForm').classList.contains('hidden')
    ).toBe(true)
  })

  it('resets the queue form fields and type', () => {
    document.body.innerHTML = `
      <button id="deleteQueueForm"></button>
      <input id="queueIdField" value="q1">
      <input id="queueNameField" value="Queue">
      <select id="queueTypeField">
        <option value="quorum">quorum</option>
        <option value="stream">stream</option>
      </select>
      <input id="queueMsgTtlField" value="5000">
      <input id="queueMaxLengthField" value="10">
      <select id="queueDlxSelect">
        <option value="0">Dead Letter Exchange</option>
        <option value="e1">DLX</option>
      </select>
      <input id="queueDlRoutingKey" value="dead">
      <div id="queueErr">error</div>`

    document.querySelector('#queueTypeField').value = 'stream'
    document.querySelector('#queueDlxSelect').value = 'e1'
    resetQueueForm()

    expect(document.querySelector('#queueIdField').value).toBe('')
    expect(document.querySelector('#queueNameField').value).toBe('')
    expect(document.querySelector('#queueTypeField').value).toBe('quorum')
    expect(document.querySelector('#queueMsgTtlField').value).toBe('')
    expect(document.querySelector('#queueMaxLengthField').value).toBe('')
    expect(document.querySelector('#queueDlxSelect').value).toBe('')
    expect(document.querySelector('#queueDlRoutingKey').value).toBe('')
    expect(document.querySelector('#queueErr').innerHTML).toBe('')
    expect(
      document.querySelector('#deleteQueueForm').classList.contains('hidden')
    ).toBe(true)
  })

  it('resets the binding form fields and destination type', () => {
    document.body.innerHTML = `
      <button id="deleteBindingForm"></button>
      <input id="bindingIdField" value="b1">
      <input id="bindingRoutingKeyField" value="rk">
      <select id="bindingSource">
        <option value="e1">Exchange</option>
      </select>
      <select id="bindingDestinationType">
        <option value="queue">queue</option>
        <option value="exchange">exchange</option>
      </select>
      <select id="bindingDestination">
        <option value="q1">Queue</option>
      </select>
      <div id="bindingErr">error</div>`

    document.querySelector('#bindingSource').value = 'e1'
    document.querySelector('#bindingDestinationType').value = 'exchange'
    document.querySelector('#bindingDestination').value = 'q1'
    resetBindingForm()

    expect(document.querySelector('#bindingIdField').value).toBe('')
    expect(document.querySelector('#bindingRoutingKeyField').value).toBe('')
    expect(document.querySelector('#bindingSource').value).toBe('')
    expect(document.querySelector('#bindingDestination').value).toBe('')
    expect(document.querySelector('#bindingDestinationType').value).toBe(
      'queue'
    )
    expect(document.querySelector('#bindingErr').innerHTML).toBe('')
    expect(
      document.querySelector('#deleteBindingForm').classList.contains('hidden')
    ).toBe(true)
  })

  it('resets the settings form', () => {
    document.body.innerHTML = `
      <input id="settingsHost" value="host">
      <input id="settingsPort" value="port">
      <input id="settingsManagement" value="management">
      <input id="settingsVHost" value="vhost">
      <input id="settingsUsername" value="user">
      <input id="settingsPassword" value="pass">
      <input id="settingsAsyncApiTitle" value="title">
      <input id="settingsAsyncApiDescription" value="description">
      <input id="settingsAsyncApiVersion" value="version">
      <div id="settingsErr">error</div>`

    resetSettingsForm()

    ;[
      '#settingsHost',
      '#settingsPort',
      '#settingsManagement',
      '#settingsVHost',
      '#settingsUsername',
      '#settingsPassword',
      '#settingsAsyncApiTitle',
      '#settingsAsyncApiDescription',
      '#settingsAsyncApiVersion'
    ].forEach((selector) => {
      expect(document.querySelector(selector).value).toBe('')
    })
    expect(document.querySelector('#settingsErr').innerHTML).toBe('')
  })
})

describe('exchange form', () => {
  let scene
  let first
  let second

  beforeEach(() => {
    document.body.innerHTML = `
      <button id="deleteExchangeForm" class="hidden"></button>
      <input id="exchangeIdField">
      <input id="exchangeNameField">
      <select id="exchangeTypeSelect">
        <option value="direct">direct</option>
        <option value="fanout">fanout</option>
        <option value="topic">topic</option>
      </select>
      <select id="exchangeAlternateSelect">
        <option value="0">---</option>
      </select>
      <div id="exchangeErr"></div>
      <div id="exchangePanel" class="panel-wrap panel-wrap-out"></div>`

    scene = new Scene(makeCtx(), 1000, 500)
    first = new Exchange(100, 100, 'Exchange', 'direct')
    second = new Exchange(200, 100, 'Other', 'direct')
    first.addToScene(scene)
    second.addToScene(scene)
    globalThis.scene = scene
  })

  it('rejects renaming an exchange to another exchange name', () => {
    document.querySelector('#exchangeIdField').value = first.id
    document.querySelector('#exchangeNameField').value = second.name
    document.querySelector('#exchangeTypeSelect').value = 'fanout'
    document.querySelector('#exchangeAlternateSelect').value = '0'

    sendExchangeForm(evt)

    expect(document.querySelector('#exchangeErr').innerHTML).toBe(
      `Exchange with name '${second.name}' already exists.`
    )
    expect(first.name).toBe('Exchange')
    expect(
      document
        .querySelector('#exchangePanel')
        .classList.contains('panel-wrap-out')
    ).toBe(true)
  })

  it('allows saving an exchange with its existing name', () => {
    document.querySelector('#exchangeIdField').value = first.id
    document.querySelector('#exchangeNameField').value = first.name
    document.querySelector('#exchangeTypeSelect').value = 'topic'
    document.querySelector('#exchangeAlternateSelect').value = '0'

    sendExchangeForm(evt)

    expect(document.querySelector('#exchangeErr').innerHTML).toBe('')
    expect(first.name).toBe('Exchange')
    expect(first.type).toBe('topic')
    expect(
      document
        .querySelector('#exchangePanel')
        .classList.contains('panel-wrap-out')
    ).toBe(false)
  })
})
