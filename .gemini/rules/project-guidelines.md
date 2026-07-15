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

## 3. Branching Guidelines

- **Branch Workflow:** All new feature branches must be created from the `dev` branch. Before creating a new branch or pushing your changes, you MUST pull the latest changes from the remote to ensure your local branch is up-to-date.
- **Branch Naming:** Use standard prefixes for branch names depending on the type of work (e.g., `feature/`, `bugfix/`, `hotfix/`, `release/`, `chore/`).
- **Descriptive Names:** Follow the prefix with a short, descriptive name using kebab-case (e.g., `feature/user-authentication`, `bugfix/login-crash`).
