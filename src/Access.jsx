import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, ShieldCheck, Lock, Check, Loader2, Circle, CheckCircle2 } from 'lucide-react'
import AuthLayout from './AuthLayout.jsx'
import { Field, PasswordInput, OtpInput, useCountdown, fmt, wait } from './ui.jsx'

const PANEL = { title: 'Banking built for how you live.', text: 'Open a full-featured account in about 5 minutes.' }
const isId = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || /^(\+?234|0)?[789][01]\d{8}$/.test(v.replace(/\s/g, ''))

export function SignIn() {
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [state, setState] = useState('idle')
  const [err, setErr] = useState('')
  useEffect(() => { document.title = 'Sign in — Veyra' }, [])
  const submit = async (e) => {
    e.preventDefault()
    if (!isId(id)) return setErr('Enter a valid email address or phone number')
    if (pw.length < 6) return setErr('Enter your password')
    setErr(''); setState('loading'); await wait(1200); setState('done')
  }
  if (state === 'done') {
    return (
      <AuthLayout panel={{ title: 'You’re in. Welcome.', text: 'Your Veyra account is live.' }} centered>
        <div className="fade-step center">
          <div className="big-ic"><Check size={24} /></div>
          <h1 style={{ fontSize: 24 }}>Signed in</h1>
          <p className="sub">This is a design prototype, so the dashboard isn’t part of this build. Thanks for exploring Veyra!</p>
          <Link to="/" className="abtn" style={{ marginTop: 22 }}>Back to home</Link>
        </div>
      </AuthLayout>
    )
  }
  return (
    <AuthLayout panel={PANEL}>
      <form className="fade-step" onSubmit={submit} noValidate>
        <p className="eyebrow-app">Welcome back</p>
        <h1>Sign in to Veyra</h1>
        <p className="sub">Enter your email or phone number and password to continue.</p>
        <div className="form">
          <Field label="Email address"><input className={`input ${err && !isId(id) ? 'err' : ''}`} placeholder="kolapo@example.com" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" /></Field>
          <Field label="Password" error={err}><PasswordInput placeholder="Your password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></Field>
          <div style={{ textAlign: 'right', marginTop: -6 }}><Link to="/forgot-password" style={{ fontSize: 12.5, color: 'var(--blue)' }}>Forgot password?</Link></div>
          <button className="abtn" type="submit" disabled={state === 'loading'}>{state === 'loading' ? <><Loader2 size={16} className="spin" />Signing in…</> : 'Sign in'}</button>
          <p className="muted-link">Don’t have an account? <Link to="/signup">Open an account</Link></p>
        </div>
      </form>
    </AuthLayout>
  )
}

const maskEmail = (v) => v.includes('@') ? `${v.slice(0, 2)}•••@${v.split('@')[1]}` : `+234 ${v.replace(/\D/g, '').slice(-10, -8)}•• ••• ${v.slice(-4)}`

export function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState('request')
  const [id, setId] = useState('')
  const [code, setCode] = useState('')
  const [round, setRound] = useState(0)
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)
  const [touched, setTouched] = useState(false)
  const left = useCountdown(31, [round, step])
  useEffect(() => { document.title = 'Reset password — Veyra' }, [])

  const rules = [[pw.length >= 8, 'At least 8 characters'], [/[A-Z]/.test(pw), 'One uppercase letter'], [/\d/.test(pw), 'One number']]
  const strong = rules.every(([ok]) => ok)
  const act = async (fn) => { setBusy(true); await wait(1100); setBusy(false); fn() }
  const back = { request: null, inbox: () => setStep('request'), password: () => setStep('inbox') }[step]
  const panel = step === 'done' ? { title: 'You’re in. Welcome.', text: 'Your Veyra account is live.' } : PANEL

  return (
    <AuthLayout panel={panel} onBack={back} centered={step === 'done'}>
      <div className="fade-step" key={step}>
        {step === 'request' && (
          <form onSubmit={(e) => { e.preventDefault(); setTouched(true); if (isId(id)) act(() => setStep('inbox')) }} noValidate>
            <div className="icon-badge"><Mail size={17} /></div>
            <h1>Forgot your password?</h1>
            <p className="sub">No problem. Enter the email or phone number linked to your account and we’ll send you a reset code.</p>
            <div className="form">
              <Field label="Email or phone number" error={touched && !isId(id) && 'Enter your email or phone number'}>
                <input className={`input ${touched && !isId(id) ? 'err' : ''}`} placeholder="kolapo@example.com" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" />
              </Field>
              <button className="abtn" disabled={busy}>{busy ? <><Loader2 size={16} className="spin" />Sending…</> : 'Send reset code'}</button>
              <p className="muted-link">Remembered it? <Link to="/signin">Sign in</Link></p>
            </div>
          </form>
        )}
        {step === 'inbox' && (
          <>
            <div className="icon-badge"><ShieldCheck size={17} /></div>
            <h1>Check your inbox</h1>
            <p className="sub">We sent a 6-digit verification code to <b>{maskEmail(id)}</b>. Enter it below.</p>
            <OtpInput value={code} onChange={setCode} />
            <button className="abtn" disabled={code.length < 6 || busy} onClick={() => act(() => setStep('password'))}>{busy ? <><Loader2 size={16} className="spin" />Verifying…</> : 'Verify code'}</button>
            <p className="resend">{left > 0 ? <>Resend code in <b>{fmt(left)}</b></> : <button onClick={() => { setRound((r) => r + 1); setCode('') }}>Resend code</button>}</p>
          </>
        )}
        {step === 'password' && (
          <form onSubmit={(e) => { e.preventDefault(); if (strong && pw === pw2) act(() => setStep('done')) }}>
            <div className="icon-badge"><Lock size={17} /></div>
            <h1>Create a new password</h1>
            <p className="sub">Choose a strong password you haven’t used before.</p>
            <div className="form">
              <Field label="New Password">
                <PasswordInput placeholder="Enter new password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
                <ul className="checklist">{rules.map(([ok, t]) => <li key={t} className={ok ? 'ok' : ''}>{ok ? <CheckCircle2 size={15} /> : <Circle size={15} color="#b8bdc9" />}{t}</li>)}</ul>
              </Field>
              <Field label="Confirm new Password" error={pw2 && pw !== pw2 && 'Passwords don’t match'}>
                <PasswordInput placeholder="Re-enter your password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
              </Field>
              <button className="abtn" disabled={!strong || pw !== pw2 || busy}>{busy ? <><Loader2 size={16} className="spin" />Resetting password…</> : 'Set new password'}</button>
            </div>
          </form>
        )}
        {step === 'done' && (
          <>
            <div className="big-ic"><Check size={24} /></div>
            <h1 style={{ fontSize: 24 }}>Password reset</h1>
            <p className="sub">Your password has been updated. You can now sign in with your new password.</p>
            <button className="abtn" style={{ marginTop: 22 }} onClick={() => navigate('/signin')}>Sign in to your account</button>
          </>
        )}
      </div>
    </AuthLayout>
  )
}
