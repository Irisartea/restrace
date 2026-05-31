/* ============================================================
   Registro único de GSAP + ScrollTrigger.
   Importar SIEMPRE gsap/ScrollTrigger desde aquí para garantizar
   que el plugin se registre una sola vez en toda la app.
   ============================================================ */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
