export const fixtureNames = ['criterios-de-automacao.md', 'roteiro-de-integracao.md'] as const

export function fixtureSource(name: typeof fixtureNames[number]): string {
  return 'apps/effective-context/fixtures/' + name
}
