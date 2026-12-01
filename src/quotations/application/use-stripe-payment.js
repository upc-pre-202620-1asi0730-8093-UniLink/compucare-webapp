import { useI18n } from 'vue-i18n'
import { requestStripePaymentMethod } from '../infrastructure/stripe-checkout.js'
import { formatMoney } from '../../shared/presentation/format.js'

/**
 * Abre el pago con tarjeta de Stripe (modo test) y traduce sus errores al idioma actual.
 * Lo usan las cotizaciones, la suscripción y el registro de empresas.
 */
export function useStripePayment() {
    const { t } = useI18n({ useScope: 'global' })

    function describe(error) {
        switch (error?.message) {
            case 'stripe-not-configured':
                return t('common.paymentNotConfigured')
            case 'stripe-unavailable':
                return t('common.paymentUnavailable')
            case 'stripe-error':
                return error.detail ? `${t('common.cardRejected')}: ${error.detail}` : t('common.cardRejected')
            default:
                return error?.message
        }
    }

    async function requestToken({ title, amount, email }) {
        try {
            return await requestStripePaymentMethod({
                title,
                amountText: `${t('common.cardTestNote')} ${formatMoney(amount)}`,
                email,
                labels: { pay: t('common.payWithCard'), cancel: t('common.cancel'), testCards: t('common.cardTestCards') }
            })
        } catch (error) {
            throw new Error(describe(error))
        }
    }

    return { requestToken, describe }
}
