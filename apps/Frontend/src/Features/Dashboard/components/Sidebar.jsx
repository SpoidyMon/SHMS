import { useState } from "react"
import useAuth from "../../Auth/hooks/useAuth"
import { NAV } from "../../../app/navConfig"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { NavLink, useNavigate } from "react-router"

const Sidebar = ({ open, onClose }) => {
    const { user, handleLogout } = useAuth()
    const navigate = useNavigate()
    const [collapsed, setCollapsed] = useState(false)
    const items = NAV[user?.role] ?? []

    const sections = items.every((item) => "to" in item)
        ? [{ heading: null, links: items }]
        : items.flatMap((group) =>
            Object.entries(group).map(([heading, links]) => ({ heading, links }))
        )

    const onLogout = async () => {
        try {
            await handleLogout()
            onClose?.()
            navigate("/login", { replace: true })
        } catch (error) {
            console.log("Error in Sidebar logout : " + error)
        }
    }

    return (
        <>
            {
                open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden " onClick={onClose} />}
            <aside className={`fixed inset-y-0 left-0 z-40 flex h-full w-60 flex-col rounded-2xl bg-white shadow-sm transition-all duration-200 md:static md:translate-x-0 ${collapsed ? "md:w-20" : "md:w-60"} ${open ? "translate-x-0" : "-translate-x-full"}`}>
                <div className={`flex h-14 shrink-0 flex-row items-center px-4 ${collapsed ? "justify-between md:justify-center" : "justify-between"}`}>

                    <h2 className={`mt-1 flex flex-row items-center p-0 text-base font-semibold ${collapsed ? "md:hidden" : ""}`}>
                        <img src="/spidy_Logo.png" className="ml-1 h-10 w-16" alt="" />
                        {user?.role}
                    </h2>
                    <button
                        type="button"
                        onClick={() => setCollapsed((prev) => !prev)}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className="hidden rounded-lg p-1.5 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 md:inline-flex"
                    >
                        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
                    </button>
                    {/* <button className="md:hidden" onClick={onClose}><X size={18} /></button> */}

                </div>
                <nav className="flex flex-1 flex-col gap-4 overflow-y-auto p-3  [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {sections.map(({ heading, links }, idx) => (
                        <div
                            key={heading ?? idx}
                            className={`flex flex-col gap-1 ${heading === "Menu" ? "mt-2" : ""} ${heading === "General" ? "mb-2" : ""} ${sections.length > 1 && (heading === "General" || idx === sections.length - 1) ? "mt-auto pt-3" : ""}`}
                        >
                            {heading && (
                                <p className={`px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-400 ${collapsed ? "md:hidden" : ""}`}>
                                    {heading}
                                </p>
                            )}
                            {links.map(({ label, to, icon: Icon }) =>
                                to.endsWith("/logout") ? (
                                    <button
                                        key={to}
                                        type="button"
                                        onClick={onLogout}
                                        title={collapsed ? label : undefined}
                                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 ${collapsed ? "md:justify-center md:px-2" : ""}`}
                                    >
                                        <Icon size={20} className="shrink-0 " />
                                        <span className={collapsed ? "md:hidden" : ""}>{label}</span>
                                    </button>
                                ) : (
                                    <NavLink
                                        key={to}
                                        to={to}
                                        onClick={onClose}
                                        title={collapsed ? label : undefined}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${collapsed ? "md:justify-center md:px-2" : ""} ${isActive ? "bg-[#d51617] text-white" : "text-gray-700 hover:bg-gray-100"}`
                                        }
                                    >
                                        <Icon size={20} className="shrink-0" />
                                        <span className={collapsed ? "md:hidden" : ""}>{label}</span>
                                    </NavLink>
                                )
                            )}
                        </div>
                    ))}
                </nav>
            </aside>
        </>
    )
}

export default Sidebar
