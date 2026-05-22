import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// English translations
const en = {
  translation: {
    loading: "Loading...",
    dashboard: "Dashboard",
    login: "Log in",
    signup: "Sign up",
    scanFood: "Scan Food",
    analyzeFood: "Analyze food",
    calories: "Calories",
    protein: "Protein",
    carbs: "Carbs",
    fat: "Fat"
  }
};

// Spanish translations
const es = {
  translation: {
    loading: "Cargando...",
    dashboard: "Panel",
    login: "Iniciar sesión",
    signup: "Registrarse",
    scanFood: "Escanear Comida",
    analyzeFood: "Analizar comida",
    calories: "Calorías",
    protein: "Proteína",
    carbs: "Carbohidratos",
    fat: "Grasa"
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en,
      es
    },
    lng: "en", // default language
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
