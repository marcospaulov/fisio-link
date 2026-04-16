import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('professionals')
export class ProfessionalsController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findProfessionals(
    @Query('especialidade') especialidade?: string,
    @Query('cep') cep?: string,
    @Query('distancia') distancia?: string,
    @Query('precoMax') precoMax?: string,
    @Query('ordenar') ordenar?: 'relevance' | 'price' | 'rating',
  ) {
    return await this.usersService.findProfessionals({
      especialidade: especialidade ?? null,
      cep: cep ?? null,
      distancia: distancia ?? null,
      precoMax: precoMax ? Number(precoMax) : null,
      ordenar: ordenar ?? null,
    });
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number) {
    return await this.usersService.findProfessionalById(id);
  }
}
