"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TuitionFeesModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const tuition_fees_controller_1 = require("./tuition-fees.controller");
const tuition_fees_service_1 = require("./tuition-fees.service");
const tuition_fee_schema_1 = require("./schemas/tuition-fee.schema");
const student_schema_1 = require("../students/schemas/student.schema");
const class_schema_1 = require("../classes/schemas/class.schema");
let TuitionFeesModule = class TuitionFeesModule {
};
exports.TuitionFeesModule = TuitionFeesModule;
exports.TuitionFeesModule = TuitionFeesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: tuition_fee_schema_1.TuitionFee.name, schema: tuition_fee_schema_1.TuitionFeeSchema },
                { name: student_schema_1.Student.name, schema: student_schema_1.StudentSchema },
                { name: class_schema_1.Class.name, schema: class_schema_1.ClassSchema },
            ]),
        ],
        controllers: [tuition_fees_controller_1.TuitionFeesController],
        providers: [tuition_fees_service_1.TuitionFeesService],
        exports: [tuition_fees_service_1.TuitionFeesService],
    })
], TuitionFeesModule);
//# sourceMappingURL=tuition-fees.module.js.map