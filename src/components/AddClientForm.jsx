import { useState } from "react";
import { supabase } from "../lib/supabase"
import { z } from "zod";


//check formato email e numero di telefono
const phoneRegex = /^\+?[0-9\s\-]{8,15}$/;

const contattoSchema = z.object({
    email: z.email("Inserisci un'email valida"),
    phone: z
        .string()
        .regex(phoneRegex, "Inserisci un numero valido (8-15 cifre, es. +39 333 1234567)")
        .transform((val) => val.replace(/[\s\-]/g, '')),
});

export default function AddClientForm({ closeForm }) {

    const initialFormData = {
        name: '',
        surname: '',
        email: '',
        phone: ''
    }

    const [formData, setFormData] = useState(initialFormData);

    const [successMessage, setSuccessMessage] = useState({ show: false, data: {} });

    //variabili per mostrare errore nel formato dei dati di email e telefono
    const [dataError, setDataError] = useState({});

    //variabile per gestire errore nell'insert
    const [insertError, setInstertError] = useState({ error: false, message: '' });

    //funzione per inserire i dati nel database
    const insertClient = async (insertData) => {
        const { error } = await supabase
            .from('clients')
            .insert([
                { 'name': insertData.name, 'surname': insertData.surname, 'phone_number': insertData.phone, 'email_address': insertData.email }
            ])
            .select()

        if (error) {

            if (error.message.includes('telefono_formato_valido')) {
                setInstertError({ error: true, message: 'Il formato del numero di telefono inserito non è valido' });
            } else if (error.message.includes('email_formato_valido')) {
                setInstertError({ error: true, message: 'Il formato dell\'indirizzo email inserito non è valido' });
            }
            else if (error.code === '23505') {
                if (error.details.includes('email_address')) {
                    setInstertError({ error: true, message: 'L\'indirizzo email inserito è già presente nel database' });
                } else setInstertError({ error: true, message: 'Il numero di telefono inserito è già presente nel database' });
            }
            else setInstertError({ error: true, message: 'Errore nell\'inserimento dei dati' })
            return;
        }

        //solo se non c'è stato errore nell'inserimento azzero il form e lo chiudo, e mostro il messaggio di successo
        setSuccessMessage({ show: true, data: formData });
        setFormData(initialFormData);
        setTimeout(() => {
            closeForm();
        }, 3000)
    }

    function handleSubmit(e) {
        e.preventDefault();
        setDataError({});
        const check = contattoSchema.safeParse({ email: formData.email, phone: formData.phone });

        if (!check.success) {
            // Estrae gli errori organizzati per nome del campo: { telefono: ["messaggio"] }
            const erroriFormattati = z.flattenError(check.error).fieldErrors;
            setDataError(erroriFormattati);
            return; // Blocca l'invio e non chiama Supabase
        }
        //provo l'inserimento dei dati
        insertClient({
            ...formData,
            email: check.data.email,
            phone: check.data.phone
        });

    }


    return (
        // stilizzarlo come un popup
        <>
            {
                successMessage.show ?
                    <>
                        <h3>Dati inseriti correttamente:</h3>
                        <span>
                            Nome: {successMessage.data.name}
                        </span>
                        <span>
                            Cognome: {successMessage.data.surname}
                        </span>
                        <span>
                            Telefono: {successMessage.data.phone}
                        </span>
                        <span>
                            Email: {successMessage.data.email}
                        </span>
                    </>
                    :
                    <>
                        {
                            insertError.error ?
                                <div>
                                    <h3 className=" text-danger">{insertError.message}</h3>
                                    <button className=" btn btn-secondary" onClick={() => setInstertError({ error: false, message: '' })}>Riprova</button>
                                </div>
                                :
                                <form onSubmit={handleSubmit} className=" text-start">
                                    <div className=" d-flex py-2 align-items-center gap-3 ">
                                        <label className=" form-label flex-shrink-0" htmlFor="">Nome:</label>
                                        <input className=" form-control flex-grow-0" type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="Mario" />
                                    </div>
                                    <div className=" d-flex py-2 align-items-center gap-3 ">
                                        <label className=" form-label flex-shrink-0" htmlFor="">Cognome:</label>
                                        <input className=" form-control flex-grow-0" type="text" value={formData.surname} onChange={e => setFormData({ ...formData, surname: e.target.value })} placeholder="Rossi" />
                                    </div>
                                    <div className=" d-flex py-2 align-items-center gap-3 ">
                                        <label className=" form-label flex-shrink-0" htmlFor="">Numero di telefono:</label>
                                        <input className=" form-control flex-grow-0" type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="+39 324 213 2139" />
                                        {dataError.phone &&
                                            <span className="text-danger">Numero di telefono non valido</span>
                                        }
                                    </div>
                                    <div className=" d-flex py-2 align-items-center gap-3 ">
                                        <label className=" form-label flex-shrink-0" htmlFor="">Indirizzo Email:</label>
                                        <input className=" form-control flex-grow-0" type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="mario.rossi@gmail.com" />
                                        {dataError.email &&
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