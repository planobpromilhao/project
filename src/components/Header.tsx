import React from 'react';
import { Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <>
      <header className="shadow-sm fixed top-0 left-0 right-0 z-50" style={{ backgroundColor: '#024DDF' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Link to="/">
                  <img 
                    src="https://cdn.getcrowder.com/images/46b77c52-6acd-425b-985f-c036a9dcbf90-ticketmaster.svg?w=300" 
                    alt="Ticketmaster"
                    className="h-4 md:h-5 w-auto"
                  />
                </Link>
              </div>
            </div>

            {/* Desktop Action Buttons */}
            <div className="hidden md:flex items-center space-x-6">
              <Link 
                to="/meus-ingressos"
                className="text-sm text-white hover:text-blue-200 transition-colors"
              >
                Meus Ingressos
              </Link>
              
              <button className="text-sm text-white hover:text-blue-200 transition-colors">
                Suporte ao Fã
              </button>
              
              <button className="text-sm text-white hover:text-blue-200 transition-colors">
                Entrar / Cadastre-se
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button 
                onClick={toggleMobileMenu}
                className="text-white hover:text-blue-200 transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Background overlay */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50"
            onClick={toggleMobileMenu}
          ></div>
          
          {/* Menu content */}
          <div className="fixed top-16 left-0 right-0 bg-white shadow-lg">
            <div className="px-4 py-6 space-y-4">
              <Link 
                to="/meus-ingressos"
                className="block text-gray-900 hover:text-blue-600 transition-colors font-medium text-lg"
                onClick={toggleMobileMenu}
              >
                Meus Ingressos
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;