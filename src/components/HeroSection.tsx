import React from 'react';
import { Calendar, MapPin, Clock, Share2, Heart, Star } from 'lucide-react';

const HeroSection = () => {
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Event Image */}
          <div className="lg:col-span-1">
            <img
              src="https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=600&h=800"
              alt="Imagine Dragons"
              className="w-full rounded-lg shadow-lg"
            />
          </div>

          {/* Event Details */}
          <div className="lg:col-span-2">
            <div className="mb-4">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Imagine Dragons: LOOM World Tour
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span>4.8</span>
                </div>
                <span>•</span>
                <span>Rock/Pop</span>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-gray-400" />
                <div>
                  <div className="font-semibold text-gray-900">Sáb, 15 Jun 2024 às 21:00</div>
                  <div className="text-sm text-gray-600">Abertura dos portões: 19:00</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <div className="font-semibold text-gray-900">Allianz Parque</div>
                  <div className="text-sm text-gray-600">Av. Francisco Matarazzo, 1705 - Água Branca, São Paulo - SP</div>
                </div>
              </div>
            </div>

            <div className="flex space-x-4 mb-8">
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Share2 className="h-4 w-4" />
                <span>Compartilhar</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Heart className="h-4 w-4" />
                <span>Favoritar</span>
              </button>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-2">
                <div className="text-yellow-600">⚠️</div>
                <div className="text-sm">
                  <div className="font-semibold text-yellow-800">Atenção</div>
                  <div className="text-yellow-700">
                    Este evento pode conter luzes estroboscópicas, efeitos especiais e volumes altos de som.
                  </div>
                </div>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              <p className="mb-2">
                <strong>Classificação:</strong> Livre para todos os públicos
              </p>
              <p>
                <strong>Duração aproximada:</strong> 2h30 (incluindo intervalo)
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;