import http from 'k6/http';
import { check } from 'k6';
import {
  authTokensIssuedCounter,
  endpointDuration,
  recordEndpointMetrics,
} from '../helpers/metrics.js';

const jsonHeaders = { 'Content-Type': 'application/json' };

export function login(baseUrl, email, password) {
  const res = http.post(
    `${baseUrl}/auth/login`,
    JSON.stringify({ email, password }),
    { headers: jsonHeaders, tags: { endpoint: 'POST /auth/login' } },
  );

  recordEndpointMetrics(endpointDuration.login, res);

  const ok = check(res, {
    'login status 200': (r) => r.status === 200,
    'login retornou token': (r) => Boolean(r.json('token')),
  });

  const token = ok ? res.json('token') : null;
  if (token) {
    authTokensIssuedCounter.add(1);
  }
  return token;
}

export function registerAndLogin(baseUrl, userPayload) {
  const regRes = http.post(
    `${baseUrl}/auth/register`,
    JSON.stringify(userPayload),
    { headers: jsonHeaders, tags: { endpoint: 'POST /auth/register' } },
  );

  recordEndpointMetrics(endpointDuration.register, regRes);

  check(regRes, {
    'register status 200 ou 201': (r) => r.status === 200 || r.status === 201,
  });

  // Reaproveita o e-mail e senha recém-criados para autenticar
  return login(baseUrl, userPayload.email, userPayload.password);
}