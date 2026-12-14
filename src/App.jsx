import { BrowserRouter, Routes, Route } from "react-router-dom"
import DashboardPage from "./pages/DashboardPage"
import ClientsPage from "./pages/ClientsPage"
import ClientDetailPage from "./pages/ClientDetailPage"
import AppointmentsPage from "./pages/AppointmentsPage"
import DefaultLayout from "./layouts/DefaultLayout"
import { ClientContextProvider } from "./contexts/ClientContext"

function App() {

  return (

    <BrowserRouter>
      <ClientContextProvider>
        <Routes>
          <Route element={<DefaultLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/clients/:clientId" element={<ClientDetailPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
          </Route>
        </Routes>
      </ClientContextProvider>
    </BrowserRouter>

  )
}

export default App
