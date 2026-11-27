import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../../common/enums/role.enum';

export class SupabaseSessionDto {
  @ApiProperty({ description: 'Supabase Auth access_token JWT' })
  @IsString()
  @IsNotEmpty({ message: 'Supabase access token is required' })
  accessToken: string;

  @ApiProperty({ example: 'TEACHER', enum: Role, required: false })
  @IsOptional()
  @IsIn([Role.TEACHER, Role.STUDENT], { message: 'Role must be either TEACHER or STUDENT' })
  expectedRole?: Role;

  @ApiProperty({ example: 'Ada Lovelace', required: false })
  @IsOptional()
  @IsString()
  fallbackName?: string;
}
