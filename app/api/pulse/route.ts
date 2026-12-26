import { pulse } from '../../../lib/pulse'
import { storage } from '../../../lib/store'

export const runtime='nodejs'
export const dynamic='force-dynamic'

export async function GET() {
  const key = process.env.MINDCASE_API_KEY
  try {
    return Response.json(key ? await pulse(storage(),key) : {videos:[],posts:[],trends:[],reddit:[]},
      {headers:{'Cache-Control':'no-store'}})
  } catch {
    return Response.json({videos:[],posts:[],trends:[],reddit:[]})
  }
}
