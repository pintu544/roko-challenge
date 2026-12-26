export const matches = ['Kolkata', 'Hyderabad', 'Mumbai'].map((city, index) => {
  const day = 3 * (index + 1)
  return { city, day, odi: ['1st', '2nd', '3rd'][index],
    start: Date.parse(`2027-01-0${day}T14:00:00+05:30`) }
})
export type Match = typeof matches[number]
export type Pick = { name: string; runs: number }
export type View = {
  id: string; match: Match; host: Pick; count: number; locked: boolean; kind: 'group' | 'vs'
  result?: Result; mine?: string; ranking?: Pick[]
}

export type Result = { actual: number; winner: Pick; distance: number; tie: boolean }
