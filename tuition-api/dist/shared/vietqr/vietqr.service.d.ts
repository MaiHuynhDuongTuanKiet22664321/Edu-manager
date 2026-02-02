import { ConfigService } from '@nestjs/config';
export interface VietQRData {
    bankId: string;
    accountNumber: string;
    accountName: string;
    amount: number;
    memo: string;
}
export declare class VietQRService {
    private configService;
    constructor(configService: ConfigService);
    generateQRUrl(data: VietQRData): string;
    generateQRBase64(data: VietQRData): Promise<string>;
    generateLocalQR(data: VietQRData): Promise<string>;
    private generateEMVData;
    private buildMerchantAccountInfo;
    private getBankBIN;
    private removeAccents;
    private calculateCRC16;
    getDefaultBankInfo(): Omit<VietQRData, 'amount' | 'memo'>;
}
