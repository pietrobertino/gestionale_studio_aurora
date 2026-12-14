import { Link, useLocation } from "react-router-dom"
import { useClient } from "../contexts/ClientContext";
import ClientSearchBar from "./ClientSearchBar";

export default function AppSidebar() {

    const { setModifyClient, setShowForm, updateSearchParams, archived } = useClient();

    const location = useLocation();

    return (
        <aside className=" p-5 bg-info-subtle h-100">
            <div className=" d-flex flex-column align-items-start gap-3">
                <Link className=" text-decoration-none text-black" to={`/`}>Dashboard</Link>
                <Link className=" text-decoration-none text-black" to={`/clients`}>Clienti</Link>
                <Link className=" text-decoration-none text-black" to={`/appointments`}>Appuntamenti</Link>
            </div>
            <hr className=" my-4" />
            <div className=" d-flex flex-column align-items-start gap-3">
                {
                    location.pathname === '/clients' &&
                    <>
                        <h5>Pagina clienti</h5>
                        <button className=" border-0 p-0 bg-info-subtle text-decoration-none text-black" onClick={() => { updateSearchParams('archived', false, false); setModifyClient(false); setShowForm(true) }}>Aggiungi dati cliente</button>
                        <button className=" border-0 p-0 bg-info-subtle text-decoration-none text-black" onClick={() => updateSearchParams('archived', !archived, false)}>{!archived ? 'Visualizza clienti archiviati' : 'Torna alla pagina clienti'}</button>
                        <div>
                            <span className=" text-black">Ricerca clienti:</span>
                            <ClientSearchBar />
                        </div>
                    </>
                }
            </div>
        </aside>
    )
}   