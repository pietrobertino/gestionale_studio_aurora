import { useState } from "react";
import { supabase } from "../lib/supabase"
import { z } from "zod";
import { useClient } from "../contexts/ClientContext";


//check formato email e numero di telefono
const phoneRegex = /^\+?[0-9\s\-]{8,15}$/;

const contattoSchema = z.object({
    email_address: z.email("Inserisci un'email valida"),
    phone_number: z
        .string()
        .regex(phoneRegex, "Inserisci un numero valido (8-15 cifre, es. +39 333 1234567)")
        .transform((val) => val.replace(/[\s\-]/g, '')),
});

export default function AddClientForm() {

    const { clientData, setShowForm, modifyClient, setModifyClient, getClients } = useClient();

    const closeForm = () => {
        setModifyClient(false);
        setFormData(initialFormData);
        getClients();
        setShowForm(false);
    }

    const initialFormData = {
        name: '',
        surname: '',
        email_address: '',
        phone_number: ''
    }

    const [formData, setFormData] = useState(modifyClient ? clientData : initialFormData);

    const [successMessage, setSuccessMessage] = useState({ show: false, data: {} });

    //variabili per mostrare errore nel formato dei dati di email e telefono
    const [dataError, setDataError] = useState({});

    //variabile per gestire errore nell'insert o nell'update
    const [dbError, setDbError] = useState({ error: false, message: '' });

    //funzione per inserire i dati nel database
    const insertClient = async (insertData) => {
        const { error } = await supabase
            .from('clients')
            .insert([
                { 'name': insertData.name, 'surname': insertData.surname, 'phone_number': insertData.phone_number, 'email_address': insertData.email_address }
            ])
            .select()

        if (error) {

            if (error.message.includes('telefono_formato_valido')) {
                setDbError({ error: true, message: 'Il formato del numero di telefono inserito non è valido' });
            } else if (error.message.includes('email_formato_valido')) {
                setDbError({ error: true, message: 'Il formato dell\'indirizzo email inserito non è valido' });
            }
            else if (error.code === '23505') {
                if (error.details.includes('email_address')) {
                    setDbError({ error: true, message: 'L\'indirizzo email inserito è già presente nel database' });
                } else setDbError({ error: true, message: 'Il numero di telefono inserito è già presente nel database' });
            }
            else setDbError({ error: true, message: 'Errore nell\'inserimento dei dati' })
            return;
        }

        //solo se non c'è stato errore nell'inserimento azzero il form e lo chiudo, e mostro il messaggio di successo
        setSuccessMessage({ show: true, data: formData });
        setTimeout(() => {
            closeForm();
        }, 3000)
    }

    //funzione per modificare i dati del cliente
    const updateClient = async (updateData) => {
        console.log(updateData)
        const { error } = await supabase
            .from('clients')
            .update(
                { 'name': updateData.name, 'surname': updateData.surname, 'phone_number': updateData.phone_number, 'email_address': updateData.email_address }
            )
            .eq('id', updateData.id)

        if (error) {

            if (error.message.includes('telefono_formato_valido')) {
                setDbError({ error: true, message: 'Il formato del numero di telefono inserito non è valido' });
            } else if (error.message.includes('email_formato_valido')) {
                setDbError({ error: true, message: 'Il formato dell\'indirizzo email inserito non è valido' });
            }
            else setDbError({ error: true, message: 'Errore nell\'inserimento dei dati' })
            return;
        }

        //solo se non c'è stato errore nell'inserimento azzero il form e lo chiudo, e mostro il messaggio di successo
        setSuccessMessage({ show: true, data: formData });
        setTimeout(() => {
            closeForm();
        }, 3000)
    }

    function handleSubmit(e) {
        e.preventDefault();
        setDataError({});
        const check = contattoSchema.safeParse({ email_address: formData.email_address, phone_number: formData.phone_number });

        if (!check.success) {
            // Estrae gli errori organizzati per nome del campo: { telefono: ["messaggio"] }
            const erroriFormattati = z.flattenError(check.error).fieldErrors;
            setDataError(erroriFormattati);
            return; // Blocca l'invio e non chiama Supabase
        }
        //provo l'inserimento/ aggiornamento dei dati
        modifyClient ?

            updateClient({
                ...formData,
                email_address: check.data.email_address,
                phone_number: check.data.phone_number
            })
            :
            insertClient({
                ...formData,
                email_address: check.data.email_address,
                phone_number: check.data.phone_number
            });

    }


    return (
        // stilizzarlo come un popup
        <>
            {
                successMessage.show ?
                    <>
                        <h3>Dati {modifyClient ? 'aggiornati' : 'inseriti'} correttamente:</h3>
                        <div className=" d-flex gap-3 justify-content-center">
                            <span>
                                Nome: {successMessage.data.name}
                            </span>
                            <span>
                                Cognome: {successMessage.data.surname}
                            </span>
                            <span>
                                Telefono: {successMessage.data.phone_number}
                            </span>
                            <span>
                                Email: {successMessage.data.email_address}
                            </span>
                        </div>
                    </>
                    :
                    <>
                        {
                            dbError.error ?
                                <div>
                                    <h3 className=" text-danger">{dbError.message}</h3>
                                    <button className=" btn btn-secondary" onClick={() => setDbError({ error: false, message: '' })}>Riprova</button>
                                </div>
                                :
                                <form onSubmit={handleSubmit} className=" text-start">
                                    <div className=" d-flex py-2 align-items-center gap-3 ">
                                        <label className=" form-label flex-shrink-0" htmlFor="">Nome:</label>
                                        <input className=" form-control flex-grow-0" minLength={2} required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Mario" />
                                    </div>
                                    <div className=" d-flex py-2 align-items-center gap-3 ">
                                        <label className=" form-label flex-shrink-0" htmlFor="">Cognome:</label>
                                        <input className=" form-control flex-grow-0" minLength={2} required type="text" value={formData.surname} onChange={e => setFormData({ ...formData, surname: e.target.value })} placeholder="Rossi" />
                                    </div>
                                    <div className=" d-flex py-2 align-items-center gap-3 ">
                                        <label className=" form-label flex-shrink-0" htmlFor="">Numero di telefono:</label>
                                        <input className=" form-control flex-grow-0" type="text" required value={formData.phone_number} onChange={e => setFormData({ ...formData, phone_number: e.target.value })} placeholder="+39 324 213 2139" />
                                        {dataError.phone_number &&
                                            <span className="text-danger">Numero di telefono non valido</span>
                                        }
                                    </div>
                                    <div className=" d-flex py-2 align-items-center gap-3 ">
                                        <label className=" form-label flex-shrink-0" htmlFor="">Indirizzo Email:</label>
                                        <input className=" form-control flex-grow-0" type="email" required value={formData.email_address} onChange={e => setFormData({ ...formData, email_address: e.target.value })} placeholder="mario.rossi@gmail.com" />
                                        {dataError.email_address &&
                                            <span className="text-danger">Indirizzo email non valido</span>
                                        }
                                    </div>
                                    <button type="submit" className="btn btn-info me-3">Inserisci</button>
                                    <button type="button" className="btn btn-warning" onClick={closeForm}>Annulla</button>
                                </form>
                        }
                    </>
            }
        </>
    )
}