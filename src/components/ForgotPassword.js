"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { requestPasswordReset, resetPassword } from "../lib/actions/auth"
import AuthShell from "./auth/AuthShell"
import Field from "./auth/Field"
import VerifyCodeStep from "./auth/VerifyCodeStep"
import {
  AlertIcon,
  ArrowIcon,
  ArrowLeftIcon,
  CheckIcon,
  LockIcon,
  MailIcon,
  ShieldKeyIcon,
} from "./auth/icons"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REQUIREMENTS = [
  { id: "len", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { id: "num", label: "One number", test: (p) => /\d/.test(p) },
  { id: "special", label: "One special character", test: (p) => /[^A-Za-z0-9]/.test(p) },
]

export default function ForgotPasswordPage() {
  const router = useRouter()
  const params = useSearchParams()
  const [step, setStep] = useState("email") // "email" | "reset" | "done"
  const [email, setEmail] = useState(params.get("email") || "")
  const [emailError, setEmailError] = useState("")
  const [formError, setFormError] = useState("")
  const [loading, setLoading] = useState(false)
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [passwordErrors, setPasswordErrors] = useState({})
  const emailRef = useRef(null)

  useEffect(() => {
    if (step === "email") emailRef.current?.focus()
  }, [step])

  // Send the visitor to the sign-in page a moment after a successful reset.
  useEffect(() => {
    if (step !== "done") return undefined
    const timer = setTimeout(() => router.replace(`/auth/Login?email=${encodeURIComponent(email.trim())}`), 2600)
    return () => clearTimeout(timer)
  }, [step, router, email])

  const requirements = REQUIREMENTS.map((r) => ({ ...r, ok: r.test(password) }))

  async function sendCode(event) {
    event.preventDefault()
    if (loading) return
    if (!EMAIL_RE.test(email.trim())) {
      setEmailError("Enter a valid email address")
      return emailRef.current?.focus()
    }
    setEmailError("")
    setFormError("")
    setLoading(true)
    const result = await requestPasswordReset(email.trim()).catch((error) => ({
      success: false,
      message: error?.message,
    }))
    setLoading(false)
    if (result?.success) setStep("reset")
    else setFormError(result?.message || "We couldn't send a code. Please try again.")
  }

  function validatePasswords() {
    const errors = {}
    if (!requirements.every((r) => r.ok)) errors.password = "Password doesn't meet all requirements"
    if (confirm !== password) errors.confirm = "Passwords do not match"
    setPasswordErrors(errors)
    return Object.keys(errors).length === 0
  }

  if (step === "done") {
    return (
      <AuthShell ariaLabel="Password updated">
        <div className="xv-success" role="status" aria-live="polite">
          <div className="xv-success-icon">
            <CheckIcon size={30} />
          </div>
          <h1 className="xv-title">Password updated</h1>
          <p className="xv-success-text">Taking you back to sign in…</p>
          <Link href="/auth/Login" className="xv-link-btn">
            Go now
          </Link>
        </div>
      </AuthShell>
    )
  }

  if (step === "reset") {
    return (
      <AuthShell
        ariaLabel="Set a new password"
        headline={
          <>
            Back in your
            <br />
            workspace shortly
          </>
        }
        lead="Enter the code from your email and choose a new password. We'll sign out your other devices for safety."
      >
        <VerifyCodeStep
          email={email.trim()}
          title="Set a new password"
          intro="Enter the 6-digit code we sent to"
          submitLabel="Update password"
          autoSubmit={false}
          beforeSubmit={validatePasswords}
          onBack={() => setStep("email")}
          backLabel="Use a different email"
          onSubmit={async (code) => {
            const result = await resetPassword(email.trim(), code, password)
            if (result.success) setStep("done")
            return result
          }}
          onResend={() => requestPasswordReset(email.trim())}
        >
          <div className="xv-fields" style={{ marginBottom: "0.5rem" }}>
            <Field
              id="xv-new-password"
              label="New password"
              icon={<LockIcon size={19} />}
              password
              placeholder="Create a new password"
              autoComplete="new-password"
              value={password}
              error={passwordErrors.password}
              describedBy="xv-reqs"
              onChange={(e) => {
                setPassword(e.target.value)
                setPasswordErrors((p) => ({ ...p, password: undefined }))
              }}
            />
            <Field
              id="xv-confirm-password"
              label="Confirm new password"
              icon={<LockIcon size={19} />}
              password
              placeholder="Repeat the new password"
              autoComplete="new-password"
              value={confirm}
              error={passwordErrors.confirm}
              onChange={(e) => {
                setConfirm(e.target.value)
                setPasswordErrors((p) => ({ ...p, confirm: undefined }))
              }}
            />
            <ul className="xv-reqs" id="xv-reqs" aria-label="Password requirements" style={{ margin: 0 }}>
              {requirements.map((r) => (
                <li key={r.id} className={`xv-req${r.ok ? " xv-req--ok" : ""}`}>
                  <CheckIcon size={16} />
                  <span>{r.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </VerifyCodeStep>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      ariaLabel="Reset your password"
      headline={
        <>
          Locked out?
          <br />
          It happens to everyone
        </>
      }
      lead="Enter the email you signed up with and we'll send a one-time code to reset your password."
    >
      <div className="xv-step">
        <Link href="/auth/Login" className="xv-back">
          <ArrowLeftIcon />
          Back to sign in
        </Link>
        <div className="xv-head">
          <div className="xv-head-icon" aria-hidden>
            <ShieldKeyIcon />
          </div>
          <div>
            <h1 className="xv-title">Forgot your password?</h1>
            <p className="xv-subtitle">No problem. We&apos;ll email you a reset code.</p>
          </div>
        </div>

        {formError && (
          <div className="xv-alert xv-alert--error" role="alert">
            <AlertIcon />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={sendCode} noValidate>
          <Field
            id="xv-email"
            label="Email address"
            icon={<MailIcon size={19} />}
            inputRef={emailRef}
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            required
            value={email}
            error={emailError}
            onChange={(e) => {
              setEmail(e.target.value)
              setEmailError("")
            }}
          />
          <button type="submit" className="xv-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <span className="xv-spinner" aria-hidden />
                Sending code…
              </>
            ) : (
              <>
                Send reset code
                <ArrowIcon />
              </>
            )}
          </button>
        </form>
      </div>
    </AuthShell>
  )
}
