import React from 'react';

const Banner = () => {
  return (
    <div className="w-full overflow-hidden pt-16" data-banner>
      {/* Desktop Banner */}
      <img
        src="https://cdn.getcrowder.com/images/a998430a-79ee-4f10-8e38-c15608a0ea64-imaginedragons1920x720landing.gif"
        alt="Imagine Dragons Banner"
        className="w-full h-auto aspect-[1920/720] object-cover hidden md:block"
      />
      
      {/* Mobile Banner */}
      <img
        src="https://cdn.getcrowder.com/images/4c94ba6a-fc69-4485-9286-10f043758edd-imaginedragons768x768geral.gif"
        alt="Imagine Dragons Banner Mobile"
        className="w-full h-auto aspect-square object-cover block md:hidden"
      />
    </div>
  );
};

export default Banner;