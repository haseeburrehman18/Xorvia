"use client"
import { useState } from "react"
import { EyeIcon } from "./icons"

/**
 * Labelled input with a leading icon, inline error and optional password
 * visibility toggle. Pass `labelAction` to show a link beside the label.
 */
export default function Field({
  id,
  label,
  icon,
  error,
  password = false,
  labelAction,
  inputRef,
  describedBy,
  ...input
}) {
  const [visible, setVisible] = useState(false)
  const errorId = `${id}-err`
  return (
    <div className="xv-field">
      <div className="xv-label-row">
        <label className="xv-label" htmlFor={id}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className="xv-input-wrap">
        {icon && <span className="xv-input-icon">{icon}</span>}
        <input
          ref={inputRef}
          id={id}
          className={`xv-input${password ? " xv-input--pr" : ""}`}
          style={icon ? undefined : { paddingLeft: "1rem" }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : describedBy}
          {...input}
          type={password ? (visible ? "text" : "password") : input.type}
        />
        {password && (
          <button
            type="button"
            className="xv-eye"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
          >
            <EyeIcon open={visible} />
          </button>
        )}
      </div>
      {error && (
        <p className="xv-error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
