import React, { useState, useEffect } from 'react';

interface CityNavigationProps {
  activeCity: string | null;
  onCityChange: (city: string) => void;
  hasInteracted: boolean;
}

const CityNavigation: React.FC<CityNavigationProps> = ({ activeCity, onCityChange, hasInteracted }) => {
  const [isSticky, setIsSticky] = useState(false);

  const cities = [
    { id: 'bh', name: 'BELO HORIZONTE' },
    { id: 'brasilia', name: 'BRASÍLIA' },
    { id: 'sp', name: 'SÃO PAULO' }
  ];

  useEffect(() => {
    const handleScroll = () => {
      // Altura do header (64px) + altura do banner
      const banner = document.querySelector('[data-banner]');
      const bannerHeight = banner ? banner.getBoundingClientRect().height : 0;
      const scrollThreshold = bannerHeight;
      
      setIsSticky(window.scrollY > scrollThreshold);
    };

    window.addEventListener('scroll', handleScroll);
    
    // Trigger inicial para casos onde a página já está scrollada
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div 
      className={`bg-white border-b border-gray-200 transition-all duration-300 ${
        isSticky 
          ? 'fixed top-16 left-0 right-0 z-40 shadow-md' 
          : 'relative'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-0 overflow-x-auto scrollbar-hide">
          {cities.map((city) => (
            <button
              key={city.id}
              onClick={() => onCityChange(city.id)}
              className={`px-4 sm:px-6 py-4 sm:py-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors text-black bg-white focus:outline-none whitespace-nowrap flex-shrink-0 ${
                hasInteracted && activeCity === city.id
                  ? 'border-blue-600'
                  : 'border-transparent hover:border-gray-300'
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CityNavigation;