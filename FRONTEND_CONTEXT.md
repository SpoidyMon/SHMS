# SMHS Frontend Context Snapshot

## 1. Current state

### `git status --short`

```text
 M FRONTEND_AUDIT.md
 M apps/Frontend/package.json
 M apps/Frontend/src/Features/Admin/services/Admin.services.js
 M apps/Frontend/src/Features/Auth/Services/Auth.services.js
 M apps/Frontend/src/Features/Auth/auth.context.jsx
 M apps/Frontend/src/Features/Auth/components/Protected.jsx
 M apps/Frontend/src/Features/Auth/hooks/useAuth.js
 M bun.lock
?? apps/Frontend/src/lib/
```

### `git log --oneline -15`

```text
5cf1f24 frontend
8c8fc10 Added rate limiter for auth and fixed some handlers
b5177ff :)
2cc64f4 fixed error and optimized
faa4222 Added some logs and update staff
9b80fc4 Added log actions
45b1ce9 Audit schema
e356ec7 :)
5eea77a :)
ca58aa5 added table operations
c31e53f Revert ":/"
4479f4c :/
9399aef :)
7a4c37c small push
f3efbf0 Just shits
```

### Current branch name

`main`

### `cd apps/Frontend && bun run lint`

```text
$ eslint .

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Admin\components\MainSection.jsx
  1:8  error  'React' is defined but never used  no-unused-vars

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Auth\hooks\useAuth.js
  16:9   error  'setLoading' is not defined  no-undef
  24:13  error  'setLoading' is not defined  no-undef
  29:9   error  'setLoading' is not defined  no-undef
  38:13  error  'setLoading' is not defined  no-undef
  43:9   error  'setLoading' is not defined  no-undef
  54:13  error  'setLoading' is not defined  no-undef

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Chef\pages\chefDashboard.jsx
  1:8  error  'React' is defined but never used  no-unused-vars

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Supervisor\pages\supervisorDashboard.jsx
  1:8  error  'React' is defined but never used  no-unused-vars

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Waiter\pages\waiterDashboard.jsx
  1:8  error  'React' is defined but never used  no-unused-vars

✖ 10 problems (10 errors, 0 warnings)

error: script "lint" exited with code 1
```

### `cd apps/Frontend && bun run build`

```text
$ vite build
vite v8.3.2 building client environment for production...
transforming...
✓ 216 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.56 kB │ gzip:   0.35 kB
dist/assets/index-D3QcaGJM.css   12.82 kB │ gzip:   3.56 kB
dist/assets/index-CzwhZBOr.js   388.07 kB │ gzip: 120.79 kB

✓ built in 402ms
```

---

## 2. Files

### Full file tree of `apps/Frontend` (excluding `node_modules`, `dist`, `.git`)

```text
apps/Frontend/
├── .env (1 line)
├── .gitignore (27 lines)
├── .turbo/
│   └── turbo-build.log (12 lines)
├── eslint.config.js (22 lines)
├── index.html (19 lines)
├── package.json (35 lines)
├── public/ (empty directory)
├── README.md (17 lines)
├── vite.config.js (12 lines)
└── src/
    ├── App.jsx (14 lines)
    ├── index.css (4 lines)
    ├── main.jsx (8 lines)
    ├── app/
    │   ├── app.routes.jsx (72 lines)
    │   ├── navConfig.js (0 lines)
    │   └── routesMap.js (0 lines)
    ├── initRoutes/
    │   └── index.js (0 lines)
    ├── lib/
    │   ├── axios.js (28 lines)
    │   └── queryClinet.js (7 lines)
    └── Features/
        ├── routesMap.js (9 lines)
        ├── Admin/
        │   ├── components/
        │   │   ├── AdminSidebar.jsx (15 lines)
        │   │   ├── MainSection.jsx (12 lines)
        │   │   └── Navbar.jsx (14 lines)
        │   ├── config/
        │   │   └── admin.config.js (6 lines)
        │   ├── hooks/
        │   │   └── useAdmin.js (65 lines)
        │   ├── pages/
        │   │   ├── adminDashboard.jsx (27 lines)
        │   │   └── settings.jsx (0 lines)
        │   └── services/
        │       └── Admin.services.js (54 lines)
        ├── Auth/
        │   ├── auth.context.jsx (34 lines)
        │   ├── components/
        │   │   └── Protected.jsx (34 lines)
        │   ├── config/
        │   │   └── config.js (6 lines)
        │   ├── hooks/
        │   │   └── useAuth.js (101 lines)
        │   ├── pages/
        │   │   ├── forgetpassword.jsx (95 lines)
        │   │   ├── login.jsx (110 lines)
        │   │   ├── newPdOtp.jsx (215 lines)
        │   │   ├── register.jsx (146 lines)
        │   │   ├── setPassword.jsx (110 lines)
        │   │   ├── unauthorized.jsx (20 lines)
        │   │   └── verifyEmail.jsx (207 lines)
        │   └── Services/
        │       └── Auth.services.js (92 lines)
        ├── Chef/
        │   ├── components/ (empty directory)
        │   ├── hooks/ (empty directory)
        │   └── pages/
        │       └── chefDashboard.jsx (12 lines)
        ├── Dashboard/
        │   └── components/
        │       └── home.jsx (11 lines)
        ├── Manager/
        │   ├── components/ (empty directory)
        │   ├── hooks/ (empty directory)
        │   └── pages/
        │       └── dashboard.jsx (12 lines)
        ├── Supervisor/
        │   ├── components/ (empty directory)
        │   ├── hooks/ (empty directory)
        │   └── pages/
        │       └── supervisorDashboard.jsx (12 lines)
        └── Waiter/
            ├── components/ (empty directory)
            ├── hooks/ (empty directory)
            └── pages/
                └── waiterDashboard.jsx (12 lines)
```

### Verbatim config & entry files

#### `apps/Frontend/package.json`

```json
{
  "name": "frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.3",
    "@tanstack/react-query": "^5.108.7",
    "axios": "^1.20.0",
    "dotenv": "^18.0.10",
    "lucide-react": "^1.89.0",
    "react": "^19.2.8",
    "react-dom": "^19.2.8",
    "react-router": "^8.4.0",
    "tailwindcss": "^4.3.3"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/react": "^19.2.18",
    "@types/react-dom": "^19.2.7",
    "@vitejs/plugin-react": "^6.1.1",
    "eslint": "^10.10.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.6",
    "globals": "^17.12.0",
    "vite": "^8.3.0"
  }
}
```

#### `apps/Frontend/vite.config.js`

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from "node:url"


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
```

#### `apps/Frontend/eslint.config.js`

```js
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
])
```

#### `apps/Frontend/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml"/>
    <link
      rel="stylesheet"
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.3.1/css/all.min.css"
    />

    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>frontend</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

#### `apps/Frontend/src/index.css`

```css
@import "tailwindcss";
*{
    font-family: sans-serif;
}
```

#### `apps/Frontend/.env.example`

NOT FOUND

### Variable NAMES in `apps/Frontend/.env`

- `VITE_API_URL`

### `jsconfig.json` & `.gitignore` check

- `apps/Frontend/jsconfig.json`: NOT FOUND
- `.env` listed in `apps/Frontend/.gitignore`: **Yes** (line 27: `.env`)

---

## 3. Source code

### `apps/Frontend/src/App.jsx`

```jsx
import { RouterProvider } from "react-router"
import { router } from './app/app.routes.jsx'
import { AuthProvider } from "./Features/Auth/auth.context"

const App = () => {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App
```

### `apps/Frontend/src/index.css`

```css
@import "tailwindcss";
*{
    font-family: sans-serif;
}
```

### `apps/Frontend/src/main.jsx`

```jsx
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <App/>
)
```

### `apps/Frontend/src/app/app.routes.jsx`

```jsx
import { createBrowserRouter } from "react-router"
import Login from "../Features/Auth/pages/login"
import Register from "../Features/Auth/pages/register"
import Protected from "../Features/Auth/components/Protected"
import Forgetpassword from "../Features/Auth/pages/forgetpassword"
import VerifyEmail from "../Features/Auth/pages/verifyEmail"
import NewPdOtp from "../Features/Auth/pages/newPdOtp"
import Home from "../Features/Dashboard/components/home"
import Unauthorized from "../Features/Auth/pages/unauthorized"
import AdminDashboard from "../Features/Admin/pages/adminDashboard"
import ManagerDashboard from "../Features/Manager/pages/dashboard"
import SupervisorDashboard from "../Features/Supervisor/pages/supervisorDashboard"
import ChefDashboard from "../Features/Chef/pages/chefDashboard"
import WaiterDashboard from "../Features/Waiter/pages/waiterDashboard"
import SetPassword from "../Features/Auth/pages/setPassword"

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
        path:"/set-password",
        element:<SetPassword/>
    },
    {
        path: "/admin/dashboard",
        element: <Protected roles={["ADMIN"]}><AdminDashboard /></Protected>
    },
    {
        path: "/manager/dashboard",
        element: <Protected roles={["MANAGER", "ADMIN"]}><ManagerDashboard /></Protected>
    },
    {
        path: "/supervisor/dashboard",
        element: <Protected roles={["SUPERVISOR", "ADMIN"]}><SupervisorDashboard /></Protected>
    },
    {
        path: "/chef/dashboard",
        element: <Protected roles={["CHEF", "ADMIN"]}><ChefDashboard /></Protected>
    },
    {
        path: "/waiter/dashboard",
        element: <Protected roles={["WAITER", "ADMIN"]}><WaiterDashboard /></Protected>
    },
    {
        path: "/",
        element: <Protected><Home /></Protected>
    }
])
```

### `apps/Frontend/src/app/navConfig.js`

EMPTY

### `apps/Frontend/src/app/routesMap.js`

EMPTY

### `apps/Frontend/src/initRoutes/index.js`

EMPTY

### `apps/Frontend/src/lib/axios.js`

```js
import axios from "axios"

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8080",
    withCredentials: true
})

const SKIP = ["/api/auth/getme", "/api/auth/login"]
const PUBLIC = ["/login", "/register", "/forget-password", "/verify-email",
    "/change-Password", "/set-password", "/unauthorized"]


api.interceptors.response.use(
    (res) => res,
    (err) => {
        const url = err.config?.url ?? ""
        const path = window.location.pathname
        if (err.response?.status === 401 && !SKIP.some((s) => url.includes(s))
            && !PUBLIC.includes(path) && !path.startsWith("/t/")) {
            window.location.assign("/login")
        }
        return Promise.reject(err)
    }
)


export const getErrorMessage = (err, fallback = "Something went wrong") =>
    err?.response?.data?.message || err?.message || fallback
```

### `apps/Frontend/src/lib/queryClinet.js`

```js
import {QueryClient} from "@tanstack/react-query"

export const queryClient=new QueryClient({
    defaultOptions:{
        queries:{staleTime:30_000,retry:1,refetchOnWindowFocus:false}
    }
})
```

### `apps/Frontend/src/Features/routesMap.js`

```js
const roleRedirect = {
    ADMIN: "/admin/dashboard",
    SUPERVISOR: "/supervisor/dashboard",
    MANAGER: "/manager/dashboard",
    CHEF: "/chef/dashboard",
    WAITER: "/waiter/dashboard",
};

export default roleRedirect;
```

### `apps/Frontend/src/Features/Admin/components/AdminSidebar.jsx`

```jsx

const AdminSidebar = () => {
  return (
    <main>
      <div className='h-[900px] w-[260px] bg-[#fdfdfd]  rounded-xl'>
        <div className='flex h-14 items-center justify-center border-b'>
          <h2>SMHS Admin</h2>
        </div>
      </div>
    </main>
  )
}

export default AdminSidebar
```

### `apps/Frontend/src/Features/Admin/components/MainSection.jsx`

```jsx
import React from 'react'

const MainSection = () => {
  return (
    <div className='bg-[#fdfdfd] w-[1410px] h-[825px] rounded-xl'>
      MainSection
    </div>
  )
}

export default MainSection
```

### `apps/Frontend/src/Features/Admin/components/Navbar.jsx`

```jsx


const Navbar = () => {
  return (
    <div className="bg-[#fdfdfd] w-[1410px] h-[60px] rounded-xl">
      <div className="content p-1.5">
        <h2>Navbar</h2>
      </div>
    </div>
  )
}

export default Navbar
```

### `apps/Frontend/src/Features/Admin/config/admin.config.js`

```js
import axios from "axios"

export const apiAdmin=axios.create({
    baseURL:'http://localhost:8080/api/admin',
    withCredentials:true
})
```

### `apps/Frontend/src/Features/Admin/hooks/useAdmin.js`

```js
import { useContext } from "react"
import { AuthContext } from "../../Auth/auth.context"
import { createStaff, deactivateUser, deleteStaff, listallstaff } from "../services/Admin.services"


const useAdmin = () => {
    const { user, setUser, loading, setLoading } = useContext(AuthContext)

    const handleCreateStaff = async ({ username, email, mobileNo, role }) => {
        setLoading(true)
        try {
            const response = await createStaff({ username, email, mobileNo, role })
            return response.data
        } catch (error) {
            console.log(error)
            throw error
        } finally {
            setLoading(false)
        }
    }

    const handleListAllStuff = async () => {
        setLoading(true)
        try {
            const response = await listallstaff()
            return response.data
        } catch (error) {
            console.log(error)
            throw error
        } finally {
            setLoading(false)
        }
    }

    const handleDeactivateUser = async ({email,id}) => {
        setLoading(true)
        try {
            const response = await deactivateUser({email,id})
            return response.data
        } catch (error) {
            console.log(error)
            throw error
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteUser = async ({email,id}) => {
        setLoading(true)
        try {
            const response = await deleteStaff({email,id})
            return response.data
        } catch (error) {
            console.log(error)
            throw error
        } finally {
            setLoading(false)
        }
    }

    return (user, setUser, loading, setLoading, handleCreateStaff,handleDeactivateUser,handleDeleteUser,handleListAllStuff)
}

export default useAdmin
```

### `apps/Frontend/src/Features/Admin/pages/adminDashboard.jsx`

```jsx
import AdminSidebar from "../components/AdminSidebar"
import MainSection from "../components/MainSection"
import Navbar from "../components/Navbar"

const AdminDashboard = () => {
    return (

        <div className="h-screen w-full bg-[#F3F3F3] overflow-hidden">
            <div className="flex h-full gap-3 p-3">
                <aside className="h-full shrink-0">
                    <AdminSidebar />
                </aside>
                <main className="flex min-w-0 flex-1 flex-col gap-3">
                    <Navbar />
                    <section className="min-h-0 flex-1 overflow-y-auto">
                        <MainSection />
                    </section>
                </main>
            </div>
        </div>


    )
}

export default AdminDashboard
```

### `apps/Frontend/src/Features/Admin/pages/settings.jsx`

EMPTY

### `apps/Frontend/src/Features/Admin/services/Admin.services.js`

```js
import {api} from "../../../lib/axios"

export async function createStaff({ username, email, mobileNo, role }) {
    try {
        const response = await api.post("/api/admin/create-staff", { username, email, mobileNo, role })
        return response.data
    } catch (error) {
        console.log("Error in api createStaff " + error)
        throw error
    }

}

export async function listallstaff() {
    try {
        const response = await api.get("/api/admin/staff")
        return response.data
    } catch (error) {
        console.log("Error in api List all staff " + error)
        throw error
    }
}

export async function deactivateUser({ email, id }) {
    try {
        const response = await api.patch(`/api/admin/deactivate-staff/${id}`, { email, id })
        return response.data
    } catch (error) {
        console.log("Error in api Deactivate user" + error)
        throw error
    }
}

export async function deleteStaff({ email, id }) {
    try {
        const response = await api.delete(`/api/admin/delete-staff/${id}`, {data :{ email, id }})
        return response.data
    } catch (error) {
        console.log("Error in api Delete staff " + error)
        throw error
    }
}

//not addes yet
export async function updateStaff({ id, ...updateData }) {
    try {
        const response = await api.patch(`/api/admin/update-staff/${id}`, updateData)
        return response.data
    } catch (error) {
        console.log("Error in api update staff " + error)
        throw error
    }
}
```

### `apps/Frontend/src/Features/Auth/auth.context.jsx`

```jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from "react"
import { getMe } from "./Services/Auth.services";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const getAndSetUser = async () => {
            try {
                const response = await getMe();
                setUser(response?.user ?? null);
            } catch(err) {
                setUser(null);
                setError(err)
            } finally {
                setLoading(false);
            }
        }
        getAndSetUser();
    },[])

    return (
        <AuthContext.Provider value={{ user, setUser, loading, error }}>
            {children}
        </AuthContext.Provider>
    )

}
```

### `apps/Frontend/src/Features/Auth/components/Protected.jsx`

```jsx
import { useContext } from 'react'
import { AuthContext } from '../auth.context'
import { Navigate, Outlet, useLocation, } from 'react-router'

const Protected = ({ roles = [], children }) => {
    const { user, loading ,error} = useContext(AuthContext)
    const location = useLocation()

    if (loading) return <div className="flex h-screen items-center justify-center">Loading…</div>
    if (error) return (
        <div className="flex h-screen flex-col items-center justify-center gap-3">
            <p>Can't reach the server.</p>
            <button className="rounded bg-[#215df5] px-4 py-1 text-white" onClick={() => window.location.reload()}>Retry</button>
        </div>
    )
    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        )
    }
    const userRole = user.role || user.roles
    if (roles.length > 0 && !roles.includes(userRole)) {
        return <Navigate to="/unauthorized" replace />
    }

    return children ? children : <Outlet />
}

export default Protected
```

### `apps/Frontend/src/Features/Auth/config/config.js`

```js
import axios from "axios"

export const apiAuth = axios.create({
    baseURL: "http://localhost:8080/api/auth",
    withCredentials: true
})
```

### `apps/Frontend/src/Features/Auth/hooks/useAuth.js`

```js
import { useContext } from 'react'
import { AuthContext } from '../auth.context'
import { login, logout, register, verifyEmail, resendOtp, forgotPassword, resetPassword, setPassword } from '../Services/Auth.services'
import { queryClient } from "../../../lib/queryClinet"

export const useAuth = () => {
    const { user, setUser, loading, error } = useContext(AuthContext)

    const handleLogin = async ({ email, password }) => {
        const data = await login({ email, password });
        setUser(data?.user ?? null);
        return data;
    }

    const handleRegister = async ({ username, email, password, mobileNo, role }) => {
        setLoading(true);
        try {
            const data = await register({ username, email, password, mobileNo, role });
            return data;
        } catch (error) {
            console.log(error);
            throw error;
        } finally {
            setLoading(false);
        }
    }

    const handleLogout = async () => {
        setLoading(true);
        try {
            await logout();
            setUser(null);
            queryClient.clear();
        } catch (error) {
            console.log(error);
            throw error;
        } finally {
            setLoading(false);
        }
    }

    const handleVerifyEmail = async ({ email, otp }) => {
        setLoading(true);
        try {
            const data = await verifyEmail({ email, otp })
            if (data?.user) {
                setUser(data.user);
            }
            return data;
        } catch (error) {
            console.log(error);
            throw error;
        } finally {
            setLoading(false);
        }
    }

    const handleResendOtp = async ({ email }) => {
        try {
            const data = await resendOtp({ email });
            return data;
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    const handleForgetPassword = async ({ email }) => {
        try {
            const data = await forgotPassword({ email })
            return data
        } catch (error) {
            console.log(error)
            throw error;
        }
    }
    const handleResetPassword = async ({ email, otp, newPassword }) => {
        try {
            const data = await resetPassword({ email, otp, newPassword })
            return data
        } catch (error) {
            console.log(error)
            throw error
        }
    }

    const handleSetPassword = async ({ token, password }) => {
        
            const data = await setPassword({ token, password })
            return data
        
    }

    return {
        user, setUser, loading, error, handleLogin, handleRegister, handleLogout, handleForgetPassword, handleResetPassword, handleVerifyEmail, handleResendOtp,
        handleSetPassword
    }
}

export default useAuth
```

### `apps/Frontend/src/Features/Auth/pages/forgetpassword.jsx`

```jsx
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import useAuth from "../hooks/useAuth"

const Forgetpassword = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const { handleForgetPassword } = useAuth()

    const [email, setEmail] = useState(location.state?.email || "")
    const [isResetingPd, setIsResetingPd] = useState(false)
    const [message, setMessage] = useState({ text: "", type: "" })

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: "", type: "" });

        if (!email.trim()) {
            setMessage({ text: "Please enter your email address", type: "error" });
            return;
        }

        setIsResetingPd(true);
        try {
            const response = await handleForgetPassword({ email });
            if (response) {
                setMessage({ text: "OTP sent successfully to your email!", type: "success" });
                setTimeout(() => {
                    navigate("/reset-password", { state: { email } });
                }, 1000);
            }
        } catch (error) {
            const errorMsg = error?.response?.data?.message || error.message || "Failed to send reset OTP";
            setMessage({ text: errorMsg, type: "error" });
        } finally {
            setIsResetingPd(false);
        }
    }

    return (
        <main>
            <div className='h-screen w-full bg-[#c5bee5] justify-items-center content-center'>
                <div className="box-container bg-[#ffffff] min-h-[400px] w-[420px] p-6 content-between rounded shadow-md" >
                    <h1 className='text-[22px] font-bold'>Forgot your <span className='text-[#fe4c4d]'>Password?</span></h1>
                    <p className='font-[350]'>An OTP will be sent to your <span className='font-semibold'>email</span> to reset your password.</p>

                    {message.text && (
                        <div className={`mt-3 p-2.5 text-sm rounded ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="form-container mt-6 text-gray-600 ">
                        <hr className='mb-5 ' />
                        <form onSubmit={handleSubmit} className='flex flex-col gap-[8px]' >

                            <div className="input mt-[2px]">
                                <label htmlFor="email">Email Address</label><br />
                                <input
                                    id='email'
                                    name='email'
                                    type="email"
                                    required 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder='Type Email'
                                    className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                                />
                            </div>
                            <button
                                type='submit'
                                disabled={isResetingPd}
                                className='bg-[#215df5] hover:bg-[#1a4cd2] transition mt-2 h-[36px] text-lg text-[#f0f0f0] p-1 rounded-[5px] disabled:opacity-50'
                            >
                                {isResetingPd ? "Sending OTP..." : "Send OTP"}
                            </button>

                            <hr className='mt-[10px] mb-[10px]' />
                        </form>

                    </div>
                    <div className="mt-1.5 mb-1.5 ">
                        <p className='justify-self-center content-center'>
                            <i className="fa-solid fa-arrow-left-long mr-1"></i> Back to <Link className='text-[#fe4c4d] hover:underline' to={"/login"}>Login</Link>
                        </p>
                    </div>

                </div>
            </div>
        </main>
    )
}

export default Forgetpassword
```

### `apps/Frontend/src/Features/Auth/pages/login.jsx`

```jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import useAuth from '../hooks/useAuth';
import roleRedirect from '../../routesMap';

const Login = () => {
  const navigate = useNavigate();

  const { handleLogin } = useAuth()
  const [islogin, setIslogin] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleFPClick = (e) => {
    e.preventDefault()
    navigate("/forget-password", { state: { email } })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage("")
    setIslogin(true);
    try {
      const response = await handleLogin({ email, password })
      if (response?.user) {
        const destination=roleRedirect[response.user.role] || "/";
        navigate(destination,{replace:true,state: { email } })
      } else {
        setErrorMessage(response?.message || "Login failed. Please check your credentials.")
      }
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error.message || "An error occurred during login.")
    } finally {
      setIslogin(false)
    }
  }

  return (
    <main>
      <div className='h-screen w-full bg-[#c5bee5] justify-items-center content-center'>
        <div className="box-container bg-[#ffffff] min-h-[430px] w-[420px] p-6 content-between rounded shadow-md" >
          <h1 className='text-[22px] font-bold'>Welcome <span className='text-[#fe4c4d]'>Back!!</span></h1>
          <p className='font-[350]'>Provide following information to <span className='font-semibold'>Login</span></p>

          {errorMessage && (
            <div className="mt-3 p-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
              {errorMessage}
            </div>
          )}

          <div className="form-container mt-6 text-gray-600 ">
            <hr className='mb-5 ' />
            <form onSubmit={handleSubmit} className='flex flex-col gap-[8px]' >

              <div className="input mt-[2px]">
                <label htmlFor="email">Email Address</label><br />
                <input
                  id='email'
                  name='email'
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='Type Email'
                  className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                />
              </div>

              <div className="input mt-[2px]">
                <label htmlFor="password">Enter Password</label><br />
                <input
                  id='password'
                  name='password'
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder='Password'
                  className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                />
                <p onClick={handleFPClick} className='flex justify-end cursor-pointer mt-1'>
                  <span className='text-[#fe4c4d] text-[12px] font-medium hover:underline'>Forgot Password?</span>
                </p>
              </div>

              <button
                type='submit'
                disabled={islogin}
                className='bg-[#215df5] hover:bg-[#1a4cd2] transition mt-2 h-[36px] text-lg text-[#f0f0f0] p-1 rounded-[5px] disabled:opacity-50'
              >
                {islogin ? "Logging In..." : "Login"}
              </button>
              <hr className='mt-[10px] mb-[10px]' />
            </form>

          </div>
          <div className="mt-1.5 mb-1.5 ">
            <p>Didn't have an account? <Link className='text-[#fe4c4d] hover:underline' to={"/register"}>Register here!!</Link></p>
          </div>

        </div>
      </div>
    </main>
  )
}

export default Login
```

### `apps/Frontend/src/Features/Auth/pages/newPdOtp.jsx`

```jsx
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router'
import useAuth from '../hooks/useAuth';

const NewPdOtp = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { handleResetPassword, handleForgetPassword } = useAuth()

    const [email] = useState(location.state?.email || "")
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [newPassword, setNewPassword] = useState("")
    const [timer, setTimer] = useState(60)
    const [message, setMessage] = useState({ text: "", type: "" })
    const [isResetingPd, setIsResetingPd] = useState(false)
    const [isResending, setIsResending] = useState(false)

    const inputRefs = useRef([])

    useEffect(() => {
        if (timer <= 0) return
        const interval = setInterval(() => {
            setTimer((prev) => prev - 1)
        }, 1000);

        return () => clearInterval(interval)
    }, [timer])

    const formatTimer = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    }

    const handleOtpChange = (index, value) => {
        const cleanValue = value.replace(/[^0-9]/g, '')
        const newOtp = [...otp]
        newOtp[index] = cleanValue.slice(-1)
        setOtp(newOtp)

        if (cleanValue && index < 5) {
            inputRefs.current[index + 1]?.focus()
        }
    }

    const handleKeyDown = (index, e) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    const handlePaste = (e) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
        if (!pasteData) return

        const newOtp = [...otp]
        for (let i = 0; i < pasteData.length; i++) {
            newOtp[i] = pasteData[i]
        }
        setOtp(newOtp);

        const focusIndex = Math.min(pasteData.length, 5)
        inputRefs.current[focusIndex]?.focus();
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });

        if (!email.trim()) {
            setMessage({ text: 'Please enter Email Address', type: 'error' })
            return
        }
        if (!newPassword.trim()) {
            setMessage({ text: 'Please enter New Password', type: 'error' })
            return
        }

        const fullOtp = otp.join("")
        if (fullOtp.length !== 6) {
            setMessage({ text: "Please enter the complete 6-digit OTP code", type: "error" })
            return
        }

        setIsResetingPd(true);
        try {
            const response = await handleResetPassword({ email, otp: fullOtp, newPassword })
            if (response) {
                setMessage({ text: 'Password Reset Successfully! Redirecting to login...', type: 'success' })
                setTimeout(() => {
                    navigate('/login')
                }, 1500)
            }
        } catch (error) {
            const errorMsg = error?.response?.data?.message || error.message || "Password reset failed"
            setMessage({ text: errorMsg, type: "error" })
        } finally {
            setIsResetingPd(false)
        }
    }

    const handleResend = async () => {
        if (timer > 0 || isResending) return
        if (!email.trim()) {
            setMessage({ text: 'Please enter your Email to send Otp', type: 'error' })
            return
        }
        setIsResending(true);
        setMessage({ text: "", type: "" })

        try {
            await handleForgetPassword({ email })
            setMessage({ text: "A new OTP has been sent to your email!", type: "success" })
            setTimer(60)
            setOtp(["", "", "", "", "", ""])
            inputRefs.current[0]?.focus()
        } catch (error) {
            const errorMsg = error?.response?.data?.message || error.message || "Failed to resend Otp"
            setMessage({ text: errorMsg, type: "error" })
        } finally {
            setIsResending(false)
        }
    }

    return (
        <main>
            <div className='h-screen w-full bg-[#c5bee5] justify-items-center content-center'>
                <div className="box-container bg-[#ffffff] min-h-[540px] w-[420px] p-6 content-between rounded shadow-md" >
                    <h1 className='text-[22px] font-bold'>Reset <span className='text-[#fe4c4d]'>Password!!</span></h1>
                    <p className='font-[350]'>We sent an OTP to <span className='font-semibold'>{email !== "" ? email : "your email"}</span><br />Enter it below to reset password</p>

                    <div className="form-container mt-6 text-gray-600 ">
                        <hr className='mb-5 ' />
                        {message.text && (
                            <div className={`p-2.5 mb-4 text-sm rounded ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
                                {message.text}
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className='flex flex-col gap-[8px]' >

                            <div>
                                <p className="mt-2 text-sm text-gray-500"> Enter the 6-digit code sent to your email. </p>
                                <div className="flex justify-center gap-2 mt-2" onPaste={handlePaste}>
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={(el) => (inputRefs.current[index] = el)}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(index, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(index, e)}
                                            className="w-11 h-12 rounded-lg border border-gray-300 text-center text-xl 
                                                font-semibold outline-none focus:border-[#fe4c4d] focus:ring-2 focus:ring-red-100 transition"
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="mt-2 text-center ">
                                <div className="mt-2 flex items-center justify-center gap-1 text-sm">
                                    <span className="text-gray-500"> Resend available in : </span>
                                    <span className="font-semibold text-gray-700"> {formatTimer(timer)} </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleResend}
                                    disabled={timer > 0 || isResending}
                                    className={`mt-2 text-sm font-semibold transition ${timer > 0 || isResending ? 'cursor-not-allowed text-gray-400' : 'cursor-pointer text-[#fe4c4d] hover:underline'}`}
                                >
                                    {isResending ? "Sending..." : "Resend OTP"}
                                </button>
                            </div>

                            <div className="input mt-[2px]">
                                <label htmlFor="newPassword" className='text-sm text-gray-500'>Enter New Password</label><br />
                                <input
                                    id='newPassword'
                                    name='newPassword'
                                    type="password"
                                    required
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder='Password'
                                    className='border border-gray-300 p-[5px] mt-2 w-full rounded'
                                />
                            </div>

                            <button
                                type='submit'
                                disabled={isResetingPd}
                                className='bg-[#215df5] hover:bg-[#1a4cd2] transition mt-2 h-[36px] text-lg text-[#f0f0f0] p-1 rounded-[5px] disabled:opacity-50'
                            >
                                {isResetingPd ? "Resetting..." : "Reset Password"}
                            </button>
                            <hr className='mt-[10px] mb-[10px]' />
                        </form>

                    </div>
                    <div className="mt-1.5 mb-1.5 ">
                        <p className='justify-self-center content-center'>
                            <i className="fa-solid fa-arrow-left-long mr-1"></i> Back to <Link className='text-[#fe4c4d] hover:underline' to={"/login"}>Login</Link>
                        </p>
                    </div>

                </div>
            </div>
        </main>
    )
}

export default NewPdOtp
```

### `apps/Frontend/src/Features/Auth/pages/register.jsx`

```jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import useAuth from '../hooks/useAuth'

const Register = () => {
    const navigate = useNavigate()

    const { handleRegister } = useAuth()
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [mobileNo, setMobileNo] = useState("")
    const [role, setRole] = useState("")
    const [password, setPassword] = useState("")
    const [isRegistering, setIsRegistering] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage("")
        setIsRegistering(true);
        try {
            const response = await handleRegister({ username, email, password, mobileNo, role });
            if (response?.user) {
                navigate("/verify-email", { state: { email } })
            } else {
                setErrorMessage(response?.message || "Registration failed. Please try again.")
            }
        } catch (error) {
            setErrorMessage(error?.response?.data?.message || error.message || "An error occurred during registration.")
        } finally {
            setIsRegistering(false);
        }
    }

    return (
        <main>
            <div className='h-screen w-full bg-[#c5bee5] justify-items-center content-center'>
                <div className="box-container bg-[#ffffff] min-h-[600px] w-[420px] p-6 rounded shadow-md" >
                    <h1 className='text-[22px] font-bold'>Let's <span className='text-[#fe4c4d]'>Get Started!</span></h1>
                    <p className='font-[350]'>Provide following information to <span className='font-semibold'>Sign Up</span></p>

                    {errorMessage && (
                        <div className="mt-3 p-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
                            {errorMessage}
                        </div>
                    )}

                    <div className="form-container mt-6 text-gray-600 ">
                        <hr className='mb-5 ' />
                        <form onSubmit={handleSubmit} className='flex flex-col gap-[8px]' >
                            <div className="input mt-[2px]">
                                <label htmlFor="username">Enter Username</label><br />
                                <input
                                    id='username'
                                    name='username'
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder='Type Username'
                                    className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                                />
                            </div>

                            <div className="input mt-[2px]">
                                <label htmlFor="email">Email Address</label><br />
                                <input
                                    id='email'
                                    name='email'
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder='Type Email'
                                    className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                                />
                            </div>

                            <div className="input mt-[2px]">
                                <label htmlFor="mobileNumber">Mobile No</label><br />
                                <input
                                    id='mobileNumber'
                                    name='mobileNumber'
                                    type="tel"
                                    value={mobileNo}
                                    onChange={(e) => setMobileNo(e.target.value)}
                                    placeholder='Type Mobile Number'
                                    className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                                />
                            </div>

                            <div className="input mt-[2px]">
                                <label htmlFor="role">Your Role</label><br />
                                <select
                                    id="role"
                                    name="role"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                                >
                                    <option value="" disabled className=' text-gray-400'>Select a Role</option>
                                    <option value="ADMIN">ADMIN</option>
                                    <option value="SUPERVISOR">SUPERVISOR</option>
                                    <option value="MANAGER">MANAGER</option>
                                    <option value="CHEF">CHEF</option>
                                    <option value="WAITER">WAITER</option>
                                </select>
                            </div>

                            <div className="input mt-[2px]">
                                <label htmlFor="password">Enter Password</label><br />
                                <input
                                    id='password'
                                    name='password'
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder='Password'
                                    className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                                />
                            </div>

                            <hr className='mt-[10px] mb-[10px]' />
                            <button
                                type='submit'
                                disabled={isRegistering}
                                className='bg-[#215df5] hover:bg-[#1a4cd2] transition mt-2 h-[36px] text-lg text-[#f0f0f0] p-1 rounded-[5px] disabled:opacity-50'
                            >
                                {isRegistering ? "Registering..." : "Register Now"}
                            </button>

                        </form>
                    </div>
                    <div className="mt-1.5">
                        <p>Already have an account? <Link className='text-[#fe4c4d] hover:underline' to={"/login"}>Login Now!!</Link></p>
                    </div>

                </div>
            </div>
        </main >
    )
}

export default Register
```

### `apps/Frontend/src/Features/Auth/pages/setPassword.jsx`

```jsx
import { useState } from "react"
import { useNavigate, useSearchParams } from "react-router"
import useAuth from "../hooks/useAuth"


const SetPassword = () => {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const { handleSetPassword } = useAuth()
    const navigate = useNavigate()

    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [message, setMessage] = useState({ text: "", type: "" })
    const [isPasswordSetting, setIsPasswordSetting] = useState(false)

    const ispAsswordMatching = newPassword === confirmPassword

    const handleSubmit = async (e) => {
        e.preventDefault()
        setMessage({ text: "", type: "" })
        if (!token) {
            setMessage({ text: "Link has been expireed, try another link", type: "error" })
            return
        }
        if (!ispAsswordMatching) {
            setMessage({ text: "Please confirm your password correctly", type: "error" })
            return
        }
        setIsPasswordSetting(true)
        try {
            const response = await handleSetPassword({ token, password:newPassword })
            if (response) {
                setMessage({ text: "Password has been set successfully", type: "success" })
                setTimeout(() => {
                    navigate("/login")
                }, 1000);
            }
        } catch (error) {
            const errorMsg = error?.response?.data?.message || error.message || "Failed to set Password";
            setMessage({ text: errorMsg, type: "error" });

        } finally {
            setIsPasswordSetting(false)
        }
    }

    return (
        <main>
            <div className='h-screen w-full bg-[#c5bee5] justify-items-center content-center'>
                <div className="box-container bg-[#ffffff] min-h-[400px] w-[430px] p-6 content-between rounded shadow-md" >
                    <h1 className='text-[22px] font-bold'>Admin invited you as <span className='text-[#fe4c4d]'>Staff Member!!</span></h1>
                    <p className='font-[350]'>Enter password to login as a staff </p>

                    {message.text && (
                        <div className={`mt-3 p-2.5 text-sm rounded ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
                            {message.text}
                        </div>
                    )}

                    <div className="form-container mt-6 text-gray-600 ">
                        <hr className='mb-5 ' />
                        <form onSubmit={handleSubmit} className='flex flex-col gap-[8px]' >

                            <div className="input mt-[2px]">
                                <label htmlFor="email">Enter New Password</label><br />
                                <input
                                    id='newPassword'
                                    name='newPassword'
                                    type="password"
                                    required
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder='New Passwrd'
                                    className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                                />
                            </div>

                            <div className="input mt-[8px]">
                                <label htmlFor="email">Confirm Password</label><br />
                                <input
                                    id='confirmPassword'
                                    name='confirmPassword'
                                    type="password"
                                    required
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder='Conifrm Password'
                                    className='border border-gray-300 p-[5px] mt-1 w-full rounded'
                                />
                            </div>
                            <button
                                type='submit'
                                disabled={isPasswordSetting}
                                className='bg-[#215df5] hover:bg-[#1a4cd2] transition mt-2 h-[36px] text-lg text-[#f0f0f0] p-1 rounded-[5px] disabled:opacity-50'
                            >
                                {isPasswordSetting ? "Setting Password..." : "St Password"}
                            </button>

                            <hr className='mt-[10px] mb-[10px]' />
                        </form>
                    </div>
                </div>
            </div>
        </main>
    )
}

export default SetPassword
```

### `apps/Frontend/src/Features/Auth/pages/unauthorized.jsx`

```jsx
import { Link } from "react-router";

const Unauthorized = () => {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4">
            <h1 className="text-4xl font-bold">403</h1>

            <p>You don't have permission to access this page.</p>

            <Link
                to="/login"
                className="rounded-lg bg-red-500 px-5 py-2 text-white"
            >
                Back to Login
            </Link>
        </div>
    );
};

export default Unauthorized;
```

### `apps/Frontend/src/Features/Auth/pages/verifyEmail.jsx`

```jsx
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import useAuth from "../hooks/useAuth"

const VerifyEmail = () => {

    const navigate = useNavigate();
    const location = useLocation();
    const { loading, handleVerifyEmail, handleResendOtp } = useAuth()

    const [email, setEmail] = useState(location.state?.email || "");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [timer, setTimer] = useState(60)
    const [message, setMessage] = useState({ text: "", type: "" });
    const [isResending, setIsResending] = useState(false)

    const inputRefs = useRef([])  // for otp reference buckets

    useEffect(() => {
        if (timer <= 0) return;
        const interval = setInterval(() => {
            setTimer((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(interval)
    }, [timer])

    const formatTimer = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const sec = seconds % 60;
        return `${String(mins).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    }

    const handleOtpChange = (index, value) => {
        const cleanValue = value.replace(/[^0-9]/g, '')
        const newOtp = [...otp];
        newOtp[index] = cleanValue.slice(-1);
        setOtp(newOtp);

        if (cleanValue && index < 5) { //moving cursor to next box
            inputRefs.current[index + 1]?.focus()
        }
    }

    const handleKeyDown = (index, e) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    const handlePaste = (e) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
        if (!pasteData) return

        const newOtp = [...otp]  //half paste
        for (let i = 0; i < pasteData.length; i++) {
            newOtp[i] = pasteData[i]
        }
        setOtp(newOtp);

        const focusIndex = Math.min(pasteData.length, 5)
        inputRefs.current[focusIndex]?.focus();
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });

        if (!email.trim()) {
            setMessage({ text: 'Please enter Email Address', type: 'error' })
            return
        }

        const fullOtp = otp.join("")
        if (fullOtp.length !== 6) {
            setMessage({ text: "Please enter the complete 6-digit OTP code", type: "error" })
            return
        }

        try {
            const response = await handleVerifyEmail({ email, otp: fullOtp })
            if (response) {
                setMessage({ text: 'Email Verified Successfully', type: 'success' })
                setTimeout(() => {
                    navigate('/')
                }, 1500);
            }
        } catch (error) {
            const errorMsg = error?.response?.data?.message || error.message || "Verification Failed"
            setMessage({ text: errorMsg, type: "error" })
        }
    }

    const handleResend = async () => {
        if (timer > 0 || isResending) return
        if (!email.trim()) {
            setMessage({ text: 'Please enter your Email to send Otp', type: 'error' })
            return
        }
        setIsResending(true);
        setMessage({ text: "", type: "" })

        try {
            await handleResendOtp({ email })
            setMessage({ text: "A new OTP has been sent to your email!", type: "success" })
            setTimer(60)
            setOtp(["", "", "", "", "", ""])
            inputRefs.current[0]?.focus()

        } catch (error) {
            const errorMsg = error?.response?.data?.message || error.message || "Failed to resend Otp"
            setMessage({ text: errorMsg, type: "error" })
        } finally {
            setIsResending(false)
        }
    }
    return (
        <main>
            <div className='min-h-screen w-full bg-[#c5bee5] flex justify-center items-center p-4'>
                <div className="box-container bg-[#ffffff] w-full max-w-[420px] p-6 rounded-lg shadow-md flex flex-col justify-between" >
                    <div>
                        <h1 className='text-[22px] font-bold'>Verify <span className='text-[#fe4c4d]'>Email!!</span></h1>
                        <p className='font-[350] text-sm text-gray-500'>Provide the following information to <span className='font-semibold text-gray-700'>Verify</span> your email</p>

                        <div className="form-container mt-6 text-gray-600">
                            <hr className='mb-4' />

                            {message.text && (
                                <div className={`p-2.5 mb-4 text-sm rounded ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>
                                    {message.text}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
                                <div className="input">
                                    <label htmlFor="email" className='text-sm font-medium'>Email Address</label><br />
                                    <input
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className='border border-gray-300 p-[7px] mt-1 w-full rounded focus:outline-none focus:border-[#215df5]'
                                        type="email"
                                        placeholder='Type Email'
                                        name='email'
                                        id='email'
                                        required
                                    />
                                </div>

                                <div>
                                    <p className="mt-2 text-sm text-gray-500"> Enter the 6-digit code sent to your email. </p>
                                    <div className="flex justify-center gap-2 mt-2" onPaste={handlePaste}>
                                        {otp.map((digit, index) => (
                                            <input
                                                key={index}
                                                ref={(el) => (inputRefs.current[index] = el)}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={1}
                                                value={digit}
                                                onChange={(e) => handleOtpChange(index, e.target.value)}
                                                onKeyDown={(e) => handleKeyDown(index, e)}
                                                className="w-11 h-12 rounded-lg border border-gray-300 text-center text-xl 
                                                font-semibold outline-none focus:border-[#fe4c4d] focus:ring-2 focus:ring-red-100 transition"
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-2 text-center">
                                    <div className="flex items-center justify-center gap-1 text-sm">
                                        <span className="text-gray-500"> Resend available in : </span>
                                        <span className="font-semibold text-gray-700"> {formatTimer(timer)} </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleResend}
                                        disabled={timer > 0 || isResending}
                                        className={`mt-2 text-sm font-semibold transition ${timer > 0 || isResending ? 'cursor-not-allowed text-gray-400' : 'cursor-pointer text-[#fe4c4d] hover:underline'}`}
                                    >
                                        {isResending ? "Sending..." : "Resend OTP"}
                                    </button>
                                </div>

                                <button
                                    type='submit'
                                    disabled={loading}
                                    className='bg-[#215df5] hover:bg-[#1a4cd2] transition mt-2 h-[40px] text-lg font-medium text-[#f0f0f0] p-1 rounded-[5px] disabled:opacity-50'
                                >
                                    {loading ? "Verifying..." : "Verify Email"}
                                </button>

                                <hr className='mt-2 mb-2' />
                            </form>
                        </div>
                    </div>

                    <div className="mt-2 text-center text-sm">
                        <p>Didn't have an account? <Link className='text-[#fe4c4d] font-medium hover:underline' to={"/register"}>Register here!!</Link></p>
                    </div>
                </div>
            </div>
        </main>
    )
}

export default VerifyEmail
```

### `apps/Frontend/src/Features/Auth/Services/Auth.services.js`

```js
import {api} from "../../../lib/axios"

export async function register({ username, email, password, mobileNo, role }) {
    try {
        const response = await api.post("/api/auth/register", { username, email, password, mobileNo, role });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of register : " + error);
        throw error;
    }
}

export async function login({ email, password }) {
    try {
        const response = await api.post("/api/auth/login", { email, password });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of login : " + error);
        throw error;
    }
}

export async function logout() {
    try {
        const response = await api.post("/api/auth/logout");
        return response.data;
    } catch (error) {
        console.log("Error in api Service of logout : " + error);
        throw error;
    }
}

export async function getMe() {
    try {
        const response = await api.get("/api/auth/getme");
        return response.data;
    } catch (error) {
        if (error.response?.status !== 401) return null;
        console.error("Error in api Service of getMe : ", error);
        throw error;
    }
}

export async function verifyEmail({ email, otp }) {
    try {
        const response = await api.post("/api/auth/verify-email", { email, otp });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of verifyEmail : " + error);
        throw error;
    }
}

export async function resendOtp({ email }) {
    try {
        const response = await api.post("/api/auth/resend-otp", { email });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of resendOtp : " + error);
        throw error;
    }
}

export async function forgotPassword({ email }) {
    try {
        const response = await api.post("/api/auth/forget-password", { email });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of forgotPassword : " + error);
        throw error;
    }
}

export async function resetPassword({ email, otp, newPassword }) {
    try {
        const response = await api.post("/api/auth/reset-password", { email, otp, newPassword });
        return response.data;
    } catch (error) {
        console.log("Error in api Service of resetPassword : " + error);
        throw error;
    }
}

export async function setPassword({ token, password }) {
    try {
        const response=await api.post("/api/auth/set-password",{token,password})
        return response.data
    } catch (error) {
        console.log("Error in the api Service of setPassword" + error)
        throw error
    }
}
```

### `apps/Frontend/src/Features/Chef/pages/chefDashboard.jsx`

```jsx
import React from 'react'

const ChefDashboard = () => {
    return (
        <div>
            Chef Dashboard
        </div>
    )
}

export default ChefDashboard
```

### `apps/Frontend/src/Features/Dashboard/components/home.jsx`

```jsx

const Home = () => {
    return (
        <div>
            HomePage
        </div>
    )
}

export default Home
```

### `apps/Frontend/src/Features/Manager/pages/dashboard.jsx`

```jsx


const ManagerDashboard = () => {
    return (
        <div>
            Manager Dashboard
        </div>
    )
}

export default ManagerDashboard
```

### `apps/Frontend/src/Features/Supervisor/pages/supervisorDashboard.jsx`

```jsx
import React from 'react'

const SupervisorDashboard = () => {
    return (
        <div>
            Supervisor Dashboard
        </div>
    )
}

export default SupervisorDashboard
```

### `apps/Frontend/src/Features/Waiter/pages/waiterDashboard.jsx`

```jsx
import React from 'react'

const WaiterDashboard = () => {
    return (
        <div>
            Waiter Dashboard
        </div>
    )
}

export default WaiterDashboard
```

---

## 4. Quick facts

- **Does `src/lib/axios.js` exist?** Yes (`apps/Frontend/src/lib/axios.js`).
- **Does `src/lib/queryClient.js` exist?** NOT FOUND (misspelled file `apps/Frontend/src/lib/queryClinet.js` exists instead).
- **Are `@tanstack/react-query` and `lucide-react` in `package.json`?** Yes (`"@tanstack/react-query": "^5.108.7"` and `"lucide-react": "^1.89.0"` in `apps/Frontend/package.json`).
- **Does the `@` alias exist in `vite.config.js`?** Yes (`resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } }`).
- **Which files still import from `Features/` (capital F) vs `features/`?**
  - `Features/`: `src/App.jsx` (line 3), `src/app/app.routes.jsx` (lines 2–15).
  - `features/`: None.
- **Which files still use `setLoading`?**
  - `src/Features/Auth/auth.context.jsx` (lines 10, 22 — local state only, not in context value)
  - `src/Features/Auth/hooks/useAuth.js` (lines 16, 24, 29, 38, 43, 54 — undefined)
  - `src/Features/Admin/hooks/useAdmin.js` (lines 7, 10, 18, 23, 31, 36, 44, 49, 57, 61 — destructured from `AuthContext`, evaluates to `undefined`)
- **Every `try/catch` + `console.log` (and `console.error`) location in services and hooks:**
  - `src/Features/Admin/services/Admin.services.js:8,19,29,39,50`
  - `src/Features/Admin/hooks/useAdmin.js:15,28,41,54`
  - `src/Features/Auth/Services/Auth.services.js:8,18,28,39 (console.error),49,59,69,79,89`
  - `src/Features/Auth/hooks/useAuth.js:21,35,51,63,73,82`
- **Every route in `src/app/app.routes.jsx`:**

| Path | Component | Roles (`Protected`) |
|---|---|---|
| `/register` | `Register` | *(public)* |
| `/login` | `Login` | *(public)* |
| `/forget-password` | `Forgetpassword` | *(public)* |
| `/verify-email` | `VerifyEmail` | *(public)* |
| `/change-Password` | `NewPdOtp` | *(public)* |
| `/unauthorized` | `Unauthorized` | *(public)* |
| `/set-password` | `SetPassword` | *(public)* |
| `/admin/dashboard` | `AdminDashboard` | `["ADMIN"]` |
| `/manager/dashboard` | `ManagerDashboard` | `["MANAGER", "ADMIN"]` |
| `/supervisor/dashboard` | `SupervisorDashboard` | `["SUPERVISOR", "ADMIN"]` |
| `/chef/dashboard` | `ChefDashboard` | `["CHEF", "ADMIN"]` |
| `/waiter/dashboard` | `WaiterDashboard` | `["WAITER", "ADMIN"]` |
| `/` | `Home` | `[]` (any authenticated user) |

- **Every API call:**

| File | Method | URL |
|---|---|---|
| `src/Features/Auth/Services/Auth.services.js` | `POST` | `/api/auth/register` |
| `src/Features/Auth/Services/Auth.services.js` | `POST` | `/api/auth/login` |
| `src/Features/Auth/Services/Auth.services.js` | `POST` | `/api/auth/logout` |
| `src/Features/Auth/Services/Auth.services.js` | `GET` | `/api/auth/getme` |
| `src/Features/Auth/Services/Auth.services.js` | `POST` | `/api/auth/verify-email` |
| `src/Features/Auth/Services/Auth.services.js` | `POST` | `/api/auth/resend-otp` |
| `src/Features/Auth/Services/Auth.services.js` | `POST` | `/api/auth/forget-password` |
| `src/Features/Auth/Services/Auth.services.js` | `POST` | `/api/auth/reset-password` |
| `src/Features/Auth/Services/Auth.services.js` | `POST` | `/api/auth/set-password` |
| `src/Features/Admin/services/Admin.services.js` | `POST` | `/api/admin/create-staff` |
| `src/Features/Admin/services/Admin.services.js` | `GET` | `/api/admin/staff` |
| `src/Features/Admin/services/Admin.services.js` | `PATCH` | `/api/admin/deactivate-staff/${id}` |
| `src/Features/Admin/services/Admin.services.js` | `DELETE` | `/api/admin/delete-staff/${id}` |
| `src/Features/Admin/services/Admin.services.js` | `PATCH` | `/api/admin/update-staff/${id}` |

---

## 5. Backend check

- **`apps/Backend/routes/Admin.routes.js` auth middleware:** `reqAuth` and `reqRole("ADMIN")` are currently **commented out** (lines 9–11, 26–33). All staff endpoints (`/create-staff`, `/resend-inviteEmail`, `/staff`, `/deactivate-staff`, `/update-staff`, `/update-staff/:id`, `/delete-staff`) currently run unprotected; `/audit-logs` is also commented out.
- **`GET /api/menu` & Category CRUD:**
  - `GET /api/menu`: **NOT FOUND** (`apps/Backend/routes/Menu.routes.js` only defines `POST /createItem`, `POST /deleteItem/:id`, `PUT /editItem/:id`, `PATCH /toggleIsAvail/:id`).
  - Category CRUD: **NOT FOUND** (no category routes or controllers exist; `Category` is only referenced in `menu.controller.js` and `table.controller.js`).
- **Staff list `status` values:** `INVITED`, `ACTIVE`, `DISABLED` (`enum UserStatus` in `apps/Backend/prisma/schema.prisma:54-58`, default `INVITED`; there is no `PENDING` value). `listallstaff` (`admin.controller.js:224-234`) returns `status` and `isActive` directly from Prisma; note `sanitizer` (`admin.controller.js:17-28`) omits `status` and `isActive` from single-user responses (`createStaffMember`, `resendInvitaionEmail`, `deactivateUser`, `deleteStaff`, `updateStaff`).
- **Backend port & `CLIENT_URL`:**
  - `PORT`: `8080`
  - `CLIENT_URL`: `"http://localhost:5173"`

---

## 6. Finish

### Problems you noticed

- **`getMe()` in `Auth.services.js:33-42` has inverted 401 handling:** `if (error.response?.status !== 401) return null;` swallows network/500 errors and throws on 401, causing `AuthProvider` + `Protected.jsx` to show `"Can't reach the server. Retry"` for logged-out users instead of redirecting to `/login`.
- **`useAuth.js` crashes & fails ESLint (`no-undef`):** `AuthProvider` removed `setLoading` from its context value, yet `useAuth.js` still calls `setLoading(true/false)` in `handleRegister`, `handleLogout`, and `handleVerifyEmail` (6 ESLint errors).
- **`useAdmin.js` has three breaking bugs:** destructures `setLoading` (now `undefined`), reads `response.data` on already-unwrapped `response.data` from `Admin.services.js`, and returns `(user, ...)` with parentheses (comma operator returns only `handleListAllStuff`).
- **`Admin.services.js` URLs mismatch `Admin.routes.js`:** `deactivateUser` and `deleteStaff` call `/api/admin/deactivate-staff/${id}` and `/api/admin/delete-staff/${id}`, whereas backend routes only define `/deactivate-staff` and `/delete-staff` without `:id`.
- **Filename typo & missing provider:** `src/lib/queryClinet.js` is misspelled (`queryClinet` instead of `queryClient`), and `QueryClientProvider` is not mounted in `App.jsx` yet.
- **Broken password-reset route redirect:** `forgetpassword.jsx:29` navigates to `"/reset-password"`, while `app.routes.jsx:37` registers `"/change-Password"`.
- **Legacy unused Axios configs remain:** `src/Features/Auth/config/config.js` and `src/Features/Admin/config/admin.config.js` still hardcode `http://localhost:8080/...` alongside `src/lib/axios.js`.
- **Admin staff routes are unprotected on the backend:** `apps/Backend/routes/Admin.routes.js` has `reqAuth` and `reqRole("ADMIN")` commented out.
- **ESLint fails on unused `import React`:** `MainSection.jsx`, `chefDashboard.jsx`, `supervisorDashboard.jsx`, and `waiterDashboard.jsx` fail `no-unused-vars` (`bun run lint` exits 1).
- **Non-responsive Admin dashboard layout & missing `GET /api/menu`:** `AdminSidebar`, `Navbar`, and `MainSection` hardcode fixed pixel dimensions (`w-[1410px]`, `h-[900px]`), and the backend lacks `GET /api/menu` and Category CRUD endpoints.

### Things you could not verify

- Runtime behavior in a browser (`vite dev`, live login/auth flows, React Query behavior, or 401 interceptor redirects) was not executed in this read-only audit.
- Live backend/database connectivity and exact runtime responses against PostgreSQL were not tested.
- Contents of `packages/*` workspaces (listed in root `package.json`) were not inspected.
