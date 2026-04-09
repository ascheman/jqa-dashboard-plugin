import { RouterProvider } from "react-router-dom";
import { Neo4jProvider } from "@/contexts/neo4j-context";
import { router } from "@/routes";

function App() {
    return (
        <Neo4jProvider>
            <RouterProvider router={router} />
        </Neo4jProvider>
    );
}

export default App;
