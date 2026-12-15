import { useEffect } from "react"
import { supabase } from "../lib/supabase"
import { PencilFill, Archive, ArrowRightSquare } from "react-bootstrap-icons";
import { useClient } from "../contexts/ClientContext";
import { Link } from "react-router-dom";
import AppLoader from "./AppLoader";
import { toggleArchiveClient } from "../services/clientService";

export default function ClientTable() {

    const { page, search, archived, setClientData, setShowForm, setModifyingClient, loadClients, clients, clientsLoading } = useClient();


    useEffect(() => {
        loadClients()
    }, [page, search, archived])



    //funzione per archiviare o dearchiviare cliente e ricalcolare la tabella dei clienti
    async function archiveClient(client) {

        try {
            await toggleArchiveClient(client, archived)
            loadClients()
        }
        catch (error) {
            console.error('Errore nell\'aggiornamento dei dati:', error)
        }
    }

    if (clientsLoading) return <AppLoader />

    return (
        <table className=" text-start">
            <thead>
                <tr>
                    <th className=" pe-3">Nome</th>
                    <th className=" pe-3">Cognome</th>
                    <th className=" pe-3">Email</th>
                    <th className=" pe-3">Telefono</th>
                    <th className=" pe-3">Data di {!archived ? 'registrazione' : 'archiviazione'}</th>
                </tr>
            </thead>
            <tbody>

                {clients.map((client, i) => {

                    //converto le date in qualcosa di leggibile
                    const dateColumn = archived ? 'archived_at' : 'created_at';
                    const dateObj = new Date(client[dateColumn]);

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
                            <td className=" pe-5">{date} {time}</td>
                            <td className=" pe-1 text-center"><button className="btn btn-primary btn-sm" onClick={() => { setModifyingClient(true); setShowForm(true); setClientData(client) }}><PencilFill /></button></td>
                            <td className=" pe-1 text-center"><button className={!archived ? "btn btn-warning btn-sm" : "btn btn-success btn-sm"} onClick={() => archiveClient(client)}><Archive /></button></td>
                            <td className=" pe-3 text-center"><Link to={`/clients/${client.id}`} className='btn btn-info btn-sm' ><ArrowRightSquare /></Link></td>
                        </tr>
                    )
                })}
            </tbody>

        </table>
    )
}