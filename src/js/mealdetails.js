import { mealsPage, appNav, myLog } from './main.js';
export class MealInfo {
    constructor() {
        this.ui = {
            container: document.getElementById('meal-details'),
            closeBtn: document.getElementById('back-to-meals-btn'),
            actionBtn: document.getElementById('log-meal-btn'),
            modal: document.getElementById('log-meal-modal'),
            modalCancel: document.getElementById('cancel-log-meal'),
            modalConfirm: document.getElementById('confirm-log-meal'),
            portionInput: document.getElementById('meal-servings'),
            decPortion: document.getElementById('decrease-servings'),
            incPortion: document.getElementById('increase-servings'),
            statsPanel: document.getElementById('nutrition-facts-container'),
            heroTitle: document.getElementById('hero-title'),
            heroCat: document.getElementById('hero-category'),
            heroArea: document.getElementById('hero-area'),
            heroImg: document.getElementById('hero-image'),
            heroTime: document.getElementById('hero-time'),
            heroServings: document.getElementById('hero-servings'),
            heroCals: document.getElementById('hero-calories'),
            ingredGrid: document.getElementById('meal-ingredients-grid'),
            ingredCount: document.getElementById('ingredients-length'),
            instrList: document.getElementById('meal-instructions-list'),
            videoFrame: document.getElementById('meal-video').querySelector('iframe')
        };
        this.state = {
            currentRecipe: null,
            entryData: this.getEmptyEntry()
        };
        this.API_KEY = 'rMVu4aYBEzDZBvY5OHio1vk9tObxaIIxd0G4Ld0k';
        this.initListeners();
    }

    getEmptyEntry() {
        return {
            id_barcode: '', category: '', loggedAt: '', name: '', type: '', thumbnail: '', 
            servings: '', nutrition: { calories: '', carbs: '', fat: '', protein: '' }
        };
    }

    initListeners() {
        this.ui.closeBtn.addEventListener('click', () => this.toggleView(false));
        this.ui.actionBtn.addEventListener('click', () => {
            this.ui.modal.classList.remove('loading');
            this.ui.portionInput.value = 1;
            this.updateModalPreview();
        });
        this.ui.modalCancel.addEventListener('click', () => this.ui.modal.classList.add('loading'));
        this.ui.modalConfirm.addEventListener('click', () => this.confirmEntry());
        this.ui.modal.addEventListener('click', (e) => {
            if(e.target === this.ui.modal) this.ui.modal.classList.add('loading');
        });
        this.setupPortionControls();
    }

    setupPortionControls() {
        this.ui.incPortion.addEventListener('click', () => {
            let val = parseFloat(this.ui.portionInput.value);
            if(val <= 10) this.ui.portionInput.value = val + 0.5;
        });
        this.ui.decPortion.addEventListener('click', () => {
            let val = parseFloat(this.ui.portionInput.value);
            if(val >= 0.5) this.ui.portionInput.value = val - 0.5;
        });
    }

    toggleView(show) {
        if(show) {
            mealsPage.toggleVisibility(false);
            this.ui.container.classList.remove('hidden');
        } else {
            mealsPage.toggleVisibility(true);
            this.ui.container.classList.add('hidden');
        }
    }

    updateModalPreview() {
        const { nutrition, name, thumbnail } = this.state.entryData;
        document.getElementById('log-meal-modal-title').textContent = name;
        document.getElementById('modal-calories').textContent = nutrition.calories;
        document.getElementById('modal-protein').textContent = nutrition.protein;
        document.getElementById('modal-carbs').textContent = nutrition.carbs;
        document.getElementById('modal-fat').textContent = nutrition.fat;
        const img = document.getElementById('modal-image');
        img.src = thumbnail;
        img.alt = name;
    }

    confirmEntry() {
        const servings = parseFloat(this.ui.portionInput.value);
        const now = new Date();
        const timeStr = `${(h => h % 12 || 12)(now.getHours())}:${now.getMinutes().toString().padStart(2, '0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
        this.state.entryData.loggedAt = timeStr;
        this.state.entryData.servings = servings;
        myLog.addEntry(this.state.entryData);
        Swal.fire({
            title: "Meal logged",
            icon: "success",
            html: `
                ${this.state.currentRecipe.name} (${servings} serving) has been added.<br><br>
                <span style="color: green;" class='font-semibold mt-1'>+ ${Number(this.state.entryData.nutrition.calories) * servings} calories!</span>
            `,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        });
        this.ui.modal.classList.add('loading');
    }
    normalizeMeasure(str) {
        if (!str) return '';
        return str
            .replace('½', '0.5').replace('¼', '0.25').replace('¾', '0.75')
            .replace(/(\d+)\s*\/\s*(\d+)/g, (_, n, d) => `${parseInt(n) / parseInt(d)}`)
            .trim();
    }

    setLoadingState(isLoading, id) {
        const btn = this.ui.actionBtn;
        if(isLoading) {
            btn.classList.replace('bg-blue-600', 'bg-gray-300');
            btn.classList.replace('text-white', 'text-gray-500');
            btn.classList.remove('hover:bg-blue-700');
            btn.classList.replace('cursor-pointer', 'cursor-not-allowed');
            btn.setAttribute('disabled', 'true');
            btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i><span>Calculating...</span>`;
            this.ui.statsPanel.innerHTML = `
                <div class="text-center py-8">
                    <div class="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 mb-4">
                        <i class="animate-pulse text-emerald-600 text-xl fas fa-calculator"></i>
                    </div>
                    <p class="text-gray-700 font-medium mb-1">Calculating Nutrition</p>
                    <div class="mt-4 flex justify-center space-x-1">
                        <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></div>
                        <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                        <div class="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
                    </div>
                </div>`;
            this.ui.heroCals.textContent = 'Calculating...';
        } else {
            btn.classList.replace('bg-gray-300', 'bg-blue-600');
            btn.classList.replace('text-gray-500', 'text-white');
            btn.classList.add('hover:bg-blue-700');
            btn.classList.replace('cursor-not-allowed', 'cursor-pointer');
            btn.removeAttribute('disabled');
            btn.innerHTML = `<i class="fa-solid fa-clipboard-list"></i><span>Log This Meal</span>`;
        }
    }

    async prepareEntry(id) {
        this.state.entryData = this.getEmptyEntry();
        this.toggleView(true);
        this.setLoadingState(true, id);

        try {
            const res = await fetch(`https://nutriplan-api.vercel.app/api/meals/${id}`);
            const data = await res.json();
            const recipe = data.result;
            this.state.currentRecipe = recipe;
            this.renderRecipeDetails(recipe);
            appNav.route(`meal/${recipe.name.replaceAll(' ', '-')}`);
            const cleanIngredients = recipe.ingredients.map(i => `${this.normalizeMeasure(i.measure)} ${i.ingredient}`);
            const analysisRes = await fetch('https://nutriplan-api.vercel.app/api/nutrition/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-api-key': this.API_KEY },
                body: JSON.stringify({ title: recipe.name, ingredients: cleanIngredients })
            });
            const analysisData = await analysisRes.json();
            this.renderUsageStats(analysisData.data);
            this.setLoadingState(false);
        } catch (error) {
            console.error(error);
            this.handleErrorState();
        }
    }

    handleErrorState() {
        this.ui.heroCals.textContent = 'Error :(';
        this.ui.actionBtn.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i><span>Error :(</span>`;
        this.ui.statsPanel.innerHTML = `
            <div class="text-center py-4 mb-4 bg-linear-to-br from-red-50 to-rose-50 rounded-xl">
                <p class="text-4xl font-bold text-red-600">failed</p>
            </div>
            <div class="space-y-4">
               ${this.renderStatBar('Protein', 'unknown', 'emerald', 0)}
               ${this.renderStatBar('Carbs', 'unknown', 'blue', 0)}
               ${this.renderStatBar('Fat', 'unknown', 'purple', 0)}
            </div>`;
    }

    renderRecipeDetails(recipe) {
        this.ui.heroTitle.textContent = recipe.name;
        this.ui.heroCat.textContent = recipe.category;
        this.ui.heroArea.textContent = recipe.area;
        this.ui.heroImg.src = recipe.thumbnail;
        this.ui.heroImg.alt = recipe.name;
        this.ui.heroTime.textContent = '30 minutes';
        this.ui.ingredCount.textContent = `${recipe.ingredients.length} items`;
        this.ui.ingredGrid.innerHTML = recipe.ingredients.map(i => `
            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
                <span class="text-gray-700">
                    <span class="font-medium text-gray-900">${i.measure}</span> ${i.ingredient}
                </span>
            </div>`).join('');
        this.ui.instrList.innerHTML = recipe.instructions.map((step, i) => `
            <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${i+1}</div>
                <p class="text-gray-700 leading-relaxed pt-2">${step}</p>
            </div>`).join('');
        this.ui.videoFrame.src = recipe.youtube.replace("watch?v=", "embed/");
        this.state.entryData.name = recipe.name;
        this.state.entryData.id_barcode = recipe.id;
        this.state.entryData.category = recipe.category;
        this.state.entryData.thumbnail = recipe.thumbnail;
        this.state.entryData.type = 'Recipe';
    }

    renderUsageStats(data) {
        const stats = data.perServing;
        const totalWeight = data.totalWeight / data.servings;
        this.ui.heroServings.textContent = `${data.servings} servings`;
        const nutrients = {
            Calories: Math.round(stats.calories),
            Protein: Math.round(stats.protein),
            Carbs: Math.round(stats.carbs),
            Fats: Math.round(stats.fat),
            Fiber: Math.round(stats.fiber),
            Sugar: Math.round(stats.sugar),
            Saturated_Fat: Math.round(stats.saturatedFat)
        };
        this.ui.heroCals.textContent = `${nutrients.Calories} cal/serving`;
        this.state.entryData.nutrition.calories = nutrients.Calories;
        this.state.entryData.nutrition.carbs = nutrients.Carbs;
        this.state.entryData.nutrition.fat = nutrients.Fats;
        this.state.entryData.nutrition.protein = nutrients.Protein;
        this.ui.statsPanel.innerHTML = `
            <p class="text-sm text-gray-500 mb-4">Per serving</p>
            <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl">
                <p class="text-sm text-gray-600">Calories per serving</p>
                <p class="text-4xl font-bold text-emerald-600">${nutrients.Calories}</p>
                <p class="text-xs text-gray-500 mt-1">Total: ${nutrients.Calories * data.servings} cal</p>
            </div>
            <div class="space-y-4">
                ${this.renderStatBar('Protein', nutrients.Protein + 'g', 'emerald', (nutrients.Protein / totalWeight) * 100)}
                ${this.renderStatBar('Carbs', nutrients.Carbs + 'g', 'blue', (nutrients.Carbs / totalWeight) * 100)}
                ${this.renderStatBar('Fat', nutrients.Fats + 'g', 'purple', (nutrients.Fats / totalWeight) * 100)}
                ${this.renderStatBar('Fiber', nutrients.Fiber + 'g', 'orange', (nutrients.Fiber / totalWeight) * 100)}
                ${this.renderStatBar('Sugar', nutrients.Sugar + 'g', 'pink', (nutrients.Sugar / totalWeight) * 100)}
                ${this.renderStatBar('Saturated Fat', nutrients.Saturated_Fat + 'g', 'red', (nutrients.Saturated_Fat / totalWeight) * 100)}
            </div>`;
    }
    renderStatBar(label, value, color, pct) {
        return `
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <div class="w-3 h-3 rounded-full bg-${color}-500"></div>
                    <span class="text-gray-700">${label}</span>
                </div>
                <span class="font-bold text-gray-900">${value}</span>
            </div>
            <div class="w-full bg-gray-100 rounded-full h-2">
                <div class="bg-${color}-500 h-2 rounded-full" style="width: ${Math.min(Math.round(pct), 100)}%"></div>
            </div>`;
    }
}