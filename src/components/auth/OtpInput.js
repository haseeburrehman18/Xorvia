"use client"
import { useEffect, useRef } from "react"

const LENGTH = 6

/**
 * Six-box one-time-code input. Handles typing, backspace, arrow keys, paste
 * of a full code and the browser's SMS/email autofill (`one-time-code`).
 */
export default function OtpInput({ value, onChange, onComplete, disabled, invalid, shake, autoFocus = true }) {
  const refs = useRef([])
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? "")

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus()
  }, [autoFocus])

  function update(next) {
    const clean = next.replace(/\D/g, "").slice(0, LENGTH)
    onChange(clean)
    if (clean.length === LENGTH) onComplete?.(clean)
    return clean
  }

  function handleChange(index, raw) {
    const typed = raw.replace(/\D/g, "")
    if (!typed) return
    if (typed.length > 1) {
      // Autofill or a multi-character change: spread it from this box.
      const next = update(value.slice(0, index) + typed)
      refs.current[Math.min(next.length, LENGTH - 1)]?.focus()
      return
    }
    const next = update(value.slice(0, index) + typed + value.slice(index + 1))
    if (index < LENGTH - 1 && next.length > index) refs.current[index + 1]?.focus()
  }

  function handleKeyDown(index, event) {
    if (event.key === "Backspace") {
      event.preventDefault()
      if (digits[index]) {
        update(value.slice(0, index) + value.slice(index + 1))
      } else if (index > 0) {
        update(value.slice(0, index - 1) + value.slice(index))
        refs.current[index - 1]?.focus()
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault()
      refs.current[index - 1]?.focus()
    } else if (event.key === "ArrowRight" && index < LENGTH - 1) {
      event.preventDefault()
      refs.current[index + 1]?.focus()
    }
  }

  function handlePaste(event) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "")
    if (!pasted) return
    event.preventDefault()
    const next = update(pasted)
    refs.current[Math.min(next.length, LENGTH - 1)]?.focus()
  }

  return (
    <div
      className="xv-otp"
      role="group"
      aria-label="Six digit verification code"
      data-error={invalid ? "true" : undefined}
      data-shake={shake ? "true" : undefined}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node
          }}
          className="xv-otp-cell"
          data-filled={digit ? "true" : "false"}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={LENGTH}
          value={digit}
          disabled={disabled}
          aria-label={`Digit ${index + 1}`}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
        />
      ))}
    </div>
  )
}
