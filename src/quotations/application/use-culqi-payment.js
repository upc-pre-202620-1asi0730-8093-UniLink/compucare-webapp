import { useI18n } from 'vue-i18n'
import { requestCulqiToken } from '../infrastructure/culqi-checkout.js'

/**
 * Opens Culqi Checkout (sandbox) and turns its failures into messages of the current language.
 * Used by quotations, subscriptions and the company sign-up.
 */
export function useCulqiPayment() {
    const { t, locale } = useI18n({ useScope: 'global' })

    function describe(error) {
        switch (error?.message) {
            case 'culqi-not-configured':
                return t('common.culqiNotConfigured')
            case 'culqi-unavailable':
                return t('common.culqiUnavailable')
            case 'culqi-error':
                return error.detail ? `${t('common.culqiCardRejected')}: ${error.detail}` : t('common.culqiCardRejected')
            default:
                return error?.message
        }
    }

    async function requestToken(payment) {
        try {
            return await requestCulqiToken({ ...payment, language: locale.value })
        } catch (error) {
            throw new Error(describe(error))
        }
    }

    return { requestToken, describe }
}
