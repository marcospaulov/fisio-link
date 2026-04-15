terraform {
  required_version = ">= 1.6.0"

  required_providers {
    vercel = {
      source  = "vercel/vercel"
      version = "~> 2.0"
    }
    supabase = {
      source  = "supabase/supabase"
      version = "~> 1.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # Estado remoto via Terraform Cloud (recomendado para CI/CD)
  # Descomente e configure ao usar Terraform Cloud:
  # backend "remote" {
  #   organization = "sua-org"
  #   workspaces {
  #     name = "fisiolink-production"
  #   }
  # }
}
