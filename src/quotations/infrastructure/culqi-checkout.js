/**
 * Culqi Checkout Custom in sandbox mode (BC05 Quotations and Payments).
 *
 * Card numbers are typed inside Culqi's own form and never reach CompuCare: Culqi returns a one-time
 * token that the API charges with its secret test key. Only public test keys (pk_test_) are accepted.
 * Test cards: https://docs.culqi.com/es/documentacion/pagos-online/tarjetas-de-prueba
 */
const CHECKOUT_SCRIPT_URL = 'https://js.culqi.com/checkout-js'
const SANDBOX_KEY_PREFIX = 'pk_test_'

const publicKey = import.meta.env.VITE_CULQI_PUBLIC_KEY?.trim() || ''

let scriptPromise = null

export const isCulqiSandboxConfigured = () => publicKey.startsWith(SANDBOX_KEY_PREFIX)

function loadCheckoutScript() {
    if (window.CulqiCheckout) return Promise.resolve()
    if (!scriptPromise) {
        scriptPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script')
            script.src = CHECKOUT_SCRIPT_URL
            script.async = true
            script.onload = () => resolve()
            script.onerror = () => {
                scriptPromise = null
                reject(new Error('culqi-unavailable'))
            }
            document.head.appendChild(script)
        })
    }
    return scriptPromise
}

/**
 * Opens Culqi Checkout and resolves with the card token id. Rejects when Culqi rejects the card
 * ('culqi-error'), its script cannot load ('culqi-unavailable') or no pk_test_ key is set ('culqi-not-configured').
 *
 * @param {{title: string, amount: number, email: string, language?: string}} payment amount in soles (PEN)
 * @returns {Promise<string>} the Culqi token id
 */
export async function requestCulqiToken({title, amount, email, language = 'es'}) {
    if (!isCulqiSandboxConfigured()) throw new Error('culqi-not-configured')
    await loadCheckoutScript()

    return new Promise((resolve, reject) => {
        const culqi = new window.CulqiCheckout(publicKey, {
            settings: {title, currency: 'PEN', amount: Math.round(Number(amount) * 100)},
            client: {email},
            options: {
                lang: language === 'en' ? 'en' : 'es',
                modal: true,
                installments: false,
                paymentMethods: {tarjeta: true, yape: false, billetera: false, bancaMovil: false, agente: false, cuotealo: false}
            },
            appearance: {theme: 'default', menuType: 'sidebar', buttonCardPayText: 'Pagar'}
        })

        // Culqi calls this once a token is created or the card is rejected. If the payer just closes the
        // form nothing is called and the promise stays pending: no charge is attempted.
        culqi.culqi = () => {
            culqi.close()
            if (culqi.token?.id) {
                resolve(culqi.token.id)
            } else {
                const error = new Error('culqi-error')
                error.detail = culqi.error?.user_message || culqi.error?.merchant_message
                reject(error)
            }
        }

        culqi.open()
    })
}
