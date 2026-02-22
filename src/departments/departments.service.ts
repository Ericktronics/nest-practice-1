import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Departments } from './entities/departments.entity';
import { CreateDepartmentDto } from './dto/create-departments.dto';
import { UpdateDepartmentDto } from './dto/update-departments.dto';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Departments)
    private readonly departmentRepository: Repository<Departments>,
  ) {}

  async findAll() {
    return this.departmentRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const department = await this.departmentRepository.findOne({
      where: { id },
    });
    if (!department) {
      throw new NotFoundException(`Department with id ${id} not found`);
    }
    return department;
  }

  async create(createDepartmentDto: CreateDepartmentDto) {
    const existing = await this.departmentRepository.findOne({
      where: { name: createDepartmentDto.name },
    });
    if (existing) {
      throw new ConflictException({
        statusCode: 409,
        message: `Department with name "${createDepartmentDto.name}" already exists`,
        error: 'Conflict',
      });
    }
    const department = this.departmentRepository.create(createDepartmentDto);
    return this.departmentRepository.save(department);
  }

  async update(id: number, updateDepartmentDto: UpdateDepartmentDto) {
    const department = await this.findOne(id);
    if (
      updateDepartmentDto.name &&
      updateDepartmentDto.name !== department.name
    ) {
      const existing = await this.departmentRepository.findOne({
        where: { name: updateDepartmentDto.name },
      });
      if (existing) {
        throw new ConflictException(
          `Department with name "${updateDepartmentDto.name}" already exists`,
        );
      }
    }
    Object.assign(department, updateDepartmentDto);
    return this.departmentRepository.save(department);
  }

  async remove(id: number) {
    const department = await this.findOne(id);
    try {
      await this.departmentRepository.remove(department);
      return { message: `Department with ID ${id} has been deleted` };
    } catch (err: unknown) {
      debugger;
      const msg = err && typeof err === 'object' && 'code' in err && err.code === '23001'
        ? 'Cannot delete department: one or more users are assigned to it'
        : 'Failed to delete department';
      throw new ConflictException({
        statusCode: 409,
        message: msg,
        error: 'Conflict',
      });
    }
  }
}
