import '@fontsource-variable/inter';
import '@fontsource/fira-code/latin-400.css';
import '@fontsource/fira-code/latin-600.css';
import 'tool-roll/style.css';
import './app.css';

import { mount } from 'svelte';

import { trackWindowControls } from 'tool-roll';

import App from './App.svelte';

trackWindowControls();

const target = document.getElementById('app');
if (!target) {
    throw new Error('Missing #app mount target');
}

mount(App, { target });
