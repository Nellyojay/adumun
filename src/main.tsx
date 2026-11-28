import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './app/css/startupProfile.css'
import App from './app/App'
import { WebDataProvider } from './app/contexts/webData'
import { AuthProvider } from './app/contexts/authContext'
import { UserDataProvider } from './app/contexts/userDataContext'
import { StartupProvider } from './app/contexts/StartupProfileContext'
import { MentorshipDataProvider } from './app/contexts/mentorshipContext'

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
    }).catch((error: unknown) => {
      console.error('Service worker registration failed:', error)
    })
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WebDataProvider>
      <AuthProvider>
        <UserDataProvider>
          <StartupProvider>
            <MentorshipDataProvider>
              <App />
            </MentorshipDataProvider>
          </StartupProvider>
        </UserDataProvider>
      </AuthProvider>
    </WebDataProvider>
  </StrictMode>
)
