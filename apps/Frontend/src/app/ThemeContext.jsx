import { useEffect, useState } from "react"
import { ThemeContext } from "./themeContext"

const STORAGE_KEY = "smhs-theme"

const getInitialTheme = () => {
    if (typeof window === "undefined") return "light"
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === "light" || saved === "dark") return saved
    return "light"
}

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(getInitialTheme)

    useEffect(() => {
        const root = document.documentElement
        const isDark = theme === "dark"
        root.classList.toggle("dark", isDark)
        root.dataset.theme = theme
        window.localStorage.setItem(STORAGE_KEY, theme)
    }, [theme])

    const toggleTheme = () => {
        setTheme((prev) => (prev === "dark" ? "light" : "dark"))
    }

    return (
        <ThemeContext.Provider
            value={{
                theme,
                isDark: theme === "dark",
                setTheme,
                toggleTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    )
}
