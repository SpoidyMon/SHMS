import { createBrowserRouter } from "react-router"
import { Navigate } from "react-router"
//auth pages 
import Login from "../Features/Auth/pages/login"
import Register from "../Features/Auth/pages/register"
import Protected from "../Features/Auth/components/Protected"
import Forgetpassword from "../features/Auth/pages/forgetpassword"
import VerifyEmail from "../Features/Auth/pages/verifyEmail"
import NewPdOtp from "../Features/Auth/pages/newPdOtp"
import Home from "../Features/Dashboard/components/home"
import Unauthorized from "../Features/Auth/pages/unauthorized"
import SetPassword from "../Features/Auth/pages/setPassword"


// import SupervisorDashboard from "../Features/Supervisor/pages/supervisorDashboard"
// import ChefDashboard from "../Features/Chef/pages/chefDashboard"
// import WaiterDashboard from "../Features/Waiter/pages/waiterDashboard"

//components
import DashboardLayout from "../features/Dashboard/components/DashboardLayout"

//admin pages
import AdminDashboard from "../features/Admin/pages/AdminDashboard"
import StaffPage from "../features/Admin/pages/StaffPage"
import MenuPage from "../features/Admin/pages/MenuPage"
import TablesPage from "../features/Admin/pages/TablesPage"
import AuditPage from "../features/Admin/pages/AuditPage"
import SettingsPage from "../features/Admin/pages/settings"
import Billings from "../features/Admin/pages/Billings"
import Reports from "../features/Admin/pages/Reports"
import HelpnSupport from "../features/Admin/pages/HelpnSupport"


//manager pages 
import ManagerDashboard from "../features/Manager/pages/ManagerDashboard"
import ManagerStaffPage from "../features/Manager/pages/StaffPage"
import ManagerMenuPage from "../features/Manager/pages/MenuPage"
import ManagerTablesPage from "../features/Manager/pages/TablesPage"
import ManagerAuditPage from "../features/Manager/pages/AuditPage"
import ManagerSettingsPage from "../features/Manager/pages/settings"

//supervisor pages
import SupervisorDashboard from "../features/Supervisor/pages/SupervisorDashboard"
import SupervisorStaffPage from "../features/Supervisor/pages/StaffPage"
import SupervisorMenuPage from "../features/Supervisor/pages/MenuPage"
import SupervisorTablesPage from "../features/Supervisor/pages/TablesPage"
import SupervisorAuditPage from "../features/Supervisor/pages/AuditPage"
import SupervisorSettingsPage from "../features/Supervisor/pages/settings"

//chef pages
import ChefDashboard from "../features/Chef/pages/ChefDashboard"
import ChefTablesPage from "../features/Chef/pages/TablesPage"
import ChefMenuPage from "../features/Chef/pages/MenuPage"
import ChefSettingsPage from "../features/Chef/pages/settings"

//waiter pages
import WaiterDashboard from "../features/Waiter/pages/WaiterDashboard"
import WaiterTablesPage from "../features/Waiter/pages/TablesPage"
import WaiterMenuPage from "../features/Waiter/pages/MenuPage"
import WaiterSettingsPage from "../features/Waiter/pages/settings"


export const router = createBrowserRouter([

    //Public Routes
    {
        path: "/register",
        element: <Register />
    },
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/forget-password",
        element: <Forgetpassword />
    },
    {
        path: "/verify-email",
        element: <VerifyEmail />
    },
    {
        path: "/change-Password",
        element: <NewPdOtp />
    },
    {
        path: "/unauthorized",
        element: <Unauthorized />
    },
    {
        path: "/set-password",
        element: <SetPassword />
    },
    

    //Admin Routes 
    {
        element: <Protected roles={["ADMIN"]} />,
        children: [
            {
                path: "/admin",
                element: <DashboardLayout />,
                children: [
                    { index: true, element: <Navigate to="dashboard" replace /> },
                    { path: "dashboard", element: <AdminDashboard /> },
                    { path: "staff", element: <StaffPage /> },
                    { path: "menu", element: <MenuPage /> },
                    { path: "tables", element: <TablesPage /> },
                    { path: "audit", element: <AuditPage /> },
                    { path: "settings", element: <SettingsPage /> },
                    { path: "reports", element: <Reports /> },
                    { path: "billings", element: <Billings /> },
                    { path: "helpSup", element: <HelpnSupport /> },
                ],
            },
        ],
    },
    //Manager Routes
    {
        element: <Protected roles={["MANAGER"]} />,
        children: [
            {
                path: "/manager",
                element: <DashboardLayout />,
                children: [
                    { index: true, element: <Navigate to="dashboard" replace /> },
                    { path: "dashboard", element: <ManagerDashboard /> },
                    { path: "staff", element: <ManagerStaffPage /> },
                    { path: "menu", element: <ManagerMenuPage /> },
                    { path: "tables", element: <ManagerTablesPage /> },
                    { path: "audit", element: <ManagerAuditPage /> },
                    { path: "settings", element: <ManagerSettingsPage /> },
                ],
            },
        ],
    },

    //Supervisor Routes
    {
        element: <Protected roles={["SUPERVISOR"]} />,
        children: [
            {
                path: "/supervisor",
                element: <DashboardLayout />,
                children: [
                    { index: true, element: <Navigate to="dashboard" replace /> },
                    { path: "dashboard", element: <SupervisorDashboard /> },
                    { path: "staff", element: <SupervisorStaffPage /> },
                    { path: "menu", element: <SupervisorMenuPage /> },
                    { path: "tables", element: <SupervisorTablesPage /> },
                    { path: "audit", element: <SupervisorAuditPage /> },
                    { path: "settings", element: <SupervisorSettingsPage /> },
                ],
            },
        ],
    },

    //Chef Routes
    {
        element: <Protected roles={["CHEF"]} />,
        children: [
            {
                path: "/chef",
                element: <DashboardLayout />,
                children: [
                    { index: true, element: <Navigate to="dashboard" replace /> },
                    { path: "dashboard", element: <ChefDashboard /> },
                    { path: "tables", element: <ChefTablesPage /> },
                    { path: "menu", element: <ChefMenuPage /> },
                    { path: "settings", element: <ChefSettingsPage /> },
                ],
            },
        ],
    },

    //Waiter Routes
    {
        element: <Protected roles={["WAITER"]} />,
        children: [
            {
                path: "/waiter",
                element: <DashboardLayout />,
                children: [
                    { index: true, element: <Navigate to="dashboard" replace /> },
                    { path: "dashboard", element: <WaiterDashboard /> },
                    { path: "tables", element: <WaiterTablesPage /> },
                    { path: "menu", element: <WaiterMenuPage /> },
                    { path: "settings", element: <WaiterSettingsPage /> },
                ],
            },
        ],
    },
    {
        path: "/",
        element: <Protected><Home /></Protected>
    }
])