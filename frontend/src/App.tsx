import { Route, Routes } from "react-router-dom";
import { Home } from "./pages/Home";
import { Display } from "./pages/Display";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/display/:mode" element={<Display />} />
    </Routes>
  );
}
