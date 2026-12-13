import { Counter, Rate, Trend } from 'k6/metrics';

export const endpointDuration = {
  status: new Trend('endpoint_duration_status', true),
  login: new Trend('endpoint_duration_login', true),
  register: new Trend('endpoint_duration_register', true),
  productsList: new Trend('endpoint_duration_products_list', true),
  searchProducts: new Trend('endpoint_duration_search_products', true),
  productStock: new Trend('endpoint_duration_product_stock', true),
  cartGet: new Trend('endpoint_duration_cart_get', true),
  cartAdd: new Trend('endpoint_duration_cart_add', true),
  ordersCreate: new Trend('endpoint_duration_orders_create', true),
  ordersList: new Trend('endpoint_duration_orders_list', true),
};

export const appErrorRate = new Rate('app_server_error_rate');
export const ordersCreatedCounter = new Counter('orders_created_total');
export const authTokensIssuedCounter = new Counter('auth_tokens_issued_total');

export function recordEndpointMetrics(trendMetric, res, endpointLabel = '') {
  trendMetric.add(res.timings.duration);
  appErrorRate.add(res.status >= 500);

  if (res.status >= 400 || res.timings.duration > 400) {
    console.warn(
      `[ANOMALIA] ${endpointLabel} | status=${res.status} | duration=${res.timings.duration.toFixed(2)}ms | body=${res.body}`,
    );
  }
}