/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PesepayChannel {
  code: string;
  name: string;
  currency: 'USD' | 'ZiG';
  type: 'seamless' | 'redirect';
  description: string;
}

export const PESEPAY_SUPPORTED_CHANNELS: PesepayChannel[] = [
  {
    code: 'PZW211',
    name: 'EcoCash (USD)',
    currency: 'USD',
    type: 'seamless',
    description: 'EcoCash USSD push prompt in USD',
  },
  {
    code: 'PZW201',
    name: 'EcoCash (ZiG)',
    currency: 'ZiG',
    type: 'seamless',
    description: 'EcoCash USSD push prompt in ZiG',
  },
  {
    code: 'PZW212',
    name: 'InnBucks (USD)',
    currency: 'USD',
    type: 'seamless',
    description: 'InnBucks mobile payment authorization code',
  },
  {
    code: 'PZW215',
    name: 'Visa / Mastercard',
    currency: 'USD',
    type: 'redirect',
    description: 'International & local card payment gateway',
  },
  {
    code: 'PZW204',
    name: 'Zimswitch Debit Card',
    currency: 'ZiG',
    type: 'redirect',
    description: 'Local Zimbabwean bank cards via Zimswitch',
  },
];

export interface PesepayInitiateParams {
  orderNumber: string;
  amount: number;
  currencyCode: 'USD' | 'ZiG';
  paymentMethodCode: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}

export interface PesepayInitiateResult {
  success: boolean;
  referenceNumber: string;
  pollUrl: string;
  redirectUrl?: string;
  instructions?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  isSimulated: boolean;
}

const STORAGE_PESEPAY_TX_KEY = 'murimidirect_pesepay_transactions';

class PesepayClientService {
  private localTransactions: Map<string, any> = new Map();

  constructor() {
    try {
      const saved = localStorage.getItem(STORAGE_PESEPAY_TX_KEY);
      if (saved) {
        const arr = JSON.parse(saved);
        arr.forEach((tx: any) => this.localTransactions.set(tx.referenceNumber, tx));
      }
    } catch {
      // ignore
    }
  }

  private saveLocal() {
    try {
      const arr = Array.from(this.localTransactions.values());
      localStorage.setItem(STORAGE_PESEPAY_TX_KEY, JSON.stringify(arr));
    } catch {
      // ignore
    }
  }

  public getChannels(): PesepayChannel[] {
    return PESEPAY_SUPPORTED_CHANNELS;
  }

  public async initiatePayment(params: PesepayInitiateParams): Promise<PesepayInitiateResult> {
    try {
      const res = await fetch('/api/pesepay/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (res.ok) {
        const data = await res.json();
        this.saveTx(data);
        return data;
      }
    } catch (e) {
      console.warn('API endpoint not reachable, running client-side Pesepay engine:', e);
    }

    // Client-side fallback simulation engine
    const ref = `PP-ZW-${Math.floor(100000 + Math.random() * 900000)}`;
    const channel =
      PESEPAY_SUPPORTED_CHANNELS.find((c) => c.code === params.paymentMethodCode) ||
      PESEPAY_SUPPORTED_CHANNELS[0];

    const result: PesepayInitiateResult = {
      success: true,
      referenceNumber: ref,
      pollUrl: `/api/pesepay/check-status?referenceNumber=${ref}`,
      status: 'PENDING',
      instructions:
        channel.type === 'seamless'
          ? `Pesepay has sent a mobile USSD prompt to ${params.customerPhone}. Enter your PIN to approve ${params.currencyCode} ${params.amount.toFixed(2)}.`
          : `Proceed to Pesepay secure gateway to complete ${params.currencyCode} ${params.amount.toFixed(2)} payment.`,
      isSimulated: true,
    };

    const txRecord = {
      ...result,
      ...params,
      paymentMethodName: channel.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.localTransactions.set(ref, txRecord);
    this.saveLocal();
    return result;
  }

  private saveTx(data: any) {
    if (data?.referenceNumber) {
      this.localTransactions.set(data.referenceNumber, {
        ...data,
        updatedAt: new Date().toISOString(),
      });
      this.saveLocal();
    }
  }

  public async checkStatus(referenceNumber: string): Promise<{ status: string; isPaid: boolean }> {
    try {
      const res = await fetch(`/api/pesepay/check-status?referenceNumber=${encodeURIComponent(referenceNumber)}`);
      if (res.ok) {
        const data = await res.json();
        return { status: data.status, isPaid: data.status === 'SUCCESS' };
      }
    } catch {
      // fallback
    }

    const local = this.localTransactions.get(referenceNumber);
    const status = local?.status || 'PENDING';
    return { status, isPaid: status === 'SUCCESS' };
  }

  public async simulateApprove(referenceNumber: string): Promise<boolean> {
    try {
      const res = await fetch('/api/pesepay/simulate-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceNumber, status: 'SUCCESS' }),
      });
      if (res.ok) return true;
    } catch {
      // fallback
    }

    const local = this.localTransactions.get(referenceNumber);
    if (local) {
      local.status = 'SUCCESS';
      local.updatedAt = new Date().toISOString();
      this.localTransactions.set(referenceNumber, local);
      this.saveLocal();
      return true;
    }
    return false;
  }

  public async simulateReject(referenceNumber: string): Promise<boolean> {
    try {
      const res = await fetch('/api/pesepay/simulate-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ referenceNumber, status: 'FAILED' }),
      });
      if (res.ok) return true;
    } catch {
      // fallback
    }

    const local = this.localTransactions.get(referenceNumber);
    if (local) {
      local.status = 'FAILED';
      local.updatedAt = new Date().toISOString();
      this.localTransactions.set(referenceNumber, local);
      this.saveLocal();
      return true;
    }
    return false;
  }

  public getAllTransactions(): any[] {
    return Array.from(this.localTransactions.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
}

export const pesepayService = new PesepayClientService();
