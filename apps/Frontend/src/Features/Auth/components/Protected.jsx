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
