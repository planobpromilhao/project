import React from 'react';
import { useEffect } from 'react';
import Header from '../components/Header';
import Banner from '../components/Banner';
import ShowSections from '../components/ShowSections';
import PressRelease from '../components/PressRelease';
import SpotifyPlayer from '../components/SpotifyPlayer';
import Footer from '../components/Footer';
import MetaPixel from '../components/MetaPixel';
import { trackViewContent, trackLead } from '../utils/metaPixelEvents';
import { trackGoogleAdsPageView } from '../utils/googleAdsEvents';

function HomePage() {
  // Scroll para o topo quando a página carrega
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Track landing page view e interesse inicial
    trackViewContent('Home Page', 'Landing Page');
    trackLead(); // Interesse inicial em ingressos
    
    // Track Google Ads page view
    trackGoogleAdsPageView('Home Page - Imagine Dragons Tickets');
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <MetaPixel />
      <Header />
      <Banner />
      <ShowSections activeCity={null} />
      <PressRelease />
      <SpotifyPlayer />
      <Footer />
    </div>
  );
}

export default HomePage;