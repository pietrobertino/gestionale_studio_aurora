import { createContext, useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

const ClientContext = createContext();

export function ClientContextProvider({ children }) {


    //parametri url
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Number(searchParams.get('page')) || 1;
    const search = searchParams.get('search') || '';
    const archived = searchParams.get('archived') === 'true';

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


    //quando cambio i risulati dagli archiviati ai non archiviati resetto la pagina ad 1
    useEffect(() => {
        updateSearchParams('page', 1, 1)
    }, [archived])

    //funzione per fare il select dei clienti sulla base della ricerca, della pagina e se clienti archiviati o no

    const [clients, setClients] = useState([]);

    const selectQuery = supabase
        .from('clients')
        .select('*')
        .or(`name.ilike.%${search}%, surname.ilike.%${search}%, email_address.ilike.%${search}%`)
        .order('created_at', { ascending: false })

    //chiamata api al backend per ottenere la lista di tutti i clienti
    async function getClients() {

        //conto il numero di clienti totale per calcolare il numero di pagine da mostrare
        const { count, error1 } = await (
            !archived ?
                supabase.from('clients').select('*', { count: 'exact' }).is('archived_at', null)
                :
                supabase.from('clients').select('*', { count: 'exact' }).not('archived_at', 'is', null)
        )
        if (error1) {
            console.error('Errore nell\'estrazione dei dati:', error1)
            return
        }
        setMaxPages(count === 0 ? 1 : Math.ceil(count / 15));

        //calcolo il range dei risulati da mostrare 
        const rangeStart = (page - 1) * 15 //alla prima pagina il range partirà semplicemente da zero

        const { data, error2 } = await (
            //decido che risultati mostrare in base a se stiamo cercando i clienti archiviati o quelli non archiviati
            !archived ?
                selectQuery.range(rangeStart, (rangeStart + 14)).is('archived_at', null)
                :
                selectQuery.range(rangeStart, (rangeStart + 14)).not('archived_at', 'is', null)
        )

        if (error2) {
            console.error('Errore nell\'estrazione dei dati:', error2)
            return
        }

        setClients(data);

    }

    return (
        <ClientContext.Provider value={{ page, search, archived, clients, maxPages, setMaxPages, showForm, setShowForm, clientData, setClientData, updateSearchParams, modifyClient, setModifyClient, getClients }}>
            {children}
        </ClientContext.Provider>
    )
}

export function useClient() {
    return useContext(ClientContext);
}