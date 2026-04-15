# ============================================================
# Módulo: Vercel
# Provisiona os projetos backend e frontend no Vercel
# com suas respectivas variáveis de ambiente
# ============================================================

# --- Projeto Backend (NestJS) ---
resource "vercel_project" "backend" {
  name      = "${var.project_name}-backend"
  team_id   = var.team_id
  framework = "nextjs" # Vercel usa nextjs framework mesmo para NestJS serverless

  git_repository = {
    type = "github"
    repo = var.github_repo
  }

  root_directory        = "apps/backend"
  install_command       = "npm ci"
  build_command         = "npm run build -w backend"
  output_directory      = "apps/backend/dist"
  serverless_function_region = "gru1" # São Paulo
}

# --- Projeto Frontend (Next.js) ---
resource "vercel_project" "frontend" {
  name      = "${var.project_name}-frontend"
  team_id   = var.team_id
  framework = "nextjs"

  git_repository = {
    type = "github"
    repo = var.github_repo
  }

  root_directory  = "apps/frontend"
  install_command = "npm ci"
  build_command   = "npm run build -w frontend"
  serverless_function_region = "gru1" # São Paulo
}

# ============================================================
# Variáveis de Ambiente — Backend
# ============================================================

resource "vercel_project_environment_variable" "backend_database_url" {
  project_id = vercel_project.backend.id
  team_id    = var.team_id
  key        = "DATABASE_URL"
  value      = var.database_url
  target     = [var.environment]
  sensitive  = true
}

resource "vercel_project_environment_variable" "backend_clerk_secret" {
  project_id = vercel_project.backend.id
  team_id    = var.team_id
  key        = "CLERK_SECRET_KEY"
  value      = var.clerk_secret_key
  target     = [var.environment]
  sensitive  = true
}

resource "vercel_project_environment_variable" "backend_frontend_url" {
  project_id = vercel_project.backend.id
  team_id    = var.team_id
  key        = "FRONTEND_URL"
  value      = var.frontend_url != "" ? var.frontend_url : "https://${vercel_project.frontend.id}.vercel.app"
  target     = [var.environment]
}

resource "vercel_project_environment_variable" "backend_node_env" {
  project_id = vercel_project.backend.id
  team_id    = var.team_id
  key        = "NODE_ENV"
  value      = "production"
  target     = [var.environment]
}

# ============================================================
# Variáveis de Ambiente — Frontend
# ============================================================

resource "vercel_project_environment_variable" "frontend_clerk_publishable" {
  project_id = vercel_project.frontend.id
  team_id    = var.team_id
  key        = "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY"
  value      = var.clerk_publishable_key
  target     = [var.environment]
}

resource "vercel_project_environment_variable" "frontend_api_url" {
  project_id = vercel_project.frontend.id
  team_id    = var.team_id
  key        = "NEXT_PUBLIC_API_URL"
  value      = var.backend_url != "" ? var.backend_url : "https://${vercel_project.backend.id}.vercel.app"
  target     = [var.environment]
}

resource "vercel_project_environment_variable" "frontend_use_mock" {
  project_id = vercel_project.frontend.id
  team_id    = var.team_id
  key        = "NEXT_PUBLIC_USE_MOCK"
  value      = "false"
  target     = [var.environment]
}
