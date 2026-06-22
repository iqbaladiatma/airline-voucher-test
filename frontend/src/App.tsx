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

interface GenerateResult {
  seats: string[]
  flightNumber: string
  date: string
  aircraft: string
  crewName: string
}

type AppState = 'idle' | 'loading' | 'success' | 'duplicate' | 'error'

export default function App() {
  const [form, setForm] = useState<FormData>({
    name: '',
    id: '',
    flightNumber: '',
    date: '',
    aircraft: '',
  })
  const [state, setState] = useState<AppState>('idle')
  const [result, setResult] = useState<GenerateResult | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setState('loading')
    setResult(null)
    setErrorMsg('')

    // Convert date dari YYYY-MM-DD (native input) ke DD-MM-YYYY (sesuai requirement)
    const [y, m, d] = form.date.split('-')
    const formattedDate = `${d}-${m}-${y}`

    try {
      // Step 1: cek apakah voucher sudah ada
      const checkRes = await axios.post(`${API}/check`, {
        flightNumber: form.flightNumber,
        date: formattedDate,
      })

      if (checkRes.data.exists) {
        setState('duplicate')
        return
      }

      // Step 2: generate voucher
      const genRes = await axios.post(`${API}/generate`, {
        name: form.name,
        id: form.id,
        flightNumber: form.flightNumber,
        date: formattedDate,
        aircraft: form.aircraft,
      })

      setResult({
        seats: genRes.data.seats,
        flightNumber: form.flightNumber,
        date: formattedDate,
        aircraft: form.aircraft,
        crewName: form.name,
      })
      setState('success')
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setState('duplicate')
      } else {
        setErrorMsg('Gagal terhubung ke server. Pastikan backend berjalan.')
        setState('error')
      }
    }
  }

  function handleReset() {
    setForm({ name: '', id: '', flightNumber: '', date: '', aircraft: '' })
    setState('idle')
    setResult(null)
    setErrorMsg('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-950 via-gray-900 to-gray-950 flex flex-col items-center justify-center px-4 py-12">
      {/* Header */}
      <div className="mb-8 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-500/20 border border-brand-500/30 mb-4">
          <Plane className="w-8 h-8 text-brand-400" />
        </div>
        <h1 className="text-3xl font-semibold text-white tracking-tight">
          Airline Voucher
        </h1>
        <p className="text-gray-400 mt-1 text-sm">Seat Assignment System</p>
      </div>

      <div className="w-full max-w-md">
        {/* Form Card */}
        {(state === 'idle' || state === 'loading' || state === 'error') && (
          <div className="bg-gray-900/80 backdrop-blur border border-gray-800 rounded-2xl p-6 shadow-2xl animate-slide-up">
            <h2 className="text-lg font-medium text-white mb-5">Generate Seat Voucher</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Nama Kru" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" />
                <Field label="ID Kru" name="id" value={form.id} onChange={handleChange} placeholder="KRU-001" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Nomor Penerbangan" name="flightNumber" value={form.flightNumber} onChange={handleChange} placeholder="GA-101" />
                <Field label="Tanggal" name="date" type="date" value={form.date} onChange={handleChange} />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Tipe Pesawat</label>
                <select
                  name="aircraft"
                  value={form.aircraft}
                  onChange={handleChange}
                  required
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                >
                  <option value="">Pilih tipe pesawat</option>
                  {AIRCRAFT_TYPES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {state === 'error' && (
                <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2.5 text-sm text-red-400">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={state === 'loading'}
                className="w-full flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium rounded-lg px-4 py-2.5 text-sm transition-colors"
              >
                {state === 'loading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <Ticket className="w-4 h-4" />
                    Generate Voucher
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Success Result */}
        {state === 'success' && result && (
          <ResultCard result={result} onReset={handleReset} />
        )}

        {/* Duplicate Warning */}
        {state === 'duplicate' && (
          <DuplicateCard
            flightNumber={form.flightNumber}
            date={form.date}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  )
}

/* ─── Sub-components ─────────────────────────────────────────────────── */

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
      <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2.5 text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
      />
    </div>
  )
}

function ResultCard({ result, onReset }: { result: GenerateResult; onReset: () => void }) {
  return (
    <div className="bg-gray-900/80 backdrop-blur border border-gray-800 rounded-2xl p-6 shadow-2xl animate-slide-up">
      <div className="flex items-center gap-2 mb-5">
        <CheckCircle2 className="w-5 h-5 text-green-400" />
        <h2 className="text-lg font-medium text-white">Voucher Berhasil Dibuat</h2>
      </div>

      {/* Flight Info */}
      <div className="bg-gray-800/60 rounded-xl p-4 mb-5 space-y-1.5 text-sm">
        <InfoRow label="Kru" value={result.crewName} />
        <InfoRow label="Penerbangan" value={result.flightNumber} />
        <InfoRow label="Tanggal" value={result.date} />
        <InfoRow label="Pesawat" value={result.aircraft} />
      </div>

      {/* Seats */}
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Kursi yang Ditentukan</p>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {result.seats.map((seat, i) => (
          <div
            key={seat}
            className="flex flex-col items-center justify-center bg-brand-500/10 border border-brand-500/30 rounded-xl py-4 gap-1 animate-fade-in"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <span className="text-2xl font-bold text-brand-300 tracking-tight">{seat}</span>
            <span className="text-xs text-gray-500">Kursi {i + 1}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onReset}
        className="w-full text-sm text-gray-400 hover:text-white border border-gray-700 hover:border-gray-600 rounded-lg py-2.5 transition-colors"
      >
        Buat Voucher Baru
      </button>
    </div>
  )
}

function DuplicateCard({
  flightNumber, date, onReset,
}: {
  flightNumber: string
  date: string
  onReset: () => void
}) {
  return (
    <div className="bg-gray-900/80 backdrop-blur border border-yellow-500/20 rounded-2xl p-6 shadow-2xl animate-slide-up text-center">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-500/10 border border-yellow-500/30 mb-4">
        <AlertCircle className="w-6 h-6 text-yellow-400" />
      </div>
      <h2 className="text-lg font-medium text-white mb-2">Voucher Sudah Ada</h2>
      <p className="text-sm text-gray-400 mb-1">
        Penerbangan <span className="text-white font-medium">{flightNumber}</span> pada tanggal{' '}
        <span className="text-white font-medium">{date}</span>
      </p>
      <p className="text-sm text-gray-500 mb-6">sudah memiliki voucher kursi yang terdaftar.</p>

      <button
        onClick={onReset}
        className="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-lg px-4 py-2.5 text-sm transition-colors"
      >
        Kembali
      </button>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="text-gray-200 font-medium">{value}</span>
    </div>
  )
}
