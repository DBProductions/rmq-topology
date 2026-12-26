const PANEL_SELECTOR = '.panel-wrap'
const PANEL_OPEN_CLASS = 'panel-wrap-out'

/**
 * Prevents the default action and stops propagation of an event.
 *
 * @param {object} e - Event object
 */
const stopEvent = (e) => {
  if (!e) return
  if (typeof e.preventDefault === 'function') {
    e.preventDefault()
  }
  if (typeof e.stopPropagation === 'function') {
    e.stopPropagation()
  }
}

/**
 * Closes all slide-in panels.
 */
const closeAllPanels = () => {
  document.querySelectorAll(PANEL_SELECTOR).forEach((panel) => {
    panel.classList.remove(PANEL_OPEN_CLASS)
  })
}

/**
 * Opens a slide-in panel and closes all other panels.
 *
 * @param {string} panelId - id of the panel element
 * @returns {Element|null} the opened panel, if found
 */
const openPanel = (panelId) => {
  closeAllPanels()
  const panel = document.querySelector(`#${panelId}`)
  if (panel) {
    panel.classList.add(PANEL_OPEN_CLASS)
  }
  return panel
}

/**
 * Closes a slide-in panel.
 *
 * @param {string} panelId - id of the panel element
 */
const closePanel = (panelId) => {
  const panel = document.querySelector(`#${panelId}`)
  if (panel) {
    panel.classList.remove(PANEL_OPEN_CLASS)
  }
}

/**
 * Clears the value of all matched form fields.
 *
 * @param {string[]|string} selectors - field selectors to clear
 */
const clearFields = (selectors) => {
  const list = Array.isArray(selectors) ? selectors : [selectors]
  list.forEach((selector) => {
    const field = document.querySelector(selector)
    if (field) {
      field.value = ''
    }
  })
}

/**
 * Replaces the options of a select element.
 *
 * Items can be strings/numbers, `[value, label]` pairs, or objects with
 * `id`/`name` or `value`/`label` properties.
 *
 * @param {HTMLSelectElement} select - select element to populate
 * @param {Array} items - options to add
 * @param {object} options - optional settings
 * @param {string|object} options.placeholder - placeholder label or
 * `{ label, value }` object
 * @param {string|number} options.selectedId - value to select, if present
 */
const populateSelect = (
  select,
  items = [],
  { placeholder, selectedId } = {}
) => {
  if (!select) return
  select.options.length = 0

  if (placeholder !== undefined && placeholder !== null) {
    const label =
      typeof placeholder === 'object' ? placeholder.label : placeholder
    const value = typeof placeholder === 'object' ? (placeholder.value ?? 0) : 0
    select.options[select.options.length] = new Option(label, value)
  }

  items.forEach((item) => {
    let label
    let value
    if (typeof item === 'string' || typeof item === 'number') {
      label = String(item)
      value = item
    } else if (Array.isArray(item)) {
      value = item[0]
      label = item[1] === undefined ? String(value) : item[1]
    } else {
      value = item.value ?? item.id
      label = item.label ?? item.name ?? String(value)
    }
    const selected =
      selectedId !== undefined &&
      selectedId !== null &&
      String(value) === String(selectedId)
    select.options[select.options.length] = new Option(
      label,
      value,
      selected,
      selected
    )
  })
}

/**
 * Checks the radio button matching a value and unchecks the others.
 *
 * @param {string} name - radio group name
 * @param {string} value - value to check
 */
const setRadioValue = (name, value) => {
  document.getElementsByName(name).forEach((radio) => {
    radio.checked = radio.value === value
  })
}

/**
 * Returns the value of the checked radio button in a group.
 *
 * @param {string} name - radio group name
 * @returns {string|undefined}
 */
const getRadioValue = (name) => {
  const checked = Array.from(document.getElementsByName(name)).find(
    (radio) => radio.checked
  )
  return checked ? checked.value : undefined
}

export {
  clearFields,
  closeAllPanels,
  closePanel,
  getRadioValue,
  openPanel,
  populateSelect,
  setRadioValue,
  stopEvent
}
