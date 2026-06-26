import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'Pupusería Fernanda | Pupusas Artesanales Salvadoreñas',
  description: 'Disfruta las mejores pupusas artesanales salvadoreñas en Pupusería Fernanda. Pupusas de loroco, revueltas, chicharrón, queso y más. Desayunos y almuerzos típicos. Pedidos por WhatsApp.',
  keywords: 'pupusas, pupusería, comida salvadoreña, desayuno típico, loroco, revueltas, El Salvador, Fernanda',
  openGraph: {
    title: 'Pupusería Fernanda | Sabor Auténtico Salvadoreño',
    description: 'El auténtico sabor salvadoreño, hecho con amor y tradición. Pupusas artesanales, desayunos y almuerzos típicos.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${playfair.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
