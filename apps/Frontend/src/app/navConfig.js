import { LayoutDashboard, QrCode, ScrollText, Settings, Users, UtensilsCrossed, CircleQuestionMark, LogOut,FileChartLine,CircleDollarSign } from "lucide-react"

export const NAV = {
    ADMIN: [
        {
            Menu: [
                { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard },
                { label: "Staff Overview", to: "/admin/staff", icon: Users },
                { label: "Menu", to: "/admin/menu", icon: UtensilsCrossed },
                { label: "Tables & QR", to: "/admin/tables", icon: QrCode },
                { label: "Audit Logs", to: "/admin/audit", icon: ScrollText },
            ]
        },
        {
            Finance:[
                {label:"Reports", to:"/admin/reports",icon:FileChartLine},
                {label:"Billings", to:"/admin/billings",icon:CircleDollarSign}
            ]
        },
        {
            General: [
                { label: "Help & Support", to: "/admin/helpSup", icon: CircleQuestionMark },
                { label: "Settings", to: "/admin/settings", icon: Settings },
                { label: "Logout", to: "/admin/logout", icon: LogOut },
            ]
        },

    ],
    MANAGER: [
        { label: "Dashboard", to: "/manager/dashboard", icon: LayoutDashboard },
        { label: "Staff", to: "/manager/staff", icon: Users },
        { label: "Menu", to: "/manager/menu", icon: UtensilsCrossed },
        { label: "Tables & QR", to: "/manager/tables", icon: QrCode },
        { label: "Audit Logs", to: "/manager/audit", icon: ScrollText },
        { label: "Settings", to: "/manager/settings", icon: Settings },
    ],
    SUPERVISOR: [
        { label: "Dashboard", to: "/supervisor/dashboard", icon: LayoutDashboard },
        { label: "Staff", to: "/supervisor/staff", icon: Users },
        { label: "Menu", to: "/supervisor/menu", icon: UtensilsCrossed },
        { label: "Tables & QR", to: "/supervisor/tables", icon: QrCode },
        { label: "Audit Logs", to: "/supervisor/audit", icon: ScrollText },
        { label: "Settings", to: "/supervisor/settings", icon: Settings },
    ],
    CHEF: [
        { label: "Dashboard", to: "/chef/dashboard", icon: LayoutDashboard },
        { label: "Tables", to: "/chef/tables", icon: QrCode },
        { label: "Menu", to: "/chef/menu", icon: UtensilsCrossed },
        { label: "Settings", to: "/chef/settings", icon: Settings },
    ],
    WAITER: [
        { label: "Dashboard", to: "/waiter/dashboard", icon: LayoutDashboard },
        { label: "Tables", to: "/waiter/tables", icon: QrCode },
        { label: "Menu", to: "/waiter/menu", icon: UtensilsCrossed },
        { label: "Settings", to: "/waiter/settings", icon: Settings },
    ],

}