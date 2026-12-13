import http from 'k6/http';
import { check } from 'k6';
import { endpointDuration, recordEndpointMetrics } from '../helpers/metrics.js';

export function checkStatus(baseUrl) {
  const res = http.get(`${baseUrl}/status`, {
    tags: { endpoint: 'GET /status' },
  });
  recordEndpointMetrics(endpointDuration.status, res);
  check(res, {
    'status endpoint 200': (r) => r.status === 200,
  });
  return res;
}

export function listCategories(baseUrl) {
  const res = http.get(`${baseUrl}/categories`, {
    tags: { endpoint: 'GET /categories' },
  });
  check(res, {
    'categories status 200': (r) => r.status === 200,
  });
  return res;
}

export function listProducts(baseUrl, params = {}) {
  const query = new URLSearchParams({
    page: String(params.page || 1),
    limit: String(params.limit || 10),
    ...(params.category ? { category: params.category } : {}),
    ...(params.minPrice !== undefined ? { minPrice: String(params.minPrice) } : {}),
    ...(params.maxPrice !== undefined ? { maxPrice: String(params.maxPrice) } : {}),
  }).toString();

  const res = http.get(`${baseUrl}/products?${query}`, {
    tags: { endpoint: 'GET /products' },
  });

  recordEndpointMetrics(endpointDuration.productsList, res);

  const ok = check(res, {
    'products list status 200': (r) => r.status === 200,
    'products retornou itens': (r) => Array.isArray(r.json('items')) && r.json('items').length > 0,
  });

  return ok ? res.json('items') : [];
}

export function searchProducts(baseUrl, queryItem) {
  const query = new URLSearchParams({
    page: '1',
    limit: String(queryItem.limit || 10),
    ...(queryItem.q ? { q: queryItem.q } : {}),
    ...(queryItem.category ? { category: queryItem.category } : {}),
    ...(queryItem.minPrice !== undefined ? { minPrice: String(queryItem.minPrice) } : {}),
    ...(queryItem.maxPrice !== undefined ? { maxPrice: String(queryItem.maxPrice) } : {}),
  }).toString();

  const res = http.get(`${baseUrl}/search/products?${query}`, {
    tags: { endpoint: 'GET /search/products' },
  });

  recordEndpointMetrics(endpointDuration.searchProducts, res);

  check(res, {
    'search products status 200': (r) => r.status === 200,
  });

  return res;
}

export function getProductStock(baseUrl, productId) {
  const res = http.get(`${baseUrl}/products/${productId}/stock`, {
    tags: { endpoint: 'GET /products/:id/stock' },
  });

  recordEndpointMetrics(endpointDuration.productStock, res);

  check(res, {
    'product stock status 200': (r) => r.status === 200,
  });

  return res;
}