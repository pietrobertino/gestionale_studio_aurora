import { Outlet } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import AppSidebar from "../components/AppSidebar";

export default function DefaultLayout() {

    return (
        <div className="">
            <AppHeader />
            <div className="d-flex gap-3">
                <AppSidebar />
                <main className="p-3">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}