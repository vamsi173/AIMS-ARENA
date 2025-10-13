import React from 'react';

const HeroHeader: React.FC = () => {
  return (
    <div className="relative mb-6 text-center py-8">
      <h1 className="text-5xl md:text-7xl font-black tracking-tight text-white hero-text-anim">
        <span className="hero-text-anim-char" style={{ animationDelay: '0.1s' }}>B</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '0.2s' }}>o</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '0.3s' }}>o</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '0.4s' }}>k</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '0.5s' }}> </span>
        <span className="hero-text-anim-char" style={{ animationDelay: '0.6s' }}>Y</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '0.7s' }}>o</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '0.8s' }}>u</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '0.9s' }}>r</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '1.0s' }}> </span>
        <span className="hero-text-anim-char" style={{ animationDelay: '1.1s' }}>S</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '1.2s' }}>l</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '1.3s' }}>o</span>
        <span className="hero-text-anim-char" style={{ animationDelay: '1.4s' }}>t</span>
      </h1>
      <p className="text-xl text-blue-300 mt-2 hero-subtitle-anim">Unleash Your Inner Champion at AIMS</p>
      <style>{`
        @keyframes stadium-lights {
          0% { text-shadow: 0 0 5px rgba(200, 200, 255, 0), 0 0 10px rgba(200, 200, 255, 0); color: #4a5a94; }
          30% { text-shadow: 0 0 10px rgba(100, 150, 255, 0.5), 0 0 20px rgba(100, 150, 255, 0.4); color: #a8baff; }
          100% { text-shadow: 0 0 10px rgba(137, 247, 254, 0.8), 0 0 20px rgba(137, 247, 254, 0.6), 0 0 30px rgba(137, 247, 254, 0.4); color: #ffffff; }
        }
        @keyframes subtitle-fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .hero-text-anim-char {
          display: inline-block;
          animation: stadium-lights 1.5s forwards;
        }
        .hero-subtitle-anim {
            animation: subtitle-fade-in 1s ease-out 1.5s forwards;
            opacity: 0;
        }
      `}</style>
    </div>
  );
};

export default HeroHeader;
