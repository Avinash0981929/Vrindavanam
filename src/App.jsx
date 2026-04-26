import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Design from './pages/Design'
import Plants from './pages/Plants'
import Simulate from './pages/Simulate'
import Navbar from './components/Navbar'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-stone-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/design" element={<Design />} />
          <Route path="/plants" element={<Plants />} />
          <Route path="/simulate" element={<Simulate />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App