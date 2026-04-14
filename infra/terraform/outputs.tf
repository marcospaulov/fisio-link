# ============================================================
# Outputs Globais
# ============================================================

output "backend_url" {
  description = "URL de produção do backend no Vercel"
  value       = module.vercel.backend_url
}

output "frontend_url" {
  description = "URL de produção do frontend no Vercel"
  value       = module.vercel.frontend_url
}

output "database_host" {
  description = "Host do banco de dados Supabase"
  value       = module.database.database_host
  sensitive   = false
}

output "database_url" {
  description = "Connection string completa do banco de dados (sensível)"
  value       = module.database.database_url
  sensitive   = true
}

output "supabase_project_ref" {
  description = "Referência do projeto Supabase (usado na CLI supabase)"
  value       = module.database.project_ref
}

output "supabase_api_url" {
  description = "URL da API REST do Supabase"
  value       = module.database.api_url
}
