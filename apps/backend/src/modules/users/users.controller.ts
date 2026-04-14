import { Controller, Patch, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { UsersService } from './users.service';
import type { EnderecoData } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('profile/fisioterapeuta')
  @UseGuards(AuthGuard)
  async updateFisioterapeuta(
    @Request() req: { user: { clerkId: string } },
    @Body() body: any,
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
    @Body() body: any,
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
}
