provider "vercel" {
  api_token = var.vercel_api_token
  team      = var.vercel_team_id != "" ? var.vercel_team_id : null
}

provider "supabase" {
  access_token = var.supabase_access_token
}

# ============================================================
# Módulo: Banco de Dados (Supabase)
# ============================================================
module "database" {
  source = "./modules/database"

  organization_id = var.supabase_organization_id
  project_name    = var.project_name
  db_password     = var.supabase_db_password
  region          = var.supabase_region
}

# ============================================================
# Módulo: Projetos Vercel
# ============================================================
module "vercel" {
  source = "./modules/vercel"

  project_name          = var.project_name
  team_id               = var.vercel_team_id != "" ? var.vercel_team_id : null
  environment           = var.environment
  database_url          = module.database.database_url
  clerk_publishable_key = var.clerk_publishable_key
  clerk_secret_key      = var.clerk_secret_key
  frontend_url          = var.frontend_url
  backend_url           = var.backend_url
}
