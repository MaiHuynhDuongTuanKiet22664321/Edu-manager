import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as QRCode from 'qrcode';

export interface VietQRData {
  bankId: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  memo: string;
}

@Injectable()
export class VietQRService {
  constructor(private configService: ConfigService) {}

  /**
   * Generate VietQR URL using the standard format
   * Reference: https://www.vietqr.io/danh-sach-api/link-tao-ma-nhanh
   */
  generateQRUrl(data: VietQRData): string {
    const { bankId, accountNumber, accountName, amount, memo } = data;

    // VietQR Quick-link format
    const baseUrl = 'https://img.vietqr.io/image';
    const template = 'compact2'; // compact, compact2, qr_only, print

    // Encode memo to handle special characters
    const encodedMemo = encodeURIComponent(memo);
    const normalizedAccountName = this.removeAccents(accountName);
    const encodedAccountName = encodeURIComponent(normalizedAccountName);

    return `${baseUrl}/${bankId}-${accountNumber}-${template}.png?amount=${amount}&addInfo=${encodedMemo}&accountName=${encodedAccountName}`;
  }

  /**
   * Generate QR code as base64 data URL
   */
  async generateQRBase64(data: VietQRData): Promise<string> {
    const qrUrl = this.generateQRUrl(data);
    return qrUrl; // Return the VietQR URL directly (it's already an image)
  }

  /**
   * Generate QR code as local image using qrcode library
   * This is a fallback if VietQR service is unavailable
   */
  async generateLocalQR(data: VietQRData): Promise<string> {
    // EMV QR Code standard for VietQR
    // Reference: https://www.emvco.com/emv-technologies/qrcodes/
    const emvData = this.generateEMVData(data);
    return QRCode.toDataURL(emvData, {
      errorCorrectionLevel: 'M',
      width: 300,
      margin: 2,
    });
  }

  /**
   * Generate EMV QR Code data string
   */
  private generateEMVData(data: VietQRData): string {
    // Simplified EMV format for bank transfer
    const parts = [
      '000201', // Payload Format Indicator
      '010212', // Point of Initiation Method (Dynamic)
      this.buildMerchantAccountInfo(data),
      '5303704', // Transaction Currency (VND = 704)
      `54${String(data.amount).length.toString().padStart(2, '0')}${data.amount}`, // Amount
      '5802VN', // Country Code
      `59${data.accountName.length.toString().padStart(2, '0')}${data.accountName}`, // Merchant Name
      '6008HANOI', // Merchant City (can be adjusted)
      `62${(data.memo.length + 4).toString().padStart(2, '0')}08${data.memo.length.toString().padStart(2, '0')}${data.memo}`, // Additional Data
    ];

    const dataWithoutCRC = parts.join('') + '6304';
    const crc = this.calculateCRC16(dataWithoutCRC);
    return dataWithoutCRC + crc;
  }

  private buildMerchantAccountInfo(data: VietQRData): string {
    // NAPAS/VietQR specific format
    const guid = '0010A000000727';
    const bankBin = this.getBankBIN(data.bankId);
    const accountInfo = `01${bankBin.length.toString().padStart(2, '0')}${bankBin}02${data.accountNumber.length.toString().padStart(2, '0')}${data.accountNumber}`;
    const content = guid + accountInfo;
    return `38${content.length.toString().padStart(2, '0')}${content}`;
  }

  /**
   * Get bank BIN from bank ID
   * This is a simplified mapping - in production, use a complete list
   */
  private getBankBIN(bankId: string): string {
    const bankBINs: Record<string, string> = {
      VCB: '970436',      // Vietcombank
      TCB: '970407',      // Techcombank
      ACB: '970416',      // ACB
      VPB: '970432',      // VPBank
      MB: '970422',       // MB Bank
      TPB: '970423',      // TPBank
      STB: '970403',      // Sacombank
      VIB: '970441',      // VIB
      BIDV: '970418',     // BIDV
      CTG: '970415',      // VietinBank
      SHB: '970443',      // SHB
      OCB: '970448',      // OCB
      MSB: '970426',      // MSB
      EIB: '970431',      // Eximbank
      BAB: '970409',      // Bac A Bank
      VIETABANK: '970433',// VietA Bank
      NAB: '970428',      // NamA Bank
      SCB: '970429',      // SCB
      HDB: '970437',      // HDBank
      SHBVN: '970424',    // Shinhan VN
    };
    return bankBINs[bankId.toUpperCase()] || '970436'; // Default to VCB
  }

  /**
   * Remove Vietnamese accents from string
   */
  private removeAccents(str: string): string {
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D');
  }

  /**
   * Calculate CRC16-CCITT checksum
   */
  private calculateCRC16(str: string): string {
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

  /**
   * Get default bank info from config
   */
  getDefaultBankInfo(): Omit<VietQRData, 'amount' | 'memo'> {
    return {
      bankId: this.configService.get<string>('BANK_ID') || 'VCB',
      accountNumber: this.configService.get<string>('BANK_ACCOUNT') || '',
      accountName: this.configService.get<string>('BANK_ACCOUNT_NAME') || '',
    };
  }
}
