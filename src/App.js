import "./App.css";
import Home from "./Home.js";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import About from "./About.js";
import LogIn from "./LogIn.js";
import Details from "./Details.js";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
      <Routes>
        <Route path="/" element={<LogIn />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/About" element={<About />} />
        <Route path="/Details" element={<Details />} />
      </Routes>
      </BrowserRouter>
    </div>
  );
}
export default App;