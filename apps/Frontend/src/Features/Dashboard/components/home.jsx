import { Navigate } from "react-router"
import roleRedirect from "../../../app/routesMap"
import useAuth from "../../../features/Auth/hooks/useAuth"

const Home = () => {
    const { user } = useAuth()

    return <Navigate to={roleRedirect[user?.role] ?? "/login"} replace/>
}

export default Home
