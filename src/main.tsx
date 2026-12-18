import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { store } from './redux/store';
import { adminTheme } from './styles/adminTheme';
import App from './App';
/* Same stylesheets, in the same order, as the Astron website. */
import './styles/globals.css';
import './styles/careers-showcase.css';
import './styles/silber-additions.css';
import './styles/admin-animations.css';
import './styles/studio-redesign.css';
import './styles/admin-light.css';

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><Provider store={store}><ThemeProvider theme={adminTheme}><CssBaseline /><App /></ThemeProvider></Provider></React.StrictMode>);
