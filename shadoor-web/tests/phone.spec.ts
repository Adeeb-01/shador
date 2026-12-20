import {test,expect,type Page,type Locator} from '@playwright/test'

test.beforeEach(async({},info)=>{
 test.skip(info.project.name!=='mobile-ar','Phone controls')
})
test.setTimeout(80000)
const url=process.env.SHADOOR_URL??'/'

async function swipe(page:Page,el:Locator,dx:number,dy:number){
 const box=await el.boundingBox()
 if(!box)throw Error('Missing swipe target')
 const session=await page.context().newCDPSession(page)
 const x=box.x+box.width/2-dx/2,y=box.y+box.height/2
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
 for(let i=1;i<=12;i++){
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/12,y:y+dy*i/12}]})
  await page.waitForTimeout(22)
 }
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await session.detach()
}

test('Native RTL swipes, drawer and camera selection keep the image local',async({page})=>{
 const requests:string[]=[]
 page.on('request',req=>{if(req.method()==='POST'&&req.url().includes('/api/'))requests.push(req.url())})
 await page.goto(url)
 await page.locator('#design').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
 const gallery=page.locator('.examples')
 const chosen=gallery.locator('[aria-pressed=true]')
 await expect(gallery).toBeInViewport({ratio:.9})
 await expect(page.locator('.spaceTabs button').first()).toHaveAttribute('aria-pressed','true')
 await swipe(page,gallery,235,0)
 await expect(chosen).toContainText('المقاهي')
 await expect(page.locator('.designer')).toHaveCount(0)
 await page.waitForTimeout(500)
 await swipe(page,gallery,-230,0)
 await expect(chosen).toContainText('البيوت')
 await page.waitForTimeout(500)
 await chosen.locator('.create').tap()
 await expect(page.locator('.designer .loaded')).toBeVisible({timeout:30000})
 const grip=page.locator('.sheetPull')
 await expect(grip).toBeInViewport()
 await page.waitForTimeout(650)
 await swipe(page,grip,0,66)
 await expect(grip).toHaveAttribute('aria-expanded','false')
 await expect(page.locator('.swatches')).toBeHidden()
 await swipe(page,grip,0,-66)
 await expect(grip).toHaveAttribute('aria-expanded','true')
 await expect(page.locator('.swatches')).toBeVisible()
 await expect(page.locator('.controls .action')).toBeInViewport({ratio:.98})
 await page.locator('.controls .action').tap()
 await expect(page.locator('.studioBody label').first()).toBeHidden()
 const picked=page.waitForEvent('filechooser')
 await page.locator('.takePhoto').tap()
 const chooser=await picked
 expect(await chooser.element().getAttribute('capture')).toBe('environment')
 await chooser.setFiles('public/media/dining.webp')
 await expect(page.locator('.photoStage img')).toBeVisible()
 await expect(page.locator('.studioBody label').first()).toBeVisible()
 await page.getByText('إظهار الأصل',{exact:true}).tap()
 await expect(page.getByText('اعتمد المعاينة')).toBeDisabled()
 await page.getByText('حذف صورتي',{exact:true}).tap()
 await expect(page.locator('.photoStage img')).toHaveCount(0)
 await expect(page.locator('.pickPhoto')).toBeVisible()
 await page.locator('dialog .exit').tap()
 expect(requests).toEqual([])
})

test('Compact layout and quote action remain usable at 320px',async({page})=>{
 await page.setViewportSize({width:320,height:640})
 await page.goto(url)
 await page.locator('.heroButton').tap()
 await expect(page.locator('.spaceTabs')).toBeInViewport()
 await page.locator('.examples .create').tap()
 await expect(page.locator('.controls .action')).toBeInViewport({ratio:.98})
 await page.locator('.controls .action').tap()
 await expect(page.locator('.pickPhoto')).toBeInViewport({ratio:.98})
 await page.locator('.exit').tap()
 await expect(page.locator('header .price')).toBeInViewport()
 await page.locator('header .price').tap()
 await expect(page.locator('.quote form')).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320)
})

test('3G gets a lighter film, data saving skips automatic video',async({page})=>{
 await page.addInitScript(()=>{
  const connection=Object.assign(new EventTarget(),{effectiveType:'3g',saveData:false})
  Object.defineProperty(navigator,'connection',{value:connection,configurable:true})
 })
 const lightFilm=page.waitForRequest(/\/media\/mobile\/flight(-small)?\.mp4$/)
 await page.goto(url)
 await lightFilm
 await expect(page.locator('.hero video')).toHaveCSS('opacity','1')
 await page.evaluate(()=>{
  const connection=(navigator as Navigator & {connection:EventTarget & {saveData:boolean}}).connection
  connection.saveData=true;connection.dispatchEvent(new Event('change'))
 })
 await expect(page.locator('.hero video')).toHaveCount(0)
 await expect(page.locator('.heroTrack')).toHaveClass(/still/)
 await expect(page.locator('.factory video')).not.toHaveAttribute('src',/mp4/)
 await page.locator('.materials button').nth(2).tap()
 await expect(page.locator('.playTrack')).toBeVisible()
 await page.locator('.playTrack').tap()
 await expect(page.locator('.macro video')).toHaveAttribute('src',/track.mp4/)
 await expect.poll(()=>page.locator('.macro video').evaluate((v:HTMLVideoElement)=>v.currentTime)).toBeGreaterThan(0)
})
