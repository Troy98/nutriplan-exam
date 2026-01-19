import { appNav, navigateToSection } from './main.js';
export class MyLog {
    constructor() {
        this.dom = {
            main: document.getElementById('foodlog-section'),
            dateDisplay: document.getElementById('foodlog-date'),
            noData: document.getElementById('no-log-meals'),
            listContainer: document.getElementById('logged-items-list'),
            headerCount: document.getElementById('logged-meal-count'),
            clearAllBtn: document.getElementById('clear-foodlog'),
            progressArea: document.getElementById('log-progress-bars'),
            chartWrapper: document.getElementById('weekly-chart'),
            summaryStats: document.getElementById('weekly-log-quick-states')
        };

        this.currentDate = new Date().toLocaleDateString('en-US', { 
            weekday: 'long', month: 'short', day: 'numeric' 
        });
        this.dom.dateDisplay.textContent = this.currentDate;
        this.sessionData = { cal: 0, pro: 0, carbs: 0, fat: 0, list: [] };
        this.init();
    }

    init() {
        this.dom.clearAllBtn.addEventListener('click', () => {
            Swal.fire({
                title: "Clear Today's Log?",
                text: "This removes all items for today.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Yes, clear it!",
                confirmButtonColor: "#dc2626",
                cancelButtonColor: "#9ca3af"
            }).then(res => {
                if(res.isConfirmed) this.clearLog();
            });
        });
        this.updateView();
        this.toggle(false);
    }
    toggle(isVisible) {
        if(isVisible) {
            this.dom.main.classList.remove('hidden');
            this.currentDate = new Date().toLocaleDateString('en-US', { 
                weekday: 'long', month: 'short', day: 'numeric' 
            });
            this.dom.dateDisplay.textContent = this.currentDate;
            this.updateView();
        } else {
            this.dom.main.classList.add('hidden');
        }
    }

    addEntry(item) {
        const key = this.getStorageKey();
        const store = this.readStorage();
        if(!store[key]) {
            store[key] = { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0, meals: [] };
        }
        store[key].meals.push(item);
        this.writeStorage(store);
        this.updateView();
    }

    readStorage() {
        return JSON.parse(localStorage.getItem('nutriplan_daily_log')) || {};
    }

    writeStorage(data) {
        const key = this.getStorageKey();
        if(data[key]) {
            let tCal=0, tPro=0, tCarb=0, tFat=0;
            data[key].meals.forEach(m => {
                const s = Number(m.servings);
                tCal += Number(m.nutrition.calories) * s;
                tPro += Number(m.nutrition.protein) * s;
                tCarb += Number(m.nutrition.carbs) * s;
                tFat += Number(m.nutrition.fat) * s;
            });
            data[key].totalCalories = tCal;
            data[key].totalProtein = tPro;
            data[key].totalCarbs = tCarb;
            data[key].totalFat = tFat;
        }
        localStorage.setItem('nutriplan_daily_log', JSON.stringify(data));
    }

    getStorageKey() {
        return new Date().toISOString().split('T')[0];
    }

    clearLog() {
        const store = this.readStorage();
        delete store[this.getStorageKey()];
        localStorage.setItem('nutriplan_daily_log', JSON.stringify(store));
        this.updateView();
        Swal.fire("Cleared!", "Food log has been cleared.", "success");
    }

    deleteEntry(index) {
        const store = this.readStorage();
        const key = this.getStorageKey();
        if(store[key] && store[key].meals) {
            store[key].meals.splice(index, 1);
            this.writeStorage(store);
            this.updateView();
            new Notyf({position: {x: 'right', y: 'bottom'}}).success('Item removed');
        }
    }

    updateView() {
        const store = this.readStorage();
        const key = this.getStorageKey();
        const todayData = store[key];
        this.sessionData = { cal: 0, pro: 0, carbs: 0, fat: 0, list: [] };
        if (!todayData || !todayData.meals.length) {
            this.renderEmpty();
        } else {
            this.sessionData.list = todayData.meals;
            this.sessionData.list.forEach(m => {
                const s = m.servings;
                this.sessionData.cal += m.nutrition.calories * s;
                this.sessionData.pro += m.nutrition.protein * s;
                this.sessionData.carbs += m.nutrition.carbs * s;
                this.sessionData.fat += m.nutrition.fat * s;
            });
            this.renderItems();
        }
        this.renderHistory();
    }

    renderEmpty() {
        this.dom.listContainer.innerHTML = `
             <div id="no-log-meals" class="text-center py-8 text-gray-500">
                <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i class="text-3xl text-gray-300 fa fa-utensils"></i>
                </div>
                <p class="text-gray-500 font-medium mb-2">No food logged today</p>
                <div class="flex justify-center gap-3">
                  <button id="browse-recipes-btn" class="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
                    <i class="fa fa-plus"></i> Browse Recipes
                  </button>
                  <button id="scan-product-btn" class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <i class="fa fa-barcode"></i> Scan Product
                  </button>
                </div>
            </div>`;
        this.dom.noData.classList.remove('hidden');
        this.dom.clearAllBtn.classList.add('hidden');
        this.dom.headerCount.textContent = 'Logged Items (0)';
        document.getElementById('browse-recipes-btn').addEventListener('click', () => {
             appNav.updateActiveLink('home');
        });
        document.getElementById('scan-product-btn').addEventListener('click', () => {
             appNav.updateActiveLink('products');
        });
        this.renderBars(true);
    }

    renderItems() {
        this.dom.noData.classList.add('hidden');
        this.dom.clearAllBtn.classList.remove('hidden');
        this.dom.headerCount.textContent = `Logged Items (${this.sessionData.list.length})`;
        this.dom.listContainer.innerHTML = this.sessionData.list.map((m, i) => `
            <div class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all">
                <div class="flex items-center gap-4">
                    <img src="${m.thumbnail}" class="w-14 h-14 rounded-xl object-cover">
                    <div>
                        <p class="font-semibold text-gray-900">${m.name}</p>
                        <p class="text-sm text-gray-500">${m.servings} serving • <span class="text-emerald-600">${m.type}</span></p>
                        <p class="text-xs text-gray-400 mt-1">${m.loggedAt}</p>
                    </div>
                </div>
                <div class="flex items-center gap-4">
                    <div class="text-right">
                        <p class="text-lg font-bold text-emerald-600">${Math.round(m.nutrition.calories * m.servings)}</p>
                        <p class="text-xs text-gray-500">kcal</p>
                    </div>
                    <div class="hidden md:flex gap-2 text-xs text-gray-500">
                        <span class="px-2 py-1 bg-blue-50 rounded">${Math.round(m.nutrition.protein * m.servings)}g P</span>
                        <span class="px-2 py-1 bg-amber-50 rounded">${Math.round(m.nutrition.carbs * m.servings)}g C</span>
                    </div>
                    <button class="rm-btn text-gray-400 hover:text-red-500 p-2" data-idx="${i}">
                        <i class="fa fa-trash-can"></i>
                    </button>
                </div>
            </div>`).join('');
        this.dom.listContainer.querySelectorAll('.rm-btn').forEach(btn => {
            btn.addEventListener('click', () => this.deleteEntry(parseInt(btn.dataset.idx)));
        });
        this.renderBars(false);
    }

    renderBars(isEmpty) {
        const macros = isEmpty ? 
            [ {l:'Calories',v:0,m:2000,c:'emerald'}, {l:'Protein',v:0,m:50,c:'blue'}, {l:'Carbs',v:0,m:250,c:'amber'}, {l:'Fat',v:0,m:65,c:'purple'} ] :
            [ 
                {l:'Calories',v:this.sessionData.cal,m:2000,c:'emerald'}, 
                {l:'Protein',v:this.sessionData.pro,m:50,c:'blue'}, 
                {l:'Carbs',v:this.sessionData.carbs,m:250,c:'amber'}, 
                {l:'Fat',v:this.sessionData.fat,m:65,c:'purple'} 
            ];
        this.dom.progressArea.innerHTML = macros.map(m => {
            const pct = Math.min((m.v / m.m) * 100, 100);
            const isOver = pct >= 100;
            return `
            <div class="${isOver ? 'bg-red-50' : `bg-${m.c}-50`} rounded-xl p-4">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-semibold text-gray-700">${m.l}</span>
                    <span class="text-sm text-gray-500">${Math.round(m.v)} / ${m.m}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2.5">
                    <div class="${isOver ? 'bg-red-500' : `bg-${m.c}-500`} h-2.5 rounded-full" style="width: ${pct}%"></div>
                </div>
            </div>`;
        }).join('');
    }

    renderHistory() {
        const store = this.readStorage();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const stats = { totalCal: 0, items: 0, daysOnTarget: 0 };
        let gridHtml = '<div class="grid grid-cols-7 gap-2">';
        for(let i=6; i>=0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const k = d.toISOString().split('T')[0];
            const data = store[k];
            const hasData = !!data;
            const isToday = k === this.getStorageKey();
            if(hasData) {
                stats.totalCal += data.totalCalories;
                stats.items += data.meals.length;
                if(data.totalCalories >= 1800 && data.totalCalories <= 2200) stats.daysOnTarget++;
            }
            gridHtml += `
                <div class="text-center ${isToday ? 'bg-indigo-100 rounded-xl' : ''}">
                    <p class="text-xs text-gray-500 mb-1">${days[d.getDay()]}</p>
                    <p class="text-sm font-medium text-gray-900">${d.getDate()}</p>
                    <div class="mt-2 ${hasData ? 'text-emerald-600' : 'text-gray-300'}">
                        <p class="text-lg font-bold">${hasData ? Math.round(data.totalCalories) : 0}</p>
                        <p class="text-xs">kcal</p>
                    </div>
                </div>`;
        }
        gridHtml += '</div>';
        this.dom.chartWrapper.innerHTML = gridHtml;
        this.dom.summaryStats.innerHTML = `
          <div class="bg-white rounded-xl p-4 border-2 border-gray-200">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center"><i class="text-emerald-600 text-xl fa fa-chart-line"></i></div>
              <div><p class="text-sm text-gray-500">Weekly Avg</p><p class="text-xl font-bold text-gray-900">${Math.round(stats.totalCal/7)} kcal</p></div>
            </div>
          </div>
          <div class="bg-white rounded-xl p-4 border-2 border-gray-200">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center"><i class="text-blue-600 text-xl fa fa-utensils"></i></div>
              <div><p class="text-sm text-gray-500">Total Items</p><p class="text-xl font-bold text-gray-900">${stats.items} items</p></div>
            </div>
          </div>
          <div class="bg-white rounded-xl p-4 border-2 border-gray-200">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center"><i class="text-purple-600 text-xl fa fa-bullseye"></i></div>
              <div><p class="text-sm text-gray-500">Days On Goal</p><p class="text-xl font-bold text-gray-900">${stats.daysOnTarget} / 7</p></div>
            </div>
          </div>`;
    }
}