import http from 'k6/http';
import { check } from 'k6';
import {
  endpointDuration,
  ordersCreatedCounter,
  recordEndpointMetrics,
} from '../helpers/metrics.js';

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export function getCart(baseUrl, token) {
  const res = http.get(`${baseUrl}/cart`, {
    headers: authHeaders(token),
    tags: { endpoint: 'GET /cart' },
  });
  recordEndpointMetrics(endpointDuration.cartGet, res);
  check(res, {
    'cart get status 200': (r) => r.status === 200,
  });
  return res;
}

export function addItemToCart(baseUrl, token, productId, quantity = 1) {
  const res = http.post(
    `${baseUrl}/cart/items`,
    JSON.stringify({ productId, quantity }),
    {
      headers: authHeaders(token),
      tags: { endpoint: 'POST /cart/items' },
    },
  );
  recordEndpointMetrics(endpointDuration.cartAdd, res);
  check(res, {
    'add item cart status 200 ou 201': (r) => r.status === 200 || r.status === 201,
  });
  return res;
}

export function createOrder(baseUrl, token) {
  const res = http.post(`${baseUrl}/orders`, null, {
    headers: authHeaders(token),
    tags: { endpoint: 'POST /orders' },
  });
  recordEndpointMetrics(endpointDuration.ordersCreate, res);
  const ok = check(res, {
    'create order status 200 ou 201': (r) => r.status === 200 || r.status === 201,
  });
  if (ok) {
    ordersCreatedCounter.add(1);
  }
  return res;
}

export function listOrders(baseUrl, token) {
  const res = http.get(`${baseUrl}/orders`, {
    headers: authHeaders(token),
    tags: { endpoint: 'GET /orders' },
  });
  recordEndpointMetrics(endpointDuration.ordersList, res);
  check(res, {
    'list orders status 200': (r) => r.status === 200,
  });
  return res;
}