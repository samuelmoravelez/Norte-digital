import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import AdminNavbar from '../components/admin/AdminNavbar'
import Sidebar from '../components/admin/Sidebar'

export default function AdminLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-svh bg-ice">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-72">
        <AdminNavbar onMenu={() => setOpen(true)} />
        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
