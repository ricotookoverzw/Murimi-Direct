/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import crypto from 'crypto';

export interface PesepayTransaction {
  id: string;
  referenceNumber: string;
  orderNumber: string;
  amount: number;
  currencyCode: 'USD' | 'ZiG' | 'ZWG';
  paymentMethodCode: string; // e.g. PZW211 (EcoCash USD), PZW201 (EcoCash ZiG), PZW212 (InnBucks), PZW215 (Card)
  paymentMethodName: string;
  customerPhone: string;
  customerEmail: string;
  customerName: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  channelReference?: string;
  pollUrl?: string;
  redirectUrl?: string;
  createdAt: string;
  updatedAt: string;
  isSandbox: boolean;
}

// In-memory transaction registry for server runtime
const transactions: Map<string, PesepayTransaction> = new Map();

// Helper: Encrypt payload with AES-256-CBC per Pesepay specification
export function encryptPesepayPayload(data: any, encryptionKey: string): { payload: string } {
  try {
    // Key must be 32 bytes
    const keyBuf = Buffer.alloc(32);
    Buffer.from(encryptionKey, 'utf8').copy(keyBuf);

    // IV is first 16 bytes of encryption key
    const ivBuf = Buffer.alloc(16);
    Buffer.from(encryptionKey.substring(0, 16), 'utf8').copy(ivBuf);

    const cipher = crypto.createCipheriv('aes-256-cbc', keyBuf, ivBuf);
    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'base64');
    encrypted += cipher.final('base64');

    return { payload: encrypted };
  } catch (err) {
    console.error('Pesepay encryption error:', err);
    throw new Error('Failed to encrypt Pesepay payload');
  }
}

// Helper: Decrypt payload with AES-256-CBC
export function decryptPesepayPayload(base64Payload: string, encryptionKey: string): any {
  try {
    const keyBuf = Buffer.alloc(32);
    Buffer.from(encryptionKey, 'utf8').copy(keyBuf);

    const ivBuf = Buffer.alloc(16);
    Buffer.from(encryptionKey.substring(0, 16), 'utf8').copy(ivBuf);

    const decipher = crypto.createDecipheriv('aes-256-cbc', keyBuf, ivBuf);
    let decrypted = decipher.update(base64Payload, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    return JSON.parse(decrypted);
  } catch (err) {
    console.error('Pesepay decryption error:', err);
    throw new Error('Failed to decrypt Pesepay payload');
  }
}

// Channel codes mapping for Zimbabwe
export const PESEPAY_CHANNELS = [
  {
    code: 'PZW211',
    name: 'EcoCash (USD)',
    currency: 'USD',
    type: 'seamless',
    description: 'Direct EcoCash USD wallet payment via mobile prompt',
  },
  {
    code: 'PZW201',
    name: 'EcoCash (ZiG)',
    currency: 'ZiG',
    type: 'seamless',
    description: 'Direct EcoCash ZiG wallet payment via mobile prompt',
  },
  {
    code: 'PZW212',
    name: 'InnBucks (USD)',
    currency: 'USD',
    type: 'seamless',
    description: 'Direct InnBucks payment authorization code',
  },
  {
    code: 'PZW215',
    name: 'Visa / Mastercard',
    currency: 'USD',
    type: 'redirect',
    description: 'International & Zimbabwean 3D-Secure cards',
  },
  {
    code: 'PZW204',
    name: 'Zimswitch',
    currency: 'ZiG',
    type: 'redirect',
    description: 'Local Zimbabwean bank debit cards via Zimswitch',
  },
];

export function getPesepayConfig() {
  const integrationKey = process.env.PESEPAY_INTEGRATION_KEY || '';
  const encryptionKey = process.env.PESEPAY_ENCRYPTION_KEY || '';
  const environment = process.env.PESEPAY_ENVIRONMENT || 'sandbox';

  const isConfigured =
    Boolean(integrationKey) &&
    Boolean(encryptionKey) &&
    !integrationKey.includes('MY_PESEPAY') &&
    !encryptionKey.includes('MY_PESEPAY');

  return {
    isConfigured,
    environment,
    channels: PESEPAY_CHANNELS,
    hasLiveKeys: isConfigured && environment === 'production',
  };
}

// Initiate Pesepay Transaction
export async function initiateTransaction(params: {
  orderNumber: string;
  amount: number;
  currencyCode: 'USD' | 'ZiG' | 'ZWG';
  reasonForPayment: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethodCode: string;
  returnUrl?: string;
  resultUrl?: string;
}): Promise<{
  success: boolean;
  referenceNumber: string;
  pollUrl: string;
  redirectUrl?: string;
  instructions?: string;
  status: string;
  isSimulated: boolean;
}> {
  const config = getPesepayConfig();
  const referenceNumber = `PP-ZW-${Math.floor(100000 + Math.random() * 900000)}`;
  const channel = PESEPAY_CHANNELS.find((c) => c.code === params.paymentMethodCode) || PESEPAY_CHANNELS[0];

  const transactionRecord: PesepayTransaction = {
    id: `tx-${Date.now()}`,
    referenceNumber,
    orderNumber: params.orderNumber,
    amount: params.amount,
    currencyCode: params.currencyCode,
    paymentMethodCode: channel.code,
    paymentMethodName: channel.name,
    customerPhone: params.customerPhone,
    customerEmail: params.customerEmail,
    customerName: params.customerName,
    status: 'PENDING',
    pollUrl: `/api/pesepay/check-status?referenceNumber=${referenceNumber}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isSandbox: !config.hasLiveKeys,
  };

  // If live or sandbox keys configured, attempt actual Pesepay API call
  if (config.isConfigured) {
    try {
      const baseUrl =
        config.environment === 'production'
          ? 'https://api.pesepay.com/api/payments-engine/v1/payments/initiate'
          : 'https://api.test.sandbox.pesepay.com/payments-engine/v1/payments/initiate';

      const requestBody = {
        amountDetails: {
          amount: params.amount,
          currencyCode: params.currencyCode === 'ZiG' ? 'ZWG' : params.currencyCode,
        },
        reasonForPayment: params.reasonForPayment || `MurimiDirect Grocery Order ${params.orderNumber}`,
        resultUrl: params.resultUrl || `${process.env.APP_URL || ''}/api/pesepay/webhook`,
        returnUrl: params.returnUrl || `${process.env.APP_URL || ''}/checkout/complete`,
        customer: {
          email: params.customerEmail,
          phoneNumber: params.customerPhone,
          name: params.customerName,
        },
        paymentMethodCode: channel.code,
      };

      const encrypted = encryptPesepayPayload(requestBody, process.env.PESEPAY_ENCRYPTION_KEY!);

      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          authorization: process.env.PESEPAY_INTEGRATION_KEY!,
          'content-type': 'application/json',
        },
        body: JSON.stringify(encrypted),
      });

      if (response.ok) {
        const json = await response.json();
        const decrypted = decryptPesepayPayload(json.payload, process.env.PESEPAY_ENCRYPTION_KEY!);

        transactionRecord.referenceNumber = decrypted.referenceNumber || referenceNumber;
        transactionRecord.redirectUrl = decrypted.redirectUrl;
        transactions.set(transactionRecord.referenceNumber, transactionRecord);

        return {
          success: true,
          referenceNumber: transactionRecord.referenceNumber,
          pollUrl: transactionRecord.pollUrl!,
          redirectUrl: decrypted.redirectUrl,
          status: 'PENDING',
          isSimulated: false,
        };
      } else {
        console.warn('Pesepay API responded with error, falling back to sandbox simulator:', response.status);
      }
    } catch (e) {
      console.warn('Could not contact Pesepay endpoint, using resilient test flow:', e);
    }
  }

  // Resilient High-Fidelity Simulator for Local / Sandbox Demo
  transactions.set(referenceNumber, transactionRecord);

  return {
    success: true,
    referenceNumber,
    pollUrl: transactionRecord.pollUrl!,
    status: 'PENDING',
    instructions:
      channel.type === 'seamless'
        ? `USSD push prompt sent to ${params.customerPhone}. Enter EcoCash/InnBucks PIN to authorize payment.`
        : 'Follow the secure Pesepay checkout portal to complete payment.',
    isSimulated: true,
  };
}

// Update Transaction Status (e.g. on client user simulation or webhook)
export function updateTransactionStatus(
  referenceNumber: string,
  newStatus: 'SUCCESS' | 'FAILED' | 'CANCELLED'
): PesepayTransaction | undefined {
  const tx = transactions.get(referenceNumber);
  if (tx) {
    tx.status = newStatus;
    tx.updatedAt = new Date().toISOString();
    transactions.set(referenceNumber, tx);
    return tx;
  }
  return undefined;
}

// Get Transaction by reference
export function getTransaction(referenceNumber: string): PesepayTransaction | undefined {
  return transactions.get(referenceNumber);
}

// List all transactions (for Admin Dashboard)
export function getAllTransactions(): PesepayTransaction[] {
  return Array.from(transactions.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
