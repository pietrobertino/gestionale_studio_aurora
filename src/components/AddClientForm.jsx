import { useState, useEffect } from "react";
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

    //listener per la chiusura del popup
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                closeForm();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [closeForm]);

    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center p-3"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}
            onClick={closeForm}
        >
            <div
                className="bg-white rounded-3 shadow-lg p-4 w-100"
                style={{ maxWidth: '500px' }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
                    <h5 className="m-0 fw-bold">
                        {modifyClient ? 'Modifica Cliente' : 'Nuovo Cliente'}
                    </h5>
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Chiudi"
                        onClick={closeForm}
                    ></button>
                </div>

                {successMessage.show ? (
                    <div className="text-center py-3">
                        <h5 className="text-success mb-3">
                            Dati {modifyClient ? 'aggiornati' : 'inseriti'} correttamente:
                        </h5>
                        <div className="d-flex flex-column gap-1 bg-light p-3 rounded text-start small">
                            <span><strong>Nome:</strong> {successMessage.data.name}</span>
                            <span><strong>Cognome:</strong> {successMessage.data.surname}</span>
                            <span><strong>Telefono:</strong> {successMessage.data.phone_number}</span>
                            <span><strong>Email:</strong> {successMessage.data.email_address}</span>
                        </div>
                    </div>
                ) : dbError.error ? (
                    <div className="text-center py-3">
                        <h5 className="text-danger mb-3">{dbError.message}</h5>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setDbError({ error: false, message: '' })}
                        >
                            Riprova
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="text-start">
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Nome:</label>
                            <input
                                className="form-control"
                                minLength={2}
                                required
                                type="text"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Mario"
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Cognome:</label>
                            <input
                                className="form-control"
                                minLength={2}
                                required
                                type="text"
                                value={formData.surname}
                                onChange={e => setFormData({ ...formData, surname: e.target.value })}
                                placeholder="Rossi"
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label fw-semibold">Numero di telefono:</label>
                            <input
                                className="form-control"
                                type="text"
                                required
                                value={formData.phone_number}
                                onChange={e => setFormData({ ...formData, phone_number: e.target.value })}
                                placeholder="+39 324 213 2139"
                            />
                            {dataError.phone_number && (
                                <span className="text-danger small d-block mt-1">
                                    Numero di telefono non valido
                                </span>
                            )}
                        </div>
                        <div className="mb-4">
                            <label className="form-label fw-semibold">Indirizzo Email:</label>
                            <input
                                className="form-control"
                                type="email"
                                required
                                value={formData.email_address}
                                onChange={e => setFormData({ ...formData, email_address: e.target.value })}
                                placeholder="mario.rossi@gmail.com"
                            />
                            {dataError.email_address && (
                                <span className="text-danger small d-block mt-1">
                                    Indirizzo email non valido
                                </span>
                            )}
                        </div>
                        <div className="d-flex justify-content-end gap-2 pt-2 border-top">
                            <button type="button" className="btn btn-warning" onClick={closeForm}>
                                Annulla
                            </button>
                            <button type="submit" className="btn btn-info">
                                {modifyClient ? 'Salva' : 'Inserisci'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );


}


