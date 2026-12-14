import { createContext, useContext, useState } from "react";
import { useSearchParams } from "react-router-dom";

const ClientContext = createContext();

export function ClientContextProvider({ children }) {


    //parametri url
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Number(searchParams.get('page')) || 1;
    const search = searchParams.get('search') || '';

    //numero massimo di pagine dei risultati
    const [maxPages, setMaxPages] = useState(1);
    //variabile per mostrare il form di aggiunta o modifica dei clienti
    const [showForm, setShowForm] = useState(false);
    //variabile per salvare i dati del cliente da modificare in caso di modifica cliente
    const [clientData, setClientData] = useState({});
    //variabile da passare al form per sapere se stiamo modificando un cliente oppure no
    const [modifyClient, setModifyClient] = useState(false);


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
        <ClientContext.Provider value={{ page, search, maxPages, setMaxPages, showForm, setShowForm, clientData, setClientData, updateSearchParams, modifyClient, setModifyClient }}>
            {children}
        </ClientContext.Provider>
    )
}

export function useClient() {
    return useContext(ClientContext);
}