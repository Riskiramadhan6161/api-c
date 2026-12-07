import {
  IsBoolean,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreatePermissionDto {
  @IsString()
  @IsNotEmpty()
  action: string;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsOptional()
  @IsObject()
  conditions?: Record<string, any> | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

//ini punya riski ramadhan//