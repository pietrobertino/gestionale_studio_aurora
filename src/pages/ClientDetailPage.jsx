import { ArrowLeft } from "react-bootstrap-icons";
import { useParams, useNavigate } from "react-router-dom"
import ClientNotesList from "../components/ClientNotesList";

export default function ClientDetailPage() {

    const { clientId } = useParams();

    const navigate = useNavigate();



    return (
        <>
            <div className=" text-start position-absolute ps-3">
                <button className="btn btn-secondary-subtle" onClick={() => navigate(-1)}><ArrowLeft /></button>
            </div>
            <h1>Nome cliente</h1>
            <div className=" d-flex align-items-start justify-content-around mt-3">
                <section>
                    <h3>Appuntamenti</h3>
                </section>
                <section>
                    <h3>Annotazioni</h3>
                    <ClientNotesList clientId={clientId} />
                </section>
            </div>
        </>
    )
}