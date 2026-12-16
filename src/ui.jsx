import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export function Field({ label, error, children }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      {children}
      {error && <div className="hint">{error}</div>}
    </div>
  )
}

export function PasswordInput(props) {
  const [show, setShow] = useState(false)
  return (
    <div className="input-wrap">
      <input {...props} type={show ? 'text' : 'password'} className="input" style={{ paddingRight: 44 }} />
      <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  )
}

export function OtpInput({ value, onChange, error, shake }) {
  const refs = useRef([])
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '')
  useEffect(() => { refs.current[0]?.focus() }, [])
  const set = (i, v) => {
    const d = v.replace(/\D/g, '')
    if (d.length > 1) { // paste
      const next = (value.slice(0, i) + d).slice(0, 6)
      onChange(next); refs.current[Math.min(next.length, 5)]?.focus(); return
    }
    const arr = digits.slice(); arr[i] = d
    onChange(arr.join('').slice(0, 6))
    if (d && i < 5) refs.current[i + 1]?.focus()
  }
  const key = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus()
  }
  return (
    <div className={`otp ${error ? 'error' : ''} ${shake ? 'shake' : ''}`}>
      {digits.map((d, i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={6} value={d} className={d ? 'filled' : ''} aria-label={`Digit ${i + 1}`}
          onChange={(e) => set(i, e.target.value)} onKeyDown={(e) => key(i, e)} onFocus={(e) => e.target.select()} />
      ))}
    </div>
  )
}

export function useCountdown(start, deps = []) {
  const [left, setLeft] = useState(start)
  useEffect(() => {
    setLeft(start)
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return left
}

export const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
