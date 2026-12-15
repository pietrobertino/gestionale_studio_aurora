import { createContext, useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { indexClients } from "../services/clientService";
import { countClientPages } from "../services/clientService";


const ClientContext = createContext();

export function ClientContextProvider({ children }) {


    //parametri url
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Number(searchParams.get('page')) || 1;
    const search = searchParams.get('search') || '';
    const archived = searchParams.get('archived') === 'true';

    //numero massimo di pagine dei risultati
    const [maxPages, setMaxPages] = useState(1);
    //array dei clienti 
    const [clients, setClients] = useState([]);
    //variabile per il loading dei clienti
    const [clientsLoading, setClientsLoading] = useState(true);
    //variabile per mostrare il form di aggiunta o modifica dei clienti
    const [showForm, setShowForm] = useState(false);
    //variabile per salvare i dati del cliente da modificare in caso di modifica cliente
    const [clientData, setClientData] = useState({});
    //variabile da passare al form per sapere se stiamo modificando un cliente oppure no
    const [modifyingClient, setModifyingClient] = useState(false);


    //funzione per aggiornare i parametri dell'url
    function updateSearchParams(updates) {
        setSearchParams(prev => {
            const nextParams = new URLSearchParams(prev);

            Object.entries(updates).forEach(([key, { value, defaultValue }]) => {
                if (!value || value === defaultValue) {
                    nextParams.delete(key);
                } else {
                    nextParams.set(key, value);
                }
            });

            return nextParams;
        });
    }

    function toggleArchived() {
        updateSearchParams({
            page: { value: 1, defaultValue: 1 },
            archived: { value: !archived, defaultValue: false }
        });
    }


    //funzione per ricalcolare i clienti e le pagine
    async function loadClients() {
        setClientsLoading(true);
        try {
            const clientList = await indexClients(archived, page, search);
            const pages = await countClientPages(archived);

            setClients(clientList);
            setMaxPages(pages);
        }
        catch (err) {
            console.log('Errore nell\'estrazione dei clienti:', err)
        }
        finally {
            setClientsLoading(false)
        }
    }



    return (
        <ClientContext.Provider value={{ page, search, archived, clients, maxPages, showForm, setShowForm, clientData, setClientData, updateSearchParams, modifyingClient, setModifyingClient, loadClients, clientsLoading, toggleArchived }}>
            {children}
        </ClientContext.Provider>
    )
}

export function useClient() {
    return useContext(ClientContext);
}