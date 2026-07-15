---
name: project-guidelines
description: Repository-wide instructions for the typing-trainer project.
---

# Project Guidelines

## 1. Folder Structure Convention

- **Feature-Based Architecture:** Group files by feature rather than type (e.g., place the UI component, logic, and tests for a specific feature together in one directory).
- **Separation of Concerns:** Keep UI components, business logic, and utilities in clearly separated boundaries.
- **Naming Conventions:** Use consistent casing (e.g., `kebab-case` for folders and standard files, `PascalCase` for React/UI components).

## 2. Commit Guidelines

- **Atomic Commits:** Keep commits small, focused, and atomic. Each commit should represent a single, isolated logical change. Do not bundle unrelated features or fixes into a single commit.
- **Conventional Commits:** Prefix commit messages with standard conventional types (e.g., `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).
