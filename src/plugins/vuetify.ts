// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// Vuetify
import { createVuetify } from 'vuetify'

const velogTheme = {
  dark: false,
  colors: {
    background: '#f8f9fa',
    surface: '#FFFFFF',
    primary: '#1976D2', // A standard Material Design blue
    secondary: '#495057',
    error: '#ff5252',
    info: '#2196F3',
    success: '#4CAF50',
    warning: '#FFC107',
  },
}

export default createVuetify({
  theme: {
    defaultTheme: 'velogTheme',
    themes: {
      velogTheme,
    },
  },
})
