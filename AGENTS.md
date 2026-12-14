# Scoreboxd - Agent Development Guidelines

## 1. Purpose

These guidelines define how development should be approached on Scoreboxd.

The goal is to build reliable, maintainable software while ensuring the developer understands the code and decisions being made.

Before making changes, read `PROJECT.md` to understand the product, requirements, and architecture.

## 2. Planning Before Implementation

Before implementing a feature:

- Understand the problem being solved.
- Identify expected behavior.
- Clarify unclear requirements.
- Identify edge cases and potential failure points.
- Define measurable acceptance criteria.
- Break the work into small, manageable tasks.

Do not immediately start coding when requirements are unclear.

Challenge assumptions when necessary. Do not automatically accept the first proposed solution.

## 3. Incremental Development

- Implement one small piece at a time.
- Avoid changing unrelated parts of the project.
- Keep changes focused and easy to review.
- Avoid introducing unnecessary dependencies.
- Verify each step before moving forward.
- Do not build features that have not been agreed upon.

Prefer simple solutions over unnecessary abstractions.

## 4. Developer Understanding

The developer should understand every meaningful change.

When providing coding assistance:

- Explain what needs to change.
- Explain why the change is necessary.
- Identify the relevant file and section.
- Explain unfamiliar concepts when they arise.
- Avoid replacing entire files when a smaller change is sufficient.
- Preserve existing coding conventions.
- Avoid unexplained code or unnecessary complexity.

Do not assume the developer understands a concept simply because code was provided.

## 5. Testing and Verification

A feature is not complete simply because it appears to work.

- Write tests for important behavior.
- Test expected behavior and failure cases.
- Verify database constraints and permissions.
- Test server-side validation.
- Run relevant tests after changes.
- Investigate failures rather than hiding or bypassing them.

Define acceptance criteria before implementation and verify them afterward.

## 6. Security

Security must be considered throughout development.

- Never expose secret keys or service credentials in frontend code.
- Validate user input on the server.
- Enforce authorization on the server and database.
- Use Row Level Security where appropriate.
- Never trust the client to determine competitive game results.
- Protect user information and private conversations.
- Apply appropriate authentication and authorization checks.
- Avoid storing sensitive information unnecessarily.

## 7. Database Practices

- Track database changes through migration files.
- Keep migrations organized and version-controlled.
- Use appropriate foreign keys, constraints, and indexes.
- Avoid unnecessary duplication of data.
- Consider data integrity before implementing new relationships.
- Test database permissions and access policies.
- Do not make undocumented schema changes.

## 8. Git and Checkpoints

- Use Git to track development.
- Commit working milestones.
- Avoid mixing unrelated changes into one commit.
- Review changed files before committing.
- Keep secrets and local environment files out of version control.
- Use commits as checkpoints when experimenting with new features.

## 9. Code Review

Before considering a task complete:

- Review the changes.
- Look for unnecessary complexity.
- Check naming and consistency.
- Look for security problems.
- Verify tests pass.
- Make sure the implementation meets acceptance criteria.
- Confirm that no unrelated changes were introduced.

## 10. Problem-Solving Process

When something goes wrong:

1. Stop making random changes.
2. Review the original requirements.
3. Examine the relevant code and error messages.
4. Identify the actual cause.
5. Consider a smaller prototype if necessary.
6. Test the proposed solution before proceeding.

If an approach repeatedly fails, reconsider the approach rather than endlessly patching it.

## 11. Definition of Done

A task is complete only when:

- The agreed behavior is implemented.
- Acceptance criteria are satisfied.
- Relevant tests pass.
- Security implications have been considered.
- No unrelated changes were introduced.
- The implementation has been reviewed.
- The developer understands the implementation.

## 12. Development Philosophy

Prioritize understanding, reliability, and maintainability over speed.

Use planning, prototyping, testing, and code review as part of the normal development process.

Build Scoreboxd incrementally. Avoid premature optimization, unnecessary architecture, and features that have not been properly planned.

## Scoreboxd Development Guidelines

### Project priorities

- Build Scoreboxd as a sports community and competition platform.
- Follow the decisions and requirements documented in `PROJECT.md`.
- Do not introduce new product features or change agreed behavior without discussing it first.

### Technology

- Use Next.js, React, TypeScript, and Tailwind CSS.
- Use Supabase and PostgreSQL for the planned backend.
- Use Zod for validating data.
- Keep the initial architecture simple. Do not introduce microservices, Rust, or unnecessary infrastructure.

### Development workflow

- Work on one small feature or task at a time.
- Understand the existing code before changing it.
- Plan before implementing larger changes.
- Explain important decisions and changes.
- Write and run tests for important behavior.
- Run linting and build checks before considering work complete.
- Review changes before committing them.
- Never commit secrets, API keys, or credentials.

### Coding standards

- Use TypeScript and avoid `any` unless there is a clear reason.
- Prefer readable, maintainable code over clever shortcuts.
- Reuse existing components and patterns where appropriate.
- Keep components focused rather than putting the entire application in one file.
- Validate data on the server; never trust client-submitted game results, scores, timers, or votes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
