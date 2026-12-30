import type { TestInfo } from '@playwright/test'

const english = {
  lang: 'en-US',
  nextStep: 'Next step',
  finish: 'Finish lesson',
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
