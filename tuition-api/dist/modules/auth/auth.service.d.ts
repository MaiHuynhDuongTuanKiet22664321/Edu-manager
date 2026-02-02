import { OnModuleInit } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { Admin, AdminDocument } from './schemas/admin.schema';
import { LoginDto } from './dto';
export declare class AuthService implements OnModuleInit {
    private adminModel;
    private jwtService;
    private configService;
    constructor(adminModel: Model<AdminDocument>, jwtService: JwtService, configService: ConfigService);
    onModuleInit(): Promise<void>;
    private seedAdmin;
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: import("mongoose").Types.ObjectId;
            username: string;
            name: string;
        };
    }>;
    getProfile(userId: string): Promise<{
        id: import("mongoose").Types.ObjectId;
        username: string;
        name: string;
    }>;
    validateUser(userId: string): Promise<Admin | null>;
}
