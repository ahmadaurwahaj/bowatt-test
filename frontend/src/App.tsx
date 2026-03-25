import { Routes, Route, BrowserRouter } from "react-router-dom";
import Layout from "./components/layout";
import Feed from "./pages/Feed";
import Uploads from "./pages/Uploads";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Feed />}></Route>
          <Route path="/uploads" element={<Uploads />}></Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
