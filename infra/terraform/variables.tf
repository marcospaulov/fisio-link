# ============================================================
# Variáveis Globais
# ============================================================

# --- Vercel ---
variable "vercel_api_token" {
  description = "Token de API do Vercel (gerado em vercel.com/account/tokens)"
  type        = string
  sensitive   = true
}

variable "vercel_team_id" {
  description = "ID do time/organização no Vercel (Team ID)"
  type        = string
  # Pode ser deixado vazio se usar conta pessoal
  default     = ""
}

# --- Supabase ---
variable "supabase_access_token" {
  description = "Token de acesso ao Supabase (gerado em app.supabase.com/account/tokens)"
  type        = string
  sensitive   = true
}

variable "supabase_organization_id" {
  description = "ID da organização no Supabase"
  type        = string
}

variable "supabase_db_password" {
  description = "Senha do banco de dados Supabase. Se não informada, uma senha aleatória será gerada."
  type        = string
  sensitive   = true
  default     = ""
}

variable "supabase_region" {
  description = "Região de hospedagem do banco de dados Supabase"
  type        = string
  default     = "sa-east-1" # São Paulo
}

# --- Aplicação ---
variable "project_name" {
  description = "Nome base do projeto (usado como prefixo nos recursos)"
  type        = string
  default     = "fisiolink"
}

variable "environment" {
  description = "Ambiente alvo (production | preview)"
  type        = string
  default     = "production"
}

# --- Auth (Clerk) ---
variable "clerk_publishable_key" {
  description = "Chave pública do Clerk para o frontend"
  type        = string
  sensitive   = true
}

variable "clerk_secret_key" {
  description = "Chave secreta do Clerk para o backend"
  type        = string
  sensitive   = true
}

# --- URLs ---
variable "frontend_url" {
  description = "URL de produção do frontend (ex: https://fisiolink.vercel.app)"
  type        = string
  default     = ""
}

variable "backend_url" {
  description = "URL de produção do backend (ex: https://fisiolink-backend.vercel.app)"
  type        = string
  default     = ""
}
