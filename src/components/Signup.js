"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { resendVerification, signup, verifyEmail } from "../lib/actions/auth"
import { resolveDestination } from "../lib/postLogin"
import GoogleSignInButton from "./GoogleSignInButton"
import AuthShell from "./auth/AuthShell"
import Field from "./auth/Field"
import VerifyCodeStep from "./auth/VerifyCodeStep"
import {
  AlertIcon,
  ArrowIcon,
  CheckIcon,
  LockIcon,
  MailIcon,
  UserIcon,
  UserPlusIcon,
} from "./auth/icons"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const REQUIREMENTS = [
  { id: "len", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { id: "num", label: "One number", test: (p) => /\d/.test(p) },
  { id: "special", label: "One special character", test: (p) => /[^A-Za-z0-9]/.test(p) },
]

export default function SignupPage() {
  const router = useRouter()
  const [step, setStep] = useState("form") // "form" | "verify"
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState(false)
  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const confirmRef = useRef(null)

  useEffect(() => {
    if (step === "form") nameRef.current?.focus()
  }, [step])

  const requirements = REQUIREMENTS.map((r) => ({ ...r, ok: r.test(password) }))
  const allMet = requirements.every((r) => r.ok)

  function clearError(key) {
    setErrors((p) => (p[key] ? { ...p, [key]: undefined } : p))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const next = {}
    if (trimmedName.length < 2) next.name = "Enter your full name"
    if (!EMAIL_RE.test(trimmedEmail)) next.email = "Enter a valid email address"
    if (!password) next.password = "Create a password"
    else if (!allMet) next.password = "Password doesn't meet all requirements"
    if (!confirm) next.confirm = "Confirm your password"
    else if (confirm !== password) next.confirm = "Passwords do not match"
    setErrors(next)
    setFormError("")
    if (next.name) return nameRef.current?.focus()
    if (next.email) return emailRef.current?.focus()
    if (next.password) return passwordRef.current?.focus()
    if (next.confirm) return confirmRef.current?.focus()

    setLoading(true)
    const result = await signup(trimmedName, trimmedEmail, password).catch((error) => ({
      success: false,
      message: error?.message,
    }))
    setLoading(false)

    if (result?.success) {
      setStep("verify")
      return
    }
    if (result?.status === 409) {
      setErrors({ email: "An account with this email already exists." })
      emailRef.current?.focus()
      return
    }
    setFormError(result?.message || "We couldn't create your account. Please try again.")
  }

  async function handleVerified() {
    setVerified(true)
    let destination = "/auth/ChoosePlan"
    try {
      destination = await resolveDestination()
    } catch {
      toast.error("Your email is verified. Please sign in to continue.")
      destination = "/auth/Login"
    }
    router.replace(destination)
  }

  if (verified) {
    return (
      <AuthShell ariaLabel="Email verified">
        <div className="xv-success" role="status" aria-live="polite">
          <div className="xv-success-icon">
            <CheckIcon size={30} />
          </div>
          <h1 className="xv-title">Email verified</h1>
          <p className="xv-success-text">Taking you to plan selection…</p>
        </div>
      </AuthShell>
    )
  }

  if (step === "verify") {
    return (
      <AuthShell
        ariaLabel="Verify your email"
        headline={
          <>
            One quick step
            <br />
            to secure your account
          </>
        }
        lead="Confirming your email keeps your plans, brand and financials safe and lets us reach you about your account."
      >
        <VerifyCodeStep
          email={email.trim()}
          title="Verify your email"
          intro="Enter the 6-digit code we sent to"
          onBack={() => setStep("form")}
          backLabel="Edit my details"
          onSubmit={async (code) => {
            const result = await verifyEmail(email.trim(), code)
            if (result.success) await handleVerified()
            return result
          }}
          onResend={() => resendVerification(email.trim())}
        />
      </AuthShell>
    )
  }

  return (
    <AuthShell
      ariaLabel="Create account"
      headline={
        <>
          Start building
          <br />
          your startup today
        </>
      }
    >
      <div className="xv-step">
        <div className="xv-head">
          <div className="xv-head-icon" aria-hidden>
            <UserPlusIcon />
          </div>
          <div>
            <h1 className="xv-title">Create your account</h1>
            <p className="xv-subtitle">Join Xorvia and get started in minutes.</p>
          </div>
        </div>

        {formError && (
          <div className="xv-alert xv-alert--error" role="alert">
            <AlertIcon />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="xv-grid2">
            <Field
              id="xv-name"
              label="Full name"
              icon={<UserIcon size={19} />}
              inputRef={nameRef}
              type="text"
              placeholder="Enter your full name"
              autoComplete="name"
              required
              value={name}
              error={errors.name}
              onChange={(e) => {
                setName(e.target.value)
                clearError("name")
              }}
            />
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
              error={errors.email}
              onChange={(e) => {
                setEmail(e.target.value)
                clearError("email")
              }}
            />
            <Field
              id="xv-password"
              label="Password"
              icon={<LockIcon size={19} />}
              inputRef={passwordRef}
              password
              placeholder="Create a password"
              autoComplete="new-password"
              required
              value={password}
              error={errors.password}
              describedBy="xv-reqs"
              onChange={(e) => {
                setPassword(e.target.value)
                clearError("password")
              }}
            />
            <Field
              id="xv-confirm"
              label="Confirm password"
              icon={<LockIcon size={19} />}
              inputRef={confirmRef}
              password
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
              value={confirm}
              error={errors.confirm}
              onChange={(e) => {
                setConfirm(e.target.value)
                clearError("confirm")
              }}
            />
          </div>

          <ul className="xv-reqs" id="xv-reqs" aria-label="Password requirements">
            {requirements.map((r) => (
              <li key={r.id} className={`xv-req${r.ok ? " xv-req--ok" : ""}`}>
                <CheckIcon size={16} />
                <span>
                  {r.label}
                  <span className="sr-only">{r.ok ? " (met)" : " (not met)"}</span>
                </span>
              </li>
            ))}
          </ul>

          <button type="submit" className="xv-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <span className="xv-spinner" aria-hidden />
                Creating account…
              </>
            ) : (
              <>
                Create account
                <ArrowIcon />
              </>
            )}
          </button>
        </form>

        <div className="xv-divider" aria-hidden>
          <span className="xv-divider-line" />
          Or sign up with
          <span className="xv-divider-line" />
        </div>
        <div className="xv-oauth">
          <GoogleSignInButton disabled={loading} label="Sign up with Google" />
        </div>

        <p className="xv-footer">
          Already have an account?
          <Link href="/auth/Login">Log in</Link>
        </p>
      </div>
    </AuthShell>
  )
}
