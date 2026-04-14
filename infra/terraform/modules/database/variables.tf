variable "organization_id" {
  description = "ID da organização no Supabase"
  type        = string
}

variable "project_name" {
  description = "Nome do projeto Supabase"
  type        = string
}

variable "db_password" {
  description = "Senha do banco de dados. Deixe em branco para gerar automaticamente."
  type        = string
  sensitive   = true
  default     = ""
}

variable "region" {
  description = "Região de hospedagem do banco de dados Supabase"
  type        = string
  default     = "sa-east-1"
}
