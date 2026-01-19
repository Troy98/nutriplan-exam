import { loadingOverlay, mealInfo } from './main.js';
const CULINARY_ICONS = {
    Beef: 'fa-solid fa-drumstick-bite',
    Chicken: 'fa-solid fa-drumstick-bite',
    Dessert: 'fa fa-cake-candles',
    Lamb: 'fa-solid fa-drumstick-bite',
    Miscellaneous: 'fa fa-bowl-rice',
    Pasta: 'fa-solid fa-bowl-food',
    Pork: 'fa-solid fa-bacon',
    Seafood: 'fa-solid fa-fish',
    Side: 'fa fa-plate-wheat',
    Starter: 'fa fa-utensils',
    Vegan: 'fa-solid fa-leaf',
    Vegetarian: 'fa-solid fa-seedling',
    Breakfast: 'fa-solid fa-mug-hot',
    Goat: 'fa-solid fa-drumstick-bite'
};

const THEME_GRADIENTS = [
    { card: "from-rose-50 to-pink-50", icon: "from-rose-400 to-pink-500", border: "border-rose-200", hover: "hover:border-rose-400" },      // Beef / Dessert / Pork
    { card: "from-orange-50 to-amber-50", icon: "from-orange-400 to-amber-500", border: "border-orange-200", hover: "hover:border-orange-400" }, // Chicken / Lamb / Pasta
    { card: "from-blue-50 to-cyan-50", icon: "from-sky-400 to-cyan-500", border: "border-cyan-200", hover: "hover:border-cyan-400" },   // Seafood / Starter
    { card: "from-emerald-50 to-teal-50", icon: "from-emerald-400 to-green-500", border: "border-emerald-200", hover: "hover:border-emerald-400" }, // Side
    { card: "from-lime-50 to-green-50", icon: "from-lime-400 to-green-500", border: "border-lime-200", hover: "hover:border-lime-400" }, // Vegan / Vegetarian
    { card: "from-slate-50 to-gray-50", icon: "from-slate-400 to-gray-500", border: "border-slate-200", hover: "hover:border-slate-400" } // Miscellaneous
];


export class MealsPage {
    constructor() {
        this.dom = {
            searchFilters: document.getElementById('search-filters-section'),
            categories: document.getElementById('meal-categories-section'),
            allRecipes: document.getElementById('all-recipes-section'),
            gridViewBtn: document.getElementById('grid-view-btn'),
            listViewBtn: document.getElementById('list-view-btn'),
            searchInput: document.getElementById('search-input'),
            gridContainer: document.getElementById('recipes-grid'),
            loadingIndicator: document.getElementById('loading-meals'),
            countLabel: document.getElementById('recipes-count'),
            cuisineFilter: document.getElementById('cuisines-Section'),
            categoryGrid: document.getElementById('categories-grid')
        };
        this.init();
    }

    init() {
        this.setupViewToggles();
        this.dom.searchInput.addEventListener('input', (e) => this.processSearch(e.target.value));
        this.toggleVisibility(false);
        this.initialLoad();
    }

    setupViewToggles() {
        this.dom.listViewBtn.addEventListener('click', () => this.switchView('list'));
        this.dom.gridViewBtn.addEventListener('click', () => this.switchView('grid'));
    }

    switchView(mode) {
        const isList = mode === 'list';
        this.dom.listViewBtn.classList.toggle('rounded-md', isList);
        this.dom.listViewBtn.classList.toggle('bg-white', isList);
        this.dom.listViewBtn.classList.toggle('shadow-sm', isList);
        this.dom.gridViewBtn.classList.toggle('rounded-md', !isList);
        this.dom.gridViewBtn.classList.toggle('bg-white', !isList);
        this.dom.gridViewBtn.classList.toggle('shadow-sm', !isList);
        this.dom.gridContainer.className = isList ? 'grid grid-cols-2 gap-4' : 'grid grid-cols-4 gap-5';
        const cards = document.querySelectorAll('.recipe-card');
        cards.forEach(card => {
            if (isList) {
                card.querySelector('.absolute').classList.add('hidden');
                card.classList.add('flex', 'flex-row', 'h-40');
                const imgContainer = card.querySelector('.relative');
                imgContainer.classList.remove('h-48', 'w-full');
                imgContainer.classList.add('w-48', 'h-full', 'flex-shrink-0');
            } else {
                card.classList.remove('flex', 'flex-row', 'h-40');
                card.querySelector('.absolute').classList.remove('hidden');
                const imgContainer = card.querySelector('.relative');
                imgContainer.classList.remove('h-full', 'w-48', 'flex-shrink-0');
                imgContainer.classList.add('w-full', 'h-48');
            }
        });
    }

    async initialLoad() {
        loadingOverlay.classList.remove('loading');
        await Promise.all([this.fetchCuisines(), this.fetchCategories()]);
        await this.fetchRecipes();
        loadingOverlay.classList.add('loading');
    }
    toggleVisibility(show) {
        const method = show ? 'remove' : 'add';
        this.dom.searchFilters.classList[method]('hidden');
        this.dom.categories.classList[method]('hidden');
        this.dom.allRecipes.classList[method]('hidden');
    }
    async fetchCategories() {
        try {
            const res = await fetch('https://nutriplan-api.vercel.app/api/meals/categories');
            const data = await res.json();
            this.renderCategories(data.results);
        } catch (e) {
            console.error('Failed to load categories', e);
        }
    }

    renderCategories(categories) {
        let html = '';
        categories.slice(0, 12).forEach(cat => {
            const theme = THEME_GRADIENTS[Math.floor(Math.random() * THEME_GRADIENTS.length)];
            html += `
                <div class="category-card bg-gradient-to-br ${theme.card} rounded-xl p-3 border ${theme.border} ${theme.hover} hover:shadow-md cursor-pointer transition-all group"
                     data-category="${cat.name}">
                    <div class="flex items-center gap-2.5">
                        <div class="text-white w-9 h-9 bg-gradient-to-br ${theme.icon} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                            <i class="${CULINARY_ICONS[cat.name] || 'fa fa-utensils'}"></i>
                        </div>
                        <div>
                            <h3 class="text-sm font-bold text-gray-900">${cat.name}</h3>
                        </div>
                    </div>
                </div>`;
        });
        this.dom.categoryGrid.innerHTML = html;
        this.dom.categoryGrid.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => this.fetchRecipes(card.dataset.category));
        });
    }

    async fetchCuisines() {
        try {
            const res = await fetch('https://nutriplan-api.vercel.app/api/meals/areas');
            const data = await res.json();
            data.results.slice(0, 10).forEach(area => {
                const btn = document.createElement('button');
                btn.className = "area-filter-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
                btn.dataset.area = area.name;
                btn.textContent = area.name;
                this.dom.cuisineFilter.appendChild(btn);
            });
            this.setupCuisineFilters();
        } catch (error) {
            console.error('Failed to load cuisines', error);
        }
    }

    setupCuisineFilters() {
        const buttons = this.dom.cuisineFilter.querySelectorAll('button');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => {
                    b.classList.remove('bg-emerald-600', 'text-white', 'hover:bg-emerald-700');
                    b.classList.add('bg-gray-100', 'text-gray-700', 'hover:bg-gray-200');
                });
                btn.classList.add('bg-emerald-600', 'text-white', 'hover:bg-emerald-700');
                btn.classList.remove('bg-gray-100', 'text-gray-700', 'hover:bg-gray-200');
                const area = btn.dataset.area;
                this.fetchRecipes('', area);
            });
        });
    }

    async fetchRecipes(category = '', area = '', limit = 20) {
        let isDefault = false;
        if (!category && !area) {
            category = 'Chicken';
            isDefault = true;
        }

        this.dom.gridContainer.innerHTML = `
            <div class="flex items-center justify-center py-12">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
            </div>`;

        try {
            const url = `https://nutriplan-api.vercel.app/api/meals/filter?category=${category}&area=${area}&limit=${limit}`;
            const res = await fetch(url);
            const data = await res.json();
            const meals = data.results || [];
            const labelText = isDefault ? 
                `Showing ${meals.length} recipes` : 
                `Showing ${meals.length} ${category || area} recipes`;
            this.dom.countLabel.textContent = labelText;
            this.renderRecipes(meals);
        } catch (error) {
            console.error(error);
        }
    }

    async processSearch(term) {
        const query = term.toLowerCase();
        if (query.length === 0) {
            return this.fetchRecipes();
        }
        try {
            const res = await fetch(`https://nutriplan-api.vercel.app/api/meals/search?q=${query}`);
            const data = await res.json();
            const meals = data.results || [];
            this.dom.countLabel.textContent = `Showing ${meals.length} recipes for ${query}`;
            this.renderRecipes(meals);
        } catch(error) {
            console.log(error);
        }
    }

    renderRecipes(meals) {
        if (meals.length === 0) {
            this.dom.gridContainer.innerHTML = `
                <div class="flex flex-col items-center justify-center py-12 text-center">
                    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <i class="fa fa-magnifying-glass text-2xl text-gray-400"></i>
                    </div>
                    <p class="text-gray-500 text-lg">No recipes found. Try a different search term.</p>
                </div>`;
            return;
        }
        const html = meals.map(meal => `
            <div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                 data-id="${meal.id}">
                <div class="relative h-48 overflow-hidden">
                    <img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                         src="${meal.thumbnail}" alt="${meal.name}" loading="lazy" />
                    <div class="absolute bottom-3 left-3 flex gap-2">
                        <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
                            ${meal.category}
                        </span>
                        <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
                            ${meal.area}
                        </span>
                    </div>
                </div>
                <div class="p-4">
                    <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                        ${meal.name}
                    </h3>
                    <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                        ${meal.instructions[0]}
                    </p>
                    <div class="flex items-center justify-between text-xs">
                        <span class="font-semibold text-gray-900">
                            <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>${meal.category}
                        </span>
                        <span class="font-semibold text-gray-500">
                            <i class="fa-solid fa-globe text-blue-500 mr-1"></i>${meal.area}
                        </span>
                    </div>
                </div>
            </div>`).join('');

        this.dom.gridContainer.innerHTML = html;
        document.querySelectorAll('.recipe-card').forEach(card => {
            card.addEventListener('click', () => {
                mealInfo.prepareEntry(card.dataset.id);
            });
        });
    }
}