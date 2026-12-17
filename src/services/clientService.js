import { supabase } from "../lib/supabase";


//funzione che calcola il numero massimo di pagine di risultati dei clienti, sulla base di archived (sto gaurdando quelli archiviati oppure no)
export async function countClientPages(archived) {

    //conto il numero di clienti totale per calcolare il numero di pagine da mostrare
    const { count, error } = await (
        !archived ?
            supabase.from('clients').select('*', { count: 'exact' }).is('archived_at', null)
            :
            supabase.from('clients').select('*', { count: 'exact' }).not('archived_at', 'is', null)
    )
    if (error) throw error;

    const maxPages = count === 0 ? 1 : Math.ceil(count / 15);

    return maxPages;

}


//index clients, sulla base della ricerca, della pagina e se clienti archiviati o meno
export async function indexClients(archived, page, search) {

    //calcolo il range dei risulati da mostrare 
    const rangeStart = (page - 1) * 15 //alla prima pagina il range partirà semplicemente da zero

    const selectQuery = supabase
        .from('clients')
        .select('*')
        .or(`name.ilike.%${search}%, surname.ilike.%${search}%, email_address.ilike.%${search}%`)


    const { data, error } = await (
        //decido che risultati mostrare in base a se stiamo cercando i clienti archiviati o quelli non archiviati
        !archived ?
            selectQuery.range(rangeStart, (rangeStart + 14)).is('archived_at', null).order('created_at', { ascending: false })
            :
            selectQuery.range(rangeStart, (rangeStart + 14)).not('archived_at', 'is', null).order('archived_at', { ascending: false })
    )

    if (error) throw error;

    return data;

}

//funzione per inserire i dati del cliente nel database
export async function storeClient(insertData) {

    const { data, error } = await supabase
        .from('clients')
        .insert([
            { 'name': insertData.name, 'surname': insertData.surname, 'phone_number': insertData.phone_number, 'email_address': insertData.email_address }
        ])
        .select()

    if (error) throw error;

    return data;

}

export async function modifyClient(clientData) {
    const { data, error } = await supabase
        .from('clients')
        .update(
            { 'name': clientData.name, 'surname': clientData.surname, 'phone_number': clientData.phone_number, 'email_address': clientData.email_address }
        )
        .eq('id', clientData.id)
        .select()

    if (error) throw error;

    return data;
}

//funzione per archiviare o dearchiviare cliente e ricalcolare la tabella dei clienti
export async function toggleArchiveClient(client, archived) {
    const { error } = await (
        !archived ?
            supabase.from('clients').update({ 'archived_at': new Date().toISOString() }).eq('id', client.id)
            :
            supabase.from('clients').update({ 'archived_at': null }).eq('id', client.id)
    )

    if (error) throw error;
    return;
}

export async function indexClientNotes(clientId) {

    const { data, error } = await supabase
        .from('client_notes')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })

    if (error) throw error;

    return data;
}