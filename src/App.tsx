import { Route, Routes } from 'react-router-dom'
import Home from './Home'
import { redesigns } from './redesigns'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {redesigns.map(({ path, Page }) => (
        <Route key={path} path={path} element={<Page />} />
      ))}
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
