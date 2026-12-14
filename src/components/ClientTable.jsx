import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"
import { PencilFill } from "react-bootstrap-icons";
import { useClient } from "../contexts/ClientContext";

export default function ClientTable() {

    const { page, search, showForm, setMaxPages, setClientData, setShowForm, setModifyClient } = useClient();

    const [clients, setClients] = useState([]);

    //chiamata api al backend per ottenere la lista di tutti i clienti
    useEffect(() => {
        async function getClients() {

            //eseguo il conto dei clienti per calcolare il numero massimo di pagine solo la prima volta (alla prima pagina)
            if (page === 1) {

                const { data, count, error } = await supabase
                    .from('clients')
                    .select('*', { count: 'exact' })
                    .or(`name.ilike.%${search}%, surname.ilike.%${search}%, email_address.ilike.%${search}%`) //ricerca
                    .order('created_at', { ascending: false })
                    .range(0, 14)

                if (error) {
                    console.error('Errore nell\'estrazione dei dati:', error)
                    return
                }
                setMaxPages(count === 0 ? 1 : Math.ceil(count / 15));
                setClients(data);
            }

            else {
                const rangeStart = (page - 1) * 15;
                const { data, error } = await supabase
                    .from('clients')
                    .select('*')
                    .or(`name.ilike.%${search}%, surname.ilike.%${search}%, email_address.ilike.%${search}%`)
                    .order('created_at', { ascending: false })
                    .range(rangeStart, (rangeStart + 14))

                if (error) {
                    console.error('Errore nell\'estrazione dei dati:', error)
                    return
                }

                setClients(data);
            }

        }
        getClients()
    }, [page, search, showForm])

    //implementare altre chiamate per visualizzare più clienti

    return (
        <table className=" text-start">
            <thead>
                <tr>
                    <th className=" pe-3">Nome</th>
                    <th className=" pe-3">Cognome</th>
                    <th className=" pe-3">Email</th>
                    <th className=" pe-3">Telefono</th>
                    <th className=" pe-3">Data di registrazione</th>
                </tr>
            </thead>
            <tbody>

                {clients.map((client, i) => {

                    //converto le date in qualcosa di leggibile

                    const dateObj = new Date(client.created_at);

                    const date = dateObj.toLocaleDateString('it-IT', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                    });

                    const time = dateObj.toLocaleTimeString('it-IT', {
                        hour: '2-digit',
                        minute: '2-digit'
                    });

                    return (
                        <tr key={client.id}>
                            <td className=" pe-3">{client.name}</td>
                            <td className=" pe-3">{client.surname}</td>
                            <td className=" pe-3">{client.email_address}</td>
                            <td className=" pe-3">{client.phone_number}</td>
                            <td className=" pe-3">{date} {time}</td>
                            <td className=" pe-3 text-center"><button className="btn btn-secondary btn-sm" onClick={() => { setModifyClient(true); setShowForm(true); setClientData(client) }}><PencilFill /></button></td>
                        </tr>
                    )
                })}
            </tbody>

        </table>
    )
}