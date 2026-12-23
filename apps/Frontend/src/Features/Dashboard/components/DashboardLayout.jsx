import { useState } from "react"
import { Outlet } from "react-router"
import Sidebar from "./Sidebar"
import Topbar from "./Topbar"

const DashboardLayout = () => {
    const [open, setOpen] = useState(false)

    return (
        <div className="flex h-screen gap-3 bg-[#f6f5fb] text-[#111115] transition-colors dark:bg-[#0c0c12] dark:text-[#f4f4f8] p-3">
            <Sidebar open={open} onClose={() => setOpen(false)} />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <Topbar onMenuClick={() => setOpen(true)} />
                <main className="min-h-0 flex-1 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default DashboardLayout