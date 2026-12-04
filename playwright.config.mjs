import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests',testMatch:'**/*.spec.mjs',timeout:60000,expect:{timeout:5000},
 fullyParallel:true,workers:process.env.CI?2:undefined,retries:0,
 reporter:[['list'],['html',{open:'never'}],['json',{outputFile:'audit-results/playwright.json'}]],
 use:{baseURL:'http://127.0.0.1:4173',browserName:'chromium',viewport:{width:1280,height:900},reducedMotion:'reduce',trace:'retain-on-failure',screenshot:'only-on-failure',serviceWorkers:'block'},
 webServer:{command:'npm run serve:test',url:'http://127.0.0.1:4173',reuseExistingServer:false,timeout:20000}
});
