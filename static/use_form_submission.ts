/**
 * Static counterpart of inertia/composables/use_form_submission.ts:
 * the results stay in the browser session.
 */
import { ref } from 'vue'
import * as MatomoService from '~/services/matomo_service'
import { saveSubmission, SUBMISSION_HASH } from './submission'

export function useFormSubmission() {
  const status = ref<'idle' | 'pending' | 'success' | 'error'>()

  const submit = async (simulateurSlug: string, _answers: SurveyAnswers, results: SimulationResultsAides) => {
    MatomoService.trackSurveySubmit(simulateurSlug)
    try {
      saveSubmission(simulateurSlug, results)
      status.value = 'success'
      return { success: true, hash: SUBMISSION_HASH }
    }
    catch (error) {
      console.error('[useSubmission] Error storing form data:', error)
      status.value = 'error'
      return { success: false }
    }
  }

  return { status, submit }
}
