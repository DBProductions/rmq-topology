import Queue from '../queue'
import {
  clearFields,
  closePanel,
  openPanel,
  populateSelect,
  stopEvent
} from './dom'

const queueFields = [
  '#queueIdField',
  '#queueNameField',
  '#queueMsgTtlField',
  '#queueMaxLengthField',
  '#queueDlxSelect',
  '#queueDlRoutingKey'
]

/**
 * Resets the queue form to its default values.
 */
const resetQueueForm = () => {
  clearFields(queueFields)
  const typeSelect = document.querySelector('#queueTypeField')
  if (typeSelect) {
    typeSelect.value = 'quorum'
  }
  const err = document.querySelector('#queueErr')
  if (err) {
    err.innerHTML = ''
  }
  const deleteButton = document.querySelector('#deleteQueueForm')
  if (deleteButton) {
    deleteButton.classList.add('hidden')
  }
}

/**
 * Display the form to create or edit queue component.
 *
 * @param {Queue} queue - Queue object
 */
const displayQueue = (queue) => {
  resetQueueForm()
  openPanel('queuePanel')

  const selectType = document.querySelector('#queueTypeField')
  populateSelect(selectType, ['quorum', 'stream'])

  if (queue) {
    const deleteButton = document.querySelector('#deleteQueueForm')
    if (deleteButton) {
      deleteButton.classList.remove('hidden')
    }
    document.querySelector('#queueIdField').value = queue.id
    document.querySelector('#queueNameField').value = queue.name
    document.querySelector('#queueTypeField').value = queue.type
    document.querySelector('#queueMsgTtlField').value = queue.msgTtl
    document.querySelector('#queueMaxLengthField').value = queue.maxLength
    if (queue.dlx) {
      document.querySelector('#queueDlRoutingKey').value = queue.dlxrk
    }
  }

  const exchanges = globalThis.scene.getObjectsInScene('Exchange')
  const selectDlx = document.querySelector('#queueDlxSelect')
  populateSelect(selectDlx, exchanges, {
    placeholder: 'Dead Letter Exchange',
    selectedId: queue && queue.dlx ? queue.dlx.id : null
  })
}

/**
 * Sends the form to create or edit an queue component.
 *
 * @param {object} e - Event object
 */
const sendQueueForm = (e) => {
  stopEvent(e)

  const id = document.querySelector('#queueIdField').value
  const name = document.querySelector('#queueNameField').value
  const type = document.querySelector('#queueTypeField').value
  const msgTtl = document.querySelector('#queueMsgTtlField').value
  const dlx = document.querySelector('#queueDlxSelect').value
  const dlxrk = document.querySelector('#queueDlRoutingKey').value
  const maxLength = document.querySelector('#queueMaxLengthField').value
  let error = false

  const queue = id ? globalThis.scene.getIdInScene(id) : null
  const dlxExchange = globalThis.scene.getIdInScene(dlx)

  if (name === '') {
    error = 'Name is required.'
    document.querySelector('#queueErr').innerHTML = error
  } else if (queue) {
    queue.name = name
    queue.type = type
    queue.msgTtl = msgTtl
    queue.maxLength = maxLength
    queue.dlx = dlxExchange
    queue.dlxrk = dlxrk
  } else {
    const queues = globalThis.scene.getObjectsInScene('Queue')
    const queueIndex = queues.findIndex((q) => q.name === name)
    if (queueIndex === -1) {
      const newQueue = new Queue(
        650,
        30,
        name,
        type,
        msgTtl,
        dlxExchange,
        dlxrk,
        maxLength
      )
      newQueue.addToScene(globalThis.scene)
    } else {
      error = `Queue with name '${name}' already exists.`
      document.querySelector('#queueErr').innerHTML = error
    }
  }

  globalThis.scene.render()

  if (!error) {
    resetQueueForm()
    closePanel('queuePanel')
  }
}

/**
 * Reset form values and remove CSS class from the queue panel.
 *
 * @param {object} e - Event object
 */
const hideQueue = (e) => {
  stopEvent(e)
  resetQueueForm()
  closePanel('queuePanel')
}

/**
 * Removes queue from the scene, render and remove CSS class from the queue panel.
 *
 * @param {object} e - Event object
 */
const deleteQueueForm = (e) => {
  stopEvent(e)
  const actor = globalThis.scene.getIdInScene(
    document.querySelector('#queueIdField').value
  )
  actor.consumers.forEach((consumer) => {
    consumer.removeQueue(actor)
  })
  if (actor.bindings) {
    actor.bindings.slice().forEach((binding) => {
      binding.remove()
      globalThis.scene.removeActor(binding)
    })
  }
  globalThis.scene.removeActor(actor)
  globalThis.scene.render()
  resetQueueForm()
  closePanel('queuePanel')
}

export {
  deleteQueueForm,
  displayQueue,
  hideQueue,
  resetQueueForm,
  sendQueueForm
}
