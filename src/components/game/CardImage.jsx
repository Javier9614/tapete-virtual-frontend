// Muestra la imagen de una carta con estado tap/untap y burbujas de contadores
import { useState } from 'react';

// Colores de cada tipo de contador
const COUNTER_COLORS = {
  plus:          'bg-green-500 text-white',
  minus:         'bg-red-500 text-white',
  indestructible:'bg-yellow-400 text-black',
  flying:        'bg-blue-500 text-white',
  deathtouch:    'bg-purple-600 text-white',
  lifelink:      'bg-pink-500 text-white',
  vigilance:     'bg-cyan-500 text-black',
  haste:         'bg-orange-500 text-white',
  trample:       'bg-gray-500 text-white',
  loyalty:       'bg-amber-500 text-black',
  charge:        'bg-indigo-500 text-white',
  generic:       'bg-gray-400 text-black',
};

const COUNTER_LABELS = {
  plus: '+1',
  minus: '-1',
  indestructible: 'I',
  flying: 'V',
  deathtouch: 'T',
  lifelink: 'L',
  vigilance: 'Vi',
  haste: 'P',
  trample: 'Ar',
  loyalty: 'Lo',
  charge: 'C',
  generic: '?',
};

export default function CardImage({ card, size = 'normal', onClick, showMenu = false }) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    small: 'w-16 h-22',
    normal: 'w-28 h-40',
    large: 'w-36 h-52',
  };

  // Solo mostrar contadores con valor > 0
  const activeCounters = Object.entries(card.counters ?? {}).filter(([, v]) => v > 0);

  return (
    <div
      className={`relative inline-block cursor-pointer select-none ${card.tapped ? 'rotate-90' : ''} transition-transform duration-200`}
      style={{ transformOrigin: 'center center' }}
      onClick={onClick}
    >
      {/* Imagen de la carta */}
      <div className={`${sizeClasses[size] ?? sizeClasses.normal} rounded-lg overflow-hidden border-2 ${showMenu ? 'border-yellow-400' : 'border-transparent'} hover:border-white/40 transition-colors`}>
        {imgError ? (
          <div className="w-full h-full bg-gray-700 flex items-center justify-center p-1">
            <span className="text-gray-300 text-xs text-center leading-tight">{card.name}</span>
          </div>
        ) : (
          <img
            src={card.imageUrl}
            alt={card.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
            draggable={false}
          />
        )}
      </div>

      {/* Burbujas de contadores */}
      {activeCounters.length > 0 && (
        <div className="absolute -bottom-1 -right-1 flex flex-wrap gap-0.5 max-w-[60px] justify-end">
          {activeCounters.map(([type, value]) => (
            <span
              key={type}
              className={`text-[9px] font-bold px-1 py-0.5 rounded-full leading-none shadow-lg ${COUNTER_COLORS[type] ?? COUNTER_COLORS.generic}`}
              title={`${COUNTER_LABELS[type] ?? type}: ${value}`}
            >
              {COUNTER_LABELS[type] ?? type}{value > 1 ? `×${value}` : ''}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
