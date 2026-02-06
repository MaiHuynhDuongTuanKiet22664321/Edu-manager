import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StudentsService } from './students.service';
import { CreateStudentDto, UpdateStudentDto, AutoCreateStudentDto } from './dto';
import { JwtAuthGuard } from '../../common/guards';

@Controller('students')
@UseGuards(JwtAuthGuard)
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Get()
  findAll(
    @Query('classId') classId?: string,
    @Query('schoolId') schoolId?: string,
    @Query('search') search?: string,
    @Query('isActive') isActive?: boolean,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.studentsService.findAll({
      classId,
      schoolId,
      search,
      isActive,
      page,
      limit,
    });
  }

  @Get('by-class/:classId')
  findByClass(@Param('classId') classId: string) {
    return this.studentsService.findByClass(classId);
  }

  @Get('count/:classId')
  countByClass(@Param('classId') classId: string) {
    return this.studentsService.countByClass(classId);
  }

  @Post('generate-code/:classId')
  async generateStudentCode(@Param('classId') classId: string) {
    const studentCode = await this.studentsService.generateStudentCode(classId);
    return { studentCode };
  }

  @Post('auto-create')
  createWithAutoCode(@Body() createStudentDto: AutoCreateStudentDto) {
    return this.studentsService.createWithAutoCode(createStudentDto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.studentsService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.studentsService.remove(id);
  }
}
