import { AuthService } from './auth.service';
import { LoginDto } from './dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: import("mongoose").Types.ObjectId;
            username: string;
            name: string;
        };
    }>;
    getProfile(req: any): Promise<{
        id: import("mongoose").Types.ObjectId;
        username: string;
        name: string;
    }>;
}
