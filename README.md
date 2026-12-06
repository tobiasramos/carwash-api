# Carwash API

API REST desenvolvida para gerenciar operações de um lava-rápido, resolvendo o controle de clientes, veículos, catálogo de serviços por porte/categoria e agendamento de horários com validação de regras de negócio e controle de acesso por perfil.

---

## O Problema

Em lava-rápidos e centros de estética automotiva, o agendamento manual (via telefone, mensagens ou planilhas) gera problemas recorrentes:

* **Incompatibilidade entre veículo e serviço:** serviços e preços variam conforme o porte do veículo (moto, hatch, sedan, SUV, pesados), e agendamentos sem validação geram cobranças incorretas ou retrabalho no atendimento.
* **Conflitos de agenda:** falta de controle centralizado sobre disponibilidade de horários e status do atendimento.
* **Falta de rastreabilidade:** dificuldade para associar histórico de serviços a clientes e veículos específicos, além de ausência de separação entre o que o cliente pode fazer e o que apenas a administração pode gerenciar.

---

## A Solução

A **Carwash API** centraliza o fluxo operacional em uma interface RESTful estruturada em camadas (rotas, middlewares, controllers, services e validação de schemas), garantindo:

* **Separação de responsabilidades por perfil (`CLIENT` vs. `ADMIN`):** clientes gerenciam seus próprios veículos e agendamentos; administradores controlam o catálogo de serviços e a gestão operacional.
* **Catálogo tipado por categoria de veículo:** suporte a categorias específicas (`MOTO_LOW`, `MOTO_HIGH`, `CAR_HATCH`, `CAR_SEDAN`, `CAR_SUV`, `HEAVY`) para filtragem e consistência nos agendamentos.
* **Integridade de dados na entrada:** todas as requisições passam por validação rigorosa antes de atingir a camada de negócio ou o banco de dados.

---

## Por que estas tecnologias?

* **Node.js & Express 5:** ecossistema maduro e leve para construção de APIs REST, com suporte nativo a middlewares encadeados para autenticação, autorização e validação.
* **TypeScript:** tipagem estática em toda a aplicação, reduzindo erros em tempo de desenvolvimento e garantindo contratos claros entre controllers, serviços e schemas.
* **Prisma ORM:** modelagem declarativa do banco de dados, migrations versionadas e queries totalmente tipadas, aumentando a produtividade e a segurança nas operações relacionais entre usuários, veículos, serviços e agendamentos.
* **Zod:** validação de payloads com inferência de tipos e mensagens de erro claras, impedindo que dados inválidos cheguem à regra de negócio.
* **JWT (`jsonwebtoken`) & `bcryptjs`:** autenticação stateless escalável com hash seguro de senhas e controle de permissões baseado em roles (`ensureAuthenticated` e `ensureAdmin`).
* **Vitest & Supertest:** execução rápida de testes de integração reais sobre as rotas HTTP da aplicação, validando fluxos completos (cadastro, login, permissões, filtros e persistência).

---

## Instalação e Configuração

### Pré-requisitos
* **Node.js** (v18 ou superior)
* **npm**

### Passo a passo

1. **Clone o repositório e instale as dependências:**
   ```bash
   npm install