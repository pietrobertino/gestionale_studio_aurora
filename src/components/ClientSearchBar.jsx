import { useClient } from "../contexts/ClientContext";

export default function ClientSearchBar() {

    const { search, updateSearchParams } = useClient();

    return (
        <>
            <input className=" form-control flex-grow-0" type="text" placeholder="Nome, cognome o indirizzo email" value={search} onChange={(e) => updateSearchParams('search', e.target.value, '')} />
        </>
    )
}