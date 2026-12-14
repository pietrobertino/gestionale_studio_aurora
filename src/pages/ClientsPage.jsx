import ClientTable from "../components/ClientTable";
import { CaretLeftFill, CaretRightFill } from "react-bootstrap-icons";
import ClientSearchBar from "../components/ClientSearchBar";
import AddClientForm from "../components/AddClientForm";
import { useClient } from "../contexts/ClientContext";

export default function ClientsPage() {

    const { setShowForm, updateSearchParams, page, maxPages, showForm, archived, setModifyClient } = useClient();

    return (
        <div className="p-5">
            <div className="d-flex  justify-content-between gap-5 align-items-center mb-3">
                <h1 className=" flex-shrink-0">{!archived ? 'Elenco Clienti' : 'Clienti archiviati'}</h1>
                <ClientSearchBar />
                {!archived &&
                    <button className=" btn btn-info flex-shrink-0" onClick={() => { setModifyClient(false); setShowForm(true) }}>Aggiungi dati cliente</button>
                }
                <button className=" btn btn-primary flex-shrink-0" onClick={() => updateSearchParams('archived', !archived, false)}>{!archived ? 'Visualizza clienti archiviati' : 'Torna alla pagina clienti'}</button>
            </div>
            <ClientTable />
            <div className=" pt-3">
                <button className="btn" onClick={() => updateSearchParams('page', page - 1, 1)} disabled={page === 1}><CaretLeftFill /></button>
                <span className=" p-2">
                    {page}
                </span>
                <button className="btn" onClick={() => updateSearchParams('page', page + 1, 1)} disabled={page === maxPages}><CaretRightFill /></button>
            </div>
            {
                (showForm && !archived) &&
                <AddClientForm />
            }

        </div>
    )
}