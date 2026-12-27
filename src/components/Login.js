"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { useRouter, useSearchParams } from "next/navigation"
import {
  login,
  loginWithCode,
  requestLoginCode,
  resendVerification,
  verifyEmail,
} from "../lib/actions/auth"
import { resolveDestination } from "../lib/postLogin"
import GoogleSignInButton from "./GoogleSignInButton"
import AuthShell from "./auth/AuthShell"
import Field from "./auth/Field"
import VerifyCodeStep from "./auth/VerifyCodeStep"
import { AlertIcon, ArrowIcon, CheckIcon, KeyIcon, LockIcon, MailIcon } from "./auth/icons"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const URL_ERRORS = {
  ACCOUNT_INACTIVE: "Your account is inactive. Please contact support to restore access.",
  GOOGLE_FAILED: "Google sign-in didn't finish. Please try again.",
  SESSION_ENDED: "Your session ended. Please sign in again.",
}

export default function LoginPage() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get("next")

  const [method, setMethod] = useState("password") // "password" | "code"
  const [step, setStep] = useState("form") // "form" | "code" | "verify"
  const [email, setEmail] = useState(params.get("email") || "")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(URL_ERRORS[params.get("error")] || "")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  useEffect(() => {
    emailRef.current?.focus()
  }, [step])

  async function finishLogin() {
    setSuccess(true)
    let destination = "/main"
    try {
      destination = await resolveDestination(next)
    } catch {
      toast.error("Signed in, but your workspace could not be loaded yet.")
    }
    router.replace(destination)
  }

  function switchMethod(value) {
    setMethod(value)
    setErrors({})
    setFormError("")
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading) return
    const trimmed = email.trim()
    const nextErrors = {}
    if (!EMAIL_RE.test(trimmed)) nextErrors.email = "Enter a valid email address"
    if (method === "password" && !password) nextErrors.password = "Enter your password"
    setErrors(nextErrors)
    setFormError("")
    if (nextErrors.email) return emailRef.current?.focus()
    if (nextErrors.password) return passwordRef.current?.focus()

    setLoading(true)
    const result =
      method === "password"
        ? await login(trimmed, password).catch((error) => ({ success: false, message: error?.message }))
        : await requestLoginCode(trimmed).catch((error) => ({ success: false, message: error?.message }))
    setLoading(false)

    if (result?.success) {
      if (method === "password") await finishLogin()
      else setStep("code")
      return
    }
    if (result?.code === "EMAIL_NOT_VERIFIED") {
      setStep("verify")
      return
    }
    setFormError(result?.message || "We couldn't sign you in. Please try again.")
  }

  if (success) {
    return (
      <AuthShell ariaLabel="Signed in">
        <div className="xv-success" role="status" aria-live="polite">
          <div className="xv-success-icon">
            <CheckIcon size={30} />
          </div>
          <h1 className="xv-title">You&apos;re in</h1>
          <p className="xv-success-text">Opening your workspace…</p>
        </div>
      </AuthShell>
    )
  }

  if (step === "code") {
    return (
      <AuthShell ariaLabel="Enter sign-in code">
        <VerifyCodeStep
          email={email.trim()}
          title="Enter your sign-in code"
          submitLabel="Sign in"
          onBack={() => setStep("form")}
          onSubmit={async (code) => {
            const result = await loginWithCode(email.trim(), code)
            if (result.success) await finishLogin()
            return result
          }}
          onResend={() => requestLoginCode(email.trim())}
        />
      </AuthShell>
    )
  }

  if (step === "verify") {
    return (
      <AuthShell ariaLabel="Verify your email">
        <VerifyCodeStep
          email={email.trim()}
          title="Verify your email"
          intro="Your account isn't verified yet. We sent a code to"
          onBack={() => setStep("form")}
          backLabel="Back to sign in"
          onSubmit={async (code) => {
            const result = await verifyEmail(email.trim(), code)
            if (result.success) await finishLogin()
            return result
          }}
          onResend={() => resendVerification(email.trim())}
        />
      </AuthShell>
    )
  }

  return (
    <AuthShell ariaLabel="Sign in">
      <div className="xv-step">
        <div className="xv-head">
          <div className="xv-head-icon" aria-hidden>
            <KeyIcon size={28} />
          </div>
          <div>
            <h1 className="xv-title">Welcome back</h1>
            <p className="xv-subtitle">Sign in to continue to your workspace.</p>
          </div>
        </div>

        {formError && (
          <div className="xv-alert xv-alert--error" role="alert">
            <AlertIcon />
            <span>{formError}</span>
          </div>
        )}

        <div className="xv-tabs" role="tablist" aria-label="Sign-in method" data-active={method === "code" ? "1" : "0"}>
          <span className="xv-tab-pill" aria-hidden />
          <button type="button" role="tab" className="xv-tab" aria-selected={method === "password"} onClick={() => switchMethod("password")}>
            <LockIcon size={17} /> Password
          </button>
          <button type="button" role="tab" className="xv-tab" aria-selected={method === "code"} onClick={() => switchMethod("code")}>
            <MailIcon size={17} /> Email code
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="xv-fields">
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
              onChange={(event) => {
                setEmail(event.target.value)
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
              }}
            />
            {method === "password" ? (
              <Field
                id="xv-password"
                label="Password"
                icon={<LockIcon size={19} />}
                inputRef={passwordRef}
                password
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                value={password}
                error={errors.password}
                labelAction={
                  <Link
                    href={`/auth/ForgotPassword${EMAIL_RE.test(email.trim()) ? `?email=${encodeURIComponent(email.trim())}` : ""}`}
                    className="xv-link-btn"
                  >
                    Forgot password?
                  </Link>
                }
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (errors.password) setErrors((p) => ({ ...p, password: undefined }))
                }}
              />
            ) : (
              <p className="xv-subtitle" style={{ margin: 0, fontSize: "0.92rem" }}>
                We&apos;ll email you a 6-digit code. No password needed.
              </p>
            )}
          </div>

          <button type="submit" className="xv-submit" disabled={loading} aria-busy={loading}>
            {loading ? (
              <>
                <span className="xv-spinner" aria-hidden />
                {method === "password" ? "Signing in…" : "Sending code…"}
              </>
            ) : (
              <>
                {method === "password" ? "Log in" : "Email me a code"}
                <ArrowIcon />
              </>
            )}
          </button>
        </form>

        <div className="xv-divider" aria-hidden>
          <span className="xv-divider-line" />
          Or continue with
          <span className="xv-divider-line" />
        </div>
        <div className="xv-oauth">
          <GoogleSignInButton disabled={loading} />
        </div>

        <p className="xv-footer">
          Don&apos;t have an account?
          <Link href="/auth/Signup">Create an account</Link>
        </p>
      </div>
    </AuthShell>
  )
}
