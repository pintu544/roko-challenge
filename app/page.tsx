import { Game } from './game'
export const dynamic = 'force-dynamic'
export default async function Home({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  return <Game initialTime={Date.now()} initialKind={(await searchParams).kind === 'vs' ? 'vs' : 'group'}/>
}
