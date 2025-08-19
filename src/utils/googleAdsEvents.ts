// Utilitário para disparar eventos do Google Ads

declare global {
  interface Window {
    gtag: any;
  }
}

export const gtagEvent = (action: string, parameters?: any) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, parameters);
  }
};

// Evento de conversão principal - Purchase
export const trackGoogleAdsPurchase = (value: number, transactionId: string, currency: string = 'BRL') => {
  gtagEvent('conversion', {
    'send_to': 'AW-17328118675/vHT3CMOJ3-waEJO32MZA',
    'value': value,
    'currency': currency,
    'transaction_id': transactionId
  });
};

// Eventos de funil para otimização
export const trackGoogleAdsViewItem = (itemId: string, itemName: string, value?: number) => {
  gtagEvent('view_item', {
    'send_to': 'AW-17328118675',
    'item_id': itemId,
    'item_name': itemName,
    'value': value,
    'currency': 'BRL'
  });
};

export const trackGoogleAdsAddToCart = (itemId: string, itemName: string, value: number) => {
  gtagEvent('add_to_cart', {
    'send_to': 'AW-17328118675',
    'item_id': itemId,
    'item_name': itemName,
    'value': value,
    'currency': 'BRL'
  });
};

export const trackGoogleAdsBeginCheckout = (value: number, itemIds: string[]) => {
  gtagEvent('begin_checkout', {
    'send_to': 'AW-17328118675',
    'value': value,
    'currency': 'BRL',
    'items': itemIds.map(id => ({ item_id: id }))
  });
};

export const trackGoogleAdsPageView = (pageTitle: string, pageLocation?: string) => {
  gtagEvent('page_view', {
    'send_to': 'AW-17328118675',
    'page_title': pageTitle,
    'page_location': pageLocation || window.location.href
  });
};