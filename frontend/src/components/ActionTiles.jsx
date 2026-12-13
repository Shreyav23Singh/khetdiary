// four big picture buttons that show a farmer what to say
// tapping one starts the microphone and shows an example sentence
const IMG = { speak: '/icons/mic.png', expenses: '/icons/tomato.png', labour: '/icons/labour.png', season: '/icons/chart.png' }

function ActionTiles({ t, onPick }) {
  return (
    <div className="tiles">
      <p className="tiles-title">{t.tilesTitle}</p>
      <div className="tile-grid">
        {t.tiles.map((tile) => (
          <button type="button" key={tile.title} className={`tile tile-${tile.action}`} onClick={() => onPick(tile)}>
            <span className="tile-icon" aria-hidden="true">
              <img src={IMG[tile.action]} alt="" onError={(e) => { e.currentTarget.replaceWith(document.createTextNode(tile.icon)) }} />
            </span>
            <span className="tile-title">{tile.title}</span>
            <span className="tile-sub">{tile.sub}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ActionTiles
