/**
 * Creates a new empty message object.
 *
 * @returns {{headers: Object, body: *}}
 */
const createDefaultMessage = () => ({
  headers: {},
  body: {}
})

/**
 * Creates an independent copy of a message so in-flight messages are not
 * affected by later publishes.
 *
 * @param {Object} message - message with headers and body
 * @returns {Object} cloned message
 */
const cloneMessage = (message) => {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(message)
    } catch (e) {}
  }
  try {
    return JSON.parse(JSON.stringify(message))
  } catch (e) {
    return createDefaultMessage()
  }
}

/**
 * Checks whether a message already has the normalized shape.
 *
 * @param {Object} message - message with headers and body
 * @returns {boolean}
 */
const isNormalizedMessage = (message) =>
  Boolean(
    message &&
    typeof message === 'object' &&
    !Array.isArray(message) &&
    message.headers &&
    typeof message.headers === 'object' &&
    !Array.isArray(message.headers) &&
    message.body !== undefined &&
    message.body !== null
  )

/**
 * Clones a message and ensures it has valid headers and body values.
 *
 * @param {Object} message - message with headers and body
 * @returns {{headers: Object, body: *}}
 */
const normalizeMessage = (message) => {
  const normalized = cloneMessage(message)
  if (
    !normalized ||
    typeof normalized !== 'object' ||
    Array.isArray(normalized)
  ) {
    return createDefaultMessage()
  }
  if (
    !normalized.headers ||
    typeof normalized.headers !== 'object' ||
    Array.isArray(normalized.headers)
  ) {
    normalized.headers = {}
  }
  if (normalized.body === undefined || normalized.body === null) {
    normalized.body = {}
  }
  return normalized
}

export {
  cloneMessage,
  createDefaultMessage,
  isNormalizedMessage,
  normalizeMessage
}
