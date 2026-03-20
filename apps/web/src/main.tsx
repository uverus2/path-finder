import { createRoot } from "react-dom/client";
import "./style.css";
import {PathFinderWrapper} from "./components/PathFinderWrapper";

const App = () =>
{
    return (
        <main className='w-full h-full p-10 mx-auto'>
            <PathFinderWrapper />
        </main>
    );
}

createRoot(document.getElementById("app")!).render(<App />);
