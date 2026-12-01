import React, { createContext, useContext } from 'react';

export type Currency = 'PKR';

export interface FormatFeeOptions {
  showSecondary?: boolean;
  compact?: boolean;
}

export interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  toggleCurrency: () => void;
  formatFee: (fee: number | string | null | undefined, options?: FormatFeeOptions) => string;
  convertToActive: (fee: number | string | null | undefined) => number;
  rate: number;
  isLiveRate: boolean;
}

export const formatFeeWithCurrency = (
  fee: number | string | null | undefined,
  _currency: Currency = 'PKR',
  _rate: number = 1,
  _options?: FormatFeeOptions
): string => {
  if (fee === null || fee === undefined) return 'Free';
  const num = typeof fee === 'string' ? parseFloat(fee) : fee;
  if (isNaN(num) || num <= 0) return 'Free';

  return `Rs. ${Math.round(num).toLocaleString('en-PK')}`;
};

const defaultContextValue: CurrencyContextType = {
  currency: 'PKR',
  setCurrency: () => {},
  toggleCurrency: () => {},
  formatFee: (fee, options) => formatFeeWithCurrency(fee, 'PKR', 1, options),
  convertToActive: (fee) => {
    const num = typeof fee === 'string' ? parseFloat(fee) : Number(fee) || 0;
    return isNaN(num) ? 0 : num;
  },
  rate: 1,
  isLiveRate: false,
};

export const CurrencyContext = createContext<CurrencyContextType>(defaultContextValue);

interface CurrencyProviderProps {
  children: React.ReactNode;
  defaultCurrency?: Currency;
  storageKey?: string;
}

export const CurrencyProvider: React.FC<CurrencyProviderProps> = ({ children }) => {
  const formatFee = (
    fee: number | string | null | undefined,
    options?: FormatFeeOptions
  ): string => {
    return formatFeeWithCurrency(fee, 'PKR', 1, options);
  };

  const convertToActive = (fee: number | string | null | undefined): number => {
    if (fee === null || fee === undefined) return 0;
    const num = typeof fee === 'string' ? parseFloat(fee) : Number(fee) || 0;
    return isNaN(num) ? 0 : num;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency: 'PKR',
        setCurrency: () => {},
        toggleCurrency: () => {},
        formatFee,
        convertToActive,
        rate: 1,
        isLiveRate: false,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextType => {
  const context = useContext(CurrencyContext);
  if (!context) {
    return defaultContextValue;
  }
  return context;
};
