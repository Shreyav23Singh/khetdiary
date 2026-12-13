import { rupees } from '../services/api'

// plain advice from the farmer's own numbers (no AI guessing, just rules)
function NextStepCard({ t, summary }) {
  const empty = !summary || (summary.investment <= 0 && summary.sales <= 0)
  const top = summary && summary.byCategory && summary.byCategory[0]
  const cat = top ? { name: t.catName(top.category), total: top.total } : null
  const points = empty ? [['🎤', t.nextEmpty]] : t.advice(summary, rupees, cat)
  return (
    <section className="card next-card">
      <h2>{t.nextTitle}</h2>
      <div className="next-body">
        <img className="next-photo" src="/farmer1.jpg" alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} />
        <ul className="next-list">
          {points.map(([icon, text]) => (
            <li key={text}><span aria-hidden="true">{icon}</span><p>{text}</p></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default NextStepCard
