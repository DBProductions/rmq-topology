import {
  clearFields,
  closeAllPanels,
  closePanel,
  getRadioValue,
  openPanel,
  populateSelect,
  setRadioValue,
  stopEvent
} from '../utils/dom'

describe('dom helpers', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('stops the default action and event propagation', () => {
    const e = { preventDefault: vi.fn(), stopPropagation: vi.fn() }
    stopEvent(e)
    expect(e.preventDefault).toHaveBeenCalled()
    expect(e.stopPropagation).toHaveBeenCalled()
  })

  it('opens a panel and closes the others', () => {
    document.body.innerHTML = `
      <div id="firstPanel" class="panel-wrap panel-wrap-out"></div>
      <div id="secondPanel" class="panel-wrap"></div>`

    openPanel('secondPanel')

    expect(
      document.querySelector('#firstPanel').classList.contains('panel-wrap-out')
    ).toBe(false)
    expect(
      document
        .querySelector('#secondPanel')
        .classList.contains('panel-wrap-out')
    ).toBe(true)
  })

  it('closes a single panel and all panels', () => {
    document.body.innerHTML = `
      <div id="firstPanel" class="panel-wrap panel-wrap-out"></div>
      <div id="secondPanel" class="panel-wrap panel-wrap-out"></div>`

    closePanel('firstPanel')
    expect(
      document.querySelector('#firstPanel').classList.contains('panel-wrap-out')
    ).toBe(false)
    expect(
      document
        .querySelector('#secondPanel')
        .classList.contains('panel-wrap-out')
    ).toBe(true)

    closeAllPanels()
    expect(
      document
        .querySelector('#secondPanel')
        .classList.contains('panel-wrap-out')
    ).toBe(false)
  })

  it('clears matching fields and ignores missing ones', () => {
    document.body.innerHTML = `
      <input id="textField" value="text">
      <textarea id="textArea">content</textarea>
      <select id="selectField">
        <option value="one">one</option>
      </select>`

    clearFields(['#textField', '#textArea', '#selectField', '#missingField'])

    expect(document.querySelector('#textField').value).toBe('')
    expect(document.querySelector('#textArea').value).toBe('')
    expect(document.querySelector('#selectField').value).toBe('')
  })

  it('populates a select with a placeholder and selects an item', () => {
    const select = document.createElement('select')
    populateSelect(
      select,
      [
        { id: 'e1', name: 'Exchange 1' },
        { id: 'e2', name: 'Exchange 2' }
      ],
      { placeholder: '- Exchanges', selectedId: 'e2' }
    )

    expect(Array.from(select.options).map((o) => o.text)).toEqual([
      '- Exchanges',
      'Exchange 1',
      'Exchange 2'
    ])
    expect(select.options[0].value).toBe('0')
    expect(select.value).toBe('e2')
  })

  it('supports string items and [value, label] pairs', () => {
    const select = document.createElement('select')
    populateSelect(select, ['quorum', ['stream', 'Stream queue']])

    expect(Array.from(select.options).map((o) => o.text)).toEqual([
      'quorum',
      'Stream queue'
    ])
    expect(select.options[1].value).toBe('stream')
  })

  it('supports a placeholder object with a custom value', () => {
    const select = document.createElement('select')
    populateSelect(select, [{ value: 'q1', label: 'Queue 1' }], {
      placeholder: { label: 'Select queue', value: '' }
    })

    expect(select.options[0].text).toBe('Select queue')
    expect(select.options[0].value).toBe('')
    expect(select.options[1].text).toBe('Queue 1')
  })

  it('sets and gets radio values', () => {
    document.body.innerHTML = `
      <input type="radio" name="mode" value="ack" checked>
      <input type="radio" name="mode" value="reject">`

    expect(getRadioValue('mode')).toBe('ack')
    setRadioValue('mode', 'reject')
    expect(getRadioValue('mode')).toBe('reject')
    expect(document.querySelector('input[value="ack"]').checked).toBe(false)
    expect(document.querySelector('input[value="reject"]').checked).toBe(true)
  })
})
