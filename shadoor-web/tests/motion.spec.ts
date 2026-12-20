import {test, expect} from '@playwright/test'

test('Short reversible descent, or a still photo, then the three spaces',async({page},info)=>{
 test.setTimeout(90000)
 await page.goto(process.env.SHADOOR_URL??'/')
 const plate=page.locator('.hero .landscape')
 const distance=await page.locator('#home').evaluate(el=>el.clientHeight-innerHeight)
 await expect(plate).toHaveCSS('opacity','1')
 await expect(page.getByRole('link',{name:'استكشف المظلات'})).toBeInViewport()
 if(info.project.name==='reduced-motion'){
  expect(distance).toBeLessThanOrEqual(1)
  await expect(page.locator('.hero')).toHaveCSS('position','relative')
  await expect(page.locator('.hero canvas,.hero video')).toHaveCount(0)
 }else{
  expect(distance).toBeGreaterThan(0)
  expect(distance).toBeLessThan((await page.evaluate(()=>innerHeight))*.7)
  await expect(page.locator('.hero canvas')).toHaveCount(0)
  const film=page.locator('.hero video')
  await expect(film).toHaveCSS('opacity','1',{timeout:20000})
  const bounds=await film.evaluate(v=>{
   const rect=v.getBoundingClientRect()
   return {left:rect.left,right:rect.right,screen:innerWidth}
  })
  expect(bounds.left).toBeLessThanOrEqual(1)
  expect(bounds.right).toBeGreaterThanOrEqual(bounds.screen-1)
  const original=await film.elementHandle()
  for(const p of [.5,1,.25,0]){
   await page.evaluate(top=>scrollTo({top,behavior:'instant'}),distance*p)
   await expect.poll(()=>film.evaluate((v:HTMLVideoElement)=>v.seeking?-1:v.currentTime),{timeout:10000}).toBeCloseTo(p*3.2,1)
   await expect(plate).toHaveCSS('opacity','1')
   await expect(page.locator('.heroText')).toBeInViewport()
  }
  expect(await film.evaluate((el,node)=>el===node,original)).toBeTruthy()
 }
 await page.locator('.heroButton').click()
 await expect(page.locator('.examples button')).toHaveCount(3)
 await expect(page.locator('.examples button').first()).toBeInViewport({ratio:.7,timeout:15000})
 await expect(page.locator('.designer')).toHaveCount(0)
 if(info.project.name==='mobile-ar')await page.locator('.spaceTabs button').nth(1).tap()
 else await page.locator('.examples button').nth(1).click()
 await expect(page.locator('.examples button').nth(1)).toHaveAttribute('aria-pressed','true')
 await expect(page.locator('.designer')).toHaveCount(0)
 for(const i of [1,2,3,0]){
  const tab=page.locator('.materials button').nth(i)
  await tab.click()
  await expect(tab).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.macro img,.macro video')).toBeVisible()
 }
 await page.locator('#factory button').click()
 await expect(page.locator('dialog video')).toBeVisible()
 await page.keyboard.press('Escape')
 await expect(page.locator('dialog')).not.toBeVisible()
 if(info.project.name==='mobile-ar'){
  await page.getByRole('button',{name:'القائمة'}).click()
  await page.locator('.menuBody .action').click()
  await expect(page.locator('dialog input[name=phone]')).toBeVisible()
 }
})
