import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty } from 'class-validator';

export class AssignPermissionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  permissionId: number;
}
// ini punya riski ramadhan//