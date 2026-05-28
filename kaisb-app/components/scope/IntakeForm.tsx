'use client'

import { useCallback, useEffect, useState } from 'react'
import type { SessionInput } from '@/types'
import { EXAMPLE_INTAKE } from '@/lib/exampleData'
import { useUiStore } from '@/stores/uiStore'

const SECTOR_OPTIONS = [
  { value: '', label: 'Selecteer sector...' },
  { value: 'Industrie & Productie', label: 'Industrie & Productie' },
  { value: 'Logistiek & Transport', label: 'Logistiek & Transport' },
  { value: 'Zakelijke Dienstverlening', label: 'Zakelijke Dienstverlening' },
  { value: 'Gezondheidszorg', label: 'Gezondheidszorg' },
  { value: 'Retail & E-commerce', label: 'Retail & E-commerce' },
  { value: 'Overheid & Non-profit', label: 'Overheid & Non-profit' },
  { value: 'Financiën & Verzekeringen', label: 'Financiën & Verzekeringen' },
  { value: 'Anders', label: 'Anders' },
] as const

const inputClass =
  'w-full resize-none rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-gray-100 placeholder-gray-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'

export interface IntakeFormProps {
  initialValues?: Partial<SessionInput>
  values?: Partial<SessionInput>
  onSubmit?: (input: SessionInput) => Promise<void>
  onFieldChange?: (field: string, value: string | number) => void
  isLoading?: boolean
  submitLabel?: string
  readOnly?: boolean
  hideSubmit?: boolean
  highlightedField?: string | null
}

function fieldHighlight(field: string, highlightedField?: string | null): string {
  return highlightedField === field ? 'border-blue-500 ring-1 ring-blue-500' : ''
}

export function IntakeForm({
  initialValues,
  values,
  onSubmit,
  onFieldChange,
  isLoading = false,
  submitLabel = 'Generate Scope →',
  readOnly = false,
  hideSubmit = false,
  highlightedField,
}: IntakeFormProps) {
  const addToast = useUiStore((s) => s.addToast)
  const [consultantNotes, setConsultantNotes] = useState(initialValues?.consultant_notes ?? '')
  const [desiredOutcome, setDesiredOutcome] = useState(initialValues?.desired_outcome ?? '')
  const [existingTools, setExistingTools] = useState(initialValues?.existing_tools ?? '')
  const [dataPrivacy, setDataPrivacy] = useState(initialValues?.data_privacy ?? '')
  const [sector, setSector] = useState(initialValues?.sector ?? '')
  const [budgetIndication, setBudgetIndication] = useState(
    initialValues?.budget_indication != null ? String(initialValues.budget_indication) : '',
  )
  const [notesError, setNotesError] = useState(false)

  useEffect(() => {
    if (!values) return
    if (values.consultant_notes !== undefined) setConsultantNotes(values.consultant_notes)
    if (values.desired_outcome !== undefined) setDesiredOutcome(values.desired_outcome ?? '')
    if (values.existing_tools !== undefined) setExistingTools(values.existing_tools ?? '')
    if (values.data_privacy !== undefined) setDataPrivacy(values.data_privacy ?? '')
    if (values.sector !== undefined) setSector(values.sector ?? '')
    if (values.budget_indication !== undefined) {
      setBudgetIndication(
        values.budget_indication != null ? String(values.budget_indication) : '',
      )
    }
  }, [values])

  const autoResize = useCallback((el: HTMLTextAreaElement | null) => {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [])

  const handleFieldChange = (field: string, value: string | number) => {
    onFieldChange?.(field, value)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!onSubmit) return
    if (consultantNotes.trim() === '') {
      setNotesError(true)
      return
    }
    setNotesError(false)

    const input: SessionInput = {
      consultant_notes: consultantNotes.trim(),
    }
    if (desiredOutcome.trim()) input.desired_outcome = desiredOutcome.trim()
    if (existingTools.trim()) input.existing_tools = existingTools.trim()
    if (dataPrivacy.trim()) input.data_privacy = dataPrivacy.trim()
    if (sector) input.sector = sector
    if (budgetIndication.trim()) {
      const parsed = Number(budgetIndication)
      if (Number.isFinite(parsed)) input.budget_indication = parsed
    }

    await onSubmit(input)
  }

  const disabled = readOnly

  const handleLoadExample = () => {
    setConsultantNotes(EXAMPLE_INTAKE.consultant_notes)
    setDesiredOutcome(EXAMPLE_INTAKE.desired_outcome ?? '')
    setExistingTools(EXAMPLE_INTAKE.existing_tools ?? '')
    setDataPrivacy(EXAMPLE_INTAKE.data_privacy ?? '')
    setSector(EXAMPLE_INTAKE.sector ?? '')
    setBudgetIndication(
      EXAMPLE_INTAKE.budget_indication != null ? String(EXAMPLE_INTAKE.budget_indication) : '',
    )

    onFieldChange?.('consultant_notes', EXAMPLE_INTAKE.consultant_notes)
    if (EXAMPLE_INTAKE.desired_outcome) onFieldChange?.('desired_outcome', EXAMPLE_INTAKE.desired_outcome)
    if (EXAMPLE_INTAKE.existing_tools) onFieldChange?.('existing_tools', EXAMPLE_INTAKE.existing_tools)
    if (EXAMPLE_INTAKE.data_privacy) onFieldChange?.('data_privacy', EXAMPLE_INTAKE.data_privacy)
    if (EXAMPLE_INTAKE.sector) onFieldChange?.('sector', EXAMPLE_INTAKE.sector)
    if (EXAMPLE_INTAKE.budget_indication != null) onFieldChange?.('budget_indication', EXAMPLE_INTAKE.budget_indication)

    addToast('Example data loaded', 'info')
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-gray-300">Intake</p>
          {!disabled ? (
            <button
              type="button"
              onClick={handleLoadExample}
              className="cursor-pointer text-xs text-gray-500 underline transition-colors hover:text-gray-300"
            >
              Load example
            </button>
          ) : null}
        </div>
        <div>
          <label htmlFor="consultant_notes" className="mb-1 block text-sm font-medium text-gray-300">
            Klantnotities / intake transcript
          </label>
          <textarea
            id="consultant_notes"
            rows={8}
            value={consultantNotes}
            readOnly={disabled}
            disabled={disabled}
            onChange={(e) => {
              setConsultantNotes(e.target.value)
              if (notesError && e.target.value.trim()) setNotesError(false)
              autoResize(e.target)
              handleFieldChange('consultant_notes', e.target.value)
            }}
            ref={(el) => autoResize(el)}
            placeholder="Plak hier het gesprekstranscript, notities of ruwe input van de klant..."
            className={`${inputClass} font-mono ${fieldHighlight('consultant_notes', highlightedField)} ${notesError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
          />
          {notesError ? (
            <p className="mt-1 text-sm text-red-400">Klantnotities zijn verplicht.</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="desired_outcome" className="mb-1 block text-sm font-medium text-gray-300">
            Gewenste uitkomst
          </label>
          <textarea
            id="desired_outcome"
            rows={3}
            value={desiredOutcome}
            readOnly={disabled}
            disabled={disabled}
            onChange={(e) => {
              setDesiredOutcome(e.target.value)
              handleFieldChange('desired_outcome', e.target.value)
            }}
            placeholder="Wat wil de klant bereiken?"
            className={`${inputClass} ${fieldHighlight('desired_outcome', highlightedField)}`}
          />
        </div>

        <div>
          <label htmlFor="existing_tools" className="mb-1 block text-sm font-medium text-gray-300">
            Bestaande tools &amp; systemen
          </label>
          <textarea
            id="existing_tools"
            rows={3}
            value={existingTools}
            readOnly={disabled}
            disabled={disabled}
            onChange={(e) => {
              setExistingTools(e.target.value)
              handleFieldChange('existing_tools', e.target.value)
            }}
            placeholder="bijv. Office 365, SAP, eigen maatwerk ERP..."
            className={`${inputClass} ${fieldHighlight('existing_tools', highlightedField)}`}
          />
        </div>

        <div>
          <label htmlFor="data_privacy" className="mb-1 block text-sm font-medium text-gray-300">
            Data- en privacygevoeligheid
          </label>
          <textarea
            id="data_privacy"
            rows={2}
            value={dataPrivacy}
            readOnly={disabled}
            disabled={disabled}
            onChange={(e) => {
              setDataPrivacy(e.target.value)
              handleFieldChange('data_privacy', e.target.value)
            }}
            placeholder="Verwerkt het systeem persoonsgegevens? AVG-gevoelig?"
            className={`${inputClass} ${fieldHighlight('data_privacy', highlightedField)}`}
          />
        </div>

        <div>
          <label htmlFor="sector" className="mb-1 block text-sm font-medium text-gray-300">
            Sector / branche
          </label>
          <select
            id="sector"
            value={sector}
            disabled={disabled}
            onChange={(e) => {
              setSector(e.target.value)
              handleFieldChange('sector', e.target.value)
            }}
            className={`${inputClass} ${fieldHighlight('sector', highlightedField)}`}
          >
            {SECTOR_OPTIONS.map((opt) => (
              <option key={opt.value || 'empty'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="budget_indication" className="mb-1 block text-sm font-medium text-gray-300">
            Budget indicatie (€)
          </label>
          <input
            id="budget_indication"
            type="number"
            min={0}
            value={budgetIndication}
            readOnly={disabled}
            disabled={disabled}
            onChange={(e) => {
              setBudgetIndication(e.target.value)
              const parsed = Number(e.target.value)
              handleFieldChange(
                'budget_indication',
                Number.isFinite(parsed) ? parsed : e.target.value,
              )
            }}
            placeholder="bijv. 25000"
            className={`${inputClass} ${fieldHighlight('budget_indication', highlightedField)}`}
          />
        </div>
      </div>

      {!hideSubmit ? (
        <button
          type="submit"
          disabled={isLoading || consultantNotes.trim() === ''}
          className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitLabel}
        </button>
      ) : null}
    </form>
  )
}
