import { useEffect, useState } from "react";

function App() {
  const [message, setMessage] = useState("Loading...");
  const apiUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetch(`${apiUrl}/api/health`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        setMessage(`Backend status: ${data.status}`);
      })
      .catch((error) => {
        setMessage(`Error: ${error.message}`);
      });
  }, [apiUrl]);

  return (
    <main>
      <h1>Car Rental App</h1>
      <p>{message}</p>
    </main>
  );
}

export default App;
