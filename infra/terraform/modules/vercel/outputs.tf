output "backend_project_id" {
  description = "ID do projeto backend no Vercel"
  value       = vercel_project.backend.id
}

output "frontend_project_id" {
  description = "ID do projeto frontend no Vercel"
  value       = vercel_project.frontend.id
}

output "backend_url" {
  description = "URL de produção do backend"
  value       = "https://${vercel_project.backend.name}.vercel.app"
}

output "frontend_url" {
  description = "URL de produção do frontend"
  value       = "https://${vercel_project.frontend.name}.vercel.app"
}
