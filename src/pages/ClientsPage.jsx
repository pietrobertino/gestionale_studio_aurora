import ClientTable from "../components/ClientTable";
import { useState } from "react";
import { CaretLeftFill, CaretRightFill } from "react-bootstrap-icons";
import { useSearchParams } from "react-router-dom";
import ClientSearchBar from "../components/ClientSearchBar";
import AddClientForm from "../components/AddClientForm";

export default function ClientsPage() {

    //parametri url
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Number(searchParams.get('page')) || 1;
    const search = searchParams.get('search') || '';

    //numero massimo di pagine dei risultati
    const [maxPages, setMaxPages] = useState(1);
    //variabile per mostrare il form di aggiunta dei clienti
    const [showForm, setShowForm] = useState(false);


    //funzione per aggiornare i parametri dell'url
    function updateSearchParams(key, value, defaultValue) {
        setSearchParams(prev => {
            if (!value || value === defaultValue) {
                prev.delete(key);
            } else {
                prev.set(key, value);
            }
            return prev;
        })
    }

    return (
        <div className="p-5">
            <div className="d-flex  justify-content-between gap-5 align-items-center mb-3">
                <h1 className=" flex-shrink-0">Elenco Clienti</h1>
                <ClientSearchBar updateSearchParams={updateSearchParams} />
                <button className=" btn btn-info flex-shrink-0" onClick={() => setShowForm(true)}>Aggiungi dati cliente</button>
            </div>
            <ClientTable page={page - 1} setMaxPages={setMaxPages} search={search} />
            <div className=" pt-3">
                <button className="btn" onClick={() => updateSearchParams('page', page - 1, 1)} disabled={page === 1}><CaretLeftFill /></button>
                <span className=" p-2">
                    {page}
                </span>
                <button className="btn" onClick={() => updateSearchParams('page', page + 1, 1)} disabled={page === maxPages}><CaretRightFill /></button>
            </div>
            {
                showForm &&
                <AddClientForm closeForm={() => setShowForm(false)} />
            }
        </div>
    )
}