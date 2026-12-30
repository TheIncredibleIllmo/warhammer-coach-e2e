import type { TestInfo } from '@playwright/test'

const english = {
  lang: 'en-US',
  nextStep: 'Next step',
  finish: 'Finish lesson',
  goOn: 'Continue lesson',
  startOver: 'Start this lesson over',
  fourthStep: /^Step 4 of/,
  help: 'Help me',
  units: 'Units',
  against: 'Average damage',
  roll: /^Roll /,
  firstStep: /^Step 1 of/,
  lessonDone: /^Lesson done/,
  allDone: 'You know how a match works',
  woundRolls: /Wound rolls/,
  practice: 'Practice',
  rule: /^Core rules, section/,
  moment: 'Your best unit rolls too low for its charge',
}

const spanish: typeof english = {
  lang: 'es-419',
  nextStep: 'Siguiente paso',
  finish: 'Terminar lección',
  goOn: 'Continuar lección',
  startOver: 'Empezar esta lección de nuevo',
  fourthStep: /^Paso 4 de/,
  help: 'Ayúdame',
  units: 'Unidades',
  against: 'Daño promedio',
  roll: /^Tirar /,
  firstStep: /^Paso 1 de/,
  lessonDone: /^Lección terminada/,
  allDone: 'Ya sabes cómo funciona una partida',
  woundRolls: /Tiradas para herir/,
  practice: 'Práctica',
  rule: /^Reglas básicas, sección/,
  moment: 'Tu mejor unidad saca muy poco en su carga',
}

/** What the app says in the language of this run. */
export const words = ({ project }: TestInfo) => (project.name === 'spanish' ? spanish : english)
