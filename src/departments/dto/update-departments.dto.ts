import { PartialType } from '@nestjs/mapped-types';
import { CreateDepartmentDto } from './create-departments.dto';

export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto) {}
