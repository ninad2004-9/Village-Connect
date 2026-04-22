import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiRegister } from '../api/auth'
import { apiFetchVillages, apiRegisterVillage } from '../api/villages'

// ── Shared helpers ────────────────────────────────────────────────────────────
const STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa',
  'Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala',
  'Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland',
  'Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura',
  'Uttar Pradesh','Uttarakhand','West Bengal',
]

function FieldError({ msg }) {
  if (!msg) return null
  return <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><span>⚠</span>{msg}</p>
}

function InputField({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
      <FieldError msg={error} />
    </div>
  )
}

// ── LEFT PANEL ────────────────────────────────────────────────────────────────
function LeftPanel() {
  return (
    <div className="hidden lg:flex lg:w-5/12 bg-village-green flex-col justify-between p-12 relative overflow-hidden">
      <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-white/5" />
      <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-white/5" />
      <div className="absolute top-1/2 -left-10 w-48 h-48 rounded-full bg-village-green-light/10" />

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-village-green-light rounded-full flex items-center justify-center">
            <span className="text-village-green font-bold text-lg">V</span>
          </div>
          <span className="font-display font-bold text-2xl text-white tracking-tight">
            Village<span className="text-village-green-light">Connect</span>
          </span>
        </div>
        <h1 className="font-display font-bold text-5xl text-white leading-tight mb-6">
          Empowering<br />
          <span className="text-village-green-light">Rural India</span><br />
          Together
        </h1>
        <p className="text-green-200 text-lg leading-relaxed max-w-sm">
          Raise your voice. File complaints. Track resolutions. Connect your village to the services it deserves.
        </p>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-4">
        {[
          { label: 'Villages', value: '8+' },
          { label: 'Complaints', value: '120+' },
          { label: 'Resolved', value: '84%' },
        ].map((s) => (
          <div key={s.label} className="bg-white/10 rounded-2xl p-4 text-center backdrop-blur-sm">
            <div className="font-display font-bold text-2xl text-white">{s.value}</div>
            <div className="text-green-300 text-xs mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── TAB: SIGN IN ──────────────────────────────────────────────────────────────
function SignInTab({ onTabChange }) {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [form, setForm]       = useState({ email: '', password: '' })
  const [errors, setErrors]   = useState({})
  const [authErr, setAuthErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw]   = useState(false)

  const validate = () => {
    const e = {}
    if (!form.email.trim()) e.email = 'Email is required.'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email.'
    if (!form.password) e.password = 'Password is required.'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true); setAuthErr('')
    try {
      const u = await login(form.email, form.password)
      navigate(u.role === 'admin' ? '/admin' : '/complaints', { replace: true })
    } catch (e) {
      setAuthErr(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {authErr && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
          ⚠️ {authErr}
        </div>
      )}

      <InputField label="Email address" required error={errors.email}>
        <input type="email" placeholder="you@village.in" value={form.email}
          onChange={(e) => { setForm(f => ({...f, email: e.target.value})); setErrors(er => ({...er, email: ''})) }}
          className={`input-field text-sm ${errors.email ? 'border-red-300' : ''}`} />
      </InputField>

      <InputField label="Password" required error={errors.password}>
        <div className="relative">
          <input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password}
            onChange={(e) => { setForm(f => ({...f, password: e.target.value})); setErrors(er => ({...er, password: ''})) }}
            className={`input-field text-sm pr-11 ${errors.password ? 'border-red-300' : ''}`} />
          <button type="button" onClick={() => setShowPw(!showPw)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">
            {showPw ? '🙈' : '👁️'}
          </button>
        </div>
      </InputField>

      <button type="submit" disabled={loading}
        className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60 text-base">
        {loading
          ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Signing in...</>
          : 'Sign In'}
      </button>

      <p className="text-center text-sm text-gray-400">
        Don't have an account?{' '}
        <button type="button" onClick={() => onTabChange('signup')} className="text-village-green font-medium hover:underline">
          Sign up
        </button>
      </p>
    </form>
  )
}

// ── TAB: SIGN UP ──────────────────────────────────────────────────────────────
function SignUpTab({ onTabChange }) {
  const { loginWithSession } = useAuth()
  const navigate = useNavigate()
  const [villages, setVillages] = useState([])
  const [form, setForm]    = useState({ name: '', email: '', password: '', confirmPw: '', village: '' })
  const [errors, setErrors] = useState({})
  const [apiErr, setApiErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)

  useEffect(() => {
    apiFetchVillages().then(({ villages: v }) => setVillages(v)).catch(() => {})
  }, [])

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Full name is required.'
    else if (form.name.trim().length < 3) e.name = 'At least 3 characters.'
    if (!form.email.trim()) e.email = 'Email is required.'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email.'
    if (!form.password) e.password = 'Password is required.'
    else if (form.password.length < 6) e.password = 'At least 6 characters.'
    if (!form.confirmPw) e.confirmPw = 'Please confirm your password.'
    else if (form.confirmPw !== form.password) e.confirmPw = 'Passwords do not match.'
    if (!form.village) e.village = 'Select your village.'
    return e
  }

  const set = (k) => (e) => setForm(f => ({...f, [k]: e.target.value}))

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true); setApiErr('')
    try {
      const { user, token } = await apiRegister({
        name: form.name.trim(), email: form.email.trim(),
        password: form.password, village: form.village,
      })
      loginWithSession(user, token)
      navigate('/complaints', { replace: true })
    } catch (e) {
      setApiErr(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {apiErr && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
          ⚠️ {apiErr}
        </div>
      )}

      <InputField label="Full Name" required error={errors.name}>
        <input type="text" placeholder="Priya Sharma" value={form.name} onChange={set('name')}
          className={`input-field text-sm ${errors.name ? 'border-red-300' : ''}`} />
      </InputField>

      <InputField label="Email address" required error={errors.email}>
        <input type="email" placeholder="you@village.in" value={form.email} onChange={set('email')}
          className={`input-field text-sm ${errors.email ? 'border-red-300' : ''}`} />
      </InputField>

      <div className="grid grid-cols-2 gap-3">
        <InputField label="Password" required error={errors.password}>
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} placeholder="Min. 6 chars" value={form.password} onChange={set('password')}
              className={`input-field text-sm pr-9 ${errors.password ? 'border-red-300' : ''}`} />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              {showPw ? '🙈' : '👁️'}
            </button>
          </div>
        </InputField>
        <InputField label="Confirm Password" required error={errors.confirmPw}>
          <input type="password" placeholder="Repeat password" value={form.confirmPw} onChange={set('confirmPw')}
            className={`input-field text-sm ${errors.confirmPw ? 'border-red-300' : ''}`} />
        </InputField>
      </div>

      <InputField label="Your Village" required error={errors.village}>
        <select value={form.village} onChange={set('village')}
          className={`input-field text-sm ${errors.village ? 'border-red-300' : ''}`}>
          <option value="">Select your village...</option>
          {villages.map((v) => <option key={v.id} value={v.name}>{v.name}</option>)}
        </select>
        <p className="text-xs text-gray-400 mt-1">
          Village not listed?{' '}
          <button type="button" onClick={() => onTabChange('register-village')} className="text-village-green font-medium hover:underline">
            Register it first →
          </button>
        </p>
      </InputField>

      <button type="submit" disabled={loading}
        className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60 text-base">
        {loading
          ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Creating account...</>
          : 'Create Account'}
      </button>

      <p className="text-center text-sm text-gray-400">
        Already have an account?{' '}
        <button type="button" onClick={() => onTabChange('signin')} className="text-village-green font-medium hover:underline">
          Sign in
        </button>
      </p>
    </form>
  )
}

// ── TAB: REGISTER VILLAGE ─────────────────────────────────────────────────────
function RegisterVillageTab({ onTabChange }) {
  const [form, setForm]    = useState({ name: '', district: '', state: '', pincode: '' })
  const [errors, setErrors] = useState({})
  const [apiErr, setApiErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Village name is required.'
    else if (form.name.trim().length < 3) e.name = 'At least 3 characters.'
    if (!form.district.trim()) e.district = 'District is required.'
    if (!form.state) e.state = 'Select a state.'
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) e.pincode = 'Enter a valid 6-digit pincode.'
    return e
  }

  const set = (k) => (e) => setForm(f => ({...f, [k]: e.target.value}))

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true); setApiErr('')
    try {
      const { village } = await apiRegisterVillage(form)
      setSuccess(village)
    } catch (e) {
      setApiErr(e.message)
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-10">
        <div className="w-16 h-16 bg-village-green-pale rounded-full flex items-center justify-center text-3xl mx-auto mb-4">🏘️</div>
        <h3 className="font-display font-bold text-xl text-village-dark mb-2">Village Registered!</h3>
        <p className="text-gray-500 text-sm mb-1">
          <strong className="text-village-dark">{success.name}</strong> has been added to VillageConnect.
        </p>
        <p className="text-gray-400 text-xs mb-8">
          {success.district}, {success.state}
        </p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => onTabChange('signup')} className="btn-primary">
            Sign Up Now →
          </button>
          <button onClick={() => { setSuccess(null); setForm({ name: '', district: '', state: '', pincode: '' }) }}
            className="btn-secondary">
            Register Another
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 flex items-start gap-2">
        <span className="mt-0.5">💡</span>
        <span>Register your village first, then create a user account linked to it.</span>
      </div>

      {apiErr && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
          ⚠️ {apiErr}
        </div>
      )}

      <InputField label="Village Name" required error={errors.name}>
        <input type="text" placeholder="e.g. Rampur, Kothapalli..." value={form.name} onChange={set('name')}
          className={`input-field text-sm ${errors.name ? 'border-red-300' : ''}`} />
      </InputField>

      <InputField label="District" required error={errors.district}>
        <input type="text" placeholder="e.g. Kanpur, Nashik..." value={form.district} onChange={set('district')}
          className={`input-field text-sm ${errors.district ? 'border-red-300' : ''}`} />
      </InputField>

      <InputField label="State" required error={errors.state}>
        <select value={form.state} onChange={set('state')}
          className={`input-field text-sm ${errors.state ? 'border-red-300' : ''}`}>
          <option value="">Select state...</option>
          {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </InputField>

      <InputField label="Pincode" error={errors.pincode}>
        <input type="text" placeholder="6-digit pincode (optional)" value={form.pincode} onChange={set('pincode')}
          maxLength={6} className={`input-field text-sm ${errors.pincode ? 'border-red-300' : ''}`} />
      </InputField>

      <button type="submit" disabled={loading}
        className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60 text-base">
        {loading
          ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Registering...</>
          : '🏘️ Register Village'}
      </button>

      <p className="text-center text-sm text-gray-400">
        Already have an account?{' '}
        <button type="button" onClick={() => onTabChange('signin')} className="text-village-green font-medium hover:underline">
          Sign in
        </button>
      </p>
    </form>
  )
}

// ── MAIN LOGIN PAGE ───────────────────────────────────────────────────────────
const TABS = [
  { id: 'signin',           label: '🔐 Sign In' },
  { id: 'signup',           label: '👤 Sign Up' },
  { id: 'register-village', label: '🏘️ Register Village' },
]

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('signin')

  const headings = {
    'signin':           { title: 'Welcome back', sub: 'Sign in to your account to continue' },
    'signup':           { title: 'Create account', sub: 'Join VillageConnect and make your voice heard' },
    'register-village': { title: 'Register a village', sub: 'Add your village to VillageConnect before signing up' },
  }
  const { title, sub } = headings[activeTab]

  return (
    <div className="min-h-screen bg-village-cream flex">
      <LeftPanel />

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 overflow-y-auto">
        <div className="w-full max-w-lg py-6">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-village-green rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">V</span>
            </div>
            <span className="font-display font-bold text-xl text-village-dark">
              Village<span className="text-village-green">Connect</span>
            </span>
          </div>

          {/* Heading */}
          <h2 className="font-display font-bold text-3xl text-village-dark mb-1">{title}</h2>
          <p className="text-gray-400 text-sm mb-6">{sub}</p>

          {/* Tab switcher */}
          <div className="flex bg-gray-100 rounded-2xl p-1 mb-8 gap-1">
            {TABS.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex-1 text-xs font-medium py-2.5 px-2 rounded-xl transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-village-dark shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'signin'           && <SignInTab onTabChange={setActiveTab} />}
          {activeTab === 'signup'           && <SignUpTab onTabChange={setActiveTab} />}
          {activeTab === 'register-village' && <RegisterVillageTab onTabChange={setActiveTab} />}
        </div>
      </div>
    </div>
  )
}
