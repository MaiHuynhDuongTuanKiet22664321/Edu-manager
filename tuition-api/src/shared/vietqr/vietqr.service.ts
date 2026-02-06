import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as QRCode from 'qrcode';
import axios from 'axios';

export interface VietQRData {
  bankId: string;
  accountNumber: string;
  accountName: string;
  amount: number;
  memo: string;
}

export interface BalanceTransaction {
  id: string;
  amount: number;
  description: string;
  transactionDate: string;
  type: 'IN' | 'OUT';
  balanceAfter: number;
  referenceNumber?: string;
}

export interface BalanceHistory {
  accountNumber: string;
  currentBalance: number;
  transactions: BalanceTransaction[];
  totalIn: number;
  totalOut: number;
  netChange: number;
  startDate: string;
  endDate: string;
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

  /**
   * Get balance history from VietQR API
   * Note: This requires VietQR API key and proper setup
   */
  async getBalanceHistory(
    startDate?: Date,
    endDate?: Date,
  ): Promise<BalanceHistory> {
    const logger = new Logger('VietQRService');
    
    try {
      const bankInfo = this.getDefaultBankInfo();
      const apiKey = this.configService.get<string>('VIETQR_API_KEY');
      
      if (!apiKey) {
        logger.warn('VietQR API key not configured, returning mock data');
        return this.getMockBalanceHistory(startDate, endDate);
      }

      // VietQR API endpoint for balance history
      const apiUrl = 'https://api.vietqr.io/v2/transaction/query';
      
      const requestBody = {
        bankId: bankInfo.bankId,
        accountNumber: bankInfo.accountNumber,
        startDate: startDate?.toISOString() || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: endDate?.toISOString() || new Date().toISOString(),
      };

      const headers = {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      };

      const response = await axios.post(apiUrl, requestBody, { headers });
      
      if (response.data && response.data.code === '00') {
        return this.formatBalanceHistory(response.data.data, bankInfo.accountNumber);
      } else {
        logger.error('VietQR API error:', response.data);
        return this.getMockBalanceHistory(startDate, endDate);
      }
    } catch (error) {
      logger.error('Error fetching balance history from VietQR:', error);
      return this.getMockBalanceHistory(startDate, endDate);
    }
  }

  /**
   * Get real-time balance from VietQR API
   */
  async getCurrentBalance(): Promise<number> {
    const logger = new Logger('VietQRService');
    
    try {
      const bankInfo = this.getDefaultBankInfo();
      const apiKey = this.configService.get<string>('VIETQR_API_KEY');
      
      logger.log(`VietQR API Key configured: ${apiKey ? 'YES' : 'NO'}`);
      logger.log(`Bank Info: ${JSON.stringify(bankInfo)}`);
      
      if (!apiKey) {
        logger.warn('VietQR API key not configured, returning mock balance');
        return 50000000; // 50 million VND mock balance
      }

      const apiUrl = 'https://api.vietqr.io/v2/account/query';
      
      const requestBody = {
        bankId: bankInfo.bankId,
        accountNumber: bankInfo.accountNumber,
      };

      const headers = {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      };

      logger.log(`Calling VietQR API: ${apiUrl}`);
      logger.log(`Request body: ${JSON.stringify(requestBody)}`);

      const response = await axios.post(apiUrl, requestBody, { headers });
      
      logger.log(`VietQR API response: ${JSON.stringify(response.data)}`);
      
      if (response.data && response.data.code === '00') {
        return response.data.data.balance;
      } else {
        logger.error('VietQR balance API error:', response.data);
        return 50000000;
      }
    } catch (error) {
      logger.error('Error fetching balance from VietQR:', error);
      return 50000000;
    }
  }

  /**
   * Format balance history from VietQR API response
   */
  private formatBalanceHistory(apiData: any, accountNumber: string): BalanceHistory {
    const transactions: BalanceTransaction[] = apiData.transactions.map((tx: any) => ({
      id: tx.transactionId || tx.id,
      amount: Math.abs(tx.amount),
      description: tx.description || tx.content,
      transactionDate: tx.transactionDate || tx.date,
      type: tx.amount >= 0 ? 'IN' : 'OUT',
      balanceAfter: tx.balanceAfter || tx.balance,
      referenceNumber: tx.referenceNumber || tx.refNo,
    }));

    const totalIn = transactions
      .filter(tx => tx.type === 'IN')
      .reduce((sum, tx) => sum + tx.amount, 0);
    
    const totalOut = transactions
      .filter(tx => tx.type === 'OUT')
      .reduce((sum, tx) => sum + tx.amount, 0);

    return {
      accountNumber,
      currentBalance: apiData.currentBalance || 0,
      transactions,
      totalIn,
      totalOut,
      netChange: totalIn - totalOut,
      startDate: apiData.startDate,
      endDate: apiData.endDate,
    };
  }

  /**
   * Generate mock balance history for demo purposes
   */
  private getMockBalanceHistory(startDate?: Date, endDate?: Date): BalanceHistory {
    const now = new Date();
    const start = startDate || new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate || now;
    
    const transactions: BalanceTransaction[] = [];
    let currentBalance = 50000000; // Start with 50M VND
    
    // Generate mock transactions
    for (let i = 0; i < 20; i++) {
      const transactionDate = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
      const isIn = Math.random() > 0.3; // 70% chance of incoming
      const amount = Math.floor(Math.random() * 5000000) + 100000; // 100K - 5M VND
      
      if (isIn) {
        currentBalance += amount;
      } else {
        currentBalance -= amount;
      }
      
      transactions.push({
        id: `TXN${String(i + 1).padStart(6, '0')}`,
        amount,
        description: isIn ? 
          `Hoc phi ${['Thang 1', 'Thang 2', 'Thang 3', 'Thang 4', 'Thang 5'][Math.floor(Math.random() * 5)]}` : 
          `Rut tien ATM`,
        transactionDate: transactionDate.toISOString(),
        type: isIn ? 'IN' : 'OUT',
        balanceAfter: currentBalance,
        referenceNumber: `REF${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`,
      });
    }
    
    // Sort by date (newest first)
    transactions.sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());
    
    const totalIn = transactions
      .filter(tx => tx.type === 'IN')
      .reduce((sum, tx) => sum + tx.amount, 0);
    
    const totalOut = transactions
      .filter(tx => tx.type === 'OUT')
      .reduce((sum, tx) => sum + tx.amount, 0);

    return {
      accountNumber: this.getDefaultBankInfo().accountNumber,
      currentBalance,
      transactions,
      totalIn,
      totalOut,
      netChange: totalIn - totalOut,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    };
  }
}
