import ClientTable from "../components/ClientTable";
import { CaretLeftFill, CaretRightFill } from "react-bootstrap-icons";
import ClientSearchBar from "../components/ClientSearchBar";
import AddClientForm from "../components/AddClientForm";
import { useClient } from "../contexts/ClientContext";

export default function ClientsPage() {

    const { setShowForm, updateSearchParams, page, maxPages, showForm } = useClient();

    return (
        <div className="p-5">
            <div className="d-flex  justify-content-between gap-5 align-items-center mb-3">
                <h1 className=" flex-shrink-0">Elenco Clienti</h1>
                <ClientSearchBar />
                <button className=" btn btn-info flex-shrink-0" onClick={() => setShowForm(true)}>Aggiungi dati cliente</button>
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
                showForm &&
                <AddClientForm />
            }

        </div>
    )
}