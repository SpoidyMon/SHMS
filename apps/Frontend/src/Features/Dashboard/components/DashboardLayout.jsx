import { useState } from "react"
import { Outlet } from "react-router"
import Sidebar from "./Sidebar"
import Topbar from "./Topbar"

const DashboardLayout = () => {
    const [open, setOpen] = useState(false)

    return (
        <div className="flex h-screen bg-[#F3F3F3] p-3 gap-2">
            <Sidebar open={open} onClose={() => setOpen(false)} />
            <div className="flex min-w-0 flex-1 flex-col">
                <Topbar onMenuClick={() => setOpen(true)} />
                <main className="min-h-0 flex-1 overflow-y-auto p-4">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default DashboardLayout