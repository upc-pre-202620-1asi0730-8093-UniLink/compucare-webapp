/**
 * Stripe en modo test (BC05 Quotations and Payments).
 *
 * El número de tarjeta se escribe en el campo seguro de Stripe (un iframe de Stripe.js) y nunca llega a
 * CompuCare: Stripe devuelve un PaymentMethod (pm_...) que la API confirma con su llave secreta de prueba.
 * Solo se aceptan llaves publicables de prueba (pk_test_).
 * Tarjetas de prueba: https://docs.stripe.com/testing
 */
const STRIPE_JS_URL = 'https://js.stripe.com/v3/'
const TEST_KEY_PREFIX = 'pk_test_'

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.trim() || ''

let scriptPromise = null
let stripe = null

export const isStripeTestModeConfigured = () => publishableKey.startsWith(TEST_KEY_PREFIX)

function loadStripe() {
    if (stripe) return Promise.resolve(stripe)
    if (!scriptPromise) {
        scriptPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script')
            script.src = STRIPE_JS_URL
            script.onload = () => resolve()
            script.onerror = () => {
                scriptPromise = null
                reject(new Error('stripe-unavailable'))
            }
            document.head.appendChild(script)
        })
    }
    return scriptPromise.then(() => {
        stripe = window.Stripe(publishableKey)
        return stripe
    })
}

function element(tag, style, text) {
    const node = document.createElement(tag)
    Object.assign(node.style, style)
    if (text) node.textContent = text
    return node
}

/**
 * Abre un diálogo con el campo de tarjeta de Stripe y resuelve con el id del PaymentMethod.
 * Si el usuario cancela, el diálogo se cierra y no se cobra nada (la promesa no se resuelve).
 *
 * @param {{title: string, amountText: string, email: string, labels: object}} payment
 * @returns {Promise<string>} id del PaymentMethod (pm_...)
 */
export async function requestStripePaymentMethod({ title, amountText, email, labels }) {
    if (!isStripeTestModeConfigured()) throw new Error('stripe-not-configured')
    const client = await loadStripe()

    return new Promise((resolve, reject) => {
        const overlay = element('div', {
            position: 'fixed', inset: '0', background: 'rgba(17, 45, 53, 0.55)', zIndex: '3000',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        })
        const box = element('div', {
            background: '#ffffff', borderRadius: '14px', width: 'min(440px, 100%)', padding: '22px',
            boxShadow: '0 18px 48px rgba(17, 45, 53, 0.25)', fontFamily: 'inherit', color: '#112d35'
        })
        box.setAttribute('role', 'dialog')
        box.setAttribute('aria-modal', 'true')
        box.appendChild(element('h3', { margin: '0 0 6px', fontSize: '18px' }, title))
        box.appendChild(element('p', { margin: '0 0 14px', color: '#53716d', fontSize: '14px' }, amountText))
        const field = element('div', { border: '1px solid #cfdcda', borderRadius: '10px', padding: '12px 14px' })
        box.appendChild(field)
        const message = element('p', { minHeight: '18px', margin: '8px 0 0', color: '#b42318', fontSize: '13px' })
        box.appendChild(message)
        box.appendChild(element('p', { margin: '6px 0 16px', color: '#53716d', fontSize: '12px' }, labels.testCards))
        const actions = element('div', { display: 'flex', justifyContent: 'flex-end', gap: '10px' })
        const cancel = element('button', {
            padding: '10px 16px', borderRadius: '10px', border: '1px solid #cfdcda', background: '#ffffff', cursor: 'pointer'
        }, labels.cancel)
        const pay = element('button', {
            padding: '10px 16px', borderRadius: '10px', border: 'none', background: '#087f75', color: '#ffffff', cursor: 'pointer'
        }, labels.pay)
        cancel.type = pay.type = 'button'
        actions.append(cancel, pay)
        box.appendChild(actions)
        overlay.appendChild(box)
        document.body.appendChild(overlay)

        const card = client.elements().create('card', { hidePostalCode: true, style: { base: { fontSize: '16px', color: '#112d35' } } })
        card.mount(field)

        const close = () => {
            card.destroy()
            overlay.remove()
        }

        cancel.addEventListener('click', close)
        pay.addEventListener('click', async () => {
            pay.disabled = cancel.disabled = true
            message.textContent = ''
            const { paymentMethod, error } = await client.createPaymentMethod({
                type: 'card',
                card,
                billing_details: { email }
            })
            if (paymentMethod?.id) {
                close()
                resolve(paymentMethod.id)
                return
            }
            if (error?.type === 'validation_error') {
                message.textContent = error.message
                pay.disabled = cancel.disabled = false
                return
            }
            close()
            const failure = new Error('stripe-error')
            failure.detail = error?.message
            reject(failure)
        })
    })
}
