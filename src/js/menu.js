export class SideMenu {
    constructor() {
        this.elements = {
            drawer: document.getElementById('sidebar'),
            overlay: document.getElementById('sidebar-overlay'),
            trigger: document.getElementById('header-menu-btn'),
            closer: document.getElementById('sidebar-close-btn')
        };
        this.init();
    }
    init() {
        this.elements.trigger.addEventListener('click', () => this.toggle(true));
        this.elements.closer.addEventListener('click', () => this.toggle(false));
        this.elements.overlay.addEventListener('click', () => this.toggle(false));
    }
    toggle(isOpen) {
        const action = isOpen ? 'add' : 'remove';
        this.elements.drawer.classList[action]('open');
        this.elements.overlay.classList[action]('active');
    }
}