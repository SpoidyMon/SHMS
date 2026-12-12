import useAuth from "../../Auth/hooks/useAuth"
import { NAV } from "../../../app/navConfig"
import { X } from "lucide-react"
import { NavLink } from "react-router"


const Sidebar = ({ open, onClose }) => {
    const { user } = useAuth()
    const items = NAV[user?.role] ?? []

    return (
        <>
            {
                open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={onClose} />}
            <aside className={`fixed inset-y-0 left-0 z-40 w-60 border-r bg-white transition-transform md:static  md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
                <div className="flex h-14 items-center justify-between border-b px-4">
                    <h2 className="font-semibold"> SMHS {user?.role}</h2>
                    <button className="md:hidden" onClick={onClose}><X size={18} /></button>
                </div>
                <nav className="flex flex-col gap-1 p-3">
                    {items.map(({ label, to, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-[#215df5] text-white" : "text-gray-700 hover:bg-gray-100"}`
                            }
                        >
                            <Icon size={18} /> {label}
                        </NavLink>
                    ))}
                </nav>
            </aside >
        </>
    )
}

export default Sidebar
