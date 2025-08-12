const puppeteer = require('puppeteer');

(async () => {
    const email = '@gmail.com';
    const password = '';
    const company = 'Deloitte';
  
    const browser = await puppeteer.launch({
      headless: false,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  
    const page = await browser.newPage();
    await page.goto('https://www.linkedin.com/login');
  
    // Login
    await page.type('#username', email, { delay: 100 });
    await page.type('#password', password, { delay: 100 });
    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    ]);
  
  
  
    //console.log('⚠️ Wait 15 seconds to complete 2FA on the phone if needed...');
    //await new Promise(resolve => setTimeout(resolve, 15000));
  
  
  
  
    // query search
    const query = `account manager ${company}`;
    const searchUrl = `https://www.linkedin.com/search/results/PEOPLE/?keywords=${encodeURIComponent(query)}`;
    await page.goto(searchUrl, { waitUntil: 'domcontentloaded' });
    
    // wait cards
    await page.waitForSelector('ul[role="list"] > li', { timeout: 10000 });
    
    // extract all person
    const results = await page.$$eval('ul[role="list"] > li', (items) =>
      items
        .map(item => {
          const nameSpan = item.querySelector('a[href*="/in/"] span[aria-hidden="true"]');
          const profileAnchor = item.querySelector('div.display-flex.align-items-center a[href*="/in/"]');
          const headlineEl = item.querySelector('div.t-14.t-black.t-normal');
    
          return {
            name: nameSpan?.innerText?.trim() || '',
            headline: headlineEl?.innerText?.trim() || '',
            profileUrl: profileAnchor?.href || ''
          };
        })
        .filter(p => !(p.name === '' && p.headline === '' && p.profileUrl === ''))
    );
    
    console.log('\n Found Results:\n');
    console.log(JSON.stringify(results, null, 2));
    
    await browser.close();
})();
