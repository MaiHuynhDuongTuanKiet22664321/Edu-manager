"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const auth_module_1 = require("./modules/auth/auth.module");
const schools_module_1 = require("./modules/schools/schools.module");
const classes_module_1 = require("./modules/classes/classes.module");
const students_module_1 = require("./modules/students/students.module");
const tuition_fees_module_1 = require("./modules/tuition-fees/tuition-fees.module");
const payments_module_1 = require("./modules/payments/payments.module");
const pdf_module_1 = require("./modules/pdf/pdf.module");
const vietqr_1 = require("./shared/vietqr");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
            }),
            mongoose_1.MongooseModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    uri: configService.get('MONGODB_URI'),
                }),
                inject: [config_1.ConfigService],
            }),
            vietqr_1.VietQRModule,
            auth_module_1.AuthModule,
            schools_module_1.SchoolsModule,
            classes_module_1.ClassesModule,
            students_module_1.StudentsModule,
            tuition_fees_module_1.TuitionFeesModule,
            payments_module_1.PaymentsModule,
            pdf_module_1.PdfModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map