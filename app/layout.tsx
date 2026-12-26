import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './style.css'
import { Header } from './header'
import { Stadium } from './stadium'

const archivo = localFont({ src: [
  { path: './fonts/normal.woff2', weight: '100 900' },
  { path: './fonts/italic.woff2', weight: '100 900', style:'italic' },
], display:'swap' })

const title = 'RoKo Challenge | India vs Zimbabwe ODI'
const description = 'Rohit + Kohli total kitne runs? Guess with your WhatsApp group. Closest jeetega!'
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://roko-challenge.onrender.com'),
  title, description, openGraph: { title, description, type:'website', siteName:'RoKo Challenge' },
}

export default function Layout({children}: {children:React.ReactNode}) {
  return <html lang="en-IN"><body className={archivo.className}>
    <Stadium/>
    <main><Header/>{children}
      <footer>No paisa. Sirf bragging rights.</footer>
    </main>
  </body></html>
}
