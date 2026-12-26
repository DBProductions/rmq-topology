import Binding from '../binding'
import Exchange from '../exchange'
import {
  clearFields,
  closePanel,
  openPanel,
  populateSelect,
  stopEvent
} from './dom'

const bindingFields = [
  '#bindingIdField',
  '#bindingRoutingKeyField',
  '#bindingSource',
  '#bindingDestination'
]

/**
 * Resets the binding form to its default values.
 */
const resetBindingForm = () => {
  clearFields(bindingFields)
  const typeSelect = document.querySelector('#bindingDestinationType')
  if (typeSelect) {
    typeSelect.value = 'queue'
  }
  const err = document.querySelector('#bindingErr')
  if (err) {
    err.innerHTML = ''
  }
  const deleteButton = document.querySelector('#deleteBindingForm')
  if (deleteButton) {
    deleteButton.classList.add('hidden')
  }
}

/**
 * Populates the destination select with either exchanges or queues, based on
 * the selected destination type. Preserves the current selection when the id
 * is still present in the new list.
 *
 * @param {string} selectedId - id to preselect, if present
 */
const populateBindingDestination = (selectedId) => {
  const destinationType = document.querySelector(
    '#bindingDestinationType'
  ).value
  const actors = globalThis.scene.getObjectsInScene(
    destinationType === 'exchange' ? 'Exchange' : 'Queue'
  )
  const selectDestination = document.getElementById('bindingDestination')
  populateSelect(selectDestination, actors, { selectedId })
}

/**
 * Changes the destination type of the binding form.
 * Re-populates the destination select with exchanges or queues.
 */
const changeBindingDestinationType = () => {
  const currentId = document.getElementById('bindingDestination').value
  const err = document.querySelector('#bindingErr')
  if (err) {
    err.innerHTML = ''
  }
  populateBindingDestination(currentId || undefined)
}

/**
 * Display the form to create or edit binding component.
 *
 * @param {Binding} binding - Binding object
 */
const displayBinding = (binding) => {
  resetBindingForm()
  openPanel('bindingPanel')

  let sourceId = null
  let destinationId = null
  let destinationType = 'queue'
  if (binding) {
    const deleteButton = document.querySelector('#deleteBindingForm')
    if (deleteButton) {
      deleteButton.classList.remove('hidden')
    }
    document.querySelector('#bindingIdField').value = binding.id
    document.querySelector('#bindingRoutingKeyField').value = binding.routingKey
    sourceId = binding.source.id
    destinationId = binding.destination.id
    if (binding.destination instanceof Exchange) {
      destinationType = 'exchange'
    }
  }
  document.querySelector('#bindingDestinationType').value = destinationType

  const exchanges = globalThis.scene.getObjectsInScene('Exchange')
  const selectSource = document.getElementById('bindingSource')
  populateSelect(selectSource, exchanges, { selectedId: sourceId })
  populateBindingDestination(destinationId)
}

/**
 * Sends the form to create or edit an binding component.
 *
 * @param {object} e - Event object
 */
const sendBindingForm = (e) => {
  stopEvent(e)
  const id = document.querySelector('#bindingIdField').value
  const routingKey = document.querySelector('#bindingRoutingKeyField').value

  const selectSource = document.getElementById('bindingSource').value
  const selectDestination = document.getElementById('bindingDestination').value

  const ex = globalThis.scene.actors.find((exc) => exc.id === selectSource)
  const dest = globalThis.scene.actors.find((q) => q.id === selectDestination)

  if (!ex || !dest) {
    document.querySelector('#bindingErr').innerHTML =
      'Please select source and destination.'
    return
  }
  if (ex.id === dest.id) {
    document.querySelector('#bindingErr').innerHTML =
      'Source and destination must be different.'
    return
  }

  if (id) {
    const binding = globalThis.scene.getIdInScene(id)
    binding.routingKey = routingKey

    binding.source = ex
    binding.destination = dest
    binding.setCoords()
  } else {
    const Binding1 = new Binding(ex, dest, routingKey)
    Binding1.addToScene(globalThis.scene)
  }

  globalThis.scene.render()

  resetBindingForm()
  closePanel('bindingPanel')
}

/**
 * Reset form values and remove CSS class from the binding panel.
 *
 * @param {object} e - Event object
 */
const hideBinding = (e) => {
  stopEvent(e)
  resetBindingForm()
  closePanel('bindingPanel')
}

/**
 * Removes a binding.
 *
 * @param {object} e - Event object
 */
const deleteBindingForm = (e) => {
  stopEvent(e)
  const actor = globalThis.scene.getIdInScene(
    document.querySelector('#bindingIdField').value
  )
  actor.remove()
  globalThis.scene.removeActor(actor)
  globalThis.scene.render()
  resetBindingForm()
  closePanel('bindingPanel')
}

export {
  changeBindingDestinationType,
  deleteBindingForm,
  displayBinding,
  hideBinding,
  resetBindingForm,
  sendBindingForm
}
