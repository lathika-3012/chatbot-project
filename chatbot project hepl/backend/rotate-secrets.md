# Rotate and Configure Secrets (MongoDB / LLM key)

Recommended steps to rotate and apply new credentials safely:

1. Rotate the MongoDB user or password in your DB provider (e.g., Atlas):
   - Create a new DB user with a strong password or rotate the existing user's password.
   - Test the new credentials in a secure environment (do not commit them to git).

2. Update local dev environment (one of these, do NOT commit secrets):
   - Create `backend/.env.local` from `backend/.env.local.example` and paste the new values.
   - OR set environment variables in your shell for testing:
     - PowerShell (temporary):
       $env:MONGO_URI = "<new-mongo-uri>"; $env:LLM_API_KEY = "<new-llm-key>"; cd backend; npm run dev
     - Bash (temporary):
       export MONGO_URI="<new-mongo-uri>"; export LLM_API_KEY="<new-llm-key>"; cd backend; npm run dev

3. Start backend using the helper script (recommended):
   - PowerShell: `.\backend\load-env.ps1`
   - Bash: `./backend/load-env.sh`

4. Verify the app works and then securely delete any plaintext backups (like `.env.bak`):
   - Remove local backups: `rm backend/.env.bak` (or move to a secure vault); ensure `.env.bak` is listed in `.gitignore`.

5. For production, use a secret manager (Azure Key Vault, AWS Secrets Manager, GCP Secret Manager) and configure your deployment to fetch secrets at runtime.

If you'd like, I can help generate the exact rotation steps for your DB provider (e.g., MongoDB Atlas) and update deployment configs to use a secrets manager.