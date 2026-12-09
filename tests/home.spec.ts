import { test, expect, open, noOverflow } from './support'
test('the homepage: introduction, four featured case studies with results, then the Playground link',async({page})=>{
  await open(page,'/')
  await expect(page.locator('.home-intro p')).toHaveCount(3)
  await expect(page.locator('.home-intro')).toContainText('graduated in three years')
  const featured=page.locator('#selected-work .plane');await expect(featured).toHaveCount(4)
  expect(await featured.evaluateAll(es=>es.map(e=>e.getAttribute('href')))).toEqual(['/work/valiance','/work/merchandising-platform','/work/extended-cognition','/work/pdr-control'])
  await expect(page.locator('#selected-work .plane__outcome')).toHaveCount(4)
  await expect(page.locator('#selected-work .plane__context')).toHaveCount(4)
  await expect(page.locator('.playground-band a[href="/playground"]')).toBeVisible()
  await noOverflow(page)
})
test('the Playground: six tiles with unique destinations, including the films and drawings site',async({page})=>{
  await open(page,'/playground')
  await expect(page.locator('h1')).toHaveText('Playground')
  const links=page.locator('.plane');await expect(links).toHaveCount(6)
  const hrefs=await links.evaluateAll(es=>es.map(e=>e.getAttribute('href')))
  expect(new Set(hrefs).size).toBe(6)
  expect(hrefs).toContain('/creative/')
  await noOverflow(page)
})
test('the grid: featured in order, two to a row, footage in view and posters under reduced motion',async({page,isMobile})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});await open(page,'/')
  const items=page.locator('.work-grid__item')
  expect(await items.evaluateAll(es=>es.map(e=>(e as HTMLElement).dataset.id))).toEqual(['ai-leasing-agent','merchandising-platform','extended-cognition','pdr-control'])
  if(!isMobile){
    const rows=await items.evaluateAll(es=>{
      const by=new Map<number,DOMRect[]>()
      for(const e of es){const r=e.getBoundingClientRect();const k=Math.round(r.top);by.set(k,[...(by.get(k)??[]),r])}
      const w=document.documentElement.clientWidth
      return [...by.values()].map(rs=>({n:rs.length,off:Math.abs(rs[0].left-(w-rs[rs.length-1].right))}))
    })
    expect(rows.map(r=>r.n)).toEqual([2,2])
    for(const r of rows)expect(r.off).toBeLessThan(2)
  }
  // Footage is loaded for a tile once it is in view, and an ordinary scroll ends with the footer after the last row.
  await page.locator('.work-grid__item[data-id="merchandising-platform"]').scrollIntoViewIfNeeded()
  await expect.poll(()=>page.locator('.work-grid__item[data-id="merchandising-platform"] video').evaluate(v=>v.hasAttribute('src'))).toBe(true)
  // An ordinary scroll to the end shows the footer whole, after the last row. (Scrolled explicitly: with three full rows
  // the footer is already in view once the last row is, so scrollIntoViewIfNeeded no longer moves the page; 2026-11-04.)
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
  await expect.poll(()=>page.evaluate(()=>Math.round(scrollY+innerHeight)>=document.documentElement.scrollHeight-1)).toBe(true)
  await expect.poll(()=>page.evaluate(()=>{const f=document.querySelector('.site-end')!.getBoundingClientRect();const last=document.querySelector('.playground-band')!.getBoundingClientRect();return f.top>=last.bottom&&f.bottom<=innerHeight+1})).toBe(true)
  await noOverflow(page)
  // Reduced motion: posters only.
  await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await page.locator('.site-end').scrollIntoViewIfNeeded();await page.waitForTimeout(500)
  expect(await page.locator('.work-grid video[src]').count()).toBe(0)
})
