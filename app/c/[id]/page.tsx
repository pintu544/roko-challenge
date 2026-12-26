import { Game } from '../../game'

export default async function Challenge({params}:{params: Promise<{id:string}>}) {
  return <Game initialTime={Date.now()} id={(await params).id}/>
}
