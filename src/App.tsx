import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes/AppRoutes';
import { AstronIntro } from './components/AstronIntro';

export default function App() {
  return <BrowserRouter><AstronIntro /><AppRoutes /></BrowserRouter>;
}
