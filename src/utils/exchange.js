import Exchange from '../exchange'
import {
  clearFields,
  closePanel,
  openPanel,
  populateSelect,
  stopEvent
} from './dom'

const exchangeFields = ['#exchangeIdField', '#exchangeNameField']

/**
 * Resets the exchange form to its default values.
 */
const resetExchangeForm = () => {
  clearFields(exchangeFields)
  const typeSelect = document.querySelector('#exchangeTypeSelect')
  if (typeSelect) {
    typeSelect.value = 'direct'
  }
  const err = document.querySelector('#exchangeErr')
  if (err) {
    err.innerHTML = ''
  }
  const deleteButton = document.querySelector('#deleteExchangeForm')
  if (deleteButton) {
    deleteButton.classList.add('hidden')
  }
}

/**
 * Displays the form to create or edit exchange component.
 *
 * @param {Exchange} exchange - Exchange object
 */
const displayExchange = (exchange) => {
  resetExchangeForm()
  openPanel('exchangePanel')

  const exchanges = globalThis.scene.getObjectsInScene('Exchange')
  const selectSource = document.getElementById('exchangeAlternateSelect')
  const choices = exchange
    ? exchanges.filter((ex) => ex.id !== exchange.id)
    : exchanges
  populateSelect(selectSource, choices, {
    placeholder: '- Alternate Exchange',
    selectedId: exchange && exchange.alternate ? exchange.alternate.id : null
  })

  if (exchange) {
    const deleteButton = document.querySelector('#deleteExchangeForm')
    if (deleteButton) {
      deleteButton.classList.remove('hidden')
    }
    document.querySelector('#exchangeIdField').value = exchange.id
    document.querySelector('#exchangeNameField').value = exchange.name
    document.querySelector('#exchangeTypeSelect').value = exchange.type
  }
}

/**
 * Sends the form to create or edit an exchange component.
 *
 * @param {object} e - Event object
 */
const sendExchangeForm = (e) => {
  stopEvent(e)

  const id = document.querySelector('#exchangeIdField').value
  const name = document.querySelector('#exchangeNameField').value
  const type = document.querySelector('#exchangeTypeSelect').value
  const alternate = document.querySelector('#exchangeAlternateSelect').value
  let error = false

  if (name === '') {
    error = 'Name is required.'
    document.querySelector('#exchangeErr').innerHTML = error
  } else if (id) {
    const exchanges = globalThis.scene.getObjectsInScene('Exchange')
    const duplicate = exchanges.some((ex) => ex.name === name && ex.id !== id)
    if (!duplicate) {
      const exchange = globalThis.scene.getIdInScene(id)
      const alternateExchange = globalThis.scene.getIdInScene(alternate)
      exchange.name = name
      exchange.type = type
      exchange.alternate = alternateExchange
    } else {
      error = `Exchange with name '${name}' already exists.`
      document.querySelector('#exchangeErr').innerHTML = error
    }
  } else {
    const exchanges = globalThis.scene.getObjectsInScene('Exchange')
    const exchangeIndex = exchanges.findIndex((e) => e.name === name)
    if (exchangeIndex === -1) {
      const alternateExchange = globalThis.scene.getIdInScene(alternate)
      const Exchange1 = new Exchange(400, 30, name, type, alternateExchange)
      Exchange1.addToScene(globalThis.scene)
    } else {
      error = `Exchange with name '${name}' already exists.`
      document.querySelector('#exchangeErr').innerHTML = error
    }
  }

  globalThis.scene.render()

  if (!error) {
    resetExchangeForm()
    closePanel('exchangePanel')
  }
}

/**
 * Resets form values and remove CSS class from the exchange panel.
 *
 * @param {object} e - Event object
 */
const hideExchange = (e) => {
  stopEvent(e)
  resetExchangeForm()
  closePanel('exchangePanel')
}

/**
 * Remove exchange from the scene, from the producers and the bindings to the exchange.
 * Renders and removes CSS class from the exchange panel.
 *
 * @param {object} e - Event object
 */
const deleteExchangeForm = (e) => {
  stopEvent(e)
  const exchangeId = document.querySelector('#exchangeIdField').value
  const exchange = globalThis.scene.getIdInScene(exchangeId)
  const producers = globalThis.scene.getObjectsInScene('Producer')
  producers.forEach((producer) => {
    producer.removeExchange(exchange)
  })
  exchange.bindings.slice().forEach((binding) => {
    binding.remove()
    globalThis.scene.removeActor(binding)
  })
  globalThis.scene.removeActor(exchange)
  globalThis.scene.render()
  resetExchangeForm()
  closePanel('exchangePanel')
}

export {
  deleteExchangeForm,
  displayExchange,
  hideExchange,
  resetExchangeForm,
  sendExchangeForm
}
