variable "project_name" {
  description = "Nome base do projeto (prefixo dos projetos Vercel)"
  type        = string
}

variable "team_id" {
  description = "ID do time no Vercel. Null para conta pessoal."
  type        = string
  default     = null
}

variable "environment" {
  description = "Ambiente Vercel alvo (production | preview | development)"
  type        = string
  default     = "production"
}

variable "github_repo" {
  description = "Repositório GitHub no formato 'owner/repo' (ex: bhenriq9/fisiolink)"
  type        = string
  default     = "bhenriq9/fisiolink"
}

variable "database_url" {
  description = "Connection string do banco de dados PostgreSQL"
  type        = string
  sensitive   = true
}

variable "clerk_publishable_key" {
  description = "Chave pública do Clerk (NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)"
  type        = string
  sensitive   = true
}

variable "clerk_secret_key" {
  description = "Chave secreta do Clerk (CLERK_SECRET_KEY)"
  type        = string
  sensitive   = true
}

variable "frontend_url" {
  description = "URL de produção do frontend. Deixe vazio para usar URL gerada pelo Vercel."
  type        = string
  default     = ""
}

variable "backend_url" {
  description = "URL de produção do backend. Deixe vazio para usar URL gerada pelo Vercel."
  type        = string
  default     = ""
}
