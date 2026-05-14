# GetFood Nest (DDD)

API HTTP do **.GetFood / GBC Coffee**, extraída do monolito Next.js para servir múltiplos frontends e restaurantes parceiros.

Stack:

- **NestJS 10** + **TypeScript**
- **Prisma 6** (MySQL)
- **Passport-JWT** lendo de **HTTP-only cookie** (`access_token`)
- **Zod** (`nestjs-zod` opcional) — validação alinhada com o frontend
- **Nodemailer** (reset de senha por SMTP)
- **`@nestjs/throttler`** (rate limit em registro)
- **Multer** (upload de avatar)
- **Bun** (runtime / package manager)

## Arquitetura — Domain-Driven Design

Cada bounded context segue o pipeline `domain → application → infrastructure → presentation`:

```
src/
├── main.ts
├── app.module.ts
├── modules/                    # Bounded Contexts
│   ├── auth/                   # login, register, logout, forgot/reset, delete-account
│   ├── user/                   # pontos, perfil, avatar
│   ├── recompensa/             # catálogo
│   ├── resgate/                # resgate + utilizar (transacional)
│   ├── qr-scan/                # validação HMAC + creditar pontos
│   ├── conquista/              # listar + desbloquear
│   ├── ranking/                # top10 (xp, gastos, conquistas)
│   └── upload/                 # serve /images/*
└── shared/                     # Kernel
    ├── domain/                 # base Entity, ValueObject, errors
    ├── application/            # base UseCase
    ├── infrastructure/         # PrismaService, ConfigModule (Zod)
    └── presentation/           # filters, interceptors, middlewares, pipes
```

**Camadas por módulo:**
- `domain/` — regras puras, sem dependências externas (entidades ricas, VOs, services, interfaces de repositório).
- `application/` — orquestração via use cases + DTOs (entrada/saída).
- `infrastructure/` — adapters concretos (Prisma, Nodemailer, FS, crypto).
- `presentation/` — controllers, guards, decorators, pipes.

## Pré-requisitos

- Bun ≥ 1.1
- MySQL 8.x acessível (DATABASE_URL)
- SMTP (para reset de senha)

## Setup

```bash
cd getfood-nest
bun install
cp .env.example .env   # preencha DATABASE_URL, JWT_SECRET, QR_HMAC_SECRET, SMTP_*
bunx prisma generate
# Para uma base nova:
bunx prisma migrate deploy
bun run start:dev
```

Sobe em `http://localhost:3001`.

> A pasta `prisma/` foi copiada do projeto monolítico — os usuários existentes (com bcrypt) continuam autenticando normalmente.

## Variáveis de ambiente

| Variável                  | Obrigatória | Descrição                                              |
|---------------------------|-------------|--------------------------------------------------------|
| `DATABASE_URL`            | sim         | Conexão MySQL                                          |
| `SHADOW_DATABASE_URL`     | dev         | Para `prisma migrate dev`                              |
| `NODE_ENV`                | -           | `development` \| `production`                          |
| `PORT`                    | -           | Porta HTTP (default 3001)                              |
| `FRONTEND_URL`            | sim         | Origin permitido pelo CORS (default `localhost:5173`)  |
| `COOKIE_DOMAIN`           | -           | Domínio do cookie                                      |
| `JWT_SECRET`              | sim         | Mín. 16 chars                                          |
| `JWT_EXPIRES_IN`          | -           | Default `30d`                                          |
| `QR_HMAC_SECRET`          | sim         | Segredo de assinatura dos QR Codes (HMAC-SHA256)       |
| `EMAIL_SERVER_*`          | sim         | SMTP host/port/user/password                           |
| `EMAIL_FROM`              | sim         | Endereço remetente                                     |

## Scripts

| Comando                  | O que faz                                       |
|--------------------------|-------------------------------------------------|
| `bun run start:dev`      | Nest watch mode                                 |
| `bun run build`          | Bundle de produção (`dist/`)                    |
| `bun run start:prod`     | `node dist/main` (após build)                   |
| `bun run prisma:generate`| Gera Prisma Client                              |
| `bun run prisma:migrate` | `prisma migrate dev`                            |
| `bun run prisma:deploy`  | `prisma migrate deploy` (produção)              |
| `bun test`               | Testes unitários (Bun test)                     |
| `bun run check:fix`      | Lint + format (Biome) com auto-fix              |

## Endpoints

| Método | Rota                            | Auth | Origem (Next.js)                       |
|--------|---------------------------------|------|----------------------------------------|
| POST   | `/auth/login`                   | ❌    | `[NextAuth signIn]`                    |
| POST   | `/auth/register`                | ❌    | `POST /api/auth/register`              |
| POST   | `/auth/logout`                  | ✓    | `[NextAuth signOut]`                   |
| GET    | `/auth/me`                      | ✓    | `[NextAuth session]`                   |
| DELETE | `/auth/me`                      | ✓    | `DELETE /api/auth/deleta-conta`        |
| POST   | `/auth/forgot-password`         | ❌    | `POST /api/auth/esqueceu-senha`        |
| POST   | `/auth/reset-password`          | ❌    | `POST /api/auth/redefine-senha`        |
| GET    | `/usuarios/pontos`              | ✓    | `GET /api/usuarios/pontos`             |
| PATCH  | `/usuarios/me`                  | ✓    | `PATCH /api/update`                    |
| POST   | `/usuarios/avatar`              | ✓    | `POST /api/upload`                     |
| GET    | `/images/*path`                 | ❌    | `GET /api/images/[...path]`            |
| GET    | `/recompensas`                  | ❌    | `GET /api/recompensas`                 |
| GET    | `/resgates/me`                  | ✓    | `GET /api/recompensas/resgatadas`      |
| POST   | `/resgates`                     | ✓    | `POST /api/recompensas/resgatar`       |
| PATCH  | `/resgates/:id/utilizar`        | ✓    | `POST /api/recompensas/utilizar`       |
| POST   | `/qr/scan`                      | ✓    | `POST /api/qr/scan`                    |
| GET    | `/qr/scan/historico`            | ✓    | `GET /api/qr/scan`                     |
| GET    | `/conquistas`                   | ✓    | `GET /api/conquistas`                  |
| POST   | `/conquistas/desbloquear`       | ✓    | `POST /api/conquistas/desbloquear`     |
| GET    | `/ranking`                      | ❌    | `GET /api/ranking`                     |

## Autenticação

`POST /auth/login` retorna `{ user }` no body **e** seta `Set-Cookie: access_token=<jwt>; HttpOnly; SameSite=Lax; Max-Age=30d`. Em produção (`NODE_ENV=production`), o cookie usa `Secure` + `SameSite=None` para suportar domínios distintos.

```ts
// JwtStrategy lê de cookie OU header Authorization
jwtFromRequest: ExtractJwt.fromExtractors([
  cookieExtractor,
  ExtractJwt.fromAuthHeaderAsBearerToken(),
])
```

Em controllers protegidos:

```ts
@UseGuards(JwtAuthGuard)
@Get('pontos')
pontos(@CurrentUser() user: AuthenticatedUser) {
  return this.pontosUC.execute(user.id);
}
```

## Domain highlights

- `modules/user/domain/value-objects/nivel.vo.ts` — fórmula `nivel = floor(sqrt(pontos/50)) + 1` extraída como VO.
- `modules/qr-scan/domain/services/qr-validation.service.ts` — verifica HMAC-SHA256 + expiração de 10 min.
- `modules/resgate/domain/value-objects/codigo-offline.vo.ts` — gera `IDS-NNNN-SSSS` assinado com `OFFLINE_SECRET_KEY` para validação fora do servidor.
- `modules/auth/domain/value-objects/{password,reset-token}.vo.ts` — encapsula bcrypt e gerência do token de reset (UUID + hash + expiração 10 min).

## Segurança

- `helmet` global.
- `cookie-parser` (necessário para Passport ler de cookie).
- `CORS` com `credentials: true` e origin explícito (`FRONTEND_URL`).
- Body parser com limite 200KB; upload chega em `multer` direto (limite 5MB no `FileInterceptor`).
- Rate limit em `POST /auth/register` via `@Throttle({ register: { limit: 10, ttl: 15min } })`.
- Path traversal bloqueado por middleware global (`PathTraversalMiddleware`).
- `AllExceptionsFilter` mapeia `DomainError` (`NotFoundError`, `UnauthorizedError`, etc.) para o status HTTP correto.

## Verificação rápida

```bash
# 1. Login (cookie será salvo em cookies.txt)
curl -i -c cookies.txt -X POST http://localhost:3001/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"seu@email.com","senha":"sua-senha"}'

# 2. Endpoint protegido reusa o cookie
curl -b cookies.txt http://localhost:3001/usuarios/pontos

# 3. Logout limpa o cookie
curl -i -b cookies.txt -X POST http://localhost:3001/auth/logout
```

`bun test` deve passar (validators, nivel.vo, codigo-offline.vo, qr-validation.service).

## Próximos passos sugeridos

- Adicionar `restaurant_id` em `User`, `qr_codes`, `recompensas_disponiveis`, `conquistas` quando o segundo restaurante chegar — a separação atual já isola domínio do contrato HTTP, então a mudança fica contida em `domain/` + `infrastructure/persistence/` + um middleware de tenant.
- Mover `public/uploads/profile/` para um storage externo (S3/Cloudflare R2) e remover `multer` do disco local.
- Adicionar OpenAPI/Swagger em `presentation/`.
