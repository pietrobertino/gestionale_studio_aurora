import { useSearchParams } from "react-router-dom";

export default function ClientSearchBar({ updateSearchParams }) {

    const [searchParams, setSearchParams] = useSearchParams();

    const search = searchParams.get('search') || '';

    return (
        <>
            <input className=" form-control flex-grow-0" type="text" placeholder="Nome, cognome o indirizzo email" value={search} onChange={(e) => updateSearchParams('search', e.target.value, '')} />
        </>
    )
}