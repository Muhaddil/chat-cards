import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Chat Clash — El juego de cartas de Oskar1up',
  description: 'Un juego de cartas coleccionables inspirado en la comunidad de Twitch de Oskar1up.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="bg-[#0f172a]">
      <body className="font-sans antialiased bg-[#0f172a]">
        {children}
        {process.env.NODE_ENV === 'production'}
      </body>
    </html>
  )
}
