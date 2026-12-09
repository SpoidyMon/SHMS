# SMHS Frontend Audit Report

## Part 1: Project facts

### 1. Full file tree of `apps/Frontend` (excluding `node_modules`, `dist`, `.git`)

Line counts below reflect total newline-delimited lines (`0` indicates an empty file).

```text
apps/Frontend/
├── .gitignore (25 lines)
├── .turbo/
│   └── turbo-build.log (12 lines)
├── eslint.config.js (22 lines)
├── index.html (19 lines)
├── package.json (32 lines)
├── public/ (empty directory)
├── README.md (17 lines)
├── vite.config.js (9 lines)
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
        │       └── Admin.services.js (58 lines)
        ├── Auth/
        │   ├── auth.context.jsx (32 lines)
        │   ├── components/
        │   │   └── Protected.jsx (34 lines)
        │   ├── config/
        │   │   └── config.js (6 lines)
        │   ├── hooks/
        │   │   └── useAuth.js (109 lines)
        │   ├── pages/
        │   │   ├── forgetpassword.jsx (95 lines)
        │   │   ├── login.jsx (110 lines)
        │   │   ├── newPdOtp.jsx (215 lines)
        │   │   ├── register.jsx (146 lines)
        │   │   ├── setPassword.jsx (110 lines)
        │   │   ├── unauthorized.jsx (20 lines)
        │   │   └── verifyEmail.jsx (207 lines)
        │   └── Services/
        │       └── Auth.services.js (93 lines)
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

### 2. Verbatim `package.json` files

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
    "axios": "^1.20.0",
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

#### `package.json` (repo root)

```json
{
  "name": "smhs",
  "private": true,
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build"
  },
  "devDependencies": {
    "turbo": "^2.11.6"
  },
  "packageManager": "bun@1.3.12",
  "workspaces": [
    "apps/*",
    "packages/*"
  ]
}
```

### 3. Verbatim configuration, HTML, and main CSS files

#### `apps/Frontend/vite.config.js`

```js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],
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
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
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

### 4. Frontend `.env` / `.env.example` status

- `apps/Frontend/.env`: **NOT FOUND**
- `apps/Frontend/.env.example`: **NOT FOUND**
- No environment variable names or values are included in this report.

---

## Part 2: Verbatim source of core files

> Note: `apps/Frontend/src/app.routes.jsx` does not exist (**NOT FOUND**); the actual router file is `apps/Frontend/src/app/app.routes.jsx`.

### `apps/Frontend/src/main.jsx`

```jsx
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <App/>
)
```

### `apps/Frontend/src/App.jsx`

```jsx
import { RouterProvider } from "react-router"
import { router } from './app.routes'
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

### `apps/Frontend/src/Features/Auth/auth.context.jsx`

```jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState } from "react"
import { getMe } from "./Services/Auth.services";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getAndSetUser = async () => {
            try {
                const response = await getMe();
                setUser(response?.user ?? null);
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        }
        getAndSetUser();
    },[])

    return (
        <AuthContext.Provider value={{ user, setUser, loading, setLoading }}>
            {children}
        </AuthContext.Provider>
    )

}
```

### `apps/Frontend/src/Features/Auth/config/config.js`

```js
import axios from "axios"

export const apiAuth = axios.create({
    baseURL: "http://localhost:8080/api/auth",
    withCredentials: true
})
```

### `apps/Frontend/src/Features/Auth/Services/Auth.services.js`

```js
import { apiAuth } from "../config/config";

export async function register({ username, email, password, mobileNo, role }) {
    try {
        const response = await apiAuth.post("/register", { username, email, password, mobileNo, role });
        return response.data;
    } catch (error) {
        console.log("Error in apiAuth Service of register : " + error);
        throw error;
    }
}

export async function login({ email, password }) {
    try {
        const response = await apiAuth.post("/login", { email, password });
        return response.data;
    } catch (error) {
        console.log("Error in apiAuth Service of login : " + error);
        throw error;
    }
}

export async function logout() {
    try {
        const response = await apiAuth.post("/logout");
        return response.data;
    } catch (error) {
        console.log("Error in apiAuth Service of logout : " + error);
        throw error;
    }
}

export async function getMe() {
    try {
        const response = await apiAuth.get("/getme");
        return response.data;
    } catch (error) {
        if (error.response?.status !== 401) {
            console.error("Error in apiAuth Service of getMe : ", error);
        }
        return null;
    }
}

export async function verifyEmail({ email, otp }) {
    try {
        const response = await apiAuth.post("/verify-email", { email, otp });
        return response.data;
    } catch (error) {
        console.log("Error in apiAuth Service of verifyEmail : " + error);
        throw error;
    }
}

export async function resendOtp({ email }) {
    try {
        const response = await apiAuth.post("/resend-otp", { email });
        return response.data;
    } catch (error) {
        console.log("Error in apiAuth Service of resendOtp : " + error);
        throw error;
    }
}

export async function forgotPassword({ email }) {
    try {
        const response = await apiAuth.post("/forget-password", { email });
        return response.data;
    } catch (error) {
        console.log("Error in apiAuth Service of forgotPassword : " + error);
        throw error;
    }
}

export async function resetPassword({ email, otp, newPassword }) {
    try {
        const response = await apiAuth.post("/reset-password", { email, otp, newPassword });
        return response.data;
    } catch (error) {
        console.log("Error in apiAuth Service of resetPassword : " + error);
        throw error;
    }
}

export async function setPassword({ token, password }) {
    try {
        const response=await apiAuth.post("/set-password",{token,password})
        return response.data
    } catch (error) {
        console.log("Error in the apiAuth Service of setPassword" + error)
        throw error
    }
}
```

### `apps/Frontend/src/Features/Auth/hooks/useAuth.js`

```js
import { useContext } from 'react'
import { AuthContext } from '../auth.context'
import { login, logout, register, verifyEmail, resendOtp, forgotPassword, resetPassword, setPassword } from '../Services/Auth.services'

export const useAuth = () => {
    const { user, setUser, loading, setLoading } = useContext(AuthContext)

    const handleLogin = async ({ email, password }) => {
        setLoading(true);
        try {
            const data = await login({ email, password });
            setUser(data?.user ?? null);
            return data;
        } catch (error) {
            console.log(error);
            throw error;
        } finally {
            setLoading(false);
        }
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
        try {
            const data = await setPassword({ token, password })
            return data
        } catch (error) {
            console.log(error)
            throw error
        }
    }

    return { user, setUser, loading, setLoading, handleLogin, handleRegister, handleLogout, handleForgetPassword, handleResetPassword, handleVerifyEmail, handleResendOtp ,
        handleSetPassword
    }
}

export default useAuth
```

### `apps/Frontend/src/Features/Auth/components/Protected.jsx`

```jsx
import { useContext } from 'react'
import { AuthContext } from '../auth.context'
import { Navigate, Outlet, useLocation, } from 'react-router'

const Protected = ({ roles = [], children }) => {
    const { user, loading } = useContext(AuthContext)
    const location = useLocation()

    if (loading) {
        return (
            <div className='items-center justify-center'>
                <h1>Loading ....</h1>
            </div>
        )
    }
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

### `apps/Frontend/src/Features/Admin/services/Admin.services.js`

```js
import { apiAdmin } from "../config/admin.config"

export async function createStaff({ username, email, mobileNo, role }) {
    try {
        const response = await apiAdmin.post("/create-staff", { username, email, mobileNo, role })
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin createStaff " + error)
        throw error
    }

}

export async function listallstaff() {
    try {
        const response = await apiAdmin.get("/staff")
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin List all staff " + error)
        throw error
    }
}

export async function deactivateUser({ email, id }) {
    try {
        const response = await apiAdmin.patch("/deactivate-staff", { email, id })
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin Deactivate user" + error)
        throw error
    }
}

export async function deleteStaff({ email, id }) {
    try {
        const response = await apiAdmin.delete("/delete-staff", { email, id })
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin Delete staff " + error)
        throw error
    }
}

//not addes yet
export async function updateStaff({ id, username, email, mobileNo, role }) {
    try {
        const payload = Object.fromEntries(
            Object.entries({ id, username, email, mobileNo, role })
                .filter(([key, value]) => value !== undefined)
        )
        const response = await apiAdmin.patch("/update-staff", { payload })
        return response.data
    } catch (error) {
        console.log("Error in apiAdmin update staff " + error)
        throw error
    }
}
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

### `apps/Frontend/src/Features/Admin/pages/settings.jsx`

*(Empty file — 0 lines)*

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

### Other files not listed above
No other file in `apps/Frontend/src/` exceeds 150 lines. The only remaining files in `src/` are:
- `src/Features/Admin/config/admin.config.js` (6 lines): creates and exports `apiAdmin` axios instance (`baseURL: 'http://localhost:8080/api/admin'`, `withCredentials: true`).
- `src/app/navConfig.js` (0 lines): empty file.
- `src/app/routesMap.js` (0 lines): empty file.
- `src/initRoutes/index.js` (0 lines): empty file.

---

## Part 3: Analysis tables

### A. Import graph (`src/`)

| File | Imports from `src/` | External imports | Exports |
|---|---|---|---|
| `src/main.jsx` | `./index.css`, `./App.jsx` | `react-dom/client` | *(none)* |
| `src/index.css` | *(none)* | `tailwindcss` (CSS `@import`) | *(none)* |
| `src/App.jsx` | `./app.routes` *(broken; file is `./app/app.routes`)*, `./Features/Auth/auth.context` | `react-router` | `default App` |
| `src/app/app.routes.jsx` | `../Features/Auth/pages/login`, `../Features/Auth/pages/register`, `../Features/Auth/components/Protected`, `../Features/Auth/pages/forgetpassword`, `../Features/Auth/pages/verifyEmail`, `../Features/Auth/pages/newPdOtp`, `../Features/Dashboard/components/home`, `../Features/Auth/pages/unauthorized`, `../Features/Admin/pages/adminDashboard`, `../Features/Manager/pages/dashboard`, `../Features/Supervisor/pages/supervisorDashboard`, `../Features/Chef/pages/chefDashboard`, `../Features/Waiter/pages/waiterDashboard`, `../Features/Auth/pages/setPassword` | `react-router` | `router` (named) |
| `src/app/navConfig.js` | *(none)* | *(none)* | *(none — empty)* |
| `src/app/routesMap.js` | *(none)* | *(none)* | *(none — empty)* |
| `src/initRoutes/index.js` | *(none)* | *(none)* | *(none — empty)* |
| `src/Features/routesMap.js` | *(none)* | *(none)* | `default roleRedirect` |
| `src/Features/Auth/auth.context.jsx` | `./Services/Auth.services` | `react` | `AuthContext` (named), `AuthProvider` (named) |
| `src/Features/Auth/config/config.js` | *(none)* | `axios` | `apiAuth` (named) |
| `src/Features/Auth/Services/Auth.services.js` | `../config/config` | *(none)* | `register`, `login`, `logout`, `getMe`, `verifyEmail`, `resendOtp`, `forgotPassword`, `resetPassword`, `setPassword` (all named) |
| `src/Features/Auth/hooks/useAuth.js` | `../auth.context`, `../Services/Auth.services` | `react` | `useAuth` (named), `default useAuth` |
| `src/Features/Auth/components/Protected.jsx` | `../auth.context` | `react`, `react-router` | `default Protected` |
| `src/Features/Auth/pages/login.jsx` | `../hooks/useAuth`, `../../routesMap` | `react`, `react-router` | `default Login` |
| `src/Features/Auth/pages/register.jsx` | `../hooks/useAuth` | `react`, `react-router` | `default Register` |
| `src/Features/Auth/pages/forgetpassword.jsx` | `../hooks/useAuth` | `react`, `react-router` | `default Forgetpassword` |
| `src/Features/Auth/pages/newPdOtp.jsx` | `../hooks/useAuth` | `react`, `react-router` | `default NewPdOtp` |
| `src/Features/Auth/pages/verifyEmail.jsx` | `../hooks/useAuth` | `react`, `react-router` | `default VerifyEmail` |
| `src/Features/Auth/pages/setPassword.jsx` | `../hooks/useAuth` | `react`, `react-router` | `default SetPassword` |
| `src/Features/Auth/pages/unauthorized.jsx` | *(none)* | `react-router` | `default Unauthorized` |
| `src/Features/Admin/config/admin.config.js` | *(none)* | `axios` | `apiAdmin` (named) |
| `src/Features/Admin/services/Admin.services.js` | `../config/admin.config` | *(none)* | `createStaff`, `listallstaff`, `deactivateUser`, `deleteStaff`, `updateStaff` (all named) |
| `src/Features/Admin/hooks/useAdmin.js` | `../../Auth/auth.context`, `../services/Admin.services` | `react` | `default useAdmin` |
| `src/Features/Admin/pages/adminDashboard.jsx` | `../components/AdminSidebar`, `../components/MainSection`, `../components/Navbar` | *(none)* | `default AdminDashboard` |
| `src/Features/Admin/pages/settings.jsx` | *(none)* | *(none)* | *(none — empty)* |
| `src/Features/Admin/components/AdminSidebar.jsx` | *(none)* | *(none)* | `default AdminSidebar` |
| `src/Features/Admin/components/Navbar.jsx` | *(none)* | *(none)* | `default Navbar` |
| `src/Features/Admin/components/MainSection.jsx` | *(none)* | `react` *(unused)* | `default MainSection` |
| `src/Features/Dashboard/components/home.jsx` | *(none)* | *(none)* | `default Home` |
| `src/Features/Manager/pages/dashboard.jsx` | *(none)* | *(none)* | `default ManagerDashboard` |
| `src/Features/Supervisor/pages/supervisorDashboard.jsx` | *(none)* | `react` *(unused)* | `default SupervisorDashboard` |
| `src/Features/Chef/pages/chefDashboard.jsx` | *(none)* | `react` *(unused)* | `default ChefDashboard` |
| `src/Features/Waiter/pages/waiterDashboard.jsx` | *(none)* | `react` *(unused)* | `default WaiterDashboard` |

### B. Routes table

Defined in `src/app/app.routes.jsx`:

| Path | Component | Guard (`Protected` roles) | File |
|---|---|---|---|
| `/register` | `Register` | Public (none) | `src/Features/Auth/pages/register.jsx` |
| `/login` | `Login` | Public (none) | `src/Features/Auth/pages/login.jsx` |
| `/forget-password` | `Forgetpassword` | Public (none) | `src/Features/Auth/pages/forgetpassword.jsx` |
| `/verify-email` | `VerifyEmail` | Public (none) | `src/Features/Auth/pages/verifyEmail.jsx` |
| `/change-Password` | `NewPdOtp` | Public (none) | `src/Features/Auth/pages/newPdOtp.jsx` |
| `/unauthorized` | `Unauthorized` | Public (none) | `src/Features/Auth/pages/unauthorized.jsx` |
| `/set-password` | `SetPassword` | Public (none) | `src/Features/Auth/pages/setPassword.jsx` |
| `/admin/dashboard` | `AdminDashboard` | `Protected` `roles={["ADMIN"]}` | `src/Features/Admin/pages/adminDashboard.jsx` |
| `/manager/dashboard` | `ManagerDashboard` | `Protected` `roles={["MANAGER", "ADMIN"]}` | `src/Features/Manager/pages/dashboard.jsx` |
| `/supervisor/dashboard` | `SupervisorDashboard` | `Protected` `roles={["SUPERVISOR", "ADMIN"]}` | `src/Features/Supervisor/pages/supervisorDashboard.jsx` |
| `/chef/dashboard` | `ChefDashboard` | `Protected` `roles={["CHEF", "ADMIN"]}` | `src/Features/Chef/pages/chefDashboard.jsx` |
| `/waiter/dashboard` | `WaiterDashboard` | `Protected` `roles={["WAITER", "ADMIN"]}` | `src/Features/Waiter/pages/waiterDashboard.jsx` |
| `/` | `Home` | `Protected` `roles={[]}` (authenticated, any role) | `src/Features/Dashboard/components/home.jsx` |

> Note: `Forgetpassword` (`src/Features/Auth/pages/forgetpassword.jsx:29`) navigates to `"/reset-password"`, which is **not defined** in `app.routes.jsx` (the reset password route is `"/change-Password"`). There is also no catch-all (`*`) 404 route.

### C. API calls table

| File | Axios instance / baseURL | Method | URL (relative) | Where response is read | Consumer |
|---|---|---|---|---|---|
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `POST` | `/register` | Service returns `response.data`; `useAuth.handleRegister` returns `data`; `Register` reads `response?.user`, `response?.message` | `useAuth` -> `src/Features/Auth/pages/register.jsx` |
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `POST` | `/login` | Service returns `response.data`; `useAuth.handleLogin` reads `data?.user` and returns `data`; `Login` reads `response?.user`, `response.user.role`, `response?.message` | `useAuth` -> `src/Features/Auth/pages/login.jsx` |
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `POST` | `/logout` | Service returns `response.data`; `useAuth.handleLogout` ignores response and clears `user` | `useAuth` *(no UI consumer)* |
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `GET` | `/getme` | Service returns `response.data` (or `null` on error); `AuthProvider` reads `response?.user ?? null` | `src/Features/Auth/auth.context.jsx` |
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `POST` | `/verify-email` | Service returns `response.data`; `useAuth.handleVerifyEmail` reads `data?.user` and returns `data`; `VerifyEmail` checks truthiness of `response` | `useAuth` -> `src/Features/Auth/pages/verifyEmail.jsx` |
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `POST` | `/resend-otp` | Service returns `response.data`; `useAuth.handleResendOtp` returns `data`; `VerifyEmail` awaits without reading fields | `useAuth` -> `src/Features/Auth/pages/verifyEmail.jsx` |
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `POST` | `/forget-password` | Service returns `response.data`; `useAuth.handleForgetPassword` returns `data`; `Forgetpassword` checks truthiness of `response`; `NewPdOtp` awaits without reading fields | `useAuth` -> `forgetpassword.jsx`, `newPdOtp.jsx` |
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `POST` | `/reset-password` | Service returns `response.data`; `useAuth.handleResetPassword` returns `data`; `NewPdOtp` checks truthiness of `response` | `useAuth` -> `src/Features/Auth/pages/newPdOtp.jsx` |
| `src/Features/Auth/Services/Auth.services.js` | `apiAuth` (`http://localhost:8080/api/auth`, `withCredentials: true`) | `POST` | `/set-password` | Service returns `response.data`; `useAuth.handleSetPassword` returns `data`; `SetPassword` checks truthiness of `response` | `useAuth` -> `src/Features/Auth/pages/setPassword.jsx` |
| `src/Features/Admin/services/Admin.services.js` | `apiAdmin` (`http://localhost:8080/api/admin`, `withCredentials: true`) | `POST` | `/create-staff` | Service returns `response.data`; `useAdmin.handleCreateStaff` reads `response.data` *(bug: double `.data` -> `undefined`)* | `useAdmin` *(no UI consumer)* |
| `src/Features/Admin/services/Admin.services.js` | `apiAdmin` (`http://localhost:8080/api/admin`, `withCredentials: true`) | `GET` | `/staff` | Service returns `response.data`; `useAdmin.handleListAllStuff` reads `response.data` *(bug: double `.data` -> `undefined`)* | `useAdmin` *(no UI consumer)* |
| `src/Features/Admin/services/Admin.services.js` | `apiAdmin` (`http://localhost:8080/api/admin`, `withCredentials: true`) | `PATCH` | `/deactivate-staff` | Service returns `response.data`; `useAdmin.handleDeactivateUser` reads `response.data` *(bug: double `.data` -> `undefined`)* | `useAdmin` *(no UI consumer)* |
| `src/Features/Admin/services/Admin.services.js` | `apiAdmin` (`http://localhost:8080/api/admin`, `withCredentials: true`) | `DELETE` | `/delete-staff` | Service passes `{ email, id }` instead of `{ data: { email, id } }`, returns `response.data`; `useAdmin.handleDeleteUser` reads `response.data` *(double `.data` bug)* | `useAdmin` *(no UI consumer)* |
| `src/Features/Admin/services/Admin.services.js` | `apiAdmin` (`http://localhost:8080/api/admin`, `withCredentials: true`) | `PATCH` | `/update-staff` | Service wraps body in `{ payload }` instead of flat fields, returns `response.data` | *(no hook or UI consumer)* |

### D. State

- **Contexts / global stores:**
  - `AuthContext` (`src/Features/Auth/auth.context.jsx`): holds `user` (`object | null`, server user object from `/getme`, `/login`, `/verify-email`) and `loading` (`boolean`, initial `true` during startup `getMe()` check, also mutated by `useAuth` and `useAdmin`).
  - No Redux, Zustand, or TanStack Query store is present.
- **`useState` holding shared or server data:**
  - None in components/pages; all `useState` hooks in `login.jsx`, `register.jsx`, `forgetpassword.jsx`, `newPdOtp.jsx`, `verifyEmail.jsx`, and `setPassword.jsx` only manage local form inputs, OTP digit arrays, countdown timers, local submit/resend booleans, and status/error banner messages.
- **`localStorage` / `sessionStorage` usage:**
  - **NOT FOUND** (zero occurrences across `apps/Frontend/src/`).

### E. Styling

- **Tailwind CSS:** v4 (`tailwindcss` `^4.3.3` + `@tailwindcss/vite` `^4.3.3`) configured in `vite.config.js` and imported via `@import "tailwindcss";` in `src/index.css`. All styling in JSX uses inline utility classes and arbitrary values (e.g., `bg-[#c5bee5]`, `text-[#fe4c4d]`, `bg-[#215df5]`, `w-[1410px]`, `h-[900px]`).
- **Custom CSS files:** `src/index.css` only (4 lines: Tailwind import + `* { font-family: sans-serif; }`).
- **Component libraries:** None installed or used.
- **Icon libraries:** Font Awesome `7.3.1` CSS loaded from `cdnjs.cloudflare.com` in `index.html`; used in `forgetpassword.jsx` and `newPdOtp.jsx` (`<i className="fa-solid fa-arrow-left-long mr-1"></i>`).
- **Font setup:** No web fonts loaded; `src/index.css` applies `* { font-family: sans-serif; }` globally.

### F. Reusable-UI candidates

- **Auth centered card shell** (viewport `#c5bee5` backdrop, white `w-[420px]`/`max-w-[420px]` card, two-tone heading with `#fe4c4d` span, `<hr>` divider): duplicated in `login.jsx`, `register.jsx`, `forgetpassword.jsx`, `newPdOtp.jsx`, `verifyEmail.jsx`, `setPassword.jsx`.
- **Inline alert / message banner** (red error box / green success box): duplicated in `login.jsx`, `register.jsx`, `forgetpassword.jsx`, `newPdOtp.jsx`, `verifyEmail.jsx`, `setPassword.jsx`.
- **Labeled form input / select** (`<label>` + `<input className='border border-gray-300 p-[5px] mt-1 w-full rounded'>`): duplicated across `login.jsx`, `register.jsx`, `forgetpassword.jsx`, `newPdOtp.jsx`, `verifyEmail.jsx`, `setPassword.jsx`.
- **Primary submit button** (`bg-[#215df5] hover:bg-[#1a4cd2] ... text-[#f0f0f0] rounded-[5px] disabled:opacity-50`): duplicated across all 6 Auth pages.
- **6-digit OTP input grid + countdown timer + resend button + paste/backspace handlers**: nearly identical code duplicated between `verifyEmail.jsx` and `newPdOtp.jsx`.
- **Back-to-Login link with arrow icon**: duplicated in `forgetpassword.jsx` and `newPdOtp.jsx`.
- **Full-page loading state**: ad-hoc `<h1>Loading ....</h1>` in `Protected.jsx`.
- **Modals, drawers, tables, badges, toasts, skeletons, empty states**: NOT FOUND in existing code.

### G. Dependencies

- **In `apps/Frontend/package.json` `dependencies` and unused in `src/`:**
  - `@tailwindcss/vite` is used in `vite.config.js` (build tool plugin, not imported in `src/`).
  - All other `dependencies` (`axios`, `react`, `react-dom`, `react-router`, `tailwindcss`) are used in `src/`.
- **In `apps/Frontend/package.json` `devDependencies` and unused in `src/`:**
  - `@types/react`, `@types/react-dom` (no TypeScript files exist in `apps/Frontend`).
  - `@eslint/js`, `@vitejs/plugin-react`, `eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals`, `vite` are tooling/config packages used by `eslint.config.js` and `vite.config.js`, not `src/`.
- **Imported in `src/` but missing from `package.json`:**
  - None (all external package imports in `src/` are present in `package.json`).

---

## Part 4: Problem scan

### 1. `cd apps/Frontend && bun run lint`

```text
$ eslint .

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Admin\components\MainSection.jsx
  1:8  error  'React' is defined but never used  no-unused-vars

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Admin\services\Admin.services.js
  49:27  error  'key' is defined but never used  no-unused-vars

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Chef\pages\chefDashboard.jsx
  1:8  error  'React' is defined but never used  no-unused-vars

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Supervisor\pages\supervisorDashboard.jsx
  1:8  error  'React' is defined but never used  no-unused-vars

C:\Users\ADMIN\Desktop\project\SMHS\apps\Frontend\src\Features\Waiter\pages\waiterDashboard.jsx
  1:8  error  'React' is defined but never used  no-unused-vars

✖ 5 problems (5 errors, 0 warnings)

error: script "lint" exited with code 1
```

### 2. `cd apps/Frontend && bun run build`

```text
$ vite build
vite v8.3.2 building client environment for production...
transforming...
✓ 16 modules transformed.
✗ Build failed in 145ms
error during build:
Build failed with 1 error:

[UNRESOLVED_IMPORT] Could not resolve './app.routes' in src/App.jsx
   ╭─[ src/App.jsx:2:24 ]
   │
 2 │ import { router } from "./app.routes";
   │                        ───────┬──────  
   │                               ╰──────── Module not found.
   │ 
   │ Help: 'src/App.jsx' is imported by the following path:
   │         - src/App.jsx
   │         - src/main.jsx
   │         - index.html
───╯

    at aggregateBindingErrorsIntoJsError (file:///C:/Users/ADMIN/Desktop/project/SMHS/node_modules/.bun/rolldown@1.2.12/node_modules/rolldown/dist/shared/error-Bj1xBdEY.mjs:49:18)
    at unwrapBindingResult (file:///C:/Users/ADMIN/Desktop/project/SMHS/node_modules/.bun/rolldown@1.2.12/node_modules/rolldown/dist/shared/error-Bj1xBdEY.mjs:19:128)
    at #build (file:///C:/Users/ADMIN/Desktop/project/SMHS/node_modules/.bun/rolldown@1.2.12/node_modules/rolldown/dist/shared/rolldown-jmAeXo_f.mjs:133:34)
    at async buildEnvironment (file:///C:/Users/ADMIN/Desktop/project/SMHS/node_modules/.bun/vite@8.3.2+4b99b84f63f97d98/node_modules/vite/dist/node/chunks/node.js:34490:66)
    at async Object.build (file:///C:/Users/ADMIN/Desktop/project/SMHS/node_modules/.bun/vite@8.3.2+4b99b84f63f97d98/node_modules/vite/dist/node/chunks/node.js:34911:19)
    at async Object.buildApp (file:///C:/Users/ADMIN/Desktop/project/SMHS/node_modules/.bun/vite@8.3.2+4b99b84f63f97d98/node_modules/vite/dist/node/chunks/node.js:34908:153)
    at async CAC.<anonymous> (file:///C:/Users/ADMIN/Desktop/project/SMHS/node_modules/.bun/vite@8.3.2+4b99b84f63f97d98/node_modules/vite/dist/node/cli.js:780:3) {
  errors: [Getter/Setter]
}
error: script "build" exited with code 1
```

### 3. Pattern occurrences (`file:line`)

- **Hardcoded `localhost` / `http://`:**
  - `apps/Frontend/src/Features/Admin/config/admin.config.js:4`: `baseURL:'http://localhost:8080/api/admin',`
  - `apps/Frontend/src/Features/Auth/config/config.js:4`: `baseURL: "http://localhost:8080/api/auth",`
- **`import React`:**
  - `apps/Frontend/src/Features/Admin/components/MainSection.jsx:1`: `import React from 'react'`
  - `apps/Frontend/src/Features/Chef/pages/chefDashboard.jsx:1`: `import React from 'react'`
  - `apps/Frontend/src/Features/Supervisor/pages/supervisorDashboard.jsx:1`: `import React from 'react'`
  - `apps/Frontend/src/Features/Waiter/pages/waiterDashboard.jsx:1`: `import React from 'react'`
- **`console.log`:**
  - `apps/Frontend/src/Features/Admin/hooks/useAdmin.js:15,28,41,54`
  - `apps/Frontend/src/Features/Admin/services/Admin.services.js:8,19,29,39,54`
  - `apps/Frontend/src/Features/Auth/hooks/useAuth.js:15,28,41,57,69,79,88,98`
  - `apps/Frontend/src/Features/Auth/Services/Auth.services.js:8,18,28,50,60,70,80,90`
- **`TODO|FIXME`:** NONE
- **`dangerouslySetInnerHTML`:** NONE
- **`eval(`:** NONE

### 4. `useEffect` data fetching without error or loading handling

- `src/Features/Auth/auth.context.jsx` (`AuthProvider`): calls `getMe()` inside `useEffect`. It sets `loading` (`true` initially, `false` in `finally`), and catches errors by setting `user` to `null`. However, `getMe()` in `Auth.services.js` swallows all errors (returning `null`) instead of rethrowing, and `AuthContext` exposes no `error` state — meaning network/500 errors during session bootstrap are silently treated as unauthenticated.
- No other file in `apps/Frontend/src/` fetches data inside `useEffect`.

### 5. Dead code

- **Files never imported in the active module graph:**
  - `src/Features/Admin/hooks/useAdmin.js`
  - `src/Features/Admin/services/Admin.services.js` (only imported by unused `useAdmin.js`)
  - `src/Features/Admin/config/admin.config.js` (only imported by unused `Admin.services.js`)
  - `src/Features/Admin/pages/settings.jsx` (0 lines)
  - `src/app/navConfig.js` (0 lines)
  - `src/app/routesMap.js` (0 lines)
  - `src/initRoutes/index.js` (0 lines)
  - `src/app/app.routes.jsx` (unreachable right now because `src/App.jsx` imports `./app.routes` instead of `./app/app.routes`)
- **Unused exported functions:** `logout` (`Auth.services.js`), `handleLogout` (`useAuth.js`), `updateStaff` (`Admin.services.js`).
- **Commented-out blocks > 5 lines in `apps/Frontend/src/`:** NONE.

---

## Part 5: Backend contract

### Global backend configuration (`apps/Backend/index.js`, `auth.controller.js`, `reqAuth.middleware.js`)

- **CORS (`apps/Backend/index.js:12-17`):**
  - `origin`: `config.CLIENT_URL` (single configured client origin string)
  - `credentials`: `true`
- **Cookie (`apps/Backend/controller/auth.controller.js:14-18, 181-184, 201, 338-341`):**
  - Cookie name: `token`
  - Options: `{ httpOnly: true, secure: <true when in production mode>, sameSite: "strict" }`, plus `maxAge: 7 * 24 * 60 * 60 * 1000` (7 days) when set.
  - Note: `reqAuth` (`apps/Backend/middleware/reqAuth.middleware.js`) reads `req.cookies?.token` or `Authorization: Bearer <token>` (also checks misspelled `req.headers.authorisation`).
- **User object shape returned by `GET /api/auth/getme` (`sanitizer` in `auth.controller.js:20-31`):**
  ```json
  {
    "id": 1,
    "username": "string",
    "email": "string",
    "mobileNo": "string",
    "role": "ADMIN | SUPERVISOR | MANAGER | CHEF | WAITER",
    "verified": true,
    "createdAt": "ISO-8601 Date"
  }
  ```

---

### `/api/auth/*` (`apps/Backend/routes/auth.routes.js`, `apps/Backend/controller/auth.controller.js`)

> Note: Rate limiter middleware in `auth.routes.js` is currently commented out; all auth endpoints are public except `/getme`.

#### 1. `POST /api/auth/register`
- **Middleware / Roles:** None (public).
- **Body:** `{ username, email, password, mobileNo, role }` (`password` min 6 chars; `role` must be one of `SUPERVISOR`, `MANAGER`, `CHEF`, `WAITER`; `ADMIN` returns `403`).
- **Responses:**
  - `201`: `{ "message": "User registered successfully. Please verify your email with the OTP sent.", "user": <sanitizedUser> }`
  - `400`: `{ "message": "Username, email, mobile no, role and password are required" }` | `{ "message": "Password must be at least 6 characters long" }` | `{ "success": false, "message": "Role must be one of SUPERVISOR, MANAGER, CHEF, or WAITER" }`
  - `403`: `{ "success": false, "message": "U can't register as an Admin" }`
  - `409`: `{ "message": "User already exists" }`
  - `500`: `{ "message": "Internal Server Error" }`

#### 2. `POST /api/auth/login`
- **Middleware / Roles:** None (public).
- **Body:** `{ email, password }`
- **Responses:**
  - `200` (sets `token` cookie): `{ "message": "User logged in successfully", "token": "<jwt>", "user": <sanitizedUser> }`
  - `400`: `{ "message": "Email and password are required" }`
  - `401`: `{ "message": "Invalid email or password" }`
  - `403`: `{ "message": "Email not verified. Please verify your email before logging in." }` | `{ "message": "This account has been disabled or removed." }` | `{ "message": "Account setup is incomplete. Please set your password using your invitation link." }`
  - `500`: `{ "message": "Internal Server Error" }`

#### 3. `POST /api/auth/logout` and `GET /api/auth/logout`
- **Middleware / Roles:** None (public).
- **Body/Params:** None.
- **Responses:**
  - `200` (clears `token` cookie): `{ "message": "User logged out successfully" }`
  - `500`: `{ "message": "Internal Server Error" }`

#### 4. `GET /api/auth/getme`
- **Middleware / Roles:** `reqAuth` (any authenticated, active, non-deleted, non-disabled user with matching `tokenVersion`).
- **Body/Params:** None (reads `token` cookie or `Bearer` header).
- **Responses:**
  - `200`: `{ "message": "User data fetched successfully", "user": <sanitizedUser> }`
  - `401` (from `reqAuth` or controller): `{ "success": false, "message": "Authentication required" | "User account is disabled or no longer exists" | "Session expired or invalidated. Please log in again." | "Invalid or expired token" }` | `{ "message": "Unauthorized: No authenticated user", "user": null }`
  - `404`: `{ "message": "User not found", "user": null }`
  - `500`: `{ "message": "Internal Server Error" }` (or `{ "success": false, "message": "Internal server error" }` from `reqAuth`)

#### 5. `POST /api/auth/verify-email` and `GET /api/auth/verify-email`
- **Middleware / Roles:** None (public).
- **Body or Query:** `{ email, otp }` (reads `req.body?.email || req.query?.email` and `req.body?.otp || req.query?.otp`).
- **Responses:**
  - `200` (sets `token` cookie): `{ "message": "User verified successfully", "token": "<jwt>", "user": <sanitizedUser> }`
  - `400`: `{ "message": "Email and OTP are required" | "Email is already verified. Please login." | "No OTP found. Please request a new verification code." | "OTP has expired. Please request a new verification code." | "Invalid OTP code" }`
  - `404`: `{ "message": "User not found" }`
  - `500`: `{ "message": "Internal Server Error" }`

#### 6. `POST /api/auth/resend-otp`
- **Middleware / Roles:** None (public).
- **Body:** `{ email }`
- **Responses:**
  - `200`: `{ "message": "New OTP sent successfully" }`
  - `400`: `{ "message": "Email is required" | "Email is already verified" }`
  - `404`: `{ "message": "User not found" }`
  - `500`: `{ "message": "Internal Server Error" }`

#### 7. `POST /api/auth/forget-password`
- **Middleware / Roles:** None (public).
- **Body:** `{ email }`
- **Responses:**
  - `200`: `{ "message": "Password Reset Otp has been sent" }`
  - `400`: `{ "message": "Email is not provided" }`
  - `403`: `{ "message": "Email is not verified, Please verify " }`
  - `404`: `{ "message": "User not found" }`
  - `500`: `{ "message": "Internal Server Error" }`

#### 8. `POST /api/auth/reset-password`
- **Middleware / Roles:** None (public).
- **Body:** `{ email, otp, newPassword }` (`newPassword` min 6 chars).
- **Responses:**
  - `200`: `{ "message": "New Password has been Updated successfully" }`
  - `400`: `{ "message": "All credentials required" | "Password must be at least 6 characters long" | "No OTP found. Please request a new verification code." | "OTP has expired. Please request a new verification code." | "Invalid OTP code" }`
  - `404`: `{ "message": "User not found" }`
  - `500`: `{ "message": "Internal Server Error" }`

#### 9. `POST /api/auth/set-password`
- **Middleware / Roles:** None (public, invitation token-based).
- **Body:** `{ token, password }` (`password` min 6 chars).
- **Responses:**
  - `200`: `{ "success": true, "message": "Password set successfully. You can now log in." }`
  - `400`: `{ "success": false, "message": "Token and Password is required" | "Password must be at least 6 characters long" | "Invitation link has expired, Please request new link" | "Invitation is invalid, expired, or already used." }`
  - `404`: `{ "success": false, "message": "Invalid or already used invitation link" }`
  - `409`: `{ "success": false, "message": "Your account has already been activated" }`
  - `500`: `{ "success": false, "message": "Something went wrong while setting your password." }`

---

### `/api/admin/*` staff endpoints (`apps/Backend/routes/Admin.routes.js`, `apps/Backend/controller/admin.controller.js`)

> **WARNING:** In `apps/Backend/routes/Admin.routes.js` (lines 9–33), `reqAuth` and `reqRole("ADMIN")` are **currently commented out** on all staff routes! Thus all staff endpoints below currently run with **no auth middleware** at runtime. (`GET /api/admin/audit-logs` is also commented out in `Admin.routes.js`.)

#### 1. `POST /api/admin/create-staff`
- **Middleware / Roles:** Currently NONE (intended: `reqAuth`, `reqRole("ADMIN")`).
- **Body:** `{ username, email, mobileNo, role }` (`role` in `SUPERVISOR | MANAGER | CHEF | WAITER`; `ADMIN` rejected).
- **Responses:**
  - `201`: `{ "success": true, "message": "Invitation Send Successfully.", "user": <sanitizedUser> }`
  - `400`: `{ "success": false, "message": "Username, email, mobileNo, and role are required" | "Role must be one of SUPERVISOR, MANAGER, CHEF, or WAITER" }`
  - `403`: `{ "success": false, "message": "Cannot invite a user with ADMIN role" }`
  - `409`: `{ "success": false, "message": "Staff with this email already exists" }`
  - `500`: `{ "success": false, "message": "Internal Server Error" }`

#### 2. `POST /api/admin/resend-inviteEmail`
- **Middleware / Roles:** Currently NONE (intended: `reqAuth`, `reqRole("ADMIN")`).
- **Body:** `{ email }`
- **Responses:**
  - `200`: `{ "success": true, "message": "Invitation Send Successfully.", "user": <sanitizedUser> }`
  - `400`: `{ "success": false, "message": "Email is required" | "Staff member has already set their password." }`
  - `404`: `{ "success": false, "message": "User with this Email doesn't exist" }`
  - `409`: `{ "success": false, "message": "Cannot resend invite to a disabled staff member" | "Staff has already accepted the invite" | "Previous Token is still valid" }`
  - `500`: `{ "success": false, "message": "Internal Server Error" }`

#### 3. `GET /api/admin/staff`
- **Middleware / Roles:** Currently NONE (intended: `reqAuth`, `reqRole("ADMIN")`).
- **Params/Query:** None.
- **Responses:**
  - `200`:
    ```json
    {
      "success": true,
      "count": 0,
      "staffList": [
        {
          "id": 1,
          "username": "string",
          "email": "string",
          "mobileNo": "string",
          "role": "SUPERVISOR | MANAGER | CHEF | WAITER",
          "status": "ACTIVE | DISABLED | PENDING",
          "isActive": true,
          "verified": true,
          "createdAt": "ISO-8601 Date"
        }
      ]
    }
    ```
  - `500`: `{ "success": false, "message": "Failed to fetch staff members." }`

#### 4. `PATCH /api/admin/deactivate-staff`
- **Middleware / Roles:** Currently NONE (intended: `reqAuth`, `reqRole("ADMIN")`).
- **Body:** `{ email, id }` (`id` positive integer).
- **Responses:**
  - `200`: `{ "success": true, "message": "User deactivated successfully", "user": <sanitizedUser> }`
  - `400`: `{ "success": false, "message": "Valid email and positive integer id are required" }`
  - `403`: `{ "success": false, "message": "Cannot deactivate an ADMIN account" }`
  - `404`: `{ "success": false, "message": "User deleted or doesn't exist" }`
  - `409`: `{ "success": false, "message": "User is already deactivated" }`
  - `500`: `{ "success": false, "message": "Failed to deactivate staff members." }`

#### 5. `PATCH /api/admin/update-staff` and `PATCH /api/admin/update-staff/:id`
- **Middleware / Roles:** Currently NONE (intended: `reqAuth`, `reqRole("ADMIN")`).
- **Params / Query / Body:** `id` read from `req.params?.id ?? req.body?.id ?? req.query?.id`; editable body fields `{ username, email, mobileNo, role }` (at least one required).
- **Responses:**
  - `200`: `{ "success": true, "message": "Staff member updated successfully", "user": <sanitizedUser> }`
  - `400`: `{ "success": false, "message": "A valid staff ID is required" | "Username must be a non-empty string" | "Email must be a non-empty string" | "Mobile number must be a non-empty string" | "A valid staff role is required" | "Role must be one of SUPERVISOR, MANAGER, CHEF, or WAITER" | "At least one editable field is required" }`
  - `404`: `{ "success": false, "message": "Staff member does not exist" }`
  - `409`: `{ "success": false, "message": "A staff member with this email already exists" }`
  - `500`: `{ "success": false, "message": "Failed to update staff member" }`

#### 6. `DELETE /api/admin/delete-staff`
- **Middleware / Roles:** Currently NONE (intended: `reqAuth`, `reqRole("ADMIN")`).
- **Body:** `{ email, id }` (`id` positive integer).
- **Responses:**
  - `200`: `{ "success": true, "message": "User has been successfully deleted", "user": <sanitizedUser> }`
  - `400`: `{ "success": false, "message": "Valid email and positive integer id are required to delete the staff" }`
  - `403`: `{ "success": false, "message": "Cannot delete an ADMIN account" }`
  - `404`: `{ "success": false, "message": "User With such credentials doesn't exist" }`
  - `409`: `{ "success": false, "message": "User already has been deleted" }`
  - `500`: `{ "success": false, "message": "Failed to Delete staff member." }`

---

### `/api/admin/tables*` & `GET /t/:qrtoken` (`apps/Backend/routes/table.routes.js`, `apps/Backend/controller/table.controller.js`)

Table object shape (`tableSanitizer`):
```json
{
  "id": "string",
  "number": 1,
  "capacity": 4,
  "status": "AVAILABLE | OCCUPIED | RESERVED | OUT_OF_SERVICE",
  "isActive": true,
  "createdAt": "ISO-8601 Date",
  "updatedAt": "ISO-8601 Date"
}
```

#### 1. `POST /api/admin/tables`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN")`
- **Body:** `{ number, capacity }` (both positive integers).
- **Responses:**
  - `201`: `{ "success": true, "message": "Table Created Successfully", "table": <tableSanitizer> }`
  - `400`: `{ "success": false, "message": "Valid positive integer table number and capacity are required" }`
  - `409`: `{ "success": false, "message": "Table Already Exist" }`
  - `500`: `{ "success": false, "message": "Failed in Creating a Table" }`

#### 2. `GET /api/admin/tables`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN", "MANAGER", "WAITER")`
- **Responses:**
  - `200`: `{ "success": true, "message": "Listed All Tables", "tables": [<tableSanitizer>, ...] }`
  - `500`: `{ "success": false, "message": "Failed in Listing all table status" }`

#### 3. `PATCH /api/admin/tables/:id`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN", "MANAGER")`
- **Params / Body:** `:id` (non-empty string), body `{ capacity, status, isActive }` (at least one required; `status` in `["AVAILABLE", "OCCUPIED", "RESERVED", "OUT_OF_SERVICE"]`, `isActive` boolean).
- **Responses:**
  - `200`: `{ "success": true, "message": "Table Updated Successfully", "table": <tableSanitizer> }`
  - `400`: `{ "success": false, "message": "A valid table ID is required" | "Capacity must be a positive integer" | "Not a valid status" | "isActive must be a True or False" | "At least one field is required to make update" }`
  - `404`: `{ "success": false, "message": "Table does not exist" }`
  - `500`: `{ "success": false, "message": "Failed in updating table" }`

#### 4. `DELETE /api/admin/tables/:id`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN")`
- **Params:** `:id`
- **Responses:**
  - `200`: `{ "success": true, "message": "Table is Deactivated(OUT OF SEVRICE)", "table": <tableSanitizer> }`
  - `400`: `{ "success": false, "message": "Invalid table ID" }`
  - `404`: `{ "success": false, "message": "Table Doesn't Exist" }`
  - `409`: `{ "success": false, "message": "Table already deactivated" }`
  - `500`: `{ "success": false, "message": "Failed in deactivating table" }`

#### 5. `GET /api/admin/tables/:id/qr`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN")`
- **Params:** `:id`
- **QR payload format:** **Raw binary PNG buffer** (NOT base64, NOT data URL, NOT JSON).
  - `200`: Sends raw PNG `Buffer` generated by `QRCode.toBuffer(`${config.PUBLIC_APP_URL}/t/${qrToken}`, { type: 'png', width: 512, margin: 2, errorCorrectionLevel: 'M' })` with headers:
    - `Content-Type: image/png`
    - `Content-Disposition: inline; filename="table-<number>-qr.png"`
    - `Cache-Control: no-store`
  - Error JSON responses:
    - `400`: `{ "success": false, "message": "Invalid table ID" }`
    - `404`: `{ "success": false, "message": "Table does not exist" }`
    - `409`: `{ "success": false, "message": "Table Has been deactivated" }`
    - `500`: `{ "success": false, "message": "Failed in getting QR table" }`

#### 6. `POST /api/admin/tables/:id/qr/rotate`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN")`
- **Params:** `:id`
- **Responses:**
  - `200`: `{ "success": true, "message": "Assigned New Qr token to table", "table": <tableSanitizer> }`
  - `400`: `{ "success": false, "message": "Invalid table ID" }`
  - `404`: `{ "success": false, "message": "Table Doesnt Exist" }`
  - `409`: `{ "success": false, "message": "Table is Out of Service or not active" }`
  - `500`: `{ "success": false, "message": "Failure in assigning a new QR token to table" }`

#### 7. `GET /t/:qrtoken`
- **Middleware / Roles:** None (public customer endpoint).
- **Params:** `:qrtoken` (22-character string).
- **Responses:**
  - `200`:
    ```json
    {
      "success": true,
      "message": "Table for Service found",
      "table": {
        "number": 1,
        "capacity": 4,
        "status": "AVAILABLE | OCCUPIED | RESERVED"
      },
      "menu": [
        {
          "id": 1,
          "name": "string",
          "description": "string",
          "price": 100,
          "image": "string",
          "category": null,
          "isVeg": "VEG | NONVEG",
          "isAvailable": true
        }
      ]
    }
    ```
    *(Note: `category` is currently always `null` here because `include: { category: ... }` is commented out in `table.controller.js:462-474`.)*
  - `404`: `{ "success": false, "message": "Invalid QR" }`
  - `500`: `{ "success": false, "message": "Internal server error" }`

---

### `/api/menu/*` (`apps/Backend/routes/Menu.routes.js`, `apps/Backend/controller/menu.controller.js`)

> Note: There is currently **no `GET /api/menu/*` endpoint** in `Menu.routes.js` / `menu.controller.js`.

Menu item object shape (`menuItemSanitizer`):
```json
{
  "id": 1,
  "name": "string",
  "description": "string",
  "price": 100,
  "image": "string",
  "category": { "id": 1, "name": "string" },
  "isVeg": "VEG | NONVEG",
  "isDeleted": false,
  "isAvailable": true
}
```

#### 1. `POST /api/menu/createItem`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN", "MANAGER")`
- **Body:** `{ name, description, price, image, categoryId, isVeg }` (`price` non-negative integer, `categoryId` positive integer, `isVeg` `"VEG"` or `"NONVEG"`).
- **Responses:**
  - `201`: `{ "success": true, "message": "Menu item created successfully", "menuItem": <menuItemSanitizer> }`
  - `400`: `{ "success": false, "message": "Valid name, description, price, image, categoryId, and isVeg are required" }`
  - `404`: `{ "success": false, "message": "Selected category does not exist" }`
  - `409`: `{ "success": false, "message": "A menu item with this name already exists" }`
  - `500`: `{ "success": false, "message": "Internal server error" }`

#### 2. `POST /api/menu/deleteItem/:id`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN", "MANAGER")` *(Note: HTTP `POST`, not `DELETE`)*
- **Params:** `:id` (positive integer).
- **Responses:**
  - `200`: `{ "success": true, "message": "Menu item deleted successfully", "menuItem": <menuItemSanitizer> }`
  - `400`: `{ "success": false, "message": "A valid menu item ID is required" }`
  - `404`: `{ "success": false, "message": "Menu item does not exist" }`
  - `409`: `{ "success": false, "message": "Menu item is already deleted" }`
  - `500`: `{ "success": false, "message": "Internal server error" }`

#### 3. `PUT /api/menu/editItem/:id`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN", "MANAGER")`
- **Params / Body:** `:id` (positive integer); body `{ price, description, image }` (at least one required).
- **Responses:**
  - `200`: `{ "success": true, "message": "Menu item updated successfully", "menuItem": <menuItemSanitizer> }`
  - `400`: `{ "success": false, "message": "A valid menu item ID is required" | "Price must be a non-negative integer" | "Description must be a non-empty string" | "Image must be a non-empty string" | "At least one editable field is required" }`
  - `404`: `{ "success": false, "message": "Menu item does not exist" }`
  - `500`: `{ "success": false, "message": "Internal server error" }`

#### 4. `PATCH /api/menu/toggleIsAvail/:id`
- **Middleware / Roles:** `reqAuth`, `reqRole("ADMIN", "MANAGER", "CHEF")`
- **Params:** `:id` (positive integer).
- **Responses:**
  - `200`: `{ "success": true, "message": "Menu item is now available" | "Menu item is now unavailable", "menuItem": <menuItemSanitizer> }`
  - `400`: `{ "success": false, "message": "A valid menu item ID is required" }`
  - `404`: `{ "success": false, "message": "Menu item does not exist" }`
  - `500`: `{ "success": false, "message": "Internal server error" }`

*(Auth/role middleware `401`/`403` responses apply to all protected `/api/admin/tables*` and `/api/menu/*` routes as documented under `reqAuth`/`reqRole`.)*

---

## Part 6: Target structure mapping

| Current path (`apps/Frontend/...`) | Target path (`apps/Frontend/...`) | Action | Notes |
|---|---|---|---|
| `package.json`, `vite.config.js`, `eslint.config.js`, `index.html`, `.gitignore`, `README.md` | Same paths | keep | Root config files; install `@tanstack/react-query` if using TanStack Query as planned |
| `src/main.jsx`, `src/App.jsx`, `src/index.css` | Same paths | keep / rewrite (`App.jsx`) | Fix `./app.routes` -> `./app/app.routes.jsx` and wrap with `QueryClientProvider` |
| `src/app/app.routes.jsx` | `src/app/app.routes.jsx` | rewrite | Update all `Features/` import paths to `features/`, `pages/`, and fix `/change-Password` vs `/reset-password` |
| `src/app/routesMap.js` | `src/app/routesMap.js` | rewrite | Populate from `src/Features/routesMap.js` |
| `src/Features/routesMap.js` | `src/app/routesMap.js` | move / merge & delete old | Currently holds `roleRedirect` map; empty `src/app/routesMap.js` already exists |
| `src/app/navConfig.js` | `src/app/navConfig.js` | rewrite | Currently 0 lines; populate role-based sidebar nav items |
| `src/Features/Auth/config/config.js` | `src/lib/axios.js` | rewrite | Consolidate `apiAuth` and `apiAdmin` into single env-based axios instance with `withCredentials: true` and 401 interceptor |
| `src/Features/Admin/config/admin.config.js` | `src/lib/axios.js` | delete / merge | Replaced by unified `src/lib/axios.js` |
| `src/Features/Auth/auth.context.jsx` | `src/features/auth/context/auth.context.jsx` | move | Rename `Features/Auth` -> `features/auth`, update import paths |
| `src/Features/Auth/hooks/useAuth.js` | `src/features/auth/hooks/useAuth.js` | move | Remove `console.log`, align with `auth.api.js` |
| `src/Features/Auth/Services/Auth.services.js` | `src/features/auth/services/auth.api.js` | move + rename + rewrite | Lowercase `services/`, rename file, use `src/lib/axios.js` |
| `src/Features/Auth/components/Protected.jsx` | `src/features/auth/components/Protected.jsx` | move | Replace inline `Loading ....` with shared loader/skeleton if desired |
| `src/Features/Auth/pages/login.jsx` | `src/features/auth/pages/Login.jsx` | move + rename | PascalCase filename; extract shared form/card/alert UI |
| `src/Features/Auth/pages/register.jsx` | `src/features/auth/pages/Register.jsx` | move + rename | PascalCase filename; note backend rejects `ADMIN` self-registration (consider removing `ADMIN` option from public dropdown) |
| `src/Features/Auth/pages/forgetpassword.jsx` | `src/features/auth/pages/ForgotPassword.jsx` | move + rename + rewrite | Fix `navigate("/reset-password")` mismatch with route table |
| `src/Features/Auth/pages/newPdOtp.jsx` | `src/features/auth/pages/ResetPassword.jsx` | move + rename | Deduplicate OTP input logic with `VerifyEmail` |
| `src/Features/Auth/pages/verifyEmail.jsx` | `src/features/auth/pages/VerifyEmail.jsx` | move + rename | Deduplicate OTP input logic |
| `src/Features/Auth/pages/setPassword.jsx` | `src/features/auth/pages/SetPassword.jsx` | move + rename | Fix typos (`"St Password"`, `"New Passwrd"`, `"Conifrm Password"`, `htmlFor="email"`) |
| `src/Features/Auth/pages/unauthorized.jsx` | `src/features/auth/pages/Unauthorized.jsx` | move + rename | PascalCase filename |
| `src/Features/Admin/pages/adminDashboard.jsx` | `src/features/admin/pages/AdminDashboard.jsx` | move + rename + rewrite | Use `shared/layout/DashboardLayout`; remove fixed `w-[1410px]` / `h-[900px]` sizing |
| `src/Features/Admin/pages/settings.jsx` | `src/features/admin/pages/Settings.jsx` | move + rename | Currently 0 lines |
| `src/Features/Admin/components/AdminSidebar.jsx` | `src/shared/layout/Sidebar.jsx` | rewrite / move | Generalize for all role dashboards via `navConfig.js` |
| `src/Features/Admin/components/Navbar.jsx` | `src/shared/layout/Topbar.jsx` | rewrite / move | Generalize into shared `Topbar` |
| `src/Features/Admin/components/MainSection.jsx` | `src/shared/layout/DashboardLayout.jsx` | rewrite / delete | Replace hardcoded `MainSection` placeholder with `DashboardLayout` (`<Outlet />` / children) |
| `src/Features/Admin/services/Admin.services.js` | `src/features/admin/services/staff.api.js` | move + rename + rewrite | Fix `deleteStaff` body (`{ data: ... }`), fix `updateStaff` (`payload` wrapping), use `src/lib/axios.js` |
| `src/Features/Admin/hooks/useAdmin.js` | `src/features/admin/hooks/useStaff.js` | rewrite | Fix `return (...)` comma-operator bug, fix double `.data` reads, migrate to TanStack Query |
| `src/Features/Dashboard/components/home.jsx` | `src/pages/Home.jsx` | move + rename | Moves out of `Features/Dashboard` |
| `src/Features/Manager/pages/dashboard.jsx` | `src/features/manager/pages/ManagerDashboard.jsx` | move + rename | Lowercase `features/manager` |
| `src/Features/Supervisor/pages/supervisorDashboard.jsx` | `src/features/supervisor/pages/SupervisorDashboard.jsx` | move + rename | Remove unused `import React` |
| `src/Features/Chef/pages/chefDashboard.jsx` | `src/features/chef/pages/ChefDashboard.jsx` | move + rename | Remove unused `import React` |
| `src/Features/Waiter/pages/waiterDashboard.jsx` | `src/features/waiter/pages/WaiterDashboard.jsx` | move + rename | Remove unused `import React` |

### Unmapped files
- `apps/Frontend/src/initRoutes/index.js` (0 lines, unused placeholder — candidate for `delete`)
- `apps/Frontend/public/` (empty directory — `index.html` references `/favicon.svg` which does not exist in `public/`)
- `apps/Frontend/.turbo/turbo-build.log` (Turborepo build cache artifact, not source code)

---

## Part 7: Summary

### Top 10 problems ranked by severity

1. **Production build fails (`src/App.jsx:2`):** `App.jsx` imports `./app.routes`, but the file is at `src/app/app.routes.jsx`. `vite build` immediately aborts with `UNRESOLVED_IMPORT`.
2. **`useAdmin` hook return bug (`src/Features/Admin/hooks/useAdmin.js:61`):** Uses `return (user, setUser, ..., handleListAllStuff)` with parentheses instead of `{ ... }`. In JS, the comma operator discards all values except the last function (`handleListAllStuff`), making destructuring fail at runtime.
3. **Backend admin staff routes lack auth middleware (`apps/Backend/routes/Admin.routes.js:9-33`):** `reqAuth` and `reqRole("ADMIN")` are commented out on all `/api/admin/*` staff endpoints, leaving staff creation/listing/deletion/deactivation/updating completely unauthenticated on the server.
4. **Broken `Admin.services.js` & `useAdmin.js` API integration:**
   - `useAdmin.js` accesses `response.data` when `Admin.services.js` already unwrapped `response.data` (returning `undefined`).
   - `deleteStaff` calls `apiAdmin.delete("/delete-staff", { email, id })` instead of `{ data: { email, id } }`, so Axios omits the request body.
   - `updateStaff` sends `{ payload }` instead of flat fields (`{ id, username, ... }`), which the backend controller does not unwrap.
5. **Broken Forgot-Password -> Reset-Password navigation (`forgetpassword.jsx:29` vs `app.routes.jsx:37`):** `Forgetpassword` navigates to `"/reset-password"`, while the router defines `"/change-Password"` (mixed case, unmatched).
6. **Hardcoded `http://localhost:8080` API URLs & split Axios instances:** `apiAuth` and `apiAdmin` both hardcode `localhost:8080`, have no 401 interceptor, and cannot be configured per environment.
7. **ESLint fails with 5 errors (`bun run lint` exits 1):** 4 unused `import React from 'react'` imports (`MainSection.jsx`, `chefDashboard.jsx`, `supervisorDashboard.jsx`, `waiterDashboard.jsx`) and 1 unused `key` variable in `Admin.services.js:49`.
8. **Silent failure on session bootstrap (`Auth.services.js:33-43`, `auth.context.jsx`):** `getMe()` catches all errors (including 500s / network outages) and returns `null`, so `AuthProvider` cannot distinguish a logged-out user from a downed backend.
9. **Non-responsive hardcoded pixel layout in Admin dashboard:** `AdminSidebar.jsx` (`h-[900px] w-[260px]`), `Navbar.jsx` (`w-[1410px] h-[60px]`), and `MainSection.jsx` (`w-[1410px] h-[825px]`) hardcode fixed pixel widths/heights inside an `overflow-hidden` container.
10. **Duplicated Auth UI & OTP logic + form UX defects:** All 6 Auth pages duplicate card/form/button/banner markup; `VerifyEmail` and `NewPdOtp` duplicate ~90 lines of OTP input/timer/paste logic; `Register` includes `ADMIN` in the role `<select>` even though backend returns `403`; `SetPassword` has `htmlFor="email"` on password labels and button text typo `"St Password"`.

### Migration hazards & unusual codebase traits

- **Directory & filename casing inconsistency:** Current folders mix PascalCase (`Features/`, `Auth/Services/`) and lowercase (`app/`, `Admin/services/`, `Admin/config/`, `Auth/config/`). File names mix `camelCase` (`adminDashboard.jsx`, `verifyEmail.jsx`, `setPassword.jsx`), `lowercase` (`login.jsx`, `forgetpassword.jsx`, `dashboard.jsx`), and `PascalCase` (`Protected.jsx`, `AdminSidebar.jsx`). Moving from Windows (case-insensitive NTFS) to Linux/CI (case-sensitive) will break any import whose casing doesn't match the target path (`Features` -> `features`, `Services` -> `services`).
- **Duplicate/empty route scaffold files already exist:** `src/app/app.routes.jsx` exists alongside empty `src/app/routesMap.js`, `src/app/navConfig.js`, and `src/initRoutes/index.js`, while the active `routesMap.js` lives in `src/Features/routesMap.js`. Cleaning up these half-started target files first avoids import confusion.
- **Role-check field mismatch potential & missing `GET /api/menu`:** `Protected.jsx` checks `user.role || user.roles`, and backend `GET /api/auth/getme` returns `user.role` (singular uppercase string). Also, `Menu.routes.js` has create/edit/delete/toggle endpoints (using `POST /deleteItem/:id` rather than `DELETE`), and no `GET /api/menu` list endpoint exists yet for staff dashboards.
- **No circular imports detected:** The current `src/` import graph is a clean DAG with zero cycles.
- **React 19 + React Router v8 + Tailwind v4:** `apps/Frontend/package.json` uses `react@^19.2.8`, `react-router@^8.4.0` (note imports are from `"react-router"`, not `"react-router-dom"`), and `@tailwindcss/vite@^4.3.3`.

### Assumptions & unverified items

- **Static + CLI build/lint verification only:** Only `bun run lint` and `bun run build` were executed; `vite dev` and live end-to-end HTTP requests against `apps/Backend` (and PostgreSQL/Prisma) were **not** executed in this read-only audit.
- **Root `packages/*` workspace:** Root `package.json` lists `"packages/*"`; contents outside `apps/Frontend` and `apps/Backend` were not audited.
- **External Font Awesome CDN:** `index.html` loads Font Awesome 7.3.1 from `cdnjs.cloudflare.com`; offline/CDN availability was not tested.
