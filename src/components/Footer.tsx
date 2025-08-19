import React from 'react';
import { Instagram, Linkedin, BookIcon as Tiktok } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{ backgroundColor: '#1F262D' }} className="text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Acesso Rápido */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Acesso Rápido</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white">Minhas Compras</a></li>
              <li><a href="#" className="hover:text-white">Meu Perfil</a></li>
              <li><a href="#" className="hover:text-white">Suporte ao Fã</a></li>
              <li><a href="#" className="hover:text-white">Acessibilidade</a></li>
            </ul>
          </div>

          {/* Termos e Políticas */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Termos e Políticas</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white">Termos de Uso</a></li>
              <li><a href="#" className="hover:text-white">Política de Compra</a></li>
              <li><a href="#" className="hover:text-white">Política de Cookies</a></li>
              <li><a href="#" className="hover:text-white">Política de Privacidade</a></li>
            </ul>
          </div>

          {/* Sobre a Ticketmaster */}
          <div>
            <h4 className="font-semibold mb-4 text-white">Sobre a Ticketmaster</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white">Ticketmaster Brasil</a></li>
              <li><a href="#" className="hover:text-white">Ticketmaster Internacional</a></li>
              <li><a href="#" className="hover:text-white">Trabalhe com a gente</a></li>
            </ul>
          </div>

          {/* Logo e Social */}
          <div className="flex flex-col items-start md:items-end">
            <div className="mb-6">
              <img 
                src="https://cdn.getcrowder.com/images/46b77c52-6acd-425b-985f-c036a9dcbf90-ticketmaster.svg?w=300" 
                alt="Ticketmaster"
                className="h-6 w-auto"
              />
            </div>
            <div className="flex space-x-4 mb-6">
              <Instagram className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer" />
              <svg className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
              </svg>
              <Linkedin className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer" />
              <svg className="h-5 w-5 text-gray-300 hover:text-white cursor-pointer" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.347-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.748-1.378 0 0-.599 2.282-.744 2.84-.282 1.084-1.064 2.456-1.549 3.235C9.584 23.815 10.77 24.001 12.017 24.001c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001 12.017.001z"/>
              </svg>
              <div className="flex items-center space-x-1 text-gray-300 hover:text-white cursor-pointer">
                <span className="text-xs font-medium">BLOG</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-600 mt-8 pt-6">
          <div className="text-xs text-gray-400 space-y-2">
            <p>Preferências de cookies © 2024 Ticketmaster</p>
            <p>TICKETMASTER BRASIL LTDA - CNPJ 42.789.321/0001-10</p>
            <p>R. Bacesetava, nº 401, 7º andar, Vila Gertrudes, São Paulo/SP, CEP 04705-010</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;