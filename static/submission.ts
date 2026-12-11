/**
 * Keeps the results of the last simulation in the browser session,
 * where the AdonisJS server stored them in the form_submissions table.
 */
import { DateTime } from 'luxon'

export const SUBMISSION_HASH = 'derniere-simulation'

interface StoredSubmission {
  results: SimulationResultsAides
  createdAt: string
}

function storageKey(simulateurSlug: string) {
  return `aides-simplifiees:resultats:${simulateurSlug}`
}

export function saveSubmission(simulateurSlug: string, results: SimulationResultsAides) {
  const submission: StoredSubmission = { results, createdAt: DateTime.now().toString() }
  window.sessionStorage.setItem(storageKey(simulateurSlug), JSON.stringify(submission))
}

export function readSubmission(simulateurSlug: string): StoredSubmission | null {
  const stored = window.sessionStorage.getItem(storageKey(simulateurSlug))
  return stored ? JSON.parse(stored) as StoredSubmission : null
}
