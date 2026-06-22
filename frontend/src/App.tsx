import { useState } from 'react'
import axios from 'axios'
import { Plane, Ticket, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

const API = '/api'

const AIRCRAFT_TYPES = ['ATR', 'Airbus 320', 'Boeing 737 Max'] as const

interface FormData {
  name: string
  id: string
  flightNumber: string
  date: string
  aircraft: string
}

interface VoucherResult {
  seats: string[]
  flightNumber: string
  date: string
  aircraft: string
  crewName: string
}

type Status = 'idle' | 'loading' | 'success' | 'duplicate' | 'error'

export default function App() {
  const [form, setForm] = useState<FormData>({
    name: '',
    id: '',
    flightNumber: '',
    date: '',
    aircraft: '',
  })
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<VoucherResult | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setResult(null)
    setErrorMsg('')

    const [y, m, d] = form.date.split('-')
    const date = `${d}-${m}-${y}`

    if (!d || !m || !y) {
      setErrorMsg('Invalid date format.')
      setStatus('error')
      return
    }

    try {
      const { data: checkData } = await axios.post(`${API}/check`, {
        flightNumber: form.flightNumber,
        date,
      })

      if (checkData.exists) {
        setStatus('duplicate')
        return
      }

      const { data } = await axios.post(`${API}/generate`, {
        name: form.name,
        id: form.id,
        flightNumber: form.flightNumber,
        date,
        aircraft: form.aircraft,
      })

      setResult({
        seats: data.seats,
        flightNumber: form.flightNumber,
        date,
        aircraft: form.aircraft,
        crewName: form.name,
      })
      setStatus('success')
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setStatus('duplicate')
      } else {
        setErrorMsg('Could not reach server. Make sure the backend is running.')
        setStatus('error')
      }
    }
  }

  function handleReset() {
    setForm({ name: '', id: '', flightNumber: '', date: '', aircraft: '' })
    setStatus('idle')
    setResult(null)
    setErrorMsg('')
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ background: 'linear-gradient(135deg, #1a0500 0%, #5c0f08 50%, #8b1a0e 100%)' }}
    >
      <div className="mb-8 text-center animate-fade-in">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
          style={{ background: 'rgba(248,200,64,0.15)', border: '1px solid rgba(248,200,64,0.4)' }}
        >
          <Plane className="w-8 h-8" style={{ color: '#f8c840' }} />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Airline <span style={{ color: '#f8c840' }}>Voucher</span>
        </h1>
        <p className="mt-1 text-sm tracking-wide" style={{ color: '#f4a07a' }}>
          Seat Assignment System
        </p>
      </div>

      <div className="w-full max-w-md">
        {(status === 'idle' || status === 'loading' || status === 'error') && (
          <div className="bg-white rounded-2xl p-6 shadow-2xl animate-slide-up">
            <h2 className="text-base font-semibold mb-5" style={{ color: '#7a1208' }}>
              Generate Seat Voucher
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Crew Name" name="name" value={form.name} onChange={handleChange} placeholder="Iqbal" />
                <Field label="Crew ID" name="id" value={form.id} onChange={handleChange} placeholder="CRW-001" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Flight Number" name="flightNumber" value={form.flightNumber} onChange={handleChange} placeholder="FN102" />
                <Field label="Flight Date" name="date" type="date" value={form.date} onChange={handleChange} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Aircraft Type</label>
                <select
                  name="aircraft"
                  value={form.aircraft}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-gray-200 text-gray-800 rounded-lg px-3 py-2.5 text-sm transition"
                  style={{ outline: 'none' }}
                  onFocus={e => e.target.style.boxShadow = '0 0 0 2px rgba(178,34,14,0.4)'}
                  onBlur={e => e.target.style.boxShadow = 'none'}
                >
                  <option value="">Select aircraft type</option>
                  {AIRCRAFT_TYPES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {status === 'error' && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 text-sm text-red-600">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full flex items-center justify-center gap-2 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #c0392b, #922b21)' }}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Ticket className="w-4 h-4" />
                    Generate Vouchers
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {status === 'success' && result && (
          <ResultCard result={result} onReset={handleReset} />
        )}

        {status === 'duplicate' && (
          <DuplicateCard flightNumber={form.flightNumber} date={form.date} onReset={handleReset} />
        )}
      </div>
    </div>
  )
}

function Field({
  label, name, value, onChange, placeholder, type = 'text',
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  type?: string
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        className="w-full bg-white border border-gray-200 text-gray-800 rounded-lg px-3 py-2.5 text-sm placeholder-gray-300 transition"
        style={{ outline: 'none' }}
        onFocus={e => e.target.style.boxShadow = '0 0 0 2px rgba(178,34,14,0.4)'}
        onBlur={e => e.target.style.boxShadow = 'none'}
      />
    </div>
  )
}

function ResultCard({ result, onReset }: { result: VoucherResult; onReset: () => void }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-2xl animate-slide-up">
      <div className="flex items-center gap-2 mb-5">
        <CheckCircle2 className="w-5 h-5 text-green-500" />
        <h2 className="text-base font-semibold" style={{ color: '#7a1208' }}>Vouchers Generated</h2>
      </div>

      <div
        className="rounded-xl p-4 mb-5 space-y-1.5 text-sm"
        style={{ background: '#fef9ec', border: '1px solid rgba(248,200,64,0.5)' }}
      >
        <InfoRow label="Crew" value={result.crewName} />
        <InfoRow label="Flight" value={result.flightNumber} />
        <InfoRow label="Date" value={result.date} />
        <InfoRow label="Aircraft" value={result.aircraft} />
      </div>

      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Assigned Seats</p>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {result.seats.map((seat, i) => (
          <div
            key={seat}
            className="flex flex-col items-center justify-center rounded-xl py-4 gap-1 shadow-md animate-fade-in"
            style={{
              background: 'linear-gradient(160deg, #f8c840, #e6a800)',
              animationDelay: `${i * 80}ms`,
            }}
          >
            <span className="text-2xl font-bold tracking-tight" style={{ color: '#3d0d06' }}>{seat}</span>
            <span className="text-xs font-medium" style={{ color: 'rgba(61,13,6,0.65)' }}>Seat {i + 1}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onReset}
        className="w-full text-sm border border-gray-200 rounded-lg py-2.5 transition-colors text-gray-400 hover:text-gray-700 hover:border-gray-300"
      >
        New Voucher
      </button>
    </div>
  )
}

function DuplicateCard({ flightNumber, date, onReset }: {
  flightNumber: string
  date: string
  onReset: () => void
}) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-2xl animate-slide-up text-center">
      <div
        className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-4"
        style={{ background: 'rgba(248,200,64,0.15)', border: '1px solid rgba(248,200,64,0.5)' }}
      >
        <AlertCircle className="w-6 h-6" style={{ color: '#c48a00' }} />
      </div>
      <h2 className="text-base font-semibold mb-2" style={{ color: '#7a1208' }}>Vouchers Already Exist</h2>
      <p className="text-sm text-gray-500 mb-6">
        Flight <span className="font-semibold" style={{ color: '#b83218' }}>{flightNumber}</span> on{' '}
        <span className="font-semibold" style={{ color: '#b83218' }}>{date}</span> already has seat assignments.
      </p>

      <button
        onClick={onReset}
        className="w-full text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-all"
        style={{ background: 'linear-gradient(135deg, #c0392b, #922b21)' }}
      >
        Go Back
      </button>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-400">{label}</span>
      <span className="font-medium text-gray-700">{value}</span>
    </div>
  )
}
