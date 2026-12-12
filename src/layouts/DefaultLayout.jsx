import { Outlet } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import AppSidebar from "../components/AppSidebar";

export default function DefaultLayout() {

    return (
        <div className="">
            <AppHeader />
            <div className="d-flex ">
                <AppSidebar />
                <main className="p-3 text-center flex-grow-1">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}