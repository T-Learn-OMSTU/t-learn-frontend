# `@t-learn/shared`

Общий пакет фронтенд-монорепо:

- `src/api/schema.d.ts` — автогенерируемые TypeScript-типы из OpenAPI (`t-learn-backend/api/openapi.bundled.yaml`).
- `src/api/types.ts` — удобные алиасы поверх сгенерированных схем.
- `src/api/client.ts` — фабричный `createApiClient` (Bearer-токен, `ApiError`, перехват `401`/`403`, поддержка JSON, `FormData` и `Blob`).
- `src/api/auth.ts` — типизированный `createAuthApi`.

## Обновление типов из OpenAPI

Из корня `t-learn-frontend`:

```powershell
pnpm api:generate
```

По умолчанию используется `../t-learn-backend/api/openapi.bundled.yaml`. Можно передать другой путь или URL:

```powershell
pnpm api:generate C:\path\to\openapi.bundled.yaml
```
