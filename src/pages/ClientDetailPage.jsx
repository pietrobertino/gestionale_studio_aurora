import { ArrowLeft } from "react-bootstrap-icons";
import { useParams, Link } from "react-router-dom"

export default function ClientDetailPage() {

    const { clientId } = useParams();

    //api call per ottenere tutti i dettagli del cliente (appuntamenti associati e annotazioni associate, oltre che collaboratori associati con ognuna delle due)

    //api call per ottenere le informazioni 

    return (
        <>
            <div className=" text-start position-absolute ps-3">
                <Link className=" text-black" to={'/clients'}><ArrowLeft /></Link>
            </div>
            <h1>Nome cliente</h1>
            <div className=" d-flex align-items-start justify-content-around mt-3">
                <section>
                    <h3>Appuntamenti</h3>
                </section>
                <section>
                    <h3>Annotazioni</h3>
                </section>
            </div>
        </>
    )
}