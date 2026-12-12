import { useEffect, useState } from "react"
import { supabase } from "../lib/supabase"

export default function ClientTable({ page, setMaxPages }) {

    const [clients, setClients] = useState([]);

    //chiamata api al backend per ottenere la lista di tutti i clienti
    useEffect(() => {
        async function getClients() {

            //eseguo il conto dei clienti per calcolare il numero massimo di pagine solo la prima volta
            if (page === 0) {

                const { data, count, error } = await supabase
                    .from('clients')
                    .select('*', { count: 'exact' })
                    .order('created_at', { ascending: false })
                    .range(0, 29)

                if (error) {
                    console.error('Errore nell\'estrazione dei dati:', error)
                    return
                }
                setMaxPages(Math.ceil(count / 30));
                setClients(data);
            }

            else {
                const rangeStart = page * 30;
                const { data, error } = await supabase
                    .from('clients')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .range(rangeStart, (rangeStart + 29))

                if (error) {
                    console.error('Errore nell\'estrazione dei dati:', error)
                    return
                }

                setClients(data);
            }

        }
        getClients()
    }, [page])

    //implementare altre chiamate per visualizzare più clienti

    return (
        <table>
            <thead>
                <tr>
                    <th>Nome</th>
                    <th>Cognome</th>
                    <th>Email</th>
                    <th>Telefono</th>
                    <th>Data di registrazione</th>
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
                            <td>{client.name}</td>
                            <td>{client.surname}</td>
                            <td>{client.email_address}</td>
                            <td>{client.phone_number}</td>
                            <td>{date} {time}</td>
                        </tr>
                    )
                })}
            </tbody>

        </table>
    )
}