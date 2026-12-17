import { useEffect, useState } from "react";
import { indexClientNotes } from "../services/clientService"
import AppLoader from "./AppLoader";

export default function ClientNotesList({ clientId }) {

    //variabile per il loading dei dati
    const [loading, setLoading] = useState(true);
    //variabile per la lista delle note del cliente
    const [notesList, setNotesList] = useState([]);

    //useEffect per il fetch dei dati
    useEffect(() => {

        async function getNotes() {
            try {
                const list = await indexClientNotes(clientId);
                console.log(list)
                setNotesList(list);
            }
            catch (err) {
                console.log('Errore nel fetch dei dati delle note del cliente:', err);
            }
            finally {
                setLoading(false);
            }
        }

        getNotes();

    }, [clientId])

    if (loading) return <AppLoader />

    if (notesList.length === 0) return (
        <h4>Nessuna annotazione per questo cliente</h4>
    )

    return (
        <ul className=" list-unstyled list-group">
            {notesList.map(note => (
                <li className=" list-group-item" key={note.id}>
                    {note.notes}
                </li>
            ))}
        </ul>
    )
}