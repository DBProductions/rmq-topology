import { clearFields, closePanel, openPanel, stopEvent } from './dom'

const brokerDefaultSettings = {
  host: 'localhost',
  port: 5672,
  management: `http://localhost:15672/api`,
  vhost: '%2f',
  username: 'guest',
  password: 'guest',
  asyncapi: {
    title: 'RabbitMQ',
    description: 'Broker description.',
    version: '0.0.1'
  }
}

const settingsFields = [
  '#settingsHost',
  '#settingsPort',
  '#settingsManagement',
  '#settingsVHost',
  '#settingsUsername',
  '#settingsPassword',
  '#settingsAsyncApiTitle',
  '#settingsAsyncApiDescription',
  '#settingsAsyncApiVersion'
]

/**
 * Resets the settings form to its default values.
 */
const resetSettingsForm = () => {
  clearFields(settingsFields)
  const err = document.querySelector('#settingsErr')
  if (err) {
    err.innerHTML = ''
  }
}

/**
 * Gets the settings from loacalStorage and parse it as JSON.
 *
 * @returns {object} settings - settings as JSON from localStorage.
 */
const getSettings = () => {
  const data = localStorage.getItem('rmqSettings')
  if (!data) return null
  try {
    return JSON.parse(data)
  } catch {
    return null
  }
}

/**
 * Sets the current settings in localStorage.
 *
 * @param {object} settings - settings as JSON to set in localStorage.
 */
const setSettings = (settings) => {
  localStorage.setItem('rmqSettings', JSON.stringify(settings))
}

/**
 * Hide and show tab links and the content for it.
 *
 * @param {Object} Event
 */
const changeSettingsTab = (e) => {
  e.preventDefault()
  try {
    const link = document.querySelector(`#settingsTabHref${e.target.innerHTML}`)
    if (link) {
      const tabLinks = document.querySelector('#settingsTabs')
      const liList = tabLinks.getElementsByTagName('li')
      for (const i in liList) {
        if (liList[i].classList) {
          liList[i].classList.remove('selected')
        }
      }

      const tabContent = document.querySelectorAll('#tabContainer > div')
      for (const d in tabContent) {
        if (tabContent[d].classList) {
          tabContent[d].classList.add('tab-hidden')
        }
      }

      link.classList.add('selected')
      document
        .querySelector(`#settingsTab${e.target.innerHTML}`)
        .classList.remove('tab-hidden')
    }
  } catch (err) {
    return
  }
}

/**
 * Display the form to edit settings.
 */
const displaySettings = () => {
  openPanel('settingsPanel')
  resetSettingsForm()
  const settings = getSettings()
  if (settings) {
    document.querySelector('#settingsHost').value = settings.host
    document.querySelector('#settingsPort').value = settings.port
    document.querySelector('#settingsManagement').value = settings.management
    document.querySelector('#settingsVHost').value = settings.vhost
    document.querySelector('#settingsUsername').value = settings.username
    document.querySelector('#settingsPassword').value = settings.password
    document.querySelector('#settingsAsyncApiTitle').value =
      settings.asyncapi.title
    document.querySelector('#settingsAsyncApiDescription').value =
      settings.asyncapi.description
    document.querySelector('#settingsAsyncApiVersion').value =
      settings.asyncapi.version
  }
}

/**
 * Sends the form to set settings.
 *
 * @param {object} e - Event object
 */
const sendSettingsForm = (e) => {
  stopEvent(e)
  const host = document.querySelector('#settingsHost').value
  let error = false
  if (host === '') {
    error = 'Host is required.'
    document.querySelector('#settingsErr').innerHTML = error
  } else {
    setSettings({
      host,
      port: document.querySelector('#settingsPort').value,
      management: document.querySelector('#settingsManagement').value,
      vhost: document.querySelector('#settingsVHost').value,
      username: document.querySelector('#settingsUsername').value,
      password: document.querySelector('#settingsPassword').value,
      asyncapi: {
        title: document.querySelector('#settingsAsyncApiTitle').value,
        description: document.querySelector('#settingsAsyncApiDescription')
          .value,
        version: document.querySelector('#settingsAsyncApiVersion').value
      }
    })
    resetSettingsForm()
    closePanel('settingsPanel')
  }
}

/**
 * Reset form values and remove CSS class from the settings panel.
 *
 * @param {object} e - Event object
 */
const hideSettings = (e) => {
  stopEvent(e)
  resetSettingsForm()
  closePanel('settingsPanel')
}

export {
  brokerDefaultSettings,
  changeSettingsTab,
  displaySettings,
  getSettings,
  hideSettings,
  resetSettingsForm,
  sendSettingsForm,
  setSettings
}
