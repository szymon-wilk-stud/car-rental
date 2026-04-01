import { BrowserRouter, Route, Navigate, Routes } from "react-router-dom";

import Footer from "./components/common/Footer";
import Header from "./components/common/Header";
import HomePage from "./components/home/HomePage";

function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/home" element={<HomePage />}></Route>

        <Route path="*" element={<Navigate to={"/home"} />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
