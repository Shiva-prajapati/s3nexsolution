import { useState } from 'react'
import Shop from './Shop'
import Gym from './Gym'
import Business from './Business'
import './demo.css'

// Keep each visited demo mounted so switching platforms preserves local edits.
export default function Demo({ index }: { index: number }) {
  const [seen, setSeen] = useState([index])
  if (!seen.includes(index)) setSeen([...seen, index])
  return [Shop, Gym, Business].map(
    (Platform, i) =>
      seen.includes(i) && (
        <div key={i} className="platform" hidden={index !== i}>
          <Platform />
        </div>
      ),
  )
}
