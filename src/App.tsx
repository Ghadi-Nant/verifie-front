import { Outlet } from "react-router"
import { AuthProvider } from "./context/AuthContext"

const App = () => {
  return (
    <div>
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    </div>
  )
}

export default App