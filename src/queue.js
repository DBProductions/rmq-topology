import BaseComponent from './basecomponent'
import ExchangeMessage from './messages/exchangemessage'
import QueueMessage from './messages/queuemessage'
import RejectMessage from './messages/rejectmessage'

class Queue extends BaseComponent {
  /**
   * Queue class represents a component which keeps the messages until they are consumed.
   *
   * @param {number} x - x position of the queue
   * @param {number} y - y position of the queue
   * @param {string} name - optional identifier
   * @param {string} type - optional identifier, `quorum` as default
   * @param {number} ttl - `x-message-ttl` Argument of the queue
   * @param {Exchange} dlx - Exchange object as `x-dead-letter-exchange` argument
   * @param {string} dlxrk - String as `x-dead-letter-routing-key` argument
   * @param {number} maxLength - `x-max-length` argument of the queue
   * @property {object} bindings - List of bindings to the queue
   * @property {object} consumers - List of connected consumers
   * @property {object} messages - List of messages in the queue
   * @extends BaseComponent
   */
  constructor(x, y, name, type, ttl, dlx, dlxrk, maxLength) {
    super(x, y)
    this.name = name
    this.type = type || 'quorum'
    this.msgTtl = ttl ?? ''
    this.dlx = dlx
    this.dlxrk = dlxrk || ''
    this.maxLength = maxLength ?? ''
    this.radius = 20
    this.bindings = []
    this.consumers = []
    this.messages = []
  }

  /**
   * Adds a consumer to the queue.
   *
   * @param {Consumer} consumer - Consumer object
   */
  addConsumer(consumer) {
    if (this.consumers.findIndex((c) => c === consumer) === -1) {
      this.consumers.push(consumer)
    }
    // consumer added then deliver messages if present
    if (this.messages.length > 0) {
      if (this.type !== 'stream') {
        this.messages.forEach((val) => {
          val.msg.setConsumer(consumer)
        })
        this.messages = []
      } else {
        this.messages.forEach((val) => {
          new QueueMessage(
            this.x,
            this.y,
            this,
            consumer,
            val.msg.fillStyle,
            val.msg.message,
            val.msg.routingKey,
            val.msg.exchange
          ).addToScene(this.scene)
        })
      }
    }
  }

  /**
   * Removes a consumer from the queue.
   *
   * @param {Consumer} consumer - Consumer object
   */
  removeConsumer(consumer) {
    const consumerIndex = this.consumers.findIndex((c) => c === consumer)
    if (consumerIndex !== -1) {
      if (this.consumers.length > 1) {
        this.consumers.splice(consumerIndex, 1)
      } else {
        this.consumers = []
      }
    }
  }

  /**
   * Removes a binding from the queue.
   *
   * @param {Binding} binding - Binding object
   */
  removeBinding(binding) {
    this.bindings = this.bindings.filter((c) => c !== binding)
  }

  /**
   * Handler for arriving messages.
   *
   * @param {QueueMessage} msg - QueueMessage object
   */
  messageArrived(msg) {
    const { fillStyle } = msg
    if (msg instanceof RejectMessage) {
      if (this.dlx) {
        new ExchangeMessage(
          this.x,
          this.y,
          this.dlx,
          this.dlxrk,
          msg.message,
          true,
          undefined,
          fillStyle
        ).addToScene(this.scene)
      } else {
        this.scene.lostMessages += 1
      }
    } else {
      const routingKey = msg.routingKey || ''
      const exchange =
        (msg.binding && msg.binding.source) || msg.exchange || null
      // stream or no consumer, message stays in the queue
      if (this.type === 'stream') {
        // deliver message to all consumer
        this.consumers.forEach((v) => {
          new QueueMessage(
            this.x,
            this.y,
            this,
            v,
            fillStyle,
            msg.message,
            routingKey,
            exchange
          ).addToScene(this.scene)
        })
        this.messages.push({
          ts: Date.now(),
          msg: new QueueMessage(
            this.x,
            this.y,
            this,
            null,
            fillStyle,
            msg.message,
            routingKey,
            exchange
          ).addToScene(this.scene)
        })
      } else if (this.consumers.length === 0) {
        this.messages.push({
          ts: Date.now(),
          msg: new QueueMessage(
            this.x,
            this.y,
            this,
            null,
            fillStyle,
            msg.message,
            routingKey,
            exchange
          ).addToScene(this.scene)
        })
      } else {
        // deliver message random to one of the consumer
        new QueueMessage(
          this.x,
          this.y,
          this,
          this.consumers[Math.floor(Math.random() * this.consumers.length)],
          fillStyle,
          msg.message,
          routingKey,
          exchange
        ).addToScene(this.scene)
      }
      // max-length: drop the oldest message and forward it to the DLX
      if (
        this.maxLength !== '' &&
        Number(this.maxLength) < this.messages.length
      ) {
        const dropped = this.messages.shift()
        const droppedMsg = dropped && dropped.msg
        if (this.dlx) {
          new ExchangeMessage(
            this.x,
            this.y,
            this.dlx,
            this.dlxrk,
            droppedMsg ? droppedMsg.message : msg.message,
            undefined,
            undefined,
            droppedMsg ? droppedMsg.fillStyle : fillStyle
          ).addToScene(this.scene)
        } else {
          this.scene.lostMessages += 1
        }
      }
    }
    this.scene.removeActor(msg)
  }

  update() {
    const ttl = Number(this.msgTtl)
    if (!(ttl > 0)) {
      return
    }
    const now = Date.now()
    const remaining = []
    this.messages.forEach((val) => {
      if (now - val.ts >= ttl) {
        if (this.dlx) {
          new ExchangeMessage(
            this.x,
            this.y,
            this.dlx,
            this.dlxrk,
            val.msg.message,
            undefined,
            undefined,
            val.msg.fillStyle
          ).addToScene(this.scene)
        } else {
          this.scene.lostMessages += 1
        }
      } else {
        remaining.push(val)
      }
    })
    this.messages = remaining
  }

  render() {
    // shadow
    this.ctx.globalAlpha = 0.4
    this.ctx.beginPath()
    this.ctx.fillStyle = '#000'
    this.ctx.roundRect(this.x - 23, this.y - 12, 50, 30, [10])
    this.ctx.fill()

    this.ctx.globalAlpha = 1.0
    this.ctx.beginPath()
    // this.ctx.fillStyle = gradient;
    if (this.type === 'stream') {
      this.ctx.fillStyle = '#eee'
    } else {
      this.ctx.fillStyle = '#ccc'
    }
    this.ctx.setLineDash([])
    this.ctx.roundRect(this.x - 25, this.y - 15, 50, 30, [10])
    this.ctx.fill()

    if (this.dragged) {
      this.ctx.stroke()
    }

    if (this.hover) {
      this.ctx.stroke()
    }

    if (this.dlx) {
      this.ctx.beginPath()
      this.ctx.strokeStyle = '#000'
      this.ctx.setLineDash([3, 3])
      this.ctx.lineWidth = 1
      this.ctx.moveTo(this.x, this.y)
      this.ctx.lineTo(this.dlx.x, this.dlx.y)
      this.ctx.stroke()
    }

    this.ctx.font = '10px Arial'
    this.ctx.fillStyle = '#000'
    this.ctx.fillText(
      this.name,
      this.x - this.radius,
      this.y + this.radius + 10
    )
    this.ctx.fillText(
      `${this.messages.length} msgs`,
      this.x - `${this.messages.length} msgs`.length,
      this.y + this.radius + 20
    )
    if (this.msgTtl !== '') {
      this.ctx.fillText(
        `ttl: ${this.msgTtl}`,
        this.x - `ttl: ${this.msgTtl}`.length,
        this.y + this.radius + 30
      )
    }
    if (this.maxLength !== '') {
      this.ctx.fillText(
        `max: ${this.maxLength}`,
        this.x - `max: ${this.maxLength}`.length,
        this.y + this.radius + 30
      )
    }
  }
}

export default Queue
