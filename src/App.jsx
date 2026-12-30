import { CartProvider } from './context/CartContext.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Story from './components/Story.jsx'
import MenuSection from './components/MenuSection.jsx'
import Experience from './components/Experience.jsx'
import Opening from './components/Opening.jsx'
import Visit from './components/Visit.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'

export default function App() {
  return (
    <CartProvider>
      <a className="skip-link" href="#konten">
        Skip to content
      </a>
      <Navbar />
      <main id="konten" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Story />
        <MenuSection />
        <Experience />
        <Opening />
        <Visit />
      </main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  )
}
