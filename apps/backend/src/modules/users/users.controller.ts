import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { UsersService } from './users.service';
import type { EnderecoData } from './users.service';

type UpdateFisioterapeutaDto = {
  crefito: string;
  especialidade?: string;
  valorAtendimento?: number;
  raioAtendimento?: number;
};

type UpdatePacienteDto = {
  cpf?: string;
  convenio?: string;
  descricao?: string;
};

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('profile/fisioterapeuta')
  @UseGuards(AuthGuard)
  async updateFisioterapeuta(
    @Request() req: { user: { clerkId: string } },
    @Body() body: UpdateFisioterapeutaDto,
  ) {
    return await this.usersService.updateFisioterapeutaDetail(
      req.user.clerkId,
      body,
    );
  }

  @Patch('profile/paciente')
  @UseGuards(AuthGuard)
  async updatePaciente(
    @Request() req: { user: { clerkId: string } },
    @Body() body: UpdatePacienteDto,
  ) {
    return await this.usersService.updatePacienteDetail(req.user.clerkId, body);
  }

  @Patch('profile/endereco')
  @UseGuards(AuthGuard)
  async updateEndereco(
    @Request() req: { user: { clerkId: string } },
    @Body() body: EnderecoData,
  ) {
    return await this.usersService.updateEndereco(req.user.clerkId, body);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  async getMe(@Request() req: { user: { clerkId: string } }) {
    return await this.usersService.getProfile(req.user.clerkId);
  }
}
