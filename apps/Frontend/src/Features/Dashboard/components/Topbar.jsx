import { Menu, LogOut } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import useAuth from "../../Auth/hooks/useAuth";
import { NAV } from "../../../app/navConfig"

const Topbar = ({onMenuClick}) => {
    const {user,handleLogout}=useAuth()
    const {pathname}= useLocation()
    const navigate=useNavigate()
    const title=(NAV[user?.role]??[]).find((i)=> i.to === pathname)?.label ?? "Dashboard"


    const onLogout=async()=>{
        try {
            await handleLogout()
            navigate("/login",{replace:true})
        } catch (error) {
            console.log("Error in Topbar layout : " + error)
        }
    }

    return (
        <header className="flex h-14 shrink-0 items-center justify-between border-b bg-white px-4">
            <div className="flex items-center gap-3">
                <button className="md:hidden" onClick={onMenuClick}><Menu size={20} /></button>
                <h1 className="text-lg font-semibold">{title}</h1>
            </div>
            <div className="flex items-center gap-3 text-sm">
                <span className="hidden sm:block">{user?.username ?? user?.email}</span>
                <button onClick={onLogout} className="flex items-center gap-1 rounded-lg px-3 py-1.5 hover:bg-gray-100">
                    <LogOut size={16} /> Logout
                </button>
            </div>
        </header>
    )
}

export default Topbar
