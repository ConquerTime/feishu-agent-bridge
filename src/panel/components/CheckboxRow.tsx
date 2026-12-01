import { CheckStrokeIcon } from './Icons'

interface CheckboxRowProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  hint?: string
}

export function CheckboxRow({ checked, onChange, label, hint }: CheckboxRowProps) {
  return (
    <label class="fab-checkbox-row">
      <input
        type="checkbox"
        class="fab-sr-only"
        checked={checked}
        onChange={(e) => onChange(e.currentTarget.checked)}
      />
      <span class={`fab-checkbox-box ${checked ? 'is-checked' : ''}`} aria-hidden="true">
        {checked && <CheckStrokeIcon size={11} />}
      </span>
      <span class="fab-checkbox-text">
        <span class="fab-checkbox-label">{label}</span>
        {hint && <span class="fab-checkbox-hint">{hint}</span>}
      </span>
    </label>
  )
}
