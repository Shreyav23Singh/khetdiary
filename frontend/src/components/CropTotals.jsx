import { rupees } from '../services/api'

// total cost of every crop, with a bar to compare them
function CropTotals({ totals }) {
  // the biggest total gets a full-width bar
  const biggest = Math.max(...totals.map((item) => item.total), 1)

  return (
    <section className="card">
      <h2>Fasal ka hisaab</h2>
      {totals.length === 0 && <p className="muted">Abhi koi kharcha nahi.</p>}
      {totals.map((item) => (
        <div key={item.crop}>
          <div className="line">
            <strong>{item.crop}</strong>
            <strong>{rupees(item.total)}</strong>
          </div>
          <div className="bar">
            <div style={{ width: `${(item.total / biggest) * 100}%` }} />
          </div>
        </div>
      ))}
    </section>
  )
}

export default CropTotals