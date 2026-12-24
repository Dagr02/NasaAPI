import { createContext, useContext } from "react";

export type Theme = "light" | "dark"

interface ThemeContextTypes {
    theme: Theme
    toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextTypes | undefined>(undefined)

export const useTheme = () => {
    const context = useContext(ThemeContext)
    if(context === undefined){
        throw new Error("useTheme must be used within a ThemeProvider")
    }
    return context
}
