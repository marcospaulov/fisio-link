# ============================================================
# Módulo: Database (Supabase)
# Provisiona o projeto PostgreSQL no Supabase
# ============================================================

resource "random_password" "db_password" {
  # Gera senha segura caso nenhuma seja informada
  count   = var.db_password == "" ? 1 : 0
  length  = 32
  special = true
  # Caracteres especiais seguros para URLs de conexão
  override_special = "!#$%&*()-_=+[]{}|;:,.<>?"
}

locals {
  effective_db_password = var.db_password != "" ? var.db_password : random_password.db_password[0].result
}

resource "supabase_project" "fisiolink" {
  name              = var.project_name
  organization_id   = var.organization_id
  region            = var.region
  database_password = local.effective_db_password
}
