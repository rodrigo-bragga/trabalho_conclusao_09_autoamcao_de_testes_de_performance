import { sleep } from 'k6';
import { generateUniqueUser, randomSleep } from '../helpers/dataGenerator.js';
import { registerAndLogin } from '../requests/auth.request.js';
import {
  getProductStock,
  listProducts,
  searchProducts,
} from '../requests/catalog.request.js';
import { addItemToCart, createOrder, getCart } from '../requests/cartOrder.request.js';

export function closedModelScenario(data, searchQueries, cfg) {
  const newUser = generateUniqueUser(__VU, __ITER);
  const userToken = registerAndLogin(cfg.baseUrl, newUser) || data.adminToken;

  sleep(randomSleep(cfg.thinkTimeMin, cfg.thinkTimeMax));

  const products = listProducts(cfg.baseUrl, { page: 1, limit: 10 });
  const queryData = searchQueries[(__VU + __ITER) % searchQueries.length];
  searchProducts(cfg.baseUrl, queryData);

  sleep(randomSleep(cfg.thinkTimeMin, cfg.thinkTimeMax));

  if (products.length > 0 && userToken) {
    const chosenProduct = products[__ITER % products.length];
    getProductStock(cfg.baseUrl, chosenProduct.id);
    addItemToCart(cfg.baseUrl, userToken, chosenProduct.id, 1);
    getCart(cfg.baseUrl, userToken);

    sleep(randomSleep(cfg.thinkTimeMin, cfg.thinkTimeMax));

    createOrder(cfg.baseUrl, userToken);
  }

  sleep(randomSleep(cfg.thinkTimeMin, cfg.thinkTimeMax));
}