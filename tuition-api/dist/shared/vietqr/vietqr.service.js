"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VietQRService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const QRCode = __importStar(require("qrcode"));
let VietQRService = class VietQRService {
    configService;
    constructor(configService) {
        this.configService = configService;
    }
    generateQRUrl(data) {
        const { bankId, accountNumber, accountName, amount, memo } = data;
        const baseUrl = 'https://img.vietqr.io/image';
        const template = 'compact2';
        const encodedMemo = encodeURIComponent(memo);
        const normalizedAccountName = this.removeAccents(accountName);
        const encodedAccountName = encodeURIComponent(normalizedAccountName);
        return `${baseUrl}/${bankId}-${accountNumber}-${template}.png?amount=${amount}&addInfo=${encodedMemo}&accountName=${encodedAccountName}`;
    }
    async generateQRBase64(data) {
        const qrUrl = this.generateQRUrl(data);
        return qrUrl;
    }
    async generateLocalQR(data) {
        const emvData = this.generateEMVData(data);
        return QRCode.toDataURL(emvData, {
            errorCorrectionLevel: 'M',
            width: 300,
            margin: 2,
        });
    }
    generateEMVData(data) {
        const parts = [
            '000201',
            '010212',
            this.buildMerchantAccountInfo(data),
            '5303704',
            `54${String(data.amount).length.toString().padStart(2, '0')}${data.amount}`,
            '5802VN',
            `59${data.accountName.length.toString().padStart(2, '0')}${data.accountName}`,
            '6008HANOI',
            `62${(data.memo.length + 4).toString().padStart(2, '0')}08${data.memo.length.toString().padStart(2, '0')}${data.memo}`,
        ];
        const dataWithoutCRC = parts.join('') + '6304';
        const crc = this.calculateCRC16(dataWithoutCRC);
        return dataWithoutCRC + crc;
    }
    buildMerchantAccountInfo(data) {
        const guid = '0010A000000727';
        const bankBin = this.getBankBIN(data.bankId);
        const accountInfo = `01${bankBin.length.toString().padStart(2, '0')}${bankBin}02${data.accountNumber.length.toString().padStart(2, '0')}${data.accountNumber}`;
        const content = guid + accountInfo;
        return `38${content.length.toString().padStart(2, '0')}${content}`;
    }
    getBankBIN(bankId) {
        const bankBINs = {
            VCB: '970436',
            TCB: '970407',
            ACB: '970416',
            VPB: '970432',
            MB: '970422',
            TPB: '970423',
            STB: '970403',
            VIB: '970441',
            BIDV: '970418',
            CTG: '970415',
            SHB: '970443',
            OCB: '970448',
            MSB: '970426',
            EIB: '970431',
            BAB: '970409',
            VIETABANK: '970433',
            NAB: '970428',
            SCB: '970429',
            HDB: '970437',
            SHBVN: '970424',
        };
        return bankBINs[bankId.toUpperCase()] || '970436';
    }
    removeAccents(str) {
        return str
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D');
    }
    calculateCRC16(str) {
        let crc = 0xffff;
        const polynomial = 0x1021;
        for (let i = 0; i < str.length; i++) {
            const byte = str.charCodeAt(i);
            for (let bit = 0; bit < 8; bit++) {
                const bool = ((byte >> (7 - bit)) & 1) === 1;
                const c15 = ((crc >> 15) & 1) === 1;
                crc <<= 1;
                if (c15 !== bool) {
                    crc ^= polynomial;
                }
            }
        }
        crc &= 0xffff;
        return crc.toString(16).toUpperCase().padStart(4, '0');
    }
    getDefaultBankInfo() {
        return {
            bankId: this.configService.get('BANK_ID') || 'VCB',
            accountNumber: this.configService.get('BANK_ACCOUNT') || '',
            accountName: this.configService.get('BANK_ACCOUNT_NAME') || '',
        };
    }
};
exports.VietQRService = VietQRService;
exports.VietQRService = VietQRService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], VietQRService);
//# sourceMappingURL=vietqr.service.js.map