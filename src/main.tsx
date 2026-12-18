import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { store } from './redux/store';
import { astronApi } from './server/client';
import { theme } from './styles/theme';
import App from './App';
import './styles/globals.css';
import './styles/careers-showcase.css';
import './styles/silber-additions.css';
import './styles/admin-animations.css';
import './styles/studio-redesign.css';
import './styles/gcore.css';
import './styles/peacock.css';

/* Warm the single source of truth before the first paint. */
store.dispatch(astronApi.endpoints.getJobs.initiate());
store.dispatch(astronApi.endpoints.getSettings.initiate());

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><Provider store={store}><ThemeProvider theme={theme}><CssBaseline /><App /></ThemeProvider></Provider></React.StrictMode>);
