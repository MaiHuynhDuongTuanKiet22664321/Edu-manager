import {
  Injectable,
  UnauthorizedException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Admin, AdminDocument } from './schemas/admin.schema';
import { LoginDto } from './dto';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async onModuleInit() {
    await this.seedAdmin();
  }

  private async seedAdmin() {
    const existingAdmin = await this.adminModel.findOne().exec();
    if (!existingAdmin) {
      const username = this.configService.get<string>('ADMIN_USERNAME');
      const password = this.configService.get<string>('ADMIN_PASSWORD');

      if (username && password) {
        const passwordHash = await bcrypt.hash(password, 10);
        await this.adminModel.create({
          username,
          passwordHash,
          name: 'Administrator',
        });
        console.log(`✅ Admin user created: ${username}`);
      }
    }
  }

  async login(loginDto: LoginDto) {
    const { username, password } = loginDto;

    const admin = await this.adminModel.findOne({ username }).exec();
    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!admin.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }

    const payload = { sub: admin._id.toString(), username: admin.username };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: admin._id,
        username: admin.username,
        name: admin.name,
      },
    };
  }

  async getProfile(userId: string) {
    const admin = await this.adminModel.findById(userId).exec();
    if (!admin) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: admin._id,
      username: admin.username,
      name: admin.name,
    };
  }

  async validateUser(userId: string): Promise<Admin | null> {
    return this.adminModel.findById(userId).exec();
  }
}
