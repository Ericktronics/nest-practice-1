import { Type } from 'class-transformer';
import { IsEmail, IsInt, IsString, MaxLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MaxLength(100)
  firstName: string;

  @IsString()
  @MaxLength(100)
  lastName: string;

  @IsEmail()
  @MaxLength(255)
  email: string;

  @Type(() => Number)
  @IsInt()
  departmentId: number;
}
