import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DepartmentController } from './departments.controller';
import { DepartmentService } from './departments.service';
import { Departments } from './entities/departments.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Departments])],
  providers: [DepartmentService],
  controllers: [DepartmentController],
  exports: [TypeOrmModule],
})
export class DepartmentModule {}
