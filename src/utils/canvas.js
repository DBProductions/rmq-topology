import { findActorAt, findPosition } from './common'
import { stopEvent } from './dom'

import { displayProducer } from './producer'
import { displayConsumer } from './consumer'
import { displayExchange } from './exchange'
import { displayQueue } from './queue'
import { displayBinding } from './binding'

import Producer from '../producer'
import Consumer from '../consumer'
import Exchange from '../exchange'
import Queue from '../queue'
import Binding from '../binding'

/**
 * Handles mouse up event on the canvas to stop dragging of actors.
 *
 * @param {object} e - Event object
 */
const mouseUpOnCanvas = (e) => {
  stopEvent(e)
  if (!globalThis.timer.running) {
    globalThis.scene.actors.forEach((obj) => {
      obj.dragged = false
    })
    globalThis.scene.render()
  }
}

/**
 * Handles mouse down event on the canvas to start dragging without hover effect of actors.
 *
 * @param {object} e - Event object
 */
const mouseDownOnCanvas = (e) => {
  stopEvent(e)
  if (!globalThis.timer.running) {
    const ele = findPosition(e)
    if (ele) {
      ele.dragged = true
      ele.hover = false
    }
  }
}

/**
 * Handles mouse move event on the canvas to dragged actor.
 *
 * @param {object} e - Event object
 */
const mouseMoveOnCanvas = (e) => {
  stopEvent(e)
  document.body.style.cursor = 'default'
  if (!globalThis.timer.running) {
    const mx = e.clientX - e.target.offsetLeft
    const my = e.clientY - e.target.offsetTop

    const draggedActor = globalThis.scene.actors.find((a) => a.dragged === true)
    if (draggedActor) {
      document.body.style.cursor = 'pointer'
      if (
        draggedActor instanceof Producer ||
        draggedActor instanceof Consumer
      ) {
        draggedActor.x = mx - draggedActor.width / 2
        draggedActor.y = my - draggedActor.height / 2
      } else {
        draggedActor.x = mx
        draggedActor.y = my
      }
      if (draggedActor.bindings) {
        draggedActor.bindings.forEach((binding) => binding.setCoords())
      }
    } else {
      globalThis.scene.actors.forEach((val) => {
        val.hover = false
      })
      const hovered = findActorAt(globalThis.scene.actors, mx, my, true)
      if (hovered) {
        document.body.style.cursor = 'pointer'
        hovered.hover = true
      }
    }
    globalThis.scene.render()
  }
}

/**
 * Handles click event on the canvas and displays the specific Form to edit the component.
 *
 * @param {object} e - Event object
 */
const clickOnCanvas = (e) => {
  stopEvent(e)
  const ele = findPosition(e, true)
  if (ele) {
    if (ele instanceof Producer) {
      displayProducer(ele)
    } else if (ele instanceof Exchange) {
      displayExchange(ele)
    } else if (ele instanceof Queue) {
      displayQueue(ele)
    } else if (ele instanceof Binding) {
      displayBinding(ele)
    } else if (ele instanceof Consumer) {
      displayConsumer(ele)
    }
  }
}

export { clickOnCanvas, mouseDownOnCanvas, mouseMoveOnCanvas, mouseUpOnCanvas }
