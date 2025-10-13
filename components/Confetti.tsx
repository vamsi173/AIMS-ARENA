import React from 'react';

interface ConfettiProps {
  isVisible: boolean;
}

const Confetti: React.FC<ConfettiProps> = ({ isVisible }) => {
  if (!isVisible) return null;

  const particles = Array.from({ length: 150 });

  return (
    <div className="fixed inset-0 pointer-events-none z-[100]">
      {particles.map((_, i) => {
        const style = {
          '--x': `${Math.random() * 100}vw`,
          '--y': `${-10 - Math.random() * 20}vh`,
          '--angle': `${Math.random() * 360}deg`,
          '--duration': `${1 + Math.random()}s`,
          '--delay': `${Math.random() * 2}s`,
          '--hue': `${Math.random() * 360}`,
          '--size': `${6 + Math.random() * 6}px`,
          '--rotation': `${Math.random() * 720 - 360}deg`
        };
        return <div key={i} className="confetti-particle" style={style as React.CSSProperties}></div>;
      })}
      <style>{`
        @keyframes fall {
          to {
            transform: translateY(120vh) rotate(var(--rotation));
          }
        }

        .confetti-particle {
          position: absolute;
          left: var(--x);
          top: var(--y);
          width: var(--size);
          height: var(--size);
          background-color: hsl(var(--hue), 100%, 50%);
          border-radius: 50%;
          opacity: 0;
          animation: fall var(--duration) var(--delay) ease-in-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Confetti;
