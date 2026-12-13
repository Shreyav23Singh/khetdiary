import { rupees } from '../services/api'
import { cropIcon } from '../text'

// summary numbers, then the total cost of every crop
function CropTotals({ t, totals }) {
  // the biggest total gets a full-width bar
  const biggest = Math.max(...totals.map((item) => item.total), 1)
  // add all crop totals: start at 0, add one by one
  const sum = totals.reduce((total, item) => total + item.total, 0)
  // the crop with the biggest total
  const top = totals.find((item) => item.total === biggest)

  return (
    <>
      <section className="stats" aria-label={t.summary}>
        <div className="stat main-stat">
          <span>{t.totalSpend}</span>
          <strong>{rupees(sum)}</strong>
        </div>
        <div className="stat">
          <span>{t.cropCount}</span>
          <strong>{totals.length}</strong>
        </div>
        <div className="stat">
          <span>{t.topCrop}</span>
          <strong>{top ? `${cropIcon(top.crop)} ${t.cropName(top.crop)}` : '—'}</strong>
        </div>
      </section>

      <section className="card">
        <h2>{t.cropWise}</h2>
        {totals.length === 0 && <p className="muted">{t.empty}</p>}
        {totals.map((item) => (
          <div key={item.crop}>
            <div className="line">
              <strong>{cropIcon(item.crop)} {t.cropName(item.crop)}</strong>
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
