import { SideMenu } from './menu.js';
import { AppNav } from './nav.js';
import { MealsPage } from './MealsPage.js';
import { MealInfo } from './mealdetails.js';
import { MyLog } from './foodlog.js';
import { ScanPage } from './productscanner.js';

export const loadingOverlay = document.getElementById('app-loading-overlay');

const pageHeader = document.getElementById('header');
const pageTitle = pageHeader.querySelector('div').querySelector('h1');
const pageSubtitle = pageHeader.querySelector('div').querySelector('p');

export const sideMenu = new SideMenu();
export const appNav = new AppNav();
export const mealsPage = new MealsPage();
export const mealInfo = new MealInfo();
export const scanPage = new ScanPage();
export const myLog = new MyLog();
export function navigateToSection(section) {
    const sectionMap = {
        'home': {
            title: 'Meals & Recipes',
            subtitle: 'Discover delicious and nutritious recipes tailored for you',
            action: () => {
                mealsPage.toggleVisibility(true);          
                if (mealInfo) mealInfo.toggleView(false);
                scanPage.toggle(false);
                myLog.toggle(false);
            }
        },
        'products': {
            title: 'Product Scanner',
            subtitle: 'Search packaged foods by name or barcode',
            action: () => {
                if (mealInfo) mealInfo.toggleView(false);
                mealsPage.toggleVisibility(false);
                scanPage.toggle(true);
                myLog.toggle(false);
            }
        },
        'foodlog': {
            title: 'Food Log',
            subtitle: 'Track your daily nutrition and food intake',
            action: () => {
                if (mealInfo) mealInfo.toggleView(false);
                mealsPage.toggleVisibility(false);
                scanPage.toggle(false);
                myLog.toggle(true);
            }
        }
    };
    const config = sectionMap[section];
    if (config) {
        pageTitle.textContent = config.title;
        pageSubtitle.textContent = config.subtitle;
        config.action();
    }
}
window.addEventListener('DOMContentLoaded', () => {
    if (appNav.lastVisited) {
        appNav.updateActiveLink(appNav.lastVisited);
    } else {
        appNav.updateActiveLink('home');
    }
});