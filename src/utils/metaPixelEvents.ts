// Utilitário para disparar eventos do Meta Pixel focado em Purchase

declare global {
  interface Window {
    fbq: any;
  }
}

export const trackEvent = (eventName: string, parameters?: any) => {
  if (typeof window !== 'undefined' && window.fbq) {
    window.fbq('track', eventName, parameters);
  }
};

// Evento principal: Purchase
export const trackPurchase = (value: number, transactionId: string, numItems: number, contentIds?: string[]) => {
  trackEvent('Purchase', {
    value: value,
    currency: 'BRL',
    transaction_id: transactionId,
    num_items: numItems,
    content_type: 'product',
    content_ids: contentIds || ['ticket'],
    content_name: 'Imagine Dragons Ticket'
  });
};

// Eventos de funil que levam à compra
export const trackViewContent = (contentName: string, contentCategory?: string, value?: number) => {
  trackEvent('ViewContent', {
    content_name: contentName,
    content_category: contentCategory,
    value: value,
    currency: 'BRL',
    content_type: 'product'
  });
};

export const trackInitiateCheckout = (value: number, numItems: number) => {
  trackEvent('InitiateCheckout', {
    value: value,
    currency: 'BRL',
    num_items: numItems,
    content_type: 'product',
    content_ids: ['ticket']
  });
};

export const trackAddPaymentInfo = (value: number) => {
  trackEvent('AddPaymentInfo', {
    value: value,
    currency: 'BRL',
    content_type: 'product'
  });
};

// Lead para captura de interesse
export const trackLead = (value?: number) => {
  trackEvent('Lead', {
    value: value,
    currency: 'BRL',
    content_name: 'Ticket Interest'
  });
};

// Busca de ingressos
export const trackSearch = (searchString: string) => {
  trackEvent('Search', {
    search_string: searchString,
    content_category: 'tickets'
  });
};

// Evento customizado para início do processo de compra
export const trackStartPurchaseFlow = (city: string, value?: number) => {
  trackEvent('CustomizeProduct', {
    content_name: `Imagine Dragons ${city}`,
    value: value,
    currency: 'BRL',
    content_category: 'tickets'
  });
};