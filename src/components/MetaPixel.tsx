import { useEffect } from 'react';

declare global {
  interface Window {
    fbq: any;
  }
}

const MetaPixel = () => {
  useEffect(() => {
    // Verificar se o pixel já foi carregado
    if (window.fbq) return;

    // Carregar o Meta Pixel
    (function(f: any, b: any, e: any, v: any, n: any, t: any, s: any) {
      if (f.fbq) return;
      n = f.fbq = function() {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

    // Inicializar o pixel
    window.fbq('init', '1073840664887737');
    window.fbq('track', 'PageView');
  }, []);

  return (
    <>
      {/* Noscript fallback */}
      <noscript>
        <img 
          height="1" 
          width="1" 
          style={{ display: 'none' }}
          src="https://www.facebook.com/tr?id=1073840664887737&ev=PageView&noscript=1"
          alt=""
        />
      </noscript>
    </>
  );
};

export default MetaPixel;