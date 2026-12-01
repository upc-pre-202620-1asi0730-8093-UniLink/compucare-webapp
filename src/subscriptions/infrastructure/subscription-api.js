import {BaseApi} from "../../shared/infrastructure/base-api.js";

export class SubscriptionApi extends BaseApi {
    getPlans() { return this.http.get('/plans'); }
    getBalance() { return this.http.get('/subscriptions/balance'); }
    subscribe(planId, billing, token) { return this.http.post('/subscriptions', {planId, billing, payment: {token}}); }
    renew(payment) { return this.http.post('/subscriptions/renew', payment); }
    getMaintenances() { return this.http.get('/maintenances'); }
    scheduleMaintenance(resource) { return this.http.post('/maintenances', resource); }
}
