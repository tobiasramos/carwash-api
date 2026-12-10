# Carwash API

API REST desenvolvida para gerenciar operações de um lava-rápido, resolvendo o controle de clientes, veículos, catálogo de serviços por porte/categoria e agendamento de horários com validação de regras de negócio e controle de acesso por perfil.

---

## O Problema

Em lava-rápidos e centros de estética automotiva, o agendamento manual (via telefone, mensagens ou planilhas) gera problemas recorrentes:

- **Incompatibilidade entre veículo e serviço:** serviços e preços variam conforme o porte do veículo (moto, hatch, sedan, SUV, pesados), e agendamentos sem validação geram cobranças incorretas ou retrabalho no atendimento.
- **Conflitos de agenda:** falta de controle centralizado sobre disponibilidade de horários e status do atendimento.
- **Falta de rastreabilidade:** dificuldade para associar histórico de serviços a clientes e veículos específicos, além de ausência de separação entre o que o cliente pode fazer e o que apenas a administração pode gerenciar.

---

## A Solução

A **Carwash API** centraliza o fluxo operacional em uma interface RESTful estruturada em camadas (rotas, middlewares, controllers, services e validação de schemas), garantindo:

- **Separação de responsabilidades por perfil (`CLIENT` vs. `ADMIN`):** clientes gerenciam seus próprios veículos e agendamentos; administradores controlam o catálogo de serviços e a gestão operacional.
- **Catálogo tipado por categoria de veículo:** suporte a categorias específicas (`MOTO_LOW`, `MOTO_HIGH`, `CAR_HATCH`, `CAR_SEDAN`, `CAR_SUV`, `HEAVY`) para filtragem e consistência nos agendamentos.
- **Integridade de dados na entrada:** todas as requisições passam por validação rigorosa antes de atingir a camada de negócio ou o banco de dados.

---

## Por que estas tecnologias?

- **Node.js & Express 5:** ecossistema maduro e leve para construção de APIs REST, com suporte nativo a middlewares encadeados para autenticação, autorização e validação.
- **TypeScript:** tipagem estática em toda a aplicação, reduzindo erros em tempo de desenvolvimento e garantindo contratos claros entre controllers, serviços e schemas.
- **Prisma ORM:** modelagem declarativa do banco de dados, migrations versionadas e queries totalmente tipadas, aumentando a produtividade e a segurança nas operações relacionais entre usuários, veículos, serviços e agendamentos.
- **Zod:** validação de payloads com inferência de tipos e mensagens de erro claras, impedindo que dados inválidos cheguem à regra de negócio.
- **JWT (`jsonwebtoken`) & `bcryptjs`:** autenticação stateless escalável com hash seguro de senhas e controle de permissões baseado em roles (`ensureAuthenticated` e `ensureAdmin`).
- **Vitest & Supertest:** execução rápida de testes de integração reais sobre as rotas HTTP da aplicação, validando fluxos completos (cadastro, login, permissões, filtros e persistência).
- **IA Gemini:** apoio inteligente na geração, revisão e padronização de documentação, análises operacionais e recursos assistidos por IA na aplicação.

---

## Instalação e Configuração

### Pré-requisitos

- **Node.js** (v18 ou superior)
- **npm**
- Banco de dados configurado conforme o `schema.prisma`

### Passo 1: Clonar e instalar dependências

`git clone https://github.com/tobiasramos/carwash-api.git`
`cd carwash-api`
`npm install`

### Passo 2: Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto com as variáveis necessárias:
`DATABASE_URL="sua_string_de_conexao"`
`JWT_SECRET="sua_chave_secreta_jwt"`
`PORT=3333`

### Passo 3: Executar as migrations do Prisma

`npx prisma migrate dev`

### Passo 4: Iniciar o servidor

- **Desenvolvimento:** `npm run dev`
- **Testes de integração:** `npm test`
- **Build de produção:** `npm run build` e `npm start`

---

## Regras de Negócio

| Regra                        | Definição                                                                                                                                                        |
| :--------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dias de funcionamento**    | Segunda-feira a Sábado (fechado aos domingos)                                                                                                                    |
| **Horário de atendimento**   | 08:00 às 17:00 (respeitando a duração total do serviço)                                                                                                          |
| **Janela de agendamento**    | A partir do horário atual até no máximo **7 dias** à frente                                                                                                      |
| **Tolerância de chegada**    | O cliente deve chegar com pelo menos **10 minutos de antecedência** para confirmar o agendamento; atrasos acima desse limite resultam em cancelamento automático |
| **Compatibilidade de porte** | Os serviços exigem compatibilidade com a categoria do veículo cadastrado                                                                                         |

---

## Endpoints da API

| Método   | Rota                       | Descrição                                                                    | Acesso                |
| :------- | :------------------------- | :--------------------------------------------------------------------------- | :-------------------- |
| `POST`   | `/auth/register`           | Cadastro de novo usuário                                                     | Público               |
| `POST`   | `/auth/login`              | Autenticação e retorno de token/perfil                                       | Público               |
| `GET`    | `/services`                | Listagem de serviços cadastrados                                             | Público / Autenticado |
| `POST`   | `/services`                | Cadastro de novo serviço                                                     | Admin                 |
| `DELETE` | `/services/:id`            | Exclusão de serviço                                                          | Admin                 |
| `GET`    | `/vehicles`                | Listagem dos veículos do usuário                                             | Cliente               |
| `POST`   | `/vehicles`                | Cadastro de novo veículo                                                     | Cliente               |
| `GET`    | `/appointments`            | Listagem de agendamentos (do cliente ou geral)                               | Cliente / Admin       |
| `POST`   | `/appointments`            | Criação de novo agendamento                                                  | Cliente               |
| `PATCH`  | `/appointments/:id/status` | Atualização de status (`CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`) | Cliente / Admin       |

---

## Estrutura do Projeto

- `prisma/` — Schema do banco de dados e migrations
- `src/controllers/` — Recepção de requisições HTTP e retorno de respostas
- `src/middlewares/` — Autenticação JWT (`ensureAuthenticated`), autorização (`ensureAdmin`) e tratamento de erros
- `src/routes/` — Definição das rotas da API
- `src/schemas/` — Validação de entrada com Zod
- `src/services/` — Regras de negócio e persistência via Prisma
- `src/tests/` — Testes de integração com Vitest e Supertest
- `src/server.ts` — Ponto de entrada e configuração do servidor Express
