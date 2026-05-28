// Panel colapsable para una zona (cementerio, exilio)
import { useState } from 'react';
import CardImage from './CardImage';

export default function ZonePanel({ label, cards = [], onCardClick }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-black/30 border border-white/10 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-white/5 transition-colors"
      >
        <span className="text-gray-300 font-medium">{label}</span>
        <span className="text-gray-500 text-xs">{cards.length} {open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="p-2 flex flex-wrap gap-2 max-h-48 overflow-y-auto">
          {cards.length === 0 ? (
            <span className="text-xs text-gray-600 italic p-2">Vacío</span>
          ) : (
            cards.map(card => (
              <CardImage
                key={card.instanceId}
                card={card}
                size="small"
                onClick={() => onCardClick?.(card)}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
