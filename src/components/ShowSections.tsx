import React from 'react';
import { Link } from 'react-router-dom';

interface ShowSectionsProps {
  activeCity: string | null;
}

const ShowSections: React.FC<ShowSectionsProps> = () => {
  const shows = [
    {
      id: 'bh',
      city: 'Belo Horizonte',
      date: '26 de Outubro',
      venue: 'Estádio Mineirão',
      image: 'https://cdn.getcrowder.com/images/50ff65da-22e2-474e-998a-d0fd1eb7fc14-imaginedragons768x768bh-1.gif?w=480&format=webp',
      routePath: 'belo-horizonte'
    },
    {
      id: 'brasilia',
      city: 'Brasília',
      date: '29 de Outubro',
      venue: 'Arena BRB Mané Garrincha',
      image: 'https://cdn.getcrowder.com/images/04f83621-3595-40f3-9cad-406df5a4685e-imaginedragons768x768bsb.gif?w=480&format=webp',
      routePath: 'brasilia'
    },
    {
      id: 'sp',
      city: 'São Paulo',
      date: '31 de Outubro',
      venue: 'Estádio MorumBIS',
      image: 'https://cdn.getcrowder.com/images/34fe6378-7b05-4cd3-beae-96797bb022f9-imaginedragons640x640sp.gif?w=480&format=webp',
      routePath: 'sao-paulo'
    }
  ];

  return (
    <div className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 justify-items-center">
          {shows.map((show) => (
            <div key={show.id} className="max-w-sm w-full">
              <div className="relative mb-4">
                <img
                  src={show.image}
                  alt={`${show.city} - ${show.date}`}
                  className="w-full h-auto object-cover rounded-lg"
                />
              </div>
              
              <div className="text-left">
                <h3 className="font-bold text-gray-900 mb-1 text-lg">
                  {show.city}
                </h3>
                
                <div className="text-gray-600 mb-1 text-sm">
                  {show.date}
                </div>
                
                <div className="text-gray-500 text-sm mb-4">
                  {show.venue}
                </div>
                
                <Link 
                  to={`/ingressos/${show.routePath}`}
                  className="inline-block bg-blue-500 text-white px-6 py-2 rounded text-sm font-medium hover:bg-blue-600 transition-colors"
                >
                  INGRESSOS
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShowSections;