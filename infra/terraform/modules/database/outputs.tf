output "project_ref" {
  description = "Referência única do projeto Supabase (ex: abcdefghijkl)"
  value       = supabase_project.fisiolink.id
}

output "database_host" {
  description = "Host do banco PostgreSQL no Supabase"
  value       = "db.${supabase_project.fisiolink.id}.supabase.co"
}

output "database_url" {
  description = "Connection string completa para o banco de dados"
  value       = "postgresql://postgres:${local.effective_db_password}@db.${supabase_project.fisiolink.id}.supabase.co:5432/postgres?schema=public"
  sensitive   = true
}

output "api_url" {
  description = "URL da API REST do Supabase"
  value       = "https://${supabase_project.fisiolink.id}.supabase.co"
}
