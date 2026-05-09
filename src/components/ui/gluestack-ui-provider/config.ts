'use client';
import { vars } from 'nativewind';

//Wenn ihr noch mehr Farben hinzufügen wollt könnt ihr bei https://tailwindcss.com/docs/colors gucken.. Muss man nen bisschen runter scrollen :)

export const config = {
    //LightMode
    light: vars({
        /* Hintergründe */
        '--color-primary-0': '245 250 244', // Standart Hintergrund (Background) #F5FAF4
        '--color-background-0': '255 255 255', //weißer Hintergrund (Background 0) #FFFFFF

        /*Grün Töne */
        '--color-outline-details': '202 223 199', //Helles Grün (Details A) #CADFC7
        '--color-primary-500': '102 181 132', // Mittleres sattes Grün (Success 300) #66B584
        '--color-primary-700': '32 111 62', // Dunkles Grün  (Sucess 700) #206F3E

        /* Orange */
        '--color-tertiary-100': '255 233 213', // Sehr helles Orange (Tertiary 100) #FFE9D5
        '--color-tertiary-400': '251 157 75', // Dunkles Orange (Tertiary 400) #FB9D4B

        /* Typografie */
        '--color-typography-950': '23 23 23', // Off-Schwarz für Haupttext (50) #171717
        '--color-typography-500': '82 82 82', // Dunkel Grau für Sekundärtext(200) #525252

        /* Für Fehler & Warnungen */
        '--color-error-600': '220 38 38', // Rot (Error 600) #DC2626
        '--color-background-error': '255 249 245', // Sehr helles, blasses rot/rosa (Error 0) #FFF9F5
        '--color-error-100': '255 204 204', //  Blasses Hellrot (error 100) #FFCCCC
        '--color-error-50': '254 226 226', // Helles rosa (Error 50) #FEE2E2

        /*Blau Töne */
        '--color-info-500': '50 180 244', // Kräftiges Blau (Info500) #32B4F4
        '--color-info-50': '199 235 252', // Helles Blau (Info50) #C7EBFC
    }),

    // Dark Mode
    dark: vars({
        '--color-primary-500': '102 181 132', // #66B584
        '--color-background-0': '18 18 18', // #121212
    }),
};
