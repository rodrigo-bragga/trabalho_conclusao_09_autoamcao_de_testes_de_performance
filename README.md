# Trabalho Final PGATS-2026 - 09 - Automação de Testes de Performance

Projeto de testes de performance implementado em **k6** com a API local `ecommerce_performance_lab_api`.

## Como Executar o Projeto e os Testes de Performance

### 1. Pré-requisitos
- **Node.js** e **npm**.
- **Grafana k6** instalado e disponível no terminal (`k6 version`).

### 2. Instalar Dependências e Subir a API
Na raiz do projeto, instale as dependências e inicie o servidor da API (porta `3000`):

```bash
npm install
npm start
```
### 3. Rodar os testes de performace
O código dos testes de performance encontra-se na raiz do projeto com o nome de *performance.test.js*.

Para rodar os testes **sem gerar** o arquivo de relatório utilize o comando abaixo:

```bash
npm run test:perf
```

Para rodar os testes e **gerar** o arquivo d relatório utilize oc omando abaixo:

```bash
npm run test:perf:report
```

## Conceitos utilizados no trabalho

### 1. Ramp-up e Ramp-down (`stages`)
- **Onde foi aplicado:** `main.js`, dentro de `export const options.scenarios` (`closed_load_test.stages` e `open_throughput_test.stages`), além de `gracefulRampDown`.
- **Como foi aplicado:** Os arrays de `stages` controlam a subida gradual da carga (*ramp-up*) até atingir o alvo configurado e a redução progressiva até o encerramento (*ramp-down*), evitando saltos abruptos de carga no início e no fim da execução.

### 2. Think Time (`sleep`)
- **Onde foi aplicado:** `src/helpers/dataGenerator.js` (função `randomSleep(min, max)`) e invocado com `sleep(...)` de `k6` em `src/scenarios/closedModel.js` e `src/scenarios/openModel.js`.
- **Como foi aplicado:** Insere pausas aleatórias dentro de um intervalo configurável entre etapas de navegação, busca e fechamento de pedido, simulando o tempo real de interação do usuário.

### 3. Checks
- **Onde foi aplicado:** `src/requests/auth.request.js`, `src/requests/catalog.request.js` e `src/requests/cartOrder.request.js` (função `check` de `k6`).
- **Como foi aplicado:** Valida o retorno funcional das respostas HTTP (códigos `200` / `201`, presença do campo `token` no login e retorno de lista de `items` em produtos) sem interromper a execução do VU quando uma verificação falha.

### 4. Thresholds
- **Onde foi aplicado:** `main.js`, em `export const options.thresholds`.
- **Como foi aplicado:** Define critérios objetivos de aprovação ou reprovação sobre métricas globais (`http_req_duration`, `http_req_failed`, `app_server_error_rate`) e métricas customizadas por endpoint (`endpoint_duration_*`), alinhados aos limites de latência média e taxa de erro do SLO.

### 5. Geração Dinâmica de Dados para Cadastros
- **Onde foi aplicado:** `src/helpers/dataGenerator.js` (função `generateUniqueUser(vuId, iterId)`) e chamada em `src/scenarios/closedModel.js`.
- **Como foi aplicado:** Gera dados únicos a cada iteração combinando timestamp (`Date.now()`), identificador do usuário virtual (`__VU`), número da iteração (`__ITER`) e sufixo numérico aleatório, garantindo e-mails e nomes distintos em cadastros (`POST /auth/register`) sem duplicidade.

### 6. Reaproveitamento de Dados de Outra Request
- **Onde foi aplicado:** `src/requests/auth.request.js` (funções `login` e `registerAndLogin`) e `src/scenarios/closedModel.js`.
- **Como foi aplicado:** O token JWT retornado pela autenticação é extraído via `res.json('token')` e enviado no cabeçalho `Authorization: Bearer <token>` nas requisições autenticadas; de forma análoga, o `id` de um produto retornado por `GET /products` é reaproveitado nas chamadas seguintes de estoque, carrinho e pedido.

### 7. Variáveis de Ambiente
- **Onde foi aplicado:** `src/config/env.js` (lendo `__ENV.*` e aplicando valores padrão) e consumido em `main.js` e nos cenários.
- **Como foi aplicado:** Centraliza parâmetros como `BASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLOSED_MAX_VUS`, `OPEN_TARGET_RATE`, `THINK_TIME_MIN` e `THINK_TIME_MAX`, permitindo alterar o alvo e a carga na execução (`k6 run -e ...`) sem modificar o código.

### 8. Leitura de Massa de Dados Externa via `SharedArray` (Data-Driven Test)
- **Onde foi aplicado:** Arquivo externo `data/search-queries.json` e instanciação com `new SharedArray('searchQueries', ...)` em `main.js`, repassada aos cenários.
- **Como foi aplicado:** Carrega o arquivo JSON uma única vez em memória compartilhada entre todos os VUs e seleciona diferentes combinações de filtros de busca (`q`, `category`, `minPrice`, `maxPrice`, `limit`) a cada iteração, evitando duplicação de memória e variando os dados de entrada.

### 9. Uso da Função `setup`
- **Onde foi aplicado:** `main.js`, na função exportada `export function setup()`.
- **Como foi aplicado:** Executa uma única vez antes do início dos cenários de carga para autenticar o usuário de demonstração (`POST /auth/login`) e retornar o `adminToken` no objeto `data` compartilhado com as funções executadas pelos VUs.

### 10. Criação de Métricas Customizadas
- **Onde foi aplicado:** `src/helpers/metrics.js` (criação de instâncias de `Trend`, `Rate` e `Counter` de `k6/metrics` e função `recordEndpointMetrics`) e utilização nos módulos de `src/requests/*.js`.
- **Como foi aplicado:** Registra a latência individual por endpoint (`endpoint_duration_*` com `Trend`), a taxa de erros internos da aplicação (`app_server_error_rate` com `Rate`) e contadores de eventos de negócio (`orders_created_total` e `auth_tokens_issued_total` com `Counter`).

### 11. Aplicação de Carga com Modelo Fechado (Baseado em VUs)
- **Onde foi aplicado:** `main.js` (cenário `closed_load_test` com `executor: 'ramping-vus'`) e `src/scenarios/closedModel.js` (`closedModelScenario`).
- **Como foi aplicado:** Controla a carga por quantidade de usuários virtuais concorrentes ao longo dos estágios; novas iterações de um VU só iniciam após a conclusão da iteração anterior e do respectivo `sleep` (*think time*).

### 12. Aplicação de Carga com Modelo Aberto (Baseado em Throughput)
- **Onde foi aplicado:** `main.js` (cenário `open_throughput_test` com `executor: 'ramping-arrival-rate'`) e `src/scenarios/openModel.js` (`openModelScenario`).
- **Como foi aplicado:** Injeta iterações em uma taxa por segundo (`timeUnit: '1s'`) definida pelos `stages`, alocando VUs dinamicamente entre `preAllocatedVUs` e `maxVUs` para manter a taxa de chegada independente do tempo de resposta do servidor.

### 13. Modularização de Testes
- **Onde foi aplicado:** Divisão do projeto em `data/`, `src/config/`, `src/helpers/`, `src/requests/`, `src/scenarios/` e `main.js`.
- **Como foi aplicado:** Separa responsabilidades em módulos coesos e reutilizáveis — configurações de ambiente, geração de dados e métricas, chamadas HTTP por domínio da API, cenários de carga e orquestração principal — facilitando manutenção e leitura.