import { useState } from "react"
import useAuth from "../../Auth/hooks/useAuth"
import { NAV } from "../../../app/navConfig"
import { PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { NavLink, useLocation, useNavigate } from "react-router"
import { useTheme } from "../../../app/themeContext"

const Sidebar = ({ open, onClose }) => {
    const { user, handleLogout } = useAuth()
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const { isDark } = useTheme()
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
            <aside className={`fixed inset-y-0 left-0 z-40 flex h-full w-60 flex-col rounded-2xl border border-[#111115]/10 bg-[#faf9fc] text-[#111115] shadow-sm transition-all duration-200 dark:border-white/10 dark:bg-[#13131c] dark:text-[#f4f4f8] md:static md:translate-x-0 ${collapsed ? "md:w-20" : "md:w-60"} ${open ? "translate-x-0" : "-translate-x-full"}`}>
                <div className={`flex h-14 shrink-0 flex-row items-center justify-between ${collapsed ? "px-4 md:px-2.5" : "px-4"}`}>
                    <div className="flex items-center">
                        <img
                            src={isDark ? "/stardex-dark.png" : "/stardex-light.png"}
                            alt="starDex"
                            className={`h-7 w-auto object-contain ${collapsed ? "md:hidden" : ""}`}
                        />
                        {collapsed && (
                            <img
                                src={isDark ? "/dx-dark.png" : "/dx-light.png"}
                                alt="Dx"
                                className="hidden h-5 w-auto object-contain md:block"
                            />
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => setCollapsed((prev) => !prev)}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className={`hidden rounded-lg text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white md:inline-flex ${collapsed ? "p-1" : "p-1.5"}`}
                    >
                        {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={18} />}
                    </button>
                    {/* <button className="md:hidden" onClick={onClose}><X size={18} /></button> */}
                </div>
                <nav className={`flex flex-1 flex-col gap-4 overflow-y-auto py-3 pl-0 ${collapsed ? "pr-3 md:pr-0" : "pr-3"} [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden`}>
                    {sections.map(({ heading, links }, idx) => (
                        <div
                            key={heading ?? idx}
                            className={`flex flex-col gap-1 ${heading === "Menu" ? "mt-2" : ""} ${heading === "General" ? "mb-2" : ""} ${sections.length > 1 && (heading === "General" || idx === sections.length - 1) ? "mt-auto pt-3" : ""}`}
                        >
                            {heading && (
                                <p className={`pl-6 pr-3 pb-1 text-xs font-semibold uppercase tracking-wider text-[#111115]/45 dark:text-zinc-500 ${collapsed ? "md:hidden" : ""}`}>
                                    {heading}
                                </p>
                            )}
                            {links.map(({ label, to, icon: Icon }) =>
                                to.endsWith("/logout") ? (
                                    <div key={to} className={`flex flex-col ${collapsed ? "pl-3 md:px-2" : "pl-3"}`}>
                                        <button
                                            type="button"
                                            onClick={onLogout}
                                            title={collapsed ? label : undefined}
                                            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 ${collapsed ? "md:justify-center md:px-2" : ""}`}
                                        >
                                            <Icon size={20} className="shrink-0 " />
                                            <span className={collapsed ? "md:hidden" : ""}>{label}</span>
                                        </button>
                                    </div>
                                ) : (() => {
                                    const isSelected = pathname === to || pathname.startsWith(`${to}/`)
                                    return (
                                        <div key={to} className={`relative ${collapsed ? "pl-3 md:px-2" : "pl-3"}`}>
                                            {isSelected && (
                                                <span
                                                    aria-hidden="true"
                                                    className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-[#111115] dark:bg-[#7853e3]"
                                                />
                                            )}
                                            <NavLink
                                                to={to}
                                                end
                                                onClick={(e) => {
                                                    e.currentTarget.blur()
                                                    onClose?.()
                                                }}
                                                title={collapsed ? label : undefined}
                                                className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm outline-none ${collapsed ? "md:justify-center md:px-2" : ""} ${isSelected
                                                    ? "border-[#111115]/10 bg-white font-semibold text-[#111115] shadow-sm dark:border-[#7853e3]/40 dark:bg-[#1f1c2e] dark:text-white"
                                                    : "border-transparent font-medium text-[#111115]/60 hover:bg-white/70 hover:text-[#111115] dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white"
                                                    }`}
                                            >
                                                <Icon
                                                    size={20}
                                                    className={`shrink-0 ${isSelected ? "text-[#7853e3] dark:text-[#9f7ff5]" : "text-[#111115]/55 dark:text-zinc-400"}`}
                                                />
                                                <span className={collapsed ? "md:hidden" : ""}>{label}</span>
                                            </NavLink>
                                        </div>
                                    )
                                })()
                            )}
                        </div>
                    ))}
                </nav>
            </aside>
        </>
    )
}

export default Sidebar
