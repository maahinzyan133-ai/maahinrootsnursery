import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export type StoreSettings = {
  whatsapp_number: string;
  tagline: string;
  base_shipping_charge: string;
  free_shipping_threshold: string;
};

const DEFAULT_SETTINGS: StoreSettings = {
  whatsapp_number: '917585825547',
  tagline: 'Bring Nature Into Your Home',
  base_shipping_charge: '49',
  free_shipping_threshold: '499',
};

export function useStoreSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  useEffect(() => {
    api<Partial<StoreSettings>>('site-settings')
      .then((loaded) => setSettings({ ...DEFAULT_SETTINGS, ...loaded }))
      .catch((error: unknown) => console.error('Could not load store settings:', error));
  }, []);
  return settings;
}

export function whatsappHref(number: string, message = '') {
  const digits = number.replace(/\D/g, '');
  const suffix = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${suffix}`;
}
