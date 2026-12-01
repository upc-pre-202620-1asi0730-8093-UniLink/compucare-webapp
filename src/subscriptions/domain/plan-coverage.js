/**
 * Cantidad máxima de equipos que cubre cada plan del catálogo (igual que en la Landing Page).
 * La API publica horas y visitas preventivas; el límite de equipos se toma del código del plan.
 */
const MAX_DEVICES_BY_PLAN = Object.freeze({
    basico: 5,
    empresarial: 15,
    integral: 20
})

export const maxDevicesOf = (plan) => MAX_DEVICES_BY_PLAN[plan?.code?.toLowerCase()] ?? null
