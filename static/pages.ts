/**
 * Page components and props of the static simulator, in place of the
 * routes and controllers of the AdonisJS server.
 */
import { marked } from 'marked'
import aides from './aides.json'
import contentPages from './pages.json'
import { readSubmission, SUBMISSION_HASH } from './submission'

export const simulateur = {
  title: 'Aides à l\'innovation pour les entreprises',
  slug: 'entreprise-innovation',
  pictogramPath: '/artworks/custom-pictograms/innovation.svg',
  description: 'Répondez à ces questions pour découvrir les aides à l\'innovation auxquelles votre entreprise pourrait être éligible',
  metaDescription: null,
  usesPublicodesForms: false,
}

type Aide = typeof aides[number]

const simulateurPath = `/simulateurs/${simulateur.slug}`

interface ResolvedPage {
  component: string
  props: Record<string, any>
  redirect?: string
}

function redirect(path: string): ResolvedPage {
  return { component: '', props: {}, redirect: path }
}

/**
 * Same transformation as SimulateurController.transformSimulationResults,
 * with the aides read from aides.json.
 */
function transformSimulationResults(simulationResults: SimulationResultsAides, hash: string) {
  const aidesBySlug = new Map<string, Aide>(aides.map(aide => [aide.slug, aide]))
  const result = {
    aides: [] as any[],
    aidesNonEligibles: [] as any[],
    montants: [] as { usageAide: string, montant: number }[],
    textesLoi: [] as { label: string, url?: string }[],
  }

  for (const [key, value] of Object.entries(simulationResults)) {
    if (!key.endsWith('-eligibilite')) {
      continue
    }
    const slug = key.replace('-eligibilite', '')
    const aide = aidesBySlug.get(slug)
    if (!aide) {
      continue
    }
    const eligibilite = value === true
    const montant = eligibilite ? (simulationResults[slug] as number) || 0 : 0
    const richAide = {
      id: slug,
      montant,
      link: `${simulateurPath}/resultats/${hash}/aides/${slug}`,
      eligibilite,
      title: aide.title,
      slug: aide.slug,
      description: aide.description,
      textesLoi: aide.textesLoi,
      instructeur: aide.instructeur,
      typeAide: aide.typeAide,
      usage: aide.usage,
      dsEnabled: false,
      dsDemarcheId: null,
    }
    if (eligibilite) {
      result.aides.push(richAide)
    }
    else {
      result.aidesNonEligibles.push(richAide)
    }
    if (richAide.usage && montant > 0) {
      const existing = result.montants.find(m => m.usageAide === richAide.usage)
      if (existing) {
        existing.montant += montant
      }
      else {
        result.montants.push({ usageAide: richAide.usage, montant })
      }
    }
    result.textesLoi.push(...richAide.textesLoi)
  }
  return result
}

export function resolvePage(pathname: string): ResolvedPage {
  const path = pathname.replace(/\.html$/, '').replace(/\/$/, '')
  if (path === simulateurPath) {
    return { component: 'simulateurs/simulateur', props: { simulateur } }
  }
  if (path === `${simulateurPath}/recapitulatif`) {
    return { component: 'simulateurs/recapitulatif', props: { simulateur } }
  }

  const contentPage = contentPages.find(item => path === `/content/${item.slug}`)
  if (contentPage) {
    const { content, ...page } = contentPage
    return { component: 'content/pages/page', props: { page, html: marked.parse(content, { async: false }) } }
  }

  const resultats = path.match(new RegExp(`^${simulateurPath}/resultats/([^/]+)(?:/aides/([^/]+))?$`))
  const submission = readSubmission(simulateur.slug)
  if (resultats && resultats[1] === SUBMISSION_HASH && submission) {
    const aideSlug = resultats[2]
    if (!aideSlug) {
      return {
        component: 'simulateurs/resultats',
        props: {
          simulateur,
          secureHash: SUBMISSION_HASH,
          createdAt: submission.createdAt,
          results: transformSimulationResults(submission.results, SUBMISSION_HASH),
        },
      }
    }
    const aide = aides.find(item => item.slug === aideSlug)
    if (aide) {
      return {
        component: 'content/aides/resultats-aide',
        props: {
          simulateur,
          hash: SUBMISSION_HASH,
          aide: { ...aide, metaDescription: null, dsEnabled: false, dsDemarcheId: null },
          html: marked.parse(aide.content, { async: false }),
        },
      }
    }
  }
  return redirect(simulateurPath)
}
