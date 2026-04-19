import { BrowserRouter, Route, Navigate, Routes } from "react-router-dom";

import Footer from "./components/common/Footer";
import Header from "./components/common/Header";
import HomePage from "./components/home/HomePage";
import AboutPage from "./components/about/AboutPage";
import SearchPage from "./components/search/SearchPage";
import RegisterPage from "./components/auth/RegisterPage";

function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/home" element={<HomePage />}></Route>
        <Route path="/about" element={<AboutPage />}></Route>
        <Route path="/search" element={<SearchPage />}></Route>
        <Route path="/register" element={<RegisterPage />}></Route>

        <Route path="*" element={<Navigate to={"/home"} />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
