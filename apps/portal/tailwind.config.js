/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "../../packages/ui/src/**/*.{js,ts,jsx,tsx}"
    ],
    theme: {
        fontFamily: {
            serif: ['Lora', 'serif'],
            sans: ['Inter', 'sans-serif'],
        },
        extend: {
            colors: {
                background: '#ffffff',
                foreground: '#0f172a',
                primary: {
                    DEFAULT: '#0f172a',
                    foreground: '#ffffff',
                },
                muted: {
                    DEFAULT: '#f1f5f9',
                    foreground: '#64748b',
                },
                border: '#e2e8f0',
            },
            borderRadius: {
                lg: `var(--radius)`,
                md: `calc(var(--radius) - 2px)`,
                sm: "calc(var(--radius) - 4px)",
            },
        },
    },
    plugins: [],
}
