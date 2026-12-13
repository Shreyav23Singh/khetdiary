import { useState } from 'react'

// a wide photo with a caption. if the photo file is missing, nothing is shown
function PhotoBanner({ src, caption }) {
  const [ok, setOk] = useState(true) // false once the picture fails to load
  if (!ok) return null
  return (
    <div className="photo-banner">
      <img src={src} alt="" onError={() => setOk(false)} />
      {caption && <span>{caption}</span>}
    </div>
  )
}

export default PhotoBanner
