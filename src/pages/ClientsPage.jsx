import ClientTable from "../components/ClientTable";
import { useState } from "react";
import { CaretLeftFill, CaretRightFill } from "react-bootstrap-icons";
import { useSearchParams } from "react-router-dom";

export default function ClientsPage() {

    const [searchParams, setSearchParams] = useSearchParams();

    const page = Number(searchParams.get('page')) || 1;

    const [maxPages, setMaxPages] = useState(1);

    const changePage = (newPage) => {
        setSearchParams((prev) => {
            prev.set('page', newPage);
            return prev;
        })
    }

    return (
        <>
            <h1>Elenco Clienti</h1>
            <ClientTable page={page - 1} setMaxPages={setMaxPages} />
            <button className="" onClick={() => changePage(page - 1)} disabled={page === 1}><CaretLeftFill /></button>
            <span>
                {page}
            </span>
            <button onClick={() => changePage(page + 1)} disabled={page === maxPages}><CaretRightFill /></button>
        </>
    )
}