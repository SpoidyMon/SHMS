import useAuth from "../../Auth/hooks/useAuth"
import { NAV } from "../../../app/navConfig"
import { PanelRightClose } from "lucide-react"
import { NavLink, useNavigate } from "react-router"

const Sidebar = ({ open, onClose }) => {
    const { user, handleLogout } = useAuth()
    const navigate = useNavigate()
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
            <aside className={`fixed inset-y-0 left-0 z-40 flex h-full w-60 flex-col rounded-2xl bg-white shadow-sm transition-transform md:static md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
                <div className="flex h-14 shrink-0 px-4 flex-row items-center justify-between ">

                    <h2 className="font-semibold text-base items-center justify-between flex flex-row p-0 mt-1"><img src="/spidy_Logo.png" className="h-10 w-16 ml-1" alt="" />{user?.role}</h2>
                    <PanelRightClose className="ml-2" />
                    {/* <button className="md:hidden" onClick={onClose}><X size={18} /></button> */}

                </div>
                <nav className="flex flex-1 flex-col gap-4 overflow-y-auto p-3">
                    {sections.map(({ heading, links }, idx) => (
                        <div
                            key={heading ?? idx}
                            className={`flex flex-col gap-1 ${heading === "Menu" ? "mt-2" :""} ${heading === "General" ? "mb-2" :""} ${sections.length > 1 && (heading === "General" || idx === sections.length - 1) ? "mt-auto pt-3" : ""}`}
                        >
                            {heading && (
                                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                                    {heading}
                                </p>
                            )}
                            {links.map(({ label, to, icon: Icon }) =>
                                to.endsWith("/logout") ? (
                                    <button
                                        key={to}
                                        type="button"
                                        onClick={onLogout}
                                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                                    >
                                        <Icon size={18} /> {label}
                                    </button>
                                ) : (
                                    <NavLink
                                        key={to}
                                        to={to}
                                        onClick={onClose}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-[#d51617] text-white" : "text-gray-700 hover:bg-gray-100"}`
                                        }
                                    >
                                        <Icon size={18} /> {label}
                                    </NavLink>
                                )
                            )}
                        </div>
                    ))}
                </nav>
            </aside >
        </>
    )
}

export default Sidebar
