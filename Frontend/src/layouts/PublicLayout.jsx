import { Outlet } from 'react-router-dom'
import Footer from '../components/Footer/Footer'
import Header from '../components/Header/Header'
import WhatsAppButton from '../components/WhatsAppButton/WhatsAppButton'

export default function PublicLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}
