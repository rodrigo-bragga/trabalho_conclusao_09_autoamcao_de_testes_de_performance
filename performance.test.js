import { SharedArray } from 'k6/data';
import { config } from './src/config/env.js';
import { login } from './src/requests/auth.request.js';
import { closedModelScenario } from './src/scenarios/closedModel.js';
import { openModelScenario } from './src/scenarios/openModel.js';

const searchQueries = new SharedArray('searchQueries', () => {
  return JSON.parse(open('./data/search-queries.json'));
});

export const options = {
  scenarios: {
    // Modelo Fechado: carga controlada por quantidade de VUs com ramp-up e ramp-down
    closed_load_test: {
      executor: 'ramping-vus',
      exec: 'runClosedModel',
      startVUs: 0,
      stages: [
        { duration: '15s', target: Math.max(2, Math.floor(config.closedMaxVus / 2)) }, // Ramp-up inicial
        { duration: '20s', target: config.closedMaxVus },                               // Ramp-up pico / platô
        { duration: '15s', target: 0 },                                                 // Ramp-down
      ],
      gracefulRampDown: '10s',
    },

    // Modelo Aberto: carga baseada em throughput (iterações por segundo)
    open_throughput_test: {
      executor: 'ramping-arrival-rate',
      exec: 'runOpenModel',
      startTime: '10s',
      startRate: 2,
      timeUnit: '1s',
      preAllocatedVUs: 10,
      maxVUs: 40,
      stages: [
        { duration: '15s', target: config.openTargetRate },
        { duration: '20s', target: config.openTargetRate },
        { duration: '10s', target: 1 },
      ],
    },
  },

  thresholds: {
    // SLO geral da API: duração média até 400ms e taxa de erro abaixo de 1%
    http_req_duration: ['avg<400', 'p(95)<800'],
    http_req_failed: ['rate<0.01'],
    app_server_error_rate: ['rate<0.01'],

    // Thresholds individuais por endpoint para identificar violações do SLO
    endpoint_duration_status: ['avg<400'],
    endpoint_duration_login: ['avg<400'],
    endpoint_duration_register: ['avg<400'],
    endpoint_duration_products_list: ['avg<400'],
    endpoint_duration_search_products: ['avg<400'],
    endpoint_duration_product_stock: ['avg<400'],
    endpoint_duration_cart_get: ['avg<400'],
    endpoint_duration_cart_add: ['avg<400'],
    endpoint_duration_orders_create: ['avg<400'],
    endpoint_duration_orders_list: ['avg<400'],
  },
};

export function setup() {
  const adminToken = login(config.baseUrl, config.adminEmail, config.adminPassword);
  return { adminToken };
}

export function runClosedModel(data) {
  closedModelScenario(data, searchQueries, config);
}

export function runOpenModel(data) {
  openModelScenario(data, searchQueries, config);
}