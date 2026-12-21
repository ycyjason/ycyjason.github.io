import { flushSync } from 'react-dom'
import { useTheme } from '../../lib/theme'
import { transitionTheme } from '../../lib/themeTransition'

export default function ThemeToggle() {
  const [theme, toggle] = useTheme()

  return (
    <button
      className="tbtn"
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        transitionTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, () => flushSync(toggle))
      }}
      aria-label="Dark mode"
      aria-pressed={theme === 'dark'}
      title="Toggle theme"
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  )
}
