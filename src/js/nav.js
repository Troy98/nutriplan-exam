import { sideMenu, navigateToSection } from './main.js';
export class AppNav {
    constructor() {
        this.links = document.querySelectorAll('.nav-link');
        this.lastVisited = localStorage.getItem('lastSection');
        this.bindEvents();
    }
    bindEvents() {
        this.links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const path = link.dataset.path;
                this.route(path);
                this.updateActiveLink(path);
                sideMenu.toggle(false);
            });
        });
    }
    route(path) {
        window.location.hash = path;
    }
    updateActiveLink(path) {
        this.links.forEach(nav => {
            const label = nav.querySelector('span');
            const isActive = nav.dataset.path === path;
            
            if (isActive) {
                nav.classList.remove('text-gray-600', "hover:bg-gray-50");
                nav.classList.add('text-emerald-700', "bg-emerald-50");
                label.classList.replace('font-medium', 'font-semibold');
            } else {
                nav.classList.remove('text-emerald-700', "bg-emerald-50");
                nav.classList.add('text-gray-600', "hover:bg-gray-50");
                label.classList.replace('font-semibold', 'font-medium');
            }
        });        
        localStorage.setItem('lastSection', path);
        navigateToSection(path);
    }
}