import { LayoutDashboard, QrCode, ScrollText, Settings, Users, UtensilsCrossed } from "lucide-react"

export const NAV={
    ADMIN:[
        {label:"Dashboard", to:"/admin/dashboard",icon:LayoutDashboard},
        {label:"staff", to:"/admin/staff",icon:Users},
        {label:"Menu", to:"/admin/menu",icon:UtensilsCrossed},
        {label:"Tables & QR", to:"/admin/tables",icon:QrCode},
        {label:"Audit Logs", to:"/admin/audit",icon:ScrollText},
        {label:"Settings", to:"/admin/settings",icon:Settings},
    ],
    MANAGER:[
        {label:"Dashboard",to:"/manager/dashboard",icon:LayoutDashboard},
    ],
    SUPERVISOR:[
        {label:"Dashboard",to:"/supervisor/dashboard",icon:LayoutDashboard},
    ],
    CHEF:[
        {label:"Dashboard",to:"/chef/dashboard",icon:LayoutDashboard},
    ],
    WAITER:[
        {label:"Dashboard",to:"/waiter/dashboard",icon:LayoutDashboard},
    ]
    
}