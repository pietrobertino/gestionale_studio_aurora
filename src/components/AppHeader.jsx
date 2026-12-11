import { NavLink } from "react-router-dom";

export default function AppHeader() {
    return (
        <nav className=" p-3 d-flex justify-content-center gap-3 bg-info">
            <NavLink to={`/`}>Dashboard</NavLink>
            <NavLink to={`/clients`}>Clienti</NavLink>
            <NavLink to={`/appointments`}>Appuntamenti</NavLink>
        </nav>
    )
}