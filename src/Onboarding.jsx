import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Smartphone, CreditCard, IdCard, Home, ShieldCheck, Check, Info, Lock, RotateCw, Sun, ScanFace,
  GlassesIcon, UserRound, Loader2, CheckCircle2, Circle, Copy, WifiOff, Sparkles,
} from 'lucide-react'
import AuthLayout, { Stepper } from './AuthLayout.jsx'
import { Field, OtpInput, useCountdown, fmt, wait } from './ui.jsx'

const KEY = 'veyra-onboarding'
const STATES = ['Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara']

const PANELS = {
  welcome: { img: 'man', welcome: true },
  resume: { title: 'Banking built for how you live.', text: 'Open a full-featured account in about 5 minutes.' },
  personal: { title: 'Tell us who you are.', text: 'Your name and date of birth help us set up your account.' },
  contact: { title: 'We’ll keep in touch', text: 'Your phone number keeps your account secure.' },
  otp: { img: 'shield', title: 'Quick security check.', text: 'We just want to confirm it’s really you.' },
  idintro: { title: 'Keeping your money safe.', text: 'Identity verification protects you from fraud.' },
  bvn: { title: 'Your BVN links your banking identity.', text: 'We verify your details against Nigerian banking records.' },
  nin: { title: 'Your NIN confirms who you are', text: 'Required for all Nigerian bank account creation.' },
  faceintro: { title: 'One last check', text: 'A quick facial check confirms your identity.' },
  facescan: { title: 'Follow the prompts.', text: 'Ensure you’re in good light and face the camera.' },
  address: { title: 'Almost there.', text: 'Your residential address completes the picture.' },
  review: { title: 'Double-check everything.', text: 'You can edit any section before we proceed.' },
  creating: { title: 'Setting up your account.', text: 'This takes just a moment. Sit tight.' },
  offline: { title: 'Banking built for how you live.', text: 'Open a full-featured account in about 5 minutes.' },
  success: { title: 'You’re in. Welcome.', text: 'Your Veyra account is live.' },
}
const STEP = { personal: 1, contact: 2, otp: 2, idintro: 3, bvn: 3, nin: 3, faceintro: 4, facescan: 4, address: 5, review: 5 }
const ORDER = ['personal', 'contact', 'otp', 'idintro', 'bvn', 'nin', 'faceintro', 'facescan', 'address', 'review']
const EMPTY = { first: '', middle: '', last: '', dob: '', gender: '', phone: '', email: '', bvn: '', nin: '', bvnOk: false, ninOk: false, faceOk: false, street: '', city: '', state: '' }

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* private mode */ } }

export default function Onboarding() {
  const saved = useMemo(load, [])
  const [screen, setScreen] = useState('welcome')
  const [d, setD] = useState(saved?.data || EMPTY)
  const [editing, setEditing] = useState(false)
  const set = (k) => (e) => setD((p) => ({ ...p, [k]: typeof e === 'string' ? e : e.target.value }))

  useEffect(() => { document.title = 'Open an account — Veyra'; window.scrollTo(0, 0) }, [screen])
  useEffect(() => {
    if (ORDER.includes(screen)) save({ data: d, screen })
  }, [d, screen])

  const go = (s) => setScreen(s)
  const next = (s) => { if (editing) { setEditing(false); setScreen('review') } else setScreen(s) }
  const back = () => {
    if (editing) { setEditing(false); return setScreen('review') }
    const i = ORDER.indexOf(screen)
    setScreen(i <= 0 ? 'welcome' : ORDER[i - 1] === 'otp' ? 'contact' : ORDER[i - 1] === 'facescan' ? 'faceintro' : ORDER[i - 1])
  }
  const edit = (s) => { setEditing(true); setScreen(s) }

  const props = { d, set, setD, next, go, back, edit, saved }
  const Screen = SCREENS[screen]
  const centered = ['creating', 'offline'].includes(screen)
  const showBack = !['welcome', 'creating', 'success', 'offline'].includes(screen)
  return (
    <AuthLayout panel={PANELS[screen]} centered={centered} onBack={showBack ? back : null}>
      {STEP[screen] && <Stepper step={STEP[screen]} />}
      <div className="fade-step" key={screen}><Screen {...props} /></div>
    </AuthLayout>
  )
}

/* ------------------------------------------------------------------ */
function Welcome({ go, saved, setD }) {
  return (
    <>
      <span className="chip-time">About 5 minutes</span>
      <h1 style={{ fontSize: 30, maxWidth: 360 }}>Create your Veyra account</h1>
      <p className="sub">Open your account in a few simple steps. You’ll need your personal details, BVN, NIN and residential address.</p>
      <div className="need">
        <h4>What you’ll need</h4>
        <ul>
          <li><Smartphone size={15} />A valid phone number</li>
          <li><CreditCard size={15} />Your BVN (11 digits)</li>
          <li><IdCard size={15} />Your NIN (11 digits)</li>
          <li><Home size={15} />Your residential address</li>
        </ul>
      </div>
      <div className="stack">
        <button className="abtn" onClick={() => { setD(EMPTY); go('personal') }}>Start application</button>
        <button className="abtn outline" disabled={!saved} style={!saved ? { opacity: .55, cursor: 'not-allowed', background: '#fff' } : undefined} onClick={() => go('resume')}>Continue a saved application</button>
        <p className="muted-link">Already have an account? <Link to="/signin">Sign in</Link></p>
      </div>
    </>
  )
}

function Resume({ saved, go, setD }) {
  const idx = ORDER.indexOf(saved?.screen || 'personal')
  const items = [['Personal details', 1], ['Contact details', 3], ['Identity verification', 6], ['Facial verification', 8], ['Residential address', 9]]
  const cur = items.findIndex(([, end]) => idx < end)
  return (
    <>
      <div className="icon-badge"><Sparkles size={18} /></div>
      <h1>Welcome Back</h1>
      <p className="sub">We’ve saved your progress. Continue where you left off, no need to start over.</p>
      <div className="resume">
        {items.slice(0, Math.max(cur + 1, 1)).map(([l], i) => (
          <div key={l} className={i === cur ? 'cur' : ''}>
            {i < cur ? <CheckCircle2 size={14} color="#8f9bda" /> : <Circle size={14} />}{l}{i === cur && <span className="next">Next</span>}
          </div>
        ))}
      </div>
      <div className="stack">
        <button className="abtn" onClick={() => go(saved.screen === 'otp' ? 'contact' : saved.screen)}>Continue application</button>
        <button className="abtn outline" onClick={() => { localStorage.removeItem(KEY); setD(EMPTY); go('personal') }}>Start over</button>
      </div>
    </>
  )
}

function Personal({ d, set, next }) {
  const [touched, setTouched] = useState(false)
  const age = d.dob ? (Date.now() - new Date(d.dob)) / 3.15576e10 : 0
  const err = {
    first: !d.first.trim() && 'Enter your first name',
    last: !d.last.trim() && 'Enter your last name',
    dob: !d.dob ? 'Enter your date of birth' : age < 18 ? 'You must be at least 18 years old' : age > 110 ? 'Enter a valid date' : '',
    gender: !d.gender && 'Select your gender',
  }
  const ok = !Object.values(err).some(Boolean)
  const submit = (e) => { e.preventDefault(); setTouched(true); if (ok) next('contact') }
  return (
    <form onSubmit={submit} noValidate>
      <h1>Let’s start with you</h1>
      <p className="sub">Tell us a little about yourself.</p>
      <div className="form">
        <div className="row2">
          <Field label="First Name" error={touched && err.first}><input className={`input ${touched && err.first ? 'err' : ''}`} placeholder="Enter name" value={d.first} onChange={set('first')} autoComplete="given-name" /></Field>
          <Field label="Middle Name"><input className="input" placeholder="Enter name" value={d.middle} onChange={set('middle')} autoComplete="additional-name" /></Field>
        </div>
        <Field label="Last name" error={touched && err.last}><input className={`input ${touched && err.last ? 'err' : ''}`} placeholder="Enter name" value={d.last} onChange={set('last')} autoComplete="family-name" /></Field>
        <Field label="Date of birth" error={touched && err.dob}><input type="date" className={`input ${touched && err.dob ? 'err' : ''}`} value={d.dob} onChange={set('dob')} max={new Date().toISOString().slice(0, 10)} /></Field>
        <Field label="Gender" error={touched && err.gender}>
          <select className={`input ${touched && err.gender ? 'err' : ''}`} value={d.gender} onChange={set('gender')} required>
            <option value="" disabled>Select gender</option><option>Male</option><option>Female</option><option>Prefer not to say</option>
          </select>
        </Field>
        <button className="abtn" type="submit">Continue</button>
      </div>
    </form>
  )
}

function Contact({ d, set, next }) {
  const [touched, setTouched] = useState(false)
  const phone = d.phone.replace(/\D/g, '')
  const err = {
    phone: !/^0?[789][01]\d{8}$/.test(phone) && 'Enter a valid Nigerian phone number',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) && 'Enter a valid email address',
  }
  const submit = (e) => { e.preventDefault(); setTouched(true); if (!err.phone && !err.email) next('otp') }
  return (
    <form onSubmit={submit} noValidate>
      <h1>How can we reach you?</h1>
      <p className="sub">We’ll send a verification code to your phone number.</p>
      <div className="form">
        <Field label="Phone number" error={touched && err.phone}>
          <div className="input-wrap"><span className="prefix">+234</span>
            <input className={`input has-prefix ${touched && err.phone ? 'err' : ''}`} inputMode="tel" placeholder="80 0000 0000" value={d.phone} onChange={(e) => set('phone')(e.target.value.replace(/[^\d ]/g, '').slice(0, 13))} autoComplete="tel-national" />
          </div>
        </Field>
        <Field label="Email address" error={touched && err.email}><input className={`input ${touched && err.email ? 'err' : ''}`} type="email" placeholder="kolapo@example.com" value={d.email} onChange={set('email')} autoComplete="email" /></Field>
        <div className="note"><Info size={14} />We only use your contact details to verify your identity and send important account updates.</div>
        <button className="abtn" type="submit">Continue</button>
      </div>
    </form>
  )
}

const maskPhone = (p) => { const n = p.replace(/\D/g, '').replace(/^0/, ''); return `+234 ${n.slice(0, 2)}•• ••• ${n.slice(-4)}` }

function Otp({ d, next }) {
  const [code, setCode] = useState('')
  const [round, setRound] = useState(0)
  const [state, setState] = useState('idle') // idle | loading | expired
  const [shake, setShake] = useState(false)
  const left = useCountdown(31, [round])
  const verify = async () => {
    setState('loading'); await wait(900)
    if (left === 0) { setState('expired'); setShake(true); setTimeout(() => setShake(false), 450); return }
    next('idintro')
  }
  return (
    <>
      <h1>Verify your phone number</h1>
      <p className="sub">We sent a 6-digit verification code to <b>{maskPhone(d.phone)}</b>.</p>
      <OtpInput value={code} onChange={(v) => { setCode(v); if (state === 'expired') setState('idle') }} error={state === 'expired'} shake={shake} />
      {state === 'expired' && <div className="alert red">This code has expired. Request a new one to continue.</div>}
      <button className="abtn" disabled={code.length < 6 || state !== 'idle'} onClick={verify}>
        {state === 'loading' ? <><Loader2 size={16} className="spin" />Verifying…</> : 'Verify'}
      </button>
      <p className="resend">
        {left > 0 && state !== 'expired' ? <>Resend code in <b>{fmt(left)}</b></> :
          <button onClick={() => { setRound((r) => r + 1); setCode(''); setState('idle') }}>Resend code</button>}
      </p>
      <p className="demo-hint">Demo: any 6 digits work. Let the timer run out to see the expired-code state.</p>
    </>
  )
}

function IdIntro({ next }) {
  const items = [['Bank Verification Number (BVN)', 'Links your banking identity'], ['National ID Number (NIN)', 'Confirms your Nigerian identity'], ['Facial verification', 'Confirms it’s really you']]
  return (
    <>
      <div className="icon-badge"><ShieldCheck size={18} /></div>
      <h1>Let’s verify your identity</h1>
      <p className="sub">We need to confirm it’s really you before we create your account. This is a regulatory requirement for all Nigerian bank accounts.</p>
      <div className="list-cards">
        {items.map(([b, s], i) => <div className="lc" key={b}><span className="n">{i + 1}</span><span><b>{b}</b><small>{s}</small></span></div>)}
      </div>
      <div className="note" style={{ marginTop: 12 }}><Lock size={13} />Your information is encrypted in transit and used only for identity verification.</div>
      <button className="abtn" style={{ marginTop: 20 }} onClick={() => next('bvn')}>Continue</button>
    </>
  )
}

function IdNumber({ kind, d, set, setD, next }) {
  const isBvn = kind === 'bvn'
  const key = isBvn ? 'bvn' : 'nin'
  const okKey = isBvn ? 'bvnOk' : 'ninOk'
  const [state, setState] = useState(d[okKey] ? 'ok' : 'idle') // idle loading ok fail
  const val = d[key]
  const verify = async () => {
    setState('loading'); await wait(1400)
    if (!isBvn && val === '12893008288') return setState('fail')
    setD((p) => ({ ...p, [okKey]: true })); setState('ok')
  }
  return (
    <>
      <h1>Enter your {isBvn ? 'BVN' : 'NIN'}</h1>
      <p className="sub">{isBvn ? 'Enter your 11-digit Bank Verification Number to securely verify your banking identity.' : 'Enter your 11-digit National Identification Number to securely verify your identity.'}</p>
      {state === 'ok' ? (
        <>
          <div className="verified"><span className="ck"><Check size={15} /></span><span><b>{isBvn ? 'BVN' : 'NIN'} verified</b><small>Your {isBvn ? 'banking' : 'national'} identity is confirmed</small></span></div>
          <button className="abtn" onClick={() => next(isBvn ? 'nin' : 'faceintro')}>{isBvn ? 'Continue to NIN' : 'Continue to face verification'}</button>
        </>
      ) : (
        <div className="form">
          <Field label={isBvn ? 'BVN' : 'NIN'}>
            <input className={`input ${state === 'fail' ? 'err' : ''}`} inputMode="numeric" placeholder="00000000000" value={val}
              onChange={(e) => { set(key)(e.target.value.replace(/\D/g, '').slice(0, 11)); if (state === 'fail') setState('idle') }} />
          </Field>
          {state === 'fail'
            ? <div className="alert red" style={{ margin: 0 }}>Verification failed - tap to retry<button onClick={verify} aria-label="Retry"><RotateCw size={14} /></button></div>
            : <div className="note"><Info size={14} />Your information is encrypted and used only to verify your identity.</div>}
          <button className="abtn" disabled={val.length !== 11 || state === 'loading'} onClick={verify}>
            {state === 'loading' ? <><Loader2 size={16} className="spin" />Verifying…</> : `Verify ${isBvn ? 'BVN' : 'NIN'}`}
          </button>
          {!isBvn && <p className="demo-hint" style={{ marginTop: 0 }}>Demo: try <code>12893008288</code> to see a failed verification.</p>}
        </div>
      )}
    </>
  )
}

function FaceIntro({ next }) {
  const tips = [[Sun, 'Good lighting', 'Find a well-lit area'], [ScanFace, 'Face the camera', 'Look directly at the lens'], [GlassesIcon, 'Remove coverings', 'No glasses, hats or masks']]
  return (
    <>
      <h1>Verify it’s really you</h1>
      <p className="sub">We’ll use a quick facial check to confirm your identity. This only takes about 30 seconds.</p>
      <div className="list-cards">
        {tips.map(([I, b, s]) => <div className="lc" key={b}><span className="n"><I size={13} /></span><span><b>{b}</b><small>{s}</small></span></div>)}
      </div>
      <button className="abtn" style={{ marginTop: 24 }} onClick={() => next('facescan')}>Continue to face verification</button>
    </>
  )
}

const PROMPTS = ['Position your face inside the frame', 'Look straight ahead', 'Turn your head slightly left', 'Turn your head slightly right']

function FaceScan({ setD, next, back }) {
  const [phase, setPhase] = useState('start') // start scanning failed done
  const [i, setI] = useState(0)
  const [cam, setCam] = useState(false)
  const video = useRef(null)
  const stream = useRef(null)
  const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam(false) }

  const run = async (useCamera) => {
    setI(0)
    if (useCamera && navigator.mediaDevices?.getUserMedia) {
      try {
        stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
        setCam(true)
      } catch { setPhase('failed'); return }
    }
    setPhase('scanning')
  }
  useEffect(() => { run(true); return stop }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (cam && video.current && stream.current) video.current.srcObject = stream.current }, [cam, phase])
  useEffect(() => {
    if (phase !== 'scanning') return
    if (i >= PROMPTS.length) { stop(); setD((p) => ({ ...p, faceOk: true })); setPhase('done'); return }
    const t = setTimeout(() => setI((x) => x + 1), 2300)
    return () => clearTimeout(t)
  }, [phase, i]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <h1>Facial verification</h1>
      <p className="sub">Follow the instructions below.</p>
      {phase === 'done' && (
        <div className="center" style={{ marginTop: 34 }}>
          <div className="big-ic"><Check size={24} /></div>
          <b style={{ color: 'var(--blue)', fontWeight: 500 }}>Verification complete</b>
          <p className="sub" style={{ marginTop: 6, fontSize: 12.5 }}>Your identity has been confirmed.</p>
          <button className="abtn" style={{ marginTop: 26 }} onClick={() => next('address')}>Continue</button>
        </div>
      )}
      {phase === 'failed' && (
        <div style={{ marginTop: 26 }}>
          <div className="alert amber">Verification failed - tap to retry<button onClick={() => run(true)} aria-label="Retry"><RotateCw size={14} /></button></div>
          <ul className="tips">
            {['Ensure you’re in a well-lit environment', 'Face the camera directly', 'Remove glasses or face coverings'].map((t) => <li key={t}><i><Check size={10} strokeWidth={3} /></i>{t}</li>)}
          </ul>
          <button className="abtn" onClick={() => run(false)}>Try Again</button>
          <p className="demo-hint">We couldn’t access your camera. “Try Again” runs a simulated check for this demo.</p>
        </div>
      )}
      {(phase === 'scanning' || phase === 'start') && (
        <>
          <div className="scanner">
            {cam ? <video ref={video} autoPlay playsInline muted /> : <UserRound size={44} strokeWidth={1.2} className="ph" />}
            <span className="corner tl" /><span className="corner tr" /><span className="corner bl" /><span className="corner br" />
            {phase === 'scanning' && <span className="line" />}
          </div>
          <p className="prompt" key={i}>{phase === 'start' ? 'Starting camera…' : PROMPTS[Math.min(i, PROMPTS.length - 1)]}</p>
          <div className="pdots">{PROMPTS.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
          <button className="abtn outline" onClick={() => { stop(); back() }}>Cancel</button>
        </>
      )}
    </>
  )
}

function Address({ d, set, next }) {
  const ok = d.street.trim() && d.city.trim() && d.state
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ok) next('review') }}>
      <h1>Where do you live?</h1>
      <p className="sub">Enter your current residential address.</p>
      <div className="form">
        <Field label="Street address"><input className="input" placeholder="Enter address" value={d.street} onChange={set('street')} autoComplete="street-address" /></Field>
        <div className="row2">
          <Field label="City"><input className="input" placeholder="Enter city" value={d.city} onChange={set('city')} autoComplete="address-level2" /></Field>
          <Field label="State">
            <select className="input" value={d.state} onChange={set('state')} required>
              <option value="" disabled>Select state</option>{STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <button className="abtn" type="submit" disabled={!ok}>Continue</button>
      </div>
    </form>
  )
}

function Review({ d, edit, go }) {
  const name = [d.first, d.middle, d.last].filter(Boolean).join(' ')
  const S = ({ title, to, rows }) => (
    <div className="rv">
      <div className="hd"><b>{title}</b><button onClick={() => edit(to)}>Edit</button></div>
      {rows.map(([k, v]) => <div className="r" key={k}><span>{k}</span><em>{v || '—'}</em></div>)}
    </div>
  )
  return (
    <>
      <h1>Review your details</h1>
      <p className="sub">Make sure everything is correct before we create your account.</p>
      <div className="review">
        <S title="PERSONAL INFORMATION" to="personal" rows={[['Full name', name], ['Date of birth', d.dob], ['Gender', d.gender]]} />
        <S title="CONTACT" to="contact" rows={[['Phone', `+234 ${d.phone.replace(/\D/g, '').replace(/^0/, '')}`], ['Email', d.email]]} />
        <S title="IDENTITY" to="bvn" rows={[['BVN', d.bvnOk ? '••••••••••• ✓' : 'Not verified'], ['NIN', d.ninOk ? '••••••••••• ✓' : 'Not verified'], ['Facial verification', d.faceOk ? 'Completed ✓' : 'Pending']]} />
        <S title="RESIDENTIAL ADDRESS" to="address" rows={[['Address', d.street], ['City', d.city], ['State', d.state]]} />
      </div>
      <button className="abtn" style={{ marginTop: 20 }} onClick={() => go(navigator.onLine ? 'creating' : 'offline')}>Continue</button>
    </>
  )
}

function Creating({ go }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n < 3) { const t = setTimeout(() => setN(n + 1), 1100); return () => clearTimeout(t) }
    const t = setTimeout(() => go(navigator.onLine ? 'success' : 'offline'), 600)
    return () => clearTimeout(t)
  }, [n, go])
  const items = ['Identity verified', 'Details confirmed', 'Creating account']
  return (
    <>
      <div className="big-ic"><Loader2 size={24} className="spin" /></div>
      <h1 style={{ fontSize: 24 }}>Creating your account</h1>
      <p className="sub">We’re setting up your Veyra account securely.</p>
      <ul className="progress-list">
        {items.map((t, i) => <li key={t} className={i < n ? 'done' : ''}><span className="c">{i < n ? <Check size={10} strokeWidth={3} /> : <Circle size={6} fill="currentColor" />}</span>{t}</li>)}
      </ul>
    </>
  )
}

function Offline({ go }) {
  return (
    <>
      <div className="big-ic"><WifiOff size={22} /></div>
      <h1 style={{ fontSize: 24 }}>Connection interrupted</h1>
      <p className="sub">We couldn’t complete this step. Your progress is safe, check your connection and try again.</p>
      <p className="sub" style={{ fontSize: 12, color: '#99a1af', marginTop: 8 }}>Nothing has been lost. You can continue right where you left off.</p>
      <button className="abtn" style={{ marginTop: 22 }} onClick={() => go(navigator.onLine ? 'creating' : 'offline')}>Try again</button>
    </>
  )
}

function Success({ d }) {
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const acct = useMemo(() => {
    const seed = [...(d.bvn + d.phone)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1e10, 7)
    return String(2048000000 + (seed % 951999999)).padStart(10, '0')
  }, [d.bvn, d.phone])
  useEffect(() => { localStorage.removeItem(KEY) }, [])
  const pretty = `${acct.slice(0, 4)} ${acct.slice(4, 8)} ${acct.slice(8)}`
  const copy = async () => { try { await navigator.clipboard.writeText(acct) } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 2000) }
  const full = [d.last, d.first, d.middle].filter(Boolean).join(' ').toUpperCase() || 'VEYRA CUSTOMER'
  return (
    <>
      <div className="success-badge"><span className="ck"><Check size={14} /></span><span><b>Account created successfully</b><small>Welcome to Veyra</small></span></div>
      <h1>Your Veyra account is ready.</h1>
      <p className="sub">Welcome, {d.first || 'there'}. Your account has been successfully created.</p>
      <div className="acct">
        <div className="top"><small>Available balance</small><span className="av">{(d.first[0] || 'V') + (d.last[0] || '')}</span></div>
        <div className="bal">₦0.00</div>
        <small>Account number</small>
        <div className="num">{pretty}<button className={`copy ${copied ? 'ok' : ''}`} onClick={copy}>{copied ? <Check size={11} /> : <Copy size={11} />}{copied ? 'Copied' : 'Copy'}</button></div>
        <div className="name">{full}</div>
      </div>
      <div className="stack" style={{ marginTop: 20 }}>
        <button className="abtn" onClick={() => navigate('/signin')}>Go to my account</button>
        <button className="abtn outline" onClick={copy}>Fund my account</button>
      </div>
    </>
  )
}

const SCREENS = {
  welcome: Welcome, resume: Resume, personal: Personal, contact: Contact, otp: Otp, idintro: IdIntro,
  bvn: (p) => <IdNumber kind="bvn" {...p} />, nin: (p) => <IdNumber kind="nin" {...p} />,
  faceintro: FaceIntro, facescan: FaceScan, address: Address, review: Review, creating: Creating, offline: Offline, success: Success,
}
