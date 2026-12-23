import { RouterProvider } from "react-router"
import { router } from './app/app.routes.jsx'
import { AuthProvider } from "./Features/Auth/auth.context"
import { QueryClientProvider } from "@tanstack/react-query"
import { queryClient } from "./lib/queryClinet.js"
import { ThemeProvider } from "./app/ThemeContext.jsx"


const App = () => {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App
