import Stats from '@/components/shared/Stats'
import { createFileRoute } from '@tanstack/react-router'
// import '../App.css'

export const Route = createFileRoute('/_Layout/')({
  component: App,
})

function App() {
  return (
    <div className="App">
      <Stats/>
    </div>
  ) 
}
