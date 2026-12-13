import { sleep } from 'k6';
import { randomSleep } from '../helpers/dataGenerator.js';
import { checkStatus, listProducts, searchProducts } from '../requests/catalog.request.js';
import { listOrders } from '../requests/cartOrder.request.js';

export function openModelScenario(data, searchQueries, cfg) {
  checkStatus(cfg.baseUrl);

  const queryData = searchQueries[__ITER % searchQueries.length];
  searchProducts(cfg.baseUrl, queryData);
  listProducts(cfg.baseUrl, { page: 1, limit: 10 });

  if (data.adminToken) {
    listOrders(cfg.baseUrl, data.adminToken);
  }

  // Think time curto no modelo aberto para não segurar iterações além da taxa alvo
  sleep(randomSleep(0.2, 0.6));
}