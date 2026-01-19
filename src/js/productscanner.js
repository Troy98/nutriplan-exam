import { myLog } from './main.js';
const SCORES = {
    a: { bg: 'bg-green-500', label: 'Excellent', color: '#038141' },
    b: { bg: 'bg-lime-500', label: 'Good', color: '#85bb2f' },
    c: { bg: 'bg-yellow-500', label: 'Average', color: '#fecb02' },
    d: { bg: 'bg-orange-500', label: 'Poor', color: '#ee8100' },
    e: { bg: 'bg-red-500', label: 'Bad', color: '#e63e11' },
    unknown: { bg: 'bg-gray-400', label: 'Unknown', color: '#999' }
};

const NOVA = {
    1: { bg: 'bg-green-500', label: 'Unprocessed', color: '#038141' },
    2: { bg: 'bg-lime-500', label: 'Processed Ingredients', color: '#85bb2f' },
    3: { bg: 'bg-yellow-500', label: 'Processed', color: '#ee8100' },
    4: { bg: 'bg-red-500', label: 'Ultra-processed', color: '#e63e11' },
    unknown: { bg: 'bg-gray-400', label: 'Unknown', color: '#999' }
};

const CATEGORIES = [
  'bg-gradient-to-r from-amber-500 to-orange-500', 'bg-gradient-to-r from-blue-500 to-cyan-500',
  'bg-gradient-to-r from-purple-500 to-pink-500', 'bg-gradient-to-r from-sky-400 to-blue-500',
  'bg-gradient-to-r from-red-500 to-rose-500', 'bg-gradient-to-r from-green-500 to-emerald-500',
  'bg-gradient-to-r from-amber-600 to-yellow-500', 'bg-gradient-to-r from-red-600 to-rose-600',
  'bg-gradient-to-r from-cyan-500 to-blue-600', 'bg-gradient-to-r from-orange-500 to-red-500'
];

export class ScanPage {
    constructor() {
        this.ui = {
            panel: document.getElementById('products-section'),
            grid: document.getElementById('products-grid'),
            counter: document.getElementById('products-count'),
            loader: document.getElementById('products-loading'),
            empty: document.getElementById('products-empty'),
            modal: document.getElementById('product-detail-modal'),
            searchIn: document.getElementById('product-search-input'),
            searchBtn: document.getElementById('search-product-btn'),
            barcodeIn: document.getElementById('barcode-input'),
            barcodeBtn: document.getElementById('lookup-barcode-btn'),
            catBtns: document.querySelectorAll('.product-category-btn'),
            scoreBtns: document.querySelectorAll('.nutri-score-filter')
        };
        this.cache = { all: [], filtered: [] };
        this.bind();
        this.toggle(false);
    }

    bind() {
        const triggerSearch = () => {
            this.setLoading(true);
            this.queryProducts();
        };        
        this.ui.searchBtn.addEventListener('click', triggerSearch);
        this.ui.searchIn.addEventListener('keydown', (e) => e.key === 'Enter' && triggerSearch());
        const triggerBarcode = () => {
            this.setLoading(true);
            this.scanBarcode();
        };
        this.ui.barcodeBtn.addEventListener('click', triggerBarcode);
        this.ui.barcodeIn.addEventListener('keydown', (e) => e.key === 'Enter' && triggerBarcode());
        this.ui.catBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setLoading(true);
                this.loadCategory((btn.getAttribute('data-category') || '').replace('_', ' '));
            });
        });
        this.ui.scoreBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const grade = btn.getAttribute('data-grade');
                this.applyGradeFilter(grade);
                this.ui.scoreBtns.forEach(b => b.classList.remove('ring-2', 'ring-gray-900'));
                btn.classList.add('ring-2', 'ring-gray-900');
            });
        });
        this.ui.modal.addEventListener('click', (e) => {
            if (e.target === this.ui.modal) this.ui.modal.classList.add('loading');
        });
    }

    toggle(show) {
        if(show) {
            this.ui.panel.classList.remove('hidden');
        } else {
            this.ui.panel.classList.add('hidden');
        }
    }

    setLoading(isLoading) {
        if (isLoading) {
            this.ui.empty.classList.add('hidden');
            this.ui.grid.classList.add('hidden');
            this.ui.loader.classList.remove('hidden');
        } else {
            this.ui.loader.classList.add('hidden');
        }
    }

    async queryProducts() {
        try {
            const q = this.ui.searchIn.value.toLowerCase();
            const res = await fetch(`https://nutriplan-api.vercel.app/api/products/search?q=${q}&page=1&limit=24`);
            const data = await res.json();
            this.ui.counter.textContent = `Found ${data.pagination.total} for "${q}"`;
            this.updateGrid(data.results);
        } catch (error) {
            console.error(error);
        }
    }

    async scanBarcode() {
        try {
            const code = this.ui.barcodeIn.value;
            const res = await fetch(`https://nutriplan-api.vercel.app/api/products/barcode/${code}`);
            const data = await res.json();
            this.ui.counter.textContent = `Found product: ${data.result.name}`;
            this.updateGrid([data.result]);
        } catch (error) {
            console.error(error);
        }
    }

    async loadCategory(cat) {
        try {
            const res = await fetch(`https://nutriplan-api.vercel.app/api/products/category/${cat}`);
            const data = await res.json();
            this.updateGrid(data.results);
        } catch (error) {
            console.error(error);
        }
    }

    applyGradeFilter(grade) {
        if(!grade) {
            this.displayItems(this.cache.all);
        } else {
            const filtered = this.cache.all.filter(p => p.nutritionGrade === grade);
            this.displayItems(filtered);
        }
    }

    updateGrid(items) {
        this.cache.all = items;
        this.cache.filtered = items;
        this.displayItems(items);
        this.setLoading(false);
    }

    displayItems(items) {
        if (!items || items.length === 0) {
            this.ui.empty.classList.remove('hidden');
            this.ui.grid.classList.add('hidden');
            return;
        }

        this.ui.empty.classList.add('hidden');
        this.ui.grid.classList.remove('hidden');
        this.ui.grid.innerHTML = items.map(p => {
            const grade = p.nutritionGrade || 'unknown';
            const nova = p.novaGroup || 'unknown';
            const scoreClass = SCORES[grade] ? SCORES[grade].bg : SCORES['unknown'].bg;
            const novaClass = NOVA[nova] ? NOVA[nova].bg : NOVA['unknown'].bg;
            return `
            <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                 data-barcode="${p.barcode}">
              <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                <img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${p.image}" loading="lazy" />
                <div class="absolute top-2 left-2 ${scoreClass} text-white text-xs font-bold px-2 py-1 rounded uppercase">
                  Nutri-Score ${grade}
                </div>
                ${nova !== 'unknown' ? `
                <div class="absolute top-2 right-2 ${novaClass} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${nova}">
                  ${nova}
                </div>` : ''}
              </div>
              <div class="p-4">
                <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${p.brand}</p>
                <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${p.name}</h3>
                <div class="grid grid-cols-4 gap-1 text-center">
                  ${this.renderMiniStat('Protein', p.nutrients.protein, 'emerald')}
                  ${this.renderMiniStat('Carbs', p.nutrients.carbs, 'blue')}
                  ${this.renderMiniStat('Fat', p.nutrients.fat, 'purple')}
                  ${this.renderMiniStat('Sugar', p.nutrients.sugar, 'orange')}
                </div>
              </div>
            </div>`;
        }).join('');

        this.ui.grid.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', () => {
                this.ui.modal.classList.remove('loading');
                this.openModal(card.dataset.barcode);
            });
        });
    }

    renderMiniStat(label, val, color) {
        return `
        <div class="bg-${color}-50 rounded p-1.5">
            <p class="text-xs font-bold text-${color}-700">${val}g</p>
            <p class="text-[10px] text-gray-500">${label}</p>
        </div>`;
    }

    async openModal(barcode) {
        try {
            const res = await fetch(`https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`);
            const data = await res.json();
            const p = data.result;
            const logItem = {
                id_barcode: p.barcode, category: p.brand, name: p.name, type: 'Product',
                servings: 1, thumbnail: p.image,
                nutrition: {
                    calories: p.nutrients.calories, carbs: p.nutrients.carbs,
                    fat: p.nutrients.fat, protein: p.nutrients.protein
                }
            };
            const nStyle = SCORES[p.nutritionGrade] || SCORES['unknown'];
            const navStyle = NOVA[p.novaGroup] || NOVA['unknown'];
            this.ui.modal.innerHTML = `
             <div class="bg-white rounded-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div class="p-6">
                <div class="flex items-start gap-6 mb-6">
                  <div class="w-32 h-32 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img src="${p.image}" class="w-full h-full object-contain">
                  </div>
                  <div class="flex-1">
                    <p class="text-sm text-emerald-600 font-semibold mb-1">${p.brand}</p>
                    <h2 class="text-2xl font-bold text-gray-900 mb-2">${p.name}</h2>
                    <p class="text-sm text-gray-500 mb-3">100 g</p>
                    <div class="flex items-center gap-3">
                      <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: ${nStyle.color}20">
                        <span class="w-8 h-8 rounded flex items-center justify-center text-white font-bold" style="background-color: ${nStyle.color}">${p.nutritionGrade}</span>
                        <div><p class="text-xs font-bold" style="color: ${nStyle.color}">Nutri-Score</p><p class="text-[10px] text-gray-600">${nStyle.label}</p></div>
                      </div>
                      ${p.novaGroup ? `
                      <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: ${navStyle.color}20">
                        <span class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold" style="background-color: ${navStyle.color}">${p.novaGroup}</span>
                        <div><p class="text-xs font-bold" style="color: ${navStyle.color}">NOVA</p><p class="text-[10px] text-gray-600">${navStyle.label}</p></div>
                      </div>` : ''}
                    </div>
                  </div>
                  <button class="close-modal text-gray-400 hover:text-gray-600"><i class="text-2xl fa fa-xmark"></i></button>
                </div>
                <div class="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 mb-6 border border-emerald-200">
                  <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2"><i class="text-emerald-600 fa fa-chart-pie"></i> Nutrition Facts <span class="text-sm font-normal text-gray-500">(per 100g)</span></h3>
                  <div class="text-center mb-4 pb-4 border-b border-emerald-200">
                    <p class="text-4xl font-bold text-gray-900">${p.nutrients.calories}</p><p class="text-sm text-gray-500">Calories</p>
                  </div>
                  <div class="grid grid-cols-4 gap-4">
                    ${this.renderStatBar(p.nutrients.protein, 'Protein', 'emerald')}
                    ${this.renderStatBar(p.nutrients.carbs, 'Carbs', 'blue')}
                    ${this.renderStatBar(p.nutrients.fat, 'Fat', 'purple')}
                    ${this.renderStatBar(p.nutrients.sugar, 'Sugar', 'orange')}
                  </div>
                </div>
                <div class="flex gap-3">
                  <button class="add-log-btn flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all"><i class="mr-2 fa fa-plus"></i>Log This Food</button>
                  <button class="close-modal flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all">Close</button>
                </div>
              </div>
            </div>`;
            this.ui.modal.querySelectorAll('.close-modal').forEach(b => b.addEventListener('click', () => this.ui.modal.classList.add('loading')));
            this.ui.modal.querySelector('.add-log-btn').addEventListener('click', () => {
                 this.ui.modal.classList.add('loading');
                 const now = new Date();
                 logItem.loggedAt = `${(h => h % 12 || 12)(now.getHours())}:${now.getMinutes().toString().padStart(2, '0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
                 myLog.addEntry(logItem);
                 new Notyf({position: {x: 'right', y: 'bottom'}}).success(`${logItem.name} added!`);
            });

        } catch (error) {
            console.error(error);
        }
    }

    renderStatBar(val, label, color) {
        return `
        <div class="text-center">
            <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div class="bg-${color}-500 h-2 rounded-full" style="width: ${Math.min((Number(val)/100)*100, 100)}%"></div>
            </div>
            <p class="text-lg font-bold text-${color}-600">${val}g</p>
            <p class="text-xs text-gray-500">${label}</p>
        </div>`;
    }
}