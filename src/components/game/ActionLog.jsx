// Panel lateral colapsable con historial de acciones en lenguaje natural
import useGameStore from '../../store/useGameStore';

export default function ActionLog({ onClose }) {
  const log = useGameStore(s => s.log);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2 flex-shrink-0">
        <span className="text-sm font-semibold text-white">Historial de acciones</span>
        <button onClick={onClose} className="text-gray-500 hover:text-white text-xs">✕</button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1">
        {log.length === 0 ? (
          <p className="text-xs text-gray-600 italic text-center pt-4">Sin acciones aún</p>
        ) : (
          log.map(entry => (
            <div
              key={entry.id}
              className="flex gap-2 items-start text-xs"
            >
              <span className="text-gray-600 flex-shrink-0 mt-0.5">{entry.ts}</span>
              <span className="text-gray-300">
                <strong className="text-white">{entry.playerName}</strong>
                {' '}{entry.text}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
