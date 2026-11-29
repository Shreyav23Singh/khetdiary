import { rupees } from '../services/api'

// summary numbers, then the total cost of every crop
function CropTotals({ totals }) {
  // the biggest total gets a full-width bar
  const biggest = Math.max(...totals.map((item) => item.total), 1)
  // add all crop totals: start at 0, add one by one
  const sum = totals.reduce((total, item) => total + item.total, 0)
  // the crop with the biggest total
  const top = totals.find((item) => item.total === biggest)

  return (
    <>
      {/* three summary cards */}
      <section className="stats" aria-label="Saaraansh">
        <div className="stat main-stat">
          <span>Kul kharcha</span>
          <strong>{rupees(sum)}</strong>
        </div>
        <div className="stat">
          <span>Faslein</span>
          <strong>{totals.length}</strong>
        </div>
        <div className="stat">
          <span>Sabse zyada kharcha</span>
          {/* show a dash if nothing is saved yet */}
          <strong>{top ? top.crop : '—'}</strong>
        </div>
      </section>

      <section className="card">
        <h2>Fasal ka hisaab</h2>
        {totals.length === 0 && <p className="muted">Abhi koi kharcha nahi.</p>}
        {totals.map((item) => (
          <div key={item.crop}>
            <div className="line">
              <strong>{item.crop}</strong>
              <strong>{rupees(item.total)}</strong>
            </div>
            {/* bar width = this crop compared with the biggest */}
            <div className="bar">
              <div style={{ width: `${(item.total / biggest) * 100}%` }} />
            </div>
          </div>
        ))}
      </section>
    </>
  )
}

export default CropTotals