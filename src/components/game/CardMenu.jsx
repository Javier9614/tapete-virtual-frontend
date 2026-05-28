// Menú contextual al clicar una carta propia en el campo de batalla
import useGameStore from '../../store/useGameStore';

const COUNTER_TYPES = [
  { key: 'plus',          label: '+1/+1',        color: 'bg-green-500' },
  { key: 'minus',         label: '-1/-1',        color: 'bg-red-500' },
  { key: 'indestructible',label: 'Indestructible',color: 'bg-yellow-400' },
  { key: 'flying',        label: 'Volar',        color: 'bg-blue-500' },
  { key: 'deathtouch',    label: 'Toque mortal', color: 'bg-purple-600' },
  { key: 'lifelink',      label: 'Vínculo vital',color: 'bg-pink-500' },
  { key: 'vigilance',     label: 'Vigilancia',   color: 'bg-cyan-500' },
  { key: 'haste',         label: 'Prisa',        color: 'bg-orange-500' },
  { key: 'trample',       label: 'Arrollar',     color: 'bg-gray-500' },
  { key: 'loyalty',       label: 'Lealtad',      color: 'bg-amber-500' },
  { key: 'charge',        label: 'Carga',        color: 'bg-indigo-500' },
  { key: 'generic',       label: 'Genérico',     color: 'bg-gray-400' },
];

export default function CardMenu({ card, playerId, onClose }) {
  const { moveCard, toggleTap, changeCounter } = useGameStore();

  const zones = [
    { key: 'hand',      label: 'Mano' },
    { key: 'graveyard', label: 'Cementerio' },
    { key: 'exile',     label: 'Exilio' },
    { key: 'library',   label: 'Biblioteca' },
  ];

  const handleMove = (toZone) => {
    moveCard(playerId, card.instanceId, 'battlefield', toZone);
    onClose();
  };

  const handleTap = () => {
    toggleTap(playerId, card.instanceId);
    onClose();
  };

  return (
    <div className="bg-gray-900 border border-gray-600 rounded-xl shadow-2xl p-3 w-64 z-50">
      <div className="text-xs font-semibold text-gray-300 mb-2 truncate">{card.name}</div>

      {/* Tap / Untap */}
      <button
        onClick={handleTap}
        className="w-full text-left px-3 py-1.5 rounded-lg text-sm hover:bg-gray-700 text-yellow-300 mb-2"
      >
        {card.tapped ? '↺ Enderezar' : '↻ Girar'}
      </button>

      {/* Mover a zona */}
      <div className="text-xs text-gray-500 mb-1 px-1">Mover a</div>
      <div className="grid grid-cols-2 gap-1 mb-3">
        {zones.map(z => (
          <button
            key={z.key}
            onClick={() => handleMove(z.key)}
            className="px-2 py-1 rounded-lg text-xs bg-gray-800 hover:bg-gray-700 text-gray-200"
          >
            {z.label}
          </button>
        ))}
      </div>

      {/* Contadores */}
      <div className="text-xs text-gray-500 mb-1 px-1">Contadores</div>
      <div className="space-y-1 max-h-48 overflow-y-auto">
        {COUNTER_TYPES.map(ct => {
          const current = card.counters?.[ct.key] ?? 0;
          return (
            <div key={ct.key} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${ct.color}`} />
                <span className="text-xs text-gray-300 truncate">{ct.label}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => changeCounter(playerId, card.instanceId, ct.key, -1)}
                  className="w-5 h-5 rounded bg-gray-700 hover:bg-gray-600 text-white text-xs flex items-center justify-center"
                >
                  −
                </button>
                <span className="text-xs text-white w-4 text-center">{current}</span>
                <button
                  onClick={() => changeCounter(playerId, card.instanceId, ct.key, 1)}
                  className="w-5 h-5 rounded bg-gray-700 hover:bg-gray-600 text-white text-xs flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={onClose}
        className="mt-3 w-full text-xs text-gray-500 hover:text-gray-300 py-1"
      >
        Cerrar
      </button>
    </div>
  );
}
