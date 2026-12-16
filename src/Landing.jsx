import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check, LayoutGrid, Plus, AlignLeft, TrendingUp, Clock, ShieldCheck, Lock, Users,
  ArrowUpRight, ArrowRight, User, Download, Menu, X, Wifi,
} from 'lucide-react'

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }),
      { threshold: 0.12 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const links = [['Personal', '#ecosystem'], ['Business', '#business'], ['Utilities', '#more'], ['Why Veyra', '#confidence']]
  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" className="logo" aria-label="Veyra home"><img src="/img/logo.avif" alt="Veyra" width="105" height="30" /></Link>
        <nav className="nav-links">{links.map(([l, h]) => <a key={l} href={h}>{l}</a>)}</nav>
        <div className="nav-cta">
          <Link to="/signin" className="signin">Sign in</Link>
          <Link to="/signup" className="btn btn-primary">Open an account</Link>
        </div>
        <button className="menu-btn" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
      </div>
      <div className={`mobile-menu ${open ? 'open' : ''}`}>
        {links.map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)}>{l}</a>)}
        <Link to="/signin" onClick={() => setOpen(false)}>Sign in</Link>
        <Link to="/signup" className="btn btn-primary">Open an account</Link>
      </div>
    </header>
  )
}

export function VCard({ style }) {
  return (
    <div className="vcard" style={style}>
      <div className="row"><span className="chip" /><Wifi size={14} style={{ transform: 'rotate(90deg)', opacity: 0.6 }} /></div>
      <div>
        <div className="brand">VEYRA</div>
        <div className="row" style={{ marginTop: 4 }}><span className="num">•••• •••• •••• 4291</span><span className="mc"><i /><i /></span></div>
      </div>
    </div>
  )
}

export function Toast() {
  return (
    <div className="toast">
      <span className="ic"><Check size={14} color="#3a2a00" /></span>
      <span><b>Transfer sent</b><small>₦25,000 · just now</small></span>
    </div>
  )
}

export function Balance() {
  return <div className="balance"><small>BALANCE</small><b>₦487,200</b></div>
}

function Hero() {
  return (
    <section className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="pill-tag plain">Utility banking, in one account</span>
          <h1>Your money.Your<br /><span className="nowrap">utilities. <em>One place.</em></span></h1>
          <p className="lead">Bank, pay bills, manage your everyday utilities, save, borrow and grow your money, all from one account.</p>
          <div className="hero-btns">
            <Link to="/signup" className="btn btn-primary">Open an account</Link>
            <a href="#ecosystem" className="btn btn-ghost">Explore Veyra</a>
          </div>
          <div className="hero-checks">
            {['Open an account in minutes', 'Secure identity verification', 'CBN regulated'].map((t) => (
              <span key={t}><Check size={12} strokeWidth={3} />{t}</span>
            ))}
          </div>
        </div>
        <div className="hero-art">
          {[560, 420, 280].map((s) => <span key={s} className="orbit" style={{ width: s, height: s }} />)}
          <img className="person" src="/img/hero.avif" alt="Smiling Veyra customer holding a phone" width="640" height="637" fetchpriority="high" />
          <div className="float" style={{ right: '2%', top: '38%', animationDelay: '-1s' }}><Toast /></div>
          <div className="float" style={{ right: '4%', top: '55%', animationDelay: '-3s' }}><VCard /></div>
          <div className="float" style={{ left: '22%', bottom: '4%', animationDelay: '-2s' }}><Balance /></div>
        </div>
      </div>
    </section>
  )
}

const ECO = [
  { t: 'Bank', d: 'Everyday banking for your money.', I: LayoutGrid },
  { t: 'Pay', d: 'Bills, transfers and everyday payments.', I: Plus },
  { t: 'Manage', d: 'Utility and financial accounts in one place.', I: AlignLeft },
  { t: 'Grow', d: 'Save and invest toward your goals.', I: TrendingUp },
  { t: 'Access', d: 'Get financing products when you need them.', I: Clock },
]

function Ecosystem() {
  const [active, setActive] = useState(0)
  return (
    <section className="block eco" id="ecosystem">
      <div className="container">
        <div className="section-head reveal">
          <span className="pill-tag">The Veyra ecosystem</span>
          <h2 className="h-display">Everything your everyday money needs.</h2>
          <p className="lead">One account built around the way you actually use your money, from paying bills and managing utilities to saving, borrowing and investing.</p>
        </div>
        <div className="eco-grid reveal">
          {ECO.map(({ t, d, I }, i) => (
            <div key={t} className={`eco-card ${active === i ? 'active' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
              <span className="ic"><I size={16} /></span>
              <h3>{t}</h3><p>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function More() {
  const items = [
    ['SAVE', 'Save for what matters', 'Build toward your goals with savings products designed for you.'],
    ['ACCESS', 'Get access when you need it', "Explore loan products when life doesn't wait."],
    ['INVEST', 'Invest for what’s next', 'Put your money to work towards longer-term goals.'],
  ]
  return (
    <section className="block more" id="more" style={{ paddingTop: 30 }}>
      <div className="container">
        <div className="reveal">
          <span className="pill-tag">Beyond the everyday account</span>
          <h2 className="h-display">More than a bank account.</h2>
          <p className="lead">When you need more from your money, Veyra gives you room to save, access financing and invest toward what’s next.</p>
        </div>
        <div className="more-grid reveal">
          {items.map(([tag, h, p]) => (
            <div key={tag} className="more-card"><span className="mini-tag">{tag}</span><h3>{h}</h3><p>{p}</p></div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Confidence() {
  const items = [
    [ShieldCheck, 'Licensed', 'Veyra Bank is a CBN-licensed digital microfinance bank.'],
    [Lock, 'Secure', 'Your identity and financial information are protected throughout your banking experience.'],
    [Users, 'Built for everyday Nigerians', 'Banking and utility services brought together around everyday financial needs.'],
  ]
  return (
    <section className="container" id="confidence">
      <div className="confidence reveal">
        <div className="confidence-inner">
          <span className="pill-tag dark">Beyond the everyday account</span>
          <h2>Bank with confidence.</h2>
          <p className="lead">A financial experience should feel clear, dependable and built around the needs of everyday people.</p>
          <div className="conf-grid">
            {items.map(([I, h, p]) => (
              <div key={h} className="conf-card"><I size={26} strokeWidth={1.6} /><h3>{h}</h3><p>{p}</p></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Business() {
  const bars = [38, 52, 34, 66, 48, 72, 60, 76, 62]
  return (
    <section className="block biz" id="business">
      <div className="container">
        <div className="section-head reveal">
          <h2 className="h-display">Unleash the Full Potential of Your Business.</h2>
          <p className="lead">Power your business with smarter banking solutions designed to help you manage, grow, and move your money with confidence.</p>
        </div>
        <div className="bento reveal">
          <div className="bx bx-corp">
            <div className="top"><span className="corp-tag">Corporate</span><a className="round-ic" href="#business" aria-label="Corporate banking"><ArrowUpRight size={15} /></a></div>
            <div className="bars">{bars.map((h, i) => <i key={i} className={i === 7 ? 'hi' : ''} style={{ height: `${h}%` }} />)}</div>
            <div className="treasury"><span className="n">₦</span><span><b>Treasury Mgmt</b><small>FX · Trade Finance</small></span></div>
            <div className="foot">
              <h3>Corporate Banking</h3>
              <p>Discover tailored corporate banking solutions to manage your business finances, including treasury management and foreign exchange services.</p>
            </div>
          </div>
          <div className="loans-col">
            <div className="bx bx-loans">
              <div className="top"><h3>Business<br />Loans</h3><a className="round-ic" href="#business" aria-label="Business loans"><ArrowRight size={15} /></a></div>
              <div className="advisor">
                <div className="hd"><span className="av">V</span>Veyra Advisor<small>Today</small></div>
                <p>You qualify for up to <b>₦50M</b> working capital. Approval in 48 hours with flexible repayment terms.</p>
              </div>
            </div>
            <div className="bx bx-insight">
              <p>Get insights into your loan eligibility, repayment schedule, and business cash flow.</p>
              <a className="go" href="#business" aria-label="Get insights"><ArrowUpRight size={16} /></a>
            </div>
          </div>
          <div className="bx bx-cards">
            <span className="person"><User size={16} /></span>
            <div className="cardstack">
              <i /><i />
              <div className="front">
                <span className="chip" />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <span><span style={{ fontSize: 8, opacity: .7, letterSpacing: '.12em' }}>1UBANK</span><br /><span className="num">•••• •••• •••• 4821</span></span>
                  <span className="mc"><i /><i /></span>
                </div>
              </div>
            </div>
            <div className="foot">
              <h3>Card Solutions</h3>
              <button className="btn-explore">Explore</button>
            </div>
          </div>
        </div>
        <div className="bento-row reveal">
          <div className="sm">
            <div className="vis"><div className="posdev" /></div>
            <h4>POS</h4><p>Seamless and secure payment experiences for business owners and individual customers.</p>
            <a className="more-link" href="#pos">Learn more <ArrowUpRight size={12} /></a>
          </div>
          <div className="sm dark">
            <div className="vis"><div className="code">
              <div><span className="m">POST</span> <span className="p">/v1/payments</span></div>
              <div><span className="g">GET</span> <span className="p">/v1/utilities</span></div>
              <div><span className="u">PUT</span> <span className="p">/v1/accounts</span></div>
            </div></div>
            <h4>APIs</h4><p>Secure APIs for seamless transactions and utility payments. Integrate with our documentation.</p>
            <a className="more-link" href="#business">Learn more <ArrowUpRight size={12} /></a>
          </div>
          <div className="sm">
            <div className="vis"><div className="minibars">{[20, 30, 28, 40, 44, 38, 62, 90].map((h, i) => <i key={i} className={i >= 6 ? 'b' : ''} style={{ height: `${h}%` }} />)}</div></div>
            <h4>Investments</h4><p>Asset management and retirement planning products to help your business grow and thrive.</p>
            <a className="more-link" href="#business">Learn more <ArrowUpRight size={12} /></a>
          </div>
          <div className="sm">
            <div className="vis"><div className="va-list">
              <div><i style={{ background: '#2238b4' }} />Operations<b>₦12.4M</b></div>
              <div><i style={{ background: '#91da02' }} />Payroll<b>₦3.2M</b></div>
              <div><i style={{ background: '#fec52e' }} />Escrow<b>₦8.7M</b></div>
            </div></div>
            <h4>Virtual Accounts</h4><p>Manage business finances efficiently with virtual account solutions for streamlined operations.</p>
            <a className="more-link" href="#business">Learn more <ArrowUpRight size={12} /></a>
          </div>
        </div>
        <div className="biz-foot">
          <div className="chips"><a href="#business">Contact Sales</a><a href="#business">Download Brochure <Download size={11} style={{ display: 'inline', verticalAlign: -1 }} /></a><a href="#business">View All Products</a></div>
          <span>Where Your Business Grows</span>
        </div>
      </div>
    </section>
  )
}

function Duo() {
  return (
    <section className="container" id="pos" style={{ paddingTop: 20, paddingBottom: 110 }}>
      <div className="duo reveal">
        <div className="duo-card duo-pos">
          <span className="pill-tag lav" style={{ alignSelf: 'flex-start', textTransform: 'none', letterSpacing: 0, fontWeight: 500 }}>Hardware</span>
          <h3>Introducing Veyra POS</h3>
          <p>We are proud to play a defining role in developing and supporting Africa’s fintechs to help transform digital finance and banking to purchase utilities.</p>
          <a href="#pos" className="btn btn-primary">Learn More <ArrowRight size={14} /></a>
          <img className="device" src="/img/pos.avif" alt="Veyra POS terminal" width="200" height="299" />
          <div className="feat-chips">{['NFC Payments', 'Card Reader', 'Receipt Printer', 'Utility Payments'].map((c) => <span key={c}>{c}</span>)}</div>
        </div>
        <div className="duo-card duo-fin">
          <span className="pill-tag glass" style={{ alignSelf: 'flex-start', textTransform: 'none', letterSpacing: 0, fontWeight: 500 }}>Financing</span>
          <h3>Assets and Infrastructure<br />Financing</h3>
          <p>We are proud to play a defining role in developing and supporting Africa’s fintechs to help transform digital finance and banking to purchase utilities.</p>
          <a href="#pos" className="btn btn-white">Learn More <ArrowRight size={14} /></a>
          <div className="photo">
            <img src="/img/engineer.avif" alt="Engineer at an infrastructure project" />
            <div className="tags"><span>₦200M Max</span><span>Infrastructure loans</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Started() {
  const steps = [['01', 'Create your account', 'Tell us a little about yourself'], ['02', 'Verify your Identity', 'Complete secure BVN, NIN and identity verification.'], ['03', 'Start banking', 'Your account is ready to use.']]
  return (
    <section className="block started">
      <div className="container">
        <div className="section-head reveal">
          <span className="pill-tag">Getting started</span>
          <h2 className="h-display">Get started in minutes</h2>
          <p className="lead">A simple onboarding journey designed to get you from sign-up to everyday banking with less uncertainty.</p>
        </div>
        <div className="steps-grid reveal">
          {steps.map(([n, h, p]) => <div key={n} className="step-card"><span className="no">{n}</span><h3>{h}</h3><p>{p}</p></div>)}
        </div>
        <div className="center"><Link to="/signup" className="btn btn-primary">Open an account</Link></div>
      </div>
    </section>
  )
}

function Cta() {
  return (
    <section className="container" style={{ paddingTop: 90 }}>
      <div className="cta-box reveal">
        <span className="eyebrow">YOUR NEXT MOVE</span>
        <h2 className="h-display">Ready to put your everyday banking in one place?</h2>
        <p className="small">Open your Veyra account and get started.</p>
        <Link to="/signup" className="btn btn-primary">Open an account</Link>
        <p className="small">Already have an account? <Link to="/signin">Sign In</Link></p>
      </div>
    </section>
  )
}

function Footer() {
  const cols = {
    Products: ['Personal Banking', 'Business Banking', 'Veyra Banking', 'Savings', 'Loans', 'Investments'],
    Company: ['About', 'Contact', 'Help Centre', 'Blog'],
    Legal: ['Privacy Policy', 'Terms of Service', 'Security', 'Cookie Policy'],
    Support: ['Help Centre', 'Contact Support', 'FAQs', 'Complaints'],
  }
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div><span className="logo"><img src="/img/logowhite.avif" alt="Veyra" width="91" height="26" /></span><p className="tagline">A CBN-licensed digital microfinance bank for everyday Nigerians.</p></div>
          {Object.entries(cols).map(([h, ls]) => (
            <div key={h}><h5>{h}</h5><ul>{ls.map((l) => <li key={l}><a href="#">{l}</a></li>)}</ul></div>
          ))}
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Veyra. All rights reserved.</span><span>Design & build by Kolapo Akinlade · OneUtility assessment</span></div>
      </div>
    </footer>
  )
}

export default function Landing() {
  useReveal()
  useEffect(() => { document.title = 'Veyra — Your money. Your utilities. One place.' }, [])
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Ecosystem />
        <More />
        <Confidence />
        <Business />
        <Duo />
        <Started />
        <Cta />
      </main>
      <Footer />
    </>
  )
}
