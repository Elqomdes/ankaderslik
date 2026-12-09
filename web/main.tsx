import { createRoot } from "react-dom/client";
import Home from "../app/page";
import AdminPortal from "../app/yonetim/portal";
import "../app/globals.css";

const manage = window.location.pathname.replace(/\/$/, "") === "/yonetim";
if (manage) document.title = "Yönetim | Anka Derslik";
createRoot(document.getElementById("root")!).render(manage ? <AdminPortal/> : <Home/>);
