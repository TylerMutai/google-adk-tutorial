# Windsurf AI Agent Rules

# Project-Specific Coding Standards

This document establishes coding and organizational standards for NestJS backend projects built with TypeScript, TypeORM, and GraphQL. It aims to make codebases predictable, testable, and maintainable by enforcing feature-based modular separation, clear file/folder naming, and best practices around data access, validation, and API design.

- Scope: NestJS + TypeORM + GraphQL (code-first preferred), TypeScript-only.
- Audience: Contributors to this repository.
- References:
  - NestJS docs: https://docs.nestjs.com/
  - TypeORM docs: https://typeorm.io/
  - GraphQL module docs: https://docs.nestjs.com/graphql/quick-start

---

## 1. General Guidelines

Rationale: Consistent style and structure reduce cognitive load, simplify onboarding, and prevent defects.

Standards:
- Use TypeScript for all code.
- Follow official NestJS best practices and conventions.
- Enforce formatting with Prettier and code quality with ESLint. Add pre-commit hooks (e.g., husky + lint-staged) to run them.
- Keep business logic testable and framework-agnostic where possible. Do not embed business logic in controllers or resolvers—delegate to services.
- Prefer composition over inheritance unless a clear abstraction emerges.
- Keep public APIs minimal and explicit; avoid leaking internals across modules.

---

## 2. Project Structure

Rationale: Feature-based modularization isolates concerns and improves scalability.

Standards:
- Organize code into feature-based modules under `src/`. Each feature folder contains `dtos/`, `entities/`, `services/`, `resolvers/`, `controllers/`, and the module file.
- Use a `modules/` parent folder if there are many features, but preserve the per-feature structure.

Example:
```
src/
  user/
    dtos/
    entities/
    services/
    resolvers/
    controllers/
    user.module.ts
  app.module.ts
```

- Each folder (`dtos`, `entities`, etc.) contains files relevant to the feature.
- Avoid deep nesting beyond modules and main subfolders.

---

## 3. Modules

Rationale: Modules are the primary encapsulation unit in NestJS and determine dependency boundaries.

Standards:
- Each feature must declare a module `[feature].module.ts` exposing only necessary providers.
- Import/export providers thoughtfully to enable DI without overexposing internals.
- Compose modules to reflect domain boundaries (e.g., `user`, `auth`, `billing`), not technical layers.

---

## 4. Data Transfer Objects (DTOs)

Rationale: DTOs define API contracts and enable validation/serialization without exposing persistence internals.

Standards:
- Store in `dtos/`.
- Use `class-validator` and `class-transformer` decorators on DTOs.
- File naming: `[action]-[entity].dto.ts` (e.g., `create-user.dto.ts`, `update-user.dto.ts`, `create-user-request.dto.ts`, `update-user-request.dto.ts`).
- For GraphQL code-first, annotate input DTOs with `@InputType()` and fields with `@Field(...)`. For REST, use GraphQL DTOs as is.
- Keep DTOs free of business logic.
- All request DTOs should extend `StandardRequest`, GraphQL or REST.
- All response DTOs should extend `StandardResponse`, GraphQL or REST.

---

## 5. Entities

Rationale: Entities represent persistence models; they should be simple and focused on mapping to the database.

Standards:
- Store in `entities/`.
- File naming: `[entity].entity.ts` (e.g., `user.entity.ts`).
- Use TypeORM decorators; avoid putting business logic in entities.
- Prefer explicit relations and joins. Avoid TypeORM lazy relations (Promise-based) due to hidden queries and testing complexity.
- Do not couple entities to API shape. Always create a separate GraphQL model (see GraphQL section).
- All entities should extend `StandardModel` (which contains the updated, created and deleted fields).

Example:
```ts
// src/user/entities/user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';
// Optional if using entity as GraphQL output:
import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType() // optional if entity shape == API
@Entity({ name: 'users' })
export class User extends StandardModel{
  // ...
}

@InputType()
export class CreateUserInput extends User{
}

@InputType()
export class UpdateUserInput extends User{
}

@ObjectType()
export class UserDto extends User{
}
```

---

## 6. Repositories and Database Access (TypeORM)

Rationale: Centralizing data access via repositories keeps services focused and testable.

Standards:
- Inject repositories with `@InjectRepository(Entity)` via `TypeOrmModule.forFeature([Entity])`.
- Use repositories inside services only; do not access repositories in controllers/resolvers.
- Use transactions via `QueryRunner` or `DataSource.transaction` for multi-step writes.
- Handle database errors and map them to domain-specific errors.

---

## 7. Services

Rationale: Services encapsulate business logic and support reuse across transport layers (REST/GraphQL).

Standards:
- Store in `services/`.
- File naming: `[feature].service.ts`.
- Decorate with `@Injectable()`.
- Keep pure business rules in services; they should not depend on HTTP or GraphQL specifics.
- Make methods small, cohesive, and easily unit testable.
- All services should have a `create`, `update`, `delete`, `findAll`, and `findOne` methods.
- All services should return the exact same response structure, as defined in `StandardResponse`. The response has a `status`, `message` and `payload` fields.
Example:
```ts
// src/user/services/user.service.ts
@Injectable()
export class UserService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  async create(input: CreateUserDto): Promise<User> {
    return {
        status: 'success',
        message: 'User created successfully',
        payload: this.users.create(input);
    };
  }
  // ...
}
```

---

## 8. Controllers (REST)

Rationale: Controllers adapt HTTP requests to service calls; they should remain thin.

Standards:
- Store in `controllers/`.
- File naming: `[feature].controller.ts`.
- Use descriptive, versioned routes when applicable (e.g., `/api/v1/users`).
- Perform input validation via DTOs; do not add business logic.
- When returning responses, use the standard response DTOs. Prefer letting services return standardized responses directly.

Example:
```ts
// src/user/controllers/user.controller.ts
import { Controller, Get, Param } from '@nestjs/common';

@Controller('api/v1/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }
}
```

---

## 9. GraphQL (Resolvers, Types, Schema)

Rationale: Keeping resolvers thin and types explicit results in a predictable GraphQL API and minimizes N+1 issues.

Standards:
- Store resolvers in `resolvers/`. File naming: `[feature].resolver.ts`.
- Use `@nestjs/graphql` decorators: `@Resolver`, `@Query`, `@Mutation`, `@ResolveField`.
- Keep resolver logic thin—delegate to services.
- Prefer code-first with `autoSchemaFile: true`. If schema-first is used, keep `.graphql` schemas under `src/schema/` and maintain parity with DTOs.
- Use standard request/response DTOs:
- Resolver args must extend `StandardRequest` (directly or via `IntersectionType`).
- Resolver return types should be `StandardResponse<T>`, `StandardListResponse<T>`, or `StandardEmptyResponse`.
- Input classes live under `dtos/` (see Section 4). Output types:
- If output shape matches entity, you may annotate the entity with `@ObjectType()` and `@Field()` for simplicity.
- If output differs, create separate GraphQL model classes (place them under `dtos/` and suffix with `.dto.ts`, or use an additional `models/` subfolder if needed).
- Apply auth guards at resolver or field level as needed.

Example resolver:
```ts
// src/user/resolvers/user.resolver.ts
import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';

@Resolver()
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => StandardResponse(UserOutput), { name: 'user' })
  async user(@Args() args: GetUserArgs): Promise<GetUserResponse> {
    return this.userService.getUser(args);
  }

  @Mutation(() => StandardResponse(UserOutput))
  async createUser(@Args() args: CreateUserArgs): Promise<CreateUserResponse> {
    return this.userService.createUser(args);
  }
}
```

GraphQL-specific validation and pipes:
- Ensure `ValidationPipe` is global.
- Use nullable field options (`nullable: true`) consistently.
- Use custom scalars (e.g., `GraphQLISODateTime`, `GraphQLUUID`) where appropriate.

Pagination and lists:
- Do not expose unpaginated lists. Return `StandardListResponse<T>` with pagination args.
---

## 10. File & Folder Naming

Rationale: Predictable naming improves navigation, searchability, and tooling support.

Standards:
- Use kebab-case for filenames: `user-profile.entity.ts`.
- Use singular module names: `user`, not `users`.
- Folders: `dtos/`, `entities/`, `services/`, `resolvers/`, `controllers/`.
- DTO filenames: `[action]-[entity].dto.ts`.
- Entity filenames: `[entity].entity.ts`.
- Service filenames: `[feature].service.ts`.
- Resolver filenames: `[feature].resolver.ts`.
- Controller filenames: `[feature].controller.ts`.
- Module filenames: `[feature].module.ts`.

---

## 11. Imports & Exports

Rationale: Clear dependency boundaries reduce coupling and improve maintainability.

Standards:
- Use absolute imports from `src/` when configured (tsconfig `baseUrl`/`paths`); otherwise, use concise relative paths.
- Avoid barrel index.ts files completely. NEVER USE THEM.
- Export only what the module’s consumers need (e.g., export `UserService` from `UserModule` if used externally).

---

## 12. Configuration & Environment

Rationale: Centralized configuration and consistent bootstrapping across environments minimize runtime surprises and make operations predictable.

Standards:
- Load environment values via a single helper (e.g., `getEnvs()`) that centralizes any parsing/validation and returns a typed `env` object.
- Register `JwtModule` globally with secret and expiration from `env`.
- Keep secrets out of source control; `getEnvs()` should read from environment or secret manager and provide sane fallbacks for local development.
Operational notes:
- `getEnvs()` must be the single source of truth for environment variables. Handle validation there (e.g., throw if required values are missing).
- Prefer configuring CORS, helmet, and global pipes/filters in `main.ts` as usual.

---

## 13. Error Handling & Validation

Rationale: Users need clear, actionable errors; developers need consistent patterns.

Standards:
- Use Nest standard exceptions (`BadRequestException`, `UnauthorizedException`, `NotFoundException`, `ConflictException`, etc.).
- GraphQL automatically maps Nest exceptions into GraphQL errors; prefer Nest exceptions for consistency.
- Validate all inputs with DTOs and global `ValidationPipe` (whitelist + forbidNonWhitelisted).
- Map database constraint violations (e.g., unique index) to meaningful exceptions.

---


## 14. Localization and Messages

Rationale: Centralized localization ensures a consistent user experience and avoids hardcoded strings across the codebase.

Standards:
- Never hardcode user-facing messages in services, controllers, or resolvers.
- Always obtain translations via a translation helper, e.g., `getTranslations(preferredLanguage)`.
- `preferredLanguage` is provided by `StandardRequest`. Ensure it flows from resolver/controller into services.
- Response DTOs’ `message` field must contain translated text from the helper.

Example:
```ts
const translations = getTranslations(preferredLanguage);
return {
  status: 200,
  message: translations['message_here'],
  payload: /* payload here */,
};
```

---

## 15. Authentication & Authorization

Rationale: Security must be consistent and unobtrusive to business logic.

Standards:
- Implement auth using guards and decorators (`@RESTAuthGuard`, `@GraphQLAuthGuard` `@GraphQLUserDecorator`,`@RESTUserDecorator `), not within services.
- For GraphQL, pass auth context via `GqlExecutionContext` and custom decorators.
- Apply authorization checks in services where business rules belong (e.g., ownership), but authentication in guards.

---

## 16. Logging & Monitoring

Rationale: Good logs enable troubleshooting without leaking sensitive data.

Standards:
- Use Nest’s `Logger` or a standardized logger provider.
- Do not log secrets or PII.
- Use interceptors to measure request timing where needed.
- Structure logs for consumption by log aggregators.

---

## 18. Migrations & Database Lifecycle

Rationale: Migrations provide reproducible, reviewable schema changes.

Standards:
- Use TypeORM migrations for schema changes; do not rely on `synchronize` outside development.
- Commit migration files and run them in CI/CD and at startup if configured.
- Name migrations descriptively (e.g., `AddUserNameColumn1682012345678`).
- Keep destructive migrations isolated and well reviewed.

---

## 19. GraphQL Pagination, Filtering, and N+1

Rationale: Predictable pagination and N+1 prevention are critical for performance.

Standards:
- Do not expose unpaginated lists. Use the function in `BaseService.getAllRecordsPaginatedTypeOrmRepository` for pagination functionality.

---

## 21. Documentation

Rationale: Clear documentation facilitates collaboration and API consumption.

Standards:
- Use JSDoc/TSDoc for DTOs, entities, and public service/controller/resolver methods.
- For GraphQL, add type and field descriptions via decorators: `@ObjectType({ description })`, `@Field({ description })`.
- For REST, optionally annotate with Swagger decorators if Swagger is enabled.

---

## Example Structure

```
src/
  user/
    dtos/
      create-user.dto.ts
      update-user.dto.ts
    entities/
      user.entity.ts
    services/
      user.service.ts
    resolvers/
      user.resolver.ts
    controllers/
      user.controller.ts
    user.module.ts
  app.module.ts
```

---

## 22. Exports & Imports

Rationale: Visibility should match intent; excessive exports increase coupling.

Standards:
- Use absolute imports from `src/` if tsconfig allows; otherwise, concise relative imports.
- Keep provider visibility minimal and explicit; export only when other modules need it.

---

## 23. Additional Conventions

Rationale: Small practices compound into readability and reliability.

Standards:
- Prefer readonly where possible.
- Favor explicit return types on public methods.
- Use enums and union types for fixed sets.
- Keep functions and files small; split when exceeding reasonable length.
- Avoid circular dependencies; refactor shared contracts into dedicated modules if needed.
