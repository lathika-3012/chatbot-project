# Environment / Secrets Setup (backend)

This file explains how to securely provide the required environment variables for local development.

Required variables
- MONGO_URI  — MongoDB connection string (e.g., Atlas or local mongodb)
- LLM_API_KEY — Optional LLM provider key (leave empty to use fallback reply)
- PORT — Optional (defaults to 5001)

Recommended local setup
1. Copy `backend/.env.example` to `backend/.env.local` and fill values. Ensure `.env.local` is added to `.gitignore`.

2. Or set variables in your shell (recommended for temporary use):

- PowerShell (temporary for the session):
  $env:MONGO_URI = "<your mongo uri>"
  $env:LLM_API_KEY = "<your llm key>"
  cd backend
  npm run dev

- Bash / macOS / WSL (temporary for the session):
  export MONGO_URI="<your mongo uri>"
  export LLM_API_KEY="<your llm key>"
  cd backend
  npm run dev

Notes and best practices
- Never commit `.env`, `.env.local`, or any file containing secrets to git.
- Rotate credentials and keys if they become exposed.
- For production, use a secret manager (Azure Key Vault, AWS Secrets Manager, GCP Secret Manager) or your hosting platform's environment variables.

If you want, I can help add scripts to load secrets from a local `.env.local` or show how to use a secret manager provider (Azure / AWS snippets).

Quick usage examples:

- PowerShell (load from `.env.local` and start):
  - Copy `.env.local.example` → `.env.local` and fill values
  - Run `.\ackend\load-env.ps1` (Run from repo root or `backend/` directory)

- Bash (load from `.env.local` and start):
  - Copy `.env.local.example` → `.env.local` and fill values
  - Run `./backend/load-env.sh`

Security reminders:
- After rotating or moving secrets, delete local backups (e.g., `.env.bak`) to avoid accidental exposure.
- Use a secrets manager for production and CI. If you'd like, I can add sample scripts for Azure Key Vault or GitHub Actions to fetch secrets at runtime.