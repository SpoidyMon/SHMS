import { Menu, LogOut } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import useAuth from "../../Auth/hooks/useAuth";
import { NAV } from "../../../app/navConfig"
import { useState } from "react";
import { Search, Bell, ChevronDown, Sun, Moon } from "lucide-react"
import { useTheme } from "../../../app/themeContext"

const Topbar = ({ onMenuClick }) => {
    const { user, handleLogout } = useAuth()
    const { isDark, toggleTheme } = useTheme()
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const navItems = (NAV[user?.role] ?? []).flatMap((entry) =>
        "to" in entry ? [entry] : Object.values(entry).flat()
    )
    const title = navItems.find((i) => i.to === pathname)?.label ?? "Dashboard" //not using this 

    const [searchitem, setSearchitem] = useState("")

    //add this to profile dropdown
    const onLogout = async () => {
        try {
            await handleLogout()
            navigate("/login", { replace: true })
        } catch (error) {
            console.log("Error in Topbar layout : " + error)
        }
    }

    return (
        <header className="flex h-14 shrink-0 items-center justify-between rounded-2xl border border-[#111115]/10 bg-white px-4 text-[#111115] shadow-sm dark:border-white/10 dark:bg-[#171721] dark:text-[#f4f4f8]">
            <div className="flex items-center gap-3">
                <button className="md:hidden" onClick={onMenuClick}><Menu size={20} /></button>
                <h1 className="text-lg font-semibold">{title}</h1>
            </div>
            <div className="searchBar flex border-[#111115]/20 focus-within:border-[#7853e3] rounded-2xl border-1 p-2 items-center dark:border-white/15">
                <Search className="opacity-40 size-6" />
                <form action="" className="" onSubmit={(e) => e.preventDefault()}>
                    <input type="text" value={searchitem} onChange={(e) => setSearchitem(e.target.value)} className="w-100 border-none bg-transparent focus:outline-none dark:placeholder:text-zinc-500" placeholder=" Search for anything..." />
                    {searchitem === "" ? <button className="btn-purple py-0.5 rounded-2xl px-2.5 text-sm font-medium" type="submit">Search</button> : <button type="button" onClick={() => setSearchitem("")} className="btn-purple py-0.5 rounded-2xl px-2.5 text-sm font-medium">Clear</button>}
                </form>
            </div>
            <div className="flex items-center gap-3 text-sm">
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                    title={isDark ? "Switch to light theme" : "Switch to dark theme"}
                    className="flex h-8 w-8 items-center justify-center rounded-2xl border border-[#111115]/15 bg-[#f6f5fb] text-[#111115] transition-colors hover:border-[#7853e3] hover:text-[#7853e3] dark:border-white/15 dark:bg-[#232332] dark:text-amber-300 dark:hover:border-[#7853e3]"
                >
                    {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <div className="notify cursor-pointer p-1.5 rounded-2xl bg-[#7853e3] mr-2">
                    <Bell className="bg-[#7853e3] text-white h-4 w-4" onClick={() => {
                        navigate("/notifications")
                    }} />
                </div>
                <div className="profile flex flex-row gap-2">
                    {/* /*user.profileimg*/}
                    <img src="/profile.png" className="h-9 w-9 border-black/20 dark:border-white/20 border-1 rounded-3xl" alt="profile" />  
                    <div className="info flex flex-col">
                        <p className="text-m font-semibold">{user.username}</p>
                        <p className="text-[10px] text-black/70 dark:text-zinc-400">{user.role}</p>
                    </div>
                    {/* dropdown menu */}
                    <ChevronDown className="opacity-50 "/>
                </div>
                {/* <div className="info flex flex-col items-center align-top">
                    <h3>{user.username}</h3>
                </div> */}
                {/* <span className="hidden sm:block">{user?.username ?? user?.email}<h/span>
                <button onClick={onLogout} className="flex items-center gap-1 rounded-lg px-3 py-1.5 hover:bg-gray-100">
                    <LogOut size={16} /> Logout
                </button> */}
            </div>
        </header>
    )
}

export default Topbar
