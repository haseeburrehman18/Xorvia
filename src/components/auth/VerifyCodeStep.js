"use client"
import { useEffect, useRef, useState } from "react"
import OtpInput from "./OtpInput"
import { AlertIcon, ArrowIcon, ArrowLeftIcon, InfoIcon, MailOpenIcon } from "./icons"

const RESEND_SECONDS = 60

/**
 * One-time-code screen shared by email verification, code sign-in and
 * password reset. The parent decides what a successful code means.
 *
 * `onSubmit(code)` and `onResend()` return the server action result shape
 * `{ success, message, retryAfter }`.
 */
export default function VerifyCodeStep({
  email,
  title = "Check your email",
  intro = "We sent a 6-digit code to",
  submitLabel = "Verify and continue",
  onSubmit,
  onResend,
  onBack,
  backLabel = "Use a different email",
  startCooldown = true,
  autoSubmit = true,
  beforeSubmit,
  children,
}) {
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [shake, setShake] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [cooldown, setCooldown] = useState(startCooldown ? RESEND_SECONDS : 0)
  const [resending, setResending] = useState(false)
  const submitting = useRef(false)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function submit(value) {
    if (submitting.current || value.length !== 6) return
    // Lets the parent validate its own fields (such as a new password) first.
    if (beforeSubmit && !beforeSubmit()) return
    submitting.current = true
    setBusy(true)
    setError("")
    setNotice("")
    const result = await onSubmit(value)
    if (result?.success) return // The parent navigates away; keep the spinner up.
    submitting.current = false
    setBusy(false)
    setError(result?.message || "That code didn't work. Try again.")
    setShake(true)
    setTimeout(() => setShake(false), 450)
    setCode("")
    setAttempt((n) => n + 1) // remount the boxes so focus returns to the first one
  }

  async function resend() {
    if (cooldown > 0 || resending) return
    setResending(true)
    setError("")
    const result = await onResend()
    setResending(false)
    if (result?.success) {
      setNotice("A new code is on its way.")
      setCooldown(RESEND_SECONDS)
      setCode("")
      setAttempt((n) => n + 1)
    } else {
      setError(result?.message || "Could not send a new code.")
      if (result?.retryAfter) setCooldown(result.retryAfter)
    }
  }

  return (
    <div className="xv-step">
      {onBack && (
        <button type="button" className="xv-back" onClick={onBack} disabled={busy}>
          <ArrowLeftIcon />
          {backLabel}
        </button>
      )}
      <div className="xv-verify-hero" aria-hidden>
        <MailOpenIcon />
      </div>
      <h1 className="xv-title" style={{ textAlign: "center" }}>
        {title}
      </h1>
      <p className="xv-subtitle" style={{ textAlign: "center" }}>
        {intro} <strong>{email}</strong>
      </p>

      <OtpInput
        key={attempt}
        value={code}
        onChange={setCode}
        onComplete={autoSubmit ? submit : undefined}
        disabled={busy}
        invalid={Boolean(error)}
        shake={shake}
      />

      <div aria-live="polite" style={{ minHeight: "2.4rem", marginTop: "0.9rem" }}>
        {error && (
          <div className="xv-alert xv-alert--error" role="alert" style={{ margin: 0 }}>
            <AlertIcon />
            <span>{error}</span>
          </div>
        )}
        {!error && notice && (
          <div className="xv-alert xv-alert--ok" style={{ margin: 0 }}>
            <InfoIcon />
            <span>{notice}</span>
          </div>
        )}
      </div>

      {children}

      <button
        type="button"
        className="xv-submit"
        disabled={busy || code.length !== 6}
        aria-busy={busy}
        onClick={() => submit(code)}
      >
        {busy ? (
          <>
            <span className="xv-spinner" aria-hidden />
            Verifying…
          </>
        ) : (
          <>
            {submitLabel}
            <ArrowIcon />
          </>
        )}
      </button>

      <div className="xv-otp-meta" style={{ justifyContent: "center", marginTop: "1.25rem" }}>
        <span>Didn&apos;t get it?</span>
        <button type="button" className="xv-link-btn" onClick={resend} disabled={cooldown > 0 || resending || busy}>
          {resending ? "Sending…" : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </div>
      <p className="xv-subtitle" style={{ textAlign: "center", fontSize: "0.85rem", marginTop: "0.6rem" }}>
        The code expires in 10 minutes. Check your spam folder if it doesn&apos;t arrive.
      </p>
    </div>
  )
}
