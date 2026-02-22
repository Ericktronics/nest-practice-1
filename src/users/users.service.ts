import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Departments } from '../departments/entities/departments.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Departments)
    private readonly departmentRepository: Repository<Departments>,
  ) {}

  async findAll() {
    return this.userRepository.find({
      relations: ['department'],
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['department'],
    });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  }

  async create(createUserDto: CreateUserDto) {
    const existingEmail = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });
    if (existingEmail) {
      throw new ConflictException({
        statusCode: 409,
        message: `User with email "${createUserDto.email}" already exists`,
        error: 'Conflict',
      });
    }
    const department = await this.departmentRepository.findOne({
      where: { id: createUserDto.departmentId },
    });
    if (!department) {
      throw new NotFoundException(
        `Department with id ${createUserDto.departmentId} not found`,
      );
    }
    const user = this.userRepository.create(createUserDto);
    return this.userRepository.save(user);
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);
    if (
      updateUserDto.email &&
      updateUserDto.email.toLowerCase() !== user.email.toLowerCase()
    ) {
      const existingEmail = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });
      if (existingEmail) {
        throw new ConflictException({
          statusCode: 409,
          message: `User with email "${updateUserDto.email}" already exists`,
          error: 'Conflict',
        });
      }
    }
    if (updateUserDto.departmentId && updateUserDto.departmentId !== user.departmentId) {
      const department = await this.departmentRepository.findOne({
        where: { id: updateUserDto.departmentId },
      });
      if (!department) {
        throw new NotFoundException(
          `Department with id ${updateUserDto.departmentId} not found`,
        );
      }
    }
    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
    return { message: `User with ID ${id} has been deleted` };
  }
}
