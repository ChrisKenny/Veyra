import { Link } from 'react-router-dom'
import { Check, ChevronLeft } from 'lucide-react'
import { VCard, Toast, Balance } from './Landing.jsx'

function Globe() {
  const lats = [-60, -40, -20, 0, 20, 40, 60]
  const dots = []
  for (let la = -60; la <= 60; la += 15) {
    const r = 150 * Math.cos((la * Math.PI) / 180)
    for (let lo = -80; lo <= 80; lo += 14) {
      dots.push([200 + r * Math.sin((lo * Math.PI) / 180), 200 - 150 * Math.sin((la * Math.PI) / 180)])
    }
  }
  return (
    <svg className="globe" viewBox="0 0 400 400" aria-hidden="true">
      <g fill="none" stroke="#8f9bda" strokeOpacity=".35" strokeWidth=".8">
        <circle cx="200" cy="200" r="150" />
        {lats.map((la) => {
          const y = 200 - 150 * Math.sin((la * Math.PI) / 180)
          const rx = 150 * Math.cos((la * Math.PI) / 180)
          return <ellipse key={la} cx="200" cy={y} rx={rx} ry={rx * 0.12} />
        })}
        {[20, 55, 90, 125].map((w) => <ellipse key={w} cx="200" cy="200" rx={w} ry="150" />)}
        <ellipse cx="200" cy="200" rx="190" ry="60" transform="rotate(-18 200 200)" strokeOpacity=".5" />
        <ellipse cx="200" cy="200" rx="185" ry="48" transform="rotate(12 200 200)" strokeOpacity=".45" />
      </g>
      <g fill="#6f7cc9" fillOpacity=".45">{dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.2" />)}</g>
    </svg>
  )
}

const BADGES = ['CBN regulated', '256-bit encryption', 'ISO 27001 aligned']

export function Panel({ img = 'woman', title, text, welcome }) {
  return (
    <aside className="auth-right">
      <div className={`panel ${welcome ? 'man' : ''}`}>
        <img key={img} className="bg" src={`/img/${img}.avif`} alt="" />
        {welcome ? (
          <>
            <div className="w-toast float"><Toast /></div>
            <div className="w-card float" style={{ animationDelay: '-2s' }}><VCard /></div>
            <div className="w-bal float" style={{ animationDelay: '-4s' }}><Balance /></div>
          </>
        ) : (
          <div className="cap" key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
            <ul>{BADGES.map((b) => <li key={b}><i><Check size={9} strokeWidth={3} /></i>{b}</li>)}</ul>
          </div>
        )}
      </div>
    </aside>
  )
}

export default function AuthLayout({ panel, children, centered, onBack }) {
  return (
    <div className="auth">
      <div className="auth-left">
        <Globe />
        <div className="rings">{[420, 300, 180].map((s) => <i key={s} style={{ width: s, height: s }} />)}</div>
        <div className="auth-logo"><Link to="/"><img src="/img/logo.avif" alt="Veyra" width="105" height="30" /></Link></div>
        <div className={`auth-body ${centered ? 'centered' : ''}`}>
          {onBack && <button className="back" onClick={onBack}><ChevronLeft size={15} />Back</button>}
          {children}
        </div>
      </div>
      <Panel {...panel} />
    </div>
  )
}

const LABELS = ['Personal', 'Contact', 'Identity', 'Verify', 'Address']
export function Stepper({ step }) {
  return (
    <div className="stepper">
      <div className="top">
        <div className="dots">{LABELS.map((_, i) => <i key={i} className={i + 1 === step ? 'on' : i + 1 < step ? 'done' : ''} />)}</div>
        <span className="count">Step {step} of 5</span>
      </div>
      <div className="labels">{LABELS.map((l, i) => <span key={l} className={i + 1 <= step ? 'on' : ''}>{l}</span>)}</div>
    </div>
  )
}
