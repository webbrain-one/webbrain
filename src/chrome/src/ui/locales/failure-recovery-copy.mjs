export const failureRecoveryEnglish = {
  'sp.recovery.give_up': 'Give up',
  'sp.recovery.details': 'Technical details',
  'sp.recovery.retrying': 'Retrying…',
  'sp.recovery.stopping': 'Stopping…',
  'sp.recovery.retry_requested': 'Retry requested.',
  'sp.recovery.stopped_kept': 'Stopped. Your prepared work was kept.',
  'sp.recovery.stopped_unstarted': 'Stopped. No actions were started.',
  'sp.recovery.unavailable': 'This recovery option is no longer available.',
  'sp.recovery.retry_failed': 'Retry could not start. Try again when the current task has stopped.',
  'sp.recovery.note_monitoring': 'Retry relaxes page-change monitoring once for this task.',
  'sp.recovery.note_audit': 'Retry skips the publication audit once for this unchanged draft.',
  'sp.recovery.stage.publication_audit': 'Failed while checking permission to publish. Your draft is still ready.',
  'sp.recovery.stage.plan_alignment': 'Failed while checking the plan against your task. No actions were started.',
  'sp.recovery.stage.inference': 'Failed while communicating with the AI service. Your completed steps were saved.',
  'sp.recovery.stage.verification': 'Failed while checking the result. The action may already be complete.',
  'sp.recovery.stage.planning': 'Failed while preparing the plan. No actions were started.',
  'sp.recovery.stage.other': 'The task stopped before it could finish. You can retry from the saved progress.',
  'sp.recovery.code.interaction_loop': 'Failed during browser interaction because the same step kept repeating. Retry will continue from the current page.',
  'sp.recovery.code.context_window_exceeded': 'Failed while preparing the model context. The conversation is too large. Retry will use the current trimmed context.',
  'sp.recovery.code.empty_response': 'Failed while getting a usable model response. The model returned no answer after a recovery attempt.',
};

// A locale without a row here shows the English text.
export const failureRecoveryTranslations = {
  fr: {
    'sp.recovery.give_up': 'Abandonner',
    'sp.recovery.details': 'Détails techniques',
    'sp.recovery.retrying': 'Nouvel essai…',
    'sp.recovery.stopping': 'Arrêt…',
    'sp.recovery.retry_requested': 'Nouvel essai demandé.',
    'sp.recovery.stopped_kept': 'Arrêté. Le travail déjà préparé a été conservé.',
    'sp.recovery.stopped_unstarted': 'Arrêté. Aucune action n’a été lancée.',
    'sp.recovery.unavailable': 'Cette option de reprise n’est plus disponible.',
    'sp.recovery.retry_failed': 'Impossible de réessayer pour l’instant. Recommencez une fois la tâche en cours arrêtée.',
    'sp.recovery.note_monitoring': 'Réessayer assouplit une seule fois la surveillance des changements de page pour cette tâche.',
    'sp.recovery.note_audit': 'Réessayer ignore une seule fois le contrôle avant publication pour ce brouillon inchangé.',
    'sp.recovery.stage.publication_audit': 'Échec lors de la vérification de l’autorisation de publier. Votre brouillon est toujours prêt.',
    'sp.recovery.stage.plan_alignment': 'Échec lors de la comparaison du plan avec votre demande. Aucune action n’a été lancée.',
    'sp.recovery.stage.inference': 'Échec de la communication avec le service d’IA. Les étapes terminées ont été enregistrées.',
    'sp.recovery.stage.verification': 'Échec lors de la vérification du résultat. L’action est peut-être déjà terminée.',
    'sp.recovery.stage.planning': 'Échec lors de la préparation du plan. Aucune action n’a été lancée.',
    'sp.recovery.stage.other': 'La tâche s’est arrêtée avant la fin. Vous pouvez réessayer à partir de la progression enregistrée.',
    'sp.recovery.code.interaction_loop': 'Échec de l’interaction avec le navigateur : la même étape se répétait. Réessayer reprendra à partir de la page actuelle.',
    'sp.recovery.code.context_window_exceeded': 'Échec lors de la préparation du contexte du modèle : la conversation est trop longue. Réessayer utilisera le contexte déjà réduit.',
    'sp.recovery.code.empty_response': 'Le modèle n’a donné aucune réponse exploitable, même après une nouvelle tentative.',
  },
};

// Shown when the agent stops a run that kept repeating the same step. The English
// stop messages name the exact loop, so a locale without a row here keeps them.
const stopCopy = Object.freeze({
  fr: {
    stopped: 'Arrêté : je répétais la même étape sans avancer. Dites-moi ce qui bloque, donnez-moi une autre consigne ou regardez la page vous-même.',
    recovered: 'Je n’ai pas pu terminer l’action dans le navigateur, car je répétais la même interaction. Le résultat ci-dessous n’existe que dans cette conversation : ne supposez pas qu’il a été enregistré ou envoyé.',
    ask_partial: 'Réponse partielle récupérée après deux réponses finales invalides.',
    ask_failed: 'Le modèle a renvoyé une réponse finale invalide deux fois. Je n’ai pas pu récupérer de réponse exploitable.',
  },
});

// Only the generic loop-stop template is localized. Specific loop messages
// name the exact loop and its guidance, so they stay as sent in every language.
const GENERIC_LOOP_STOP = /^Stopped: I detected I was looping on .+ without making progress after multiple warnings\. Please tell me what's blocking, give me a different instruction, or take a look at the page yourself\.$/;
const ASK_FAILED_STOP = /^The model returned an invalid final answer twice\. I could not recover a usable answer\.$/;

export function interactionStopNotice(locale, kind, english) {
  if (kind === 'stopped' && !GENERIC_LOOP_STOP.test(String(english || ''))) return english;
  if (kind === 'ask_failed' && !ASK_FAILED_STOP.test(String(english || ''))) return english;
  const language = String(locale || 'en').replace(/_/g, '-').toLowerCase().split('-')[0];
  if (!Object.hasOwn(stopCopy, language) || !Object.hasOwn(stopCopy[language], kind)) return english;
  return stopCopy[language][kind];
}
