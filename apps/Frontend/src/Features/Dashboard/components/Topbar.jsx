import { Menu, LogOut } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import useAuth from "../../Auth/hooks/useAuth";
import { NAV } from "../../../app/navConfig"
import { useState } from "react";
import { Search, Bell,ChevronDown} from "lucide-react"

const Topbar = ({ onMenuClick }) => {
    const { user, handleLogout } = useAuth()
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
        <header className="flex h-14 shrink-0 items-center justify-between rounded-2xl bg-white px-4">
            <div className="flex items-center gap-3">
                <button className="md:hidden" onClick={onMenuClick}><Menu size={20} /></button>
                <h1 className="text-lg font-semibold">{title}</h1>
            </div>
            <div className="searchBar flex border-[#2b2a2a]/20 rounded-2xl  border-1 p-2 items-center">
                <Search className="opacity-40 size-6" />
                <form action="" className="">
                    <input type="text" value={searchitem} onChange={(e) => setSearchitem(e.target.value)} className="w-100 border-none focus:outline-none" placeholder=" Search for anything..." />
                    {searchitem === "" ? <button className="bg-[#d51617] text-white py-0.5 rounded-2xl px-2" type="submit">Search</button> : <button onClick={() => searchitem("")} className="bg-[#d51617] text-white py-0.5 rounded-2xl px-2">Clear</button>}
                </form>
            </div>
            <div className="flex  items-center gap-3 text-sm ">
                <div className="notify p-1.5 rounded-2xl bg-[#d51617] mr-2">
                    <Bell className="bg-[#d51617] text-white " onClick={() => {
                        navigate("/notifications")
                    }} />
                </div>
                <div className="profile flex flex-row gap-2">
                    {/* /*user.profileimg*/}
                    <img src="/profile.png" className="h-9 w-9 border-black/20 border-1 rounded-3xl" alt="profile" />  
                    <div className="info flex flex-col">
                        <p className="text-m font-semibold">{user.username}</p>
                        <p className="text-[10px] text-black/70">{user.role}</p>
                    </div>
                    {/* dropdown menu */}
                    <ChevronDown className="opacity-50 "/>
                </div>
                {/* <div className="info flex flex-col items-center align-top">
                    <h3>{user.username}</h3>
                </div> */}
                {/* <span className="hidden sm:block">{user?.username ?? user?.email}</span>
                <button onClick={onLogout} className="flex items-center gap-1 rounded-lg px-3 py-1.5 hover:bg-gray-100">
                    <LogOut size={16} /> Logout
                </button> */}

                <div className="">

                </div>
            </div>
        </header>
    )
}

export default Topbar
