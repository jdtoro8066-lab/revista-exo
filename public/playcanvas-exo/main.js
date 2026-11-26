import * as pc from 'playcanvas'

const canvas = document.getElementById('app')
const veil = document.getElementById('veil')
const startButton = document.getElementById('start')
const loading = document.getElementById('loading')
const notice = document.getElementById('notice')
const quest = document.getElementById('quest')
const status = document.getElementById('status')
const mapCanvas = document.getElementById('map')
const mapCtx = mapCanvas.getContext('2d')
const EXO_MODELS = {
  ivan: ['/models/IVAN_PRINCE_optimized.glb', 3.3],
  vasilisa: ['/models/vasilisa_optimized.glb', 3.2],
  koschei: ['/models/goshei_inmortal_v1_optimized.glb', 3.5],
  baba: ['/models/baba_yaga_web.glb', 3.5],
  wolf: ['/models/lobobon_web.glb', 2.5],
  bird: ['/models/ave_web.glb', 3.2],
}
const xz = (x,z) => ({x,z})
const runes = [xz(15,-13),xz(-16,13),xz(19,19)]
const runeColors = [new pc.Color(1,.73,.25),new pc.Color(.34,.9,.92),new pc.Color(.95,.5,.79)]
const npcs = [{id:'vasilisa',x:-13,z:-12},{id:'wolf',x:-12,z:16},{id:'baba',x:18,z:-17},{id:'bird',x:18,z:16}]
const newCharacters = [
  {id:'guardiana',name:'La guardiana del bordado',x:9,z:-22,primary:'#1d747a',trim:'#e8bb6c',accent:'#c8598d'},
  {id:'tejedor',name:'El tejedor de runas',x:-21,z:4,primary:'#713e72',trim:'#dfc98e',accent:'#53c3c9'},
]
const COLLIDER_RADIUS=.66
const ROCKS=[]
const state = {
  started:false, ready:false, avatar:'ivan', x:0, z:7, heading:180, yaw:0,
  runes:[false,false,false], quest:false, completed:false, pulse:0,
  cooldown:0, talk:false, time:0, inputs:new Set(), entities:new Map(), disposed:false, grounded:true, headingOffset:180,
}
let app, camera, avatarRoot, portalOrb, pulseEntity
const dist = (x,z,a,b) => Math.hypot(x-a,z-b)
function message(text, ms=2600) {
  notice.textContent=text
  notice.classList.add('active')
  clearTimeout(message.timer)
  message.timer=setTimeout(()=>notice.classList.remove('active'),ms)
}
function updateHud(){
  const found=state.runes.filter(Boolean).length
  quest.textContent=state.completed?'¡El corazón del bosque ha despertado!':state.quest
    ? 'Encuentra las 3 runas y regresa al altar central.'
    : 'Habla con Vasilisa al oeste del mapa para iniciar tu misión.'
  status.textContent='Runas: '+found+'/3 · Hechizo: '+(state.cooldown>0?'recargando':'listo')
}
const mat=(color,emission=0)=>{
  const m=new pc.StandardMaterial()
  const tint=color instanceof pc.Color ? color : new pc.Color().fromString(color)
  m.diffuse=tint
  m.emissive=tint
  m.emissiveIntensity=emission
  m.metalness=.03
  m.roughness=.86
  m.update()
  return m
}
function box(name,x,y,z,sx,sy,sz,color,parent=app.root){
  const e=new pc.Entity(name)
  e.addComponent('render',{type:'box',material:mat(color)})
  e.setLocalScale(sx,sy,sz);e.setLocalPosition(x,y,z)
  parent.addChild(e)
  return e
}
function primitive(name,type,x,y,z,sx,sy,sz,color,emission=0,parent=app.root){
  const e=new pc.Entity(name)
  e.addComponent('render',{type,material:mat(color,emission)})
  e.setLocalPosition(x,y,z);e.setLocalScale(sx,sy,sz)
  parent.addChild(e)
  return e
}
function tree(x,z,size){
  primitive('tronco','cylinder',x,.65*size,z,.48*size,1.3*size,.48*size,'#664a42')
  for(let k=0;k<3;k++){
    const e=primitive('pino','cone',x,(1.5+k*.6)*size,z,(2.2-k*.42)*size,2.4*size,(2.2-k*.42)*size,k%2?'#1a6267':'#194e62')
    e.setEulerAngles(0,k*15,0)
  }
}
function cottage(x,z,color='#96633f'){
  box('cabaña',x,1.4,z,4.8,2.8,4.2,color)
  const roof=primitive('techo','cone',x,3.35,z,6.9,2.45,6.9,'#753e5b')
  roof.setEulerAngles(0,45,0)
  box('puerta',x,1,z+2.15,1.1,2,.15,'#372d3b')
  const window=box('ventana',x-1.4,2,z+2.16,.8,.7,.1,'#e8bb70')
  window.render.material=mat('#e8bb70',.7)
}
/** New costumed inhabitants are original geometry, inspired by EXO's gold,
 * turquoise and magenta ornament language. Original GLB characters remain unchanged. */
function makeNewCharacter(info){
  const root=new pc.Entity(info.name)
  root.setPosition(info.x,0,info.z)
  app.root.addChild(root)
  // Silhouette: layered folk dress / tunic, ornamental headdress and woven belt.
  const skirt=primitive('vestimenta','cone',0,1.08,0,1.75,2.1,1.75,info.primary,0,root)
  skirt.setEulerAngles(0,45,0)
  primitive('capa','cone',0,1.62,-.35,1.58,2.35,1.22,info.accent,0,root)
  primitive('rostro','sphere',0,2.64,0,.72,.78,.67,'#dba88b',0,root)
  const hat=primitive('tocado','cone',0,3.16,0,1.18,1.2,1.1,info.primary,0,root)
  hat.setEulerAngles(0,45,0)
  box('banda de oro',0,2.02,.52,1.16,.16,.16,info.trim,root)
  box('pechera ornamental',0,1.63,.59,.38,.8,.13,info.trim,root)
  const gem=box('rombo central',0,1.68,.7,.29,.29,.13,info.accent,root)
  gem.setEulerAngles(0,0,45)
  for(let i=0;i<3;i++){
    const z=.61+i*.06
    box('bordado',(-.65+i*.65),.93,z,.14,.3,.1,info.trim,root)
  }
  const glow=new pc.Entity('halo ornamental')
  glow.addComponent('light',{type:'omni',color:new pc.Color(.6,.85,.75),intensity:.6,range:4})
  glow.setLocalPosition(0,2.5,0);root.addChild(glow)
}
function shrine(){
  primitive('altar','cylinder',0,.25,0,5,.5,5,'#47636b')
  primitive('altar interior','cylinder',0,.55,0,4.2,.13,4.2,'#bc9459')
  portalOrb=primitive('corazón','sphere',0,2.35,0,1.5,1.5,1.5,'#f4bb65',1.8)
  const lamp=new pc.Entity('luz altar')
  lamp.addComponent('light',{type:'omni',color:new pc.Color(1,.72,.42),intensity:7,range:12})
  lamp.setPosition(0,3.6,0);app.root.addChild(lamp)
}
function createWorld(){
  primitive('terreno','box',0,-.25,0,70,.5,70,'#315f57')
  primitive('camino central','cylinder',0,.014,0,27,.028,27,'#7c715e')
  primitive('bosque central','cylinder',0,.033,0,23,.03,23,'#346b5b')
  shrine()
  cottage(-17,-18)
  cottage(18,-16,'#77526b')
  cottage(-14,20,'#8a614b')
  const spots=[]
  for(let i=0;i<72;i++){
    const a=i*2.39996, r=16+Math.sqrt(i/72)*17
    const x=Math.sin(a)*r,z=Math.cos(a)*r
    if(Math.abs(x)<5||Math.abs(z)<5)continue
    if(npcs.some(n=>dist(x,z,n.x,n.z)<5))continue
    if(newCharacters.some(n=>dist(x,z,n.x,n.z)<5))continue
    if(runes.some(n=>dist(x,z,n.x,n.z)<4))continue
    if([[-17,-18],[18,-16],[-14,20]].some(n=>dist(x,z,n[0],n[1])<6))continue
    spots.push(xz(x,z));tree(x,z,.7+(i%4)*.12)
  }
  for(let i=0;i<24;i++){
    const a=i*2.2,r=12+(i%4)*5,x=Math.cos(a)*r,z=Math.sin(a)*r
    const size=.7+(i%3)*.25
    ROCKS.push({x,z,r:size*.9})
    primitive('roca','sphere',x,.28,z,size,.57,size,'#758581')
  }
  state.treeSpots=spots
  newCharacters.forEach(makeNewCharacter)
  state.runeEntities=runes.map((p,i)=>{
    primitive('pedestal','cylinder',p.x,.3,p.z,1.9,.6,1.9,'#3f6169')
    const e=primitive('runa','sphere',p.x,1.8,p.z,.8,1.15,.8,runeColors[i],1.9)
    const light=new pc.Entity('luz runa')
    light.addComponent('light',{type:'omni',color:runeColors[i],intensity:4.3,range:5.5})
    light.setPosition(p.x,2.2,p.z)
    app.root.addChild(light)
    return {e,light}
  })
  pulseEntity=primitive('pulso mágico','sphere',0,.6,0,1,1,1,'#f9e5aa',1)
  pulseEntity.enabled=false
}
async function createEngine(){
  if(state.ready)return
  const device=await pc.createGraphicsDevice(canvas,{deviceTypes:[pc.DEVICETYPE_WEBGL2],antialias:true})
  device.maxPixelRatio=Math.min(window.devicePixelRatio||1,1.75)
  const opts=new pc.AppOptions()
  opts.graphicsDevice=device
  opts.componentSystems=[pc.RenderComponentSystem,pc.CameraComponentSystem,pc.LightComponentSystem]
  opts.resourceHandlers=[pc.TextureHandler,pc.ContainerHandler]
  app=new pc.AppBase(canvas)
  app.init(opts)
  app.setCanvasResolution(pc.RESOLUTION_AUTO)
  app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW)
  app.start()
  app.scene.ambientLight=new pc.Color(.52,.7,.72)
  camera=new pc.Entity('cámara tercera persona')
  camera.addComponent('camera',{clearColor:new pc.Color(.44,.69,.74),fov:63,nearClip:.1,farClip:125})
  camera.setPosition(0,8,15)
  app.root.addChild(camera)
  const sun=new pc.Entity('sol')
  sun.addComponent('light',{type:'directional',color:new pc.Color(1,.9,.71),intensity:2.7,castShadows:false})
  sun.setEulerAngles(48,24,0);app.root.addChild(sun)
  const fill=new pc.Entity('luz ambiente')
  fill.addComponent('light',{type:'directional',color:new pc.Color(.54,.85,1),intensity:.75})
  fill.setEulerAngles(-25,95,0);app.root.addChild(fill)
  createWorld()
  avatarRoot=new pc.Entity('avatar de EXO')
  app.root.addChild(avatarRoot)
  app.on('update',update)
  const resize=()=>app.resizeCanvas()
  window.addEventListener('resize',resize)
  state.cleanup=()=>{window.removeEventListener('resize',resize);app.off('update',update);app.destroy()}
  state.ready=true
}
function normalizeModel(model,height){
  // Bounds from the model's real mesh instances, preserving all original meshes and materials.
  let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity
  const components=model.findComponents('render')
  components.forEach(component=>(component.meshInstances||[]).forEach(inst=>{
    const b=inst.aabb
    if(!b)return
    minX=Math.min(minX,b.center.x-b.halfExtents.x)
    minY=Math.min(minY,b.center.y-b.halfExtents.y)
    minZ=Math.min(minZ,b.center.z-b.halfExtents.z)
    maxX=Math.max(maxX,b.center.x+b.halfExtents.x)
    maxY=Math.max(maxY,b.center.y+b.halfExtents.y)
    maxZ=Math.max(maxZ,b.center.z+b.halfExtents.z)
  }))
  if(!Number.isFinite(minY)||maxY-minY<.001)return
  const scale=height/(maxY-minY)
  model.setLocalScale(scale,scale,scale)
  model.setLocalPosition(-(minX+maxX)*.5*scale,-minY*scale,-(minZ+maxZ)*.5*scale)
}
const loadingMap=new Map()
function loadModel(id){
  if(loadingMap.has(id))return loadingMap.get(id)
  const [url,height]=EXO_MODELS[id]
  const p=new Promise(resolve=>{
    app.assets.loadFromUrlAndFilename(url,url.split('/').pop(),'container',(error,asset)=>{
      if(error||!asset?.resource){
        console.warn('Modelo EXO no disponible:',id,error)
        resolve(null)
        return
      }
      try {
        const entity=asset.resource.instantiateRenderEntity()
        normalizeModel(entity,height)
        resolve(entity)
      }catch(e){console.warn('Modelo EXO no instanciado:',id,e);resolve(null)}
    })
  })
  loadingMap.set(id,p)
  return p
}
function fallbackCharacter(parent,x,z,color='#edb994'){
  primitive('figura provisional','cone',x,1.35,z,1.4,2.65,1.4,color,0,parent)
  primitive('cabeza provisional','sphere',x,2.9,z,.7,.7,.7,'#f5d7ab',0,parent)
}
async function populate(){
  await selectAvatar('ivan')
  // NPCs load progressively; exploration starts before all models have downloaded.
  await Promise.all(npcs.map(async npc=>{
    const holder=new pc.Entity('NPC '+npc.id)
    holder.setPosition(npc.x,0,npc.z)
    app.root.addChild(holder)
    state.entities.set('npc-'+npc.id,holder)
    fallbackCharacter(holder,0,0,npc.id==='baba'?'#e2a2d1':'#6cc6ca')
    const character=await loadModel(npc.id)
    if(!character||state.disposed)return
    holder.children.slice().forEach(ch=>ch.destroy())
    holder.addChild(character)
  }))
}
async function selectAvatar(id){
  if(!EXO_MODELS[id])return
  state.avatar=id
  document.querySelectorAll('[data-avatar]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.avatar===id)))
  message('Avatar: '+({ivan:'Iván',vasilisa:'Vasilisa',koschei:'Koschéi',baba:'Baba Yagá',wolf:'Lobo Gris',bird:'Ave fantástica'}[id]),1300)
  const current=id
  const model=await loadModel(id)
  if(state.avatar!==current||state.disposed)return
  avatarRoot.children.slice().forEach(e=>e.destroy())
  if(model){
    // Duplicate the loaded character without mutating the GLB source.
    const duplicate=model.clone()
    avatarRoot.addChild(duplicate)
  }else fallbackCharacter(avatarRoot,0,0)
}
/** Capsule-like footprint against simplified obstacles. Use X/Z separation so
 * the avatar slides along walls instead of freezing on diagonal movement. */
function canMove(x,z){
  if(Math.abs(x)>32-COLLIDER_RADIUS||Math.abs(z)>32-COLLIDER_RADIUS)return false
  const insideBox=(cx,cz,hx,hz)=>{
    const px=Math.max(cx-hx,Math.min(x,cx+hx))
    const pz=Math.max(cz-hz,Math.min(z,cz+hz))
    return dist(x,z,px,pz)<COLLIDER_RADIUS
  }
  if([[-17,-18],[18,-16],[-14,20]].some(([a,b])=>insideBox(a,b,2.55,2.25)))return false
  if((state.treeSpots||[]).some(p=>dist(x,z,p.x,p.z)<1.08+COLLIDER_RADIUS))return false
  if(ROCKS.some(p=>dist(x,z,p.x,p.z)<p.r+COLLIDER_RADIUS))return false
  if(npcs.some(n=>dist(x,z,n.x,n.z)<1.2+COLLIDER_RADIUS))return false
  if(newCharacters.some(n=>dist(x,z,n.x,n.z)<1.1+COLLIDER_RADIUS))return false
  return true
}
function interact(){
  if(!state.started)return
  if(dist(state.x,state.z,newCharacters[0].x,newCharacters[0].z)<5){
    message('Guardiana: la geometría de la ropa protege las historias de EXO.',4000)
  }else if(dist(state.x,state.z,newCharacters[1].x,newCharacters[1].z)<5){
    message('Tejedor: cada rombo del bordado guarda un recuerdo.',4000)
  }else if(dist(state.x,state.z,-13,-12)<5.2){
    state.quest=true
    message('Vasilisa: encuentra las tres runas y vuelve al altar del bosque.',4200)
  } else if(dist(state.x,state.z,-12,16)<5.2){
    message('Lobo Gris: el sendero más corto no siempre es el más sabio.',3800)
  }else if(dist(state.x,state.z,18,-17)<5.2){
    message('Baba Yagá: solo quien pregunta encuentra mi verdadera puerta.',3800)
  }else if(dist(state.x,state.z,18,16)<5.2){
    message('Ave fantástica: toda historia necesita una chispa de luz.',3800)
  }else if(dist(state.x,state.z,0,0)<5&&state.quest&&state.runes.every(Boolean)){
    state.completed=true
    message('¡Misión completada! El corazón del bosque despierta.',5500)
  }else message(state.quest?'Sigue las runas luminosas y regresa al altar.':'Acércate a Vasilisa para recibir la misión.')
  updateHud()
}
function spell(){
  if(!state.started||state.cooldown>0)return
  state.pulse=.75;state.cooldown=1.4
  message('¡Pulso mágico de '+state.avatar.toUpperCase()+'!',1400)
}
function reset(){
  state.x=0;state.z=7;state.yaw=0;state.runes=[false,false,false];state.quest=false;state.completed=false
  state.pulse=0;state.cooldown=0
  state.runeEntities.forEach(({e,light})=>{e.enabled=true;light.enabled=true})
  updateHud();message('La aventura comienza de nuevo.')
}
function drawMap(){
  mapCtx.clearRect(0,0,180,180)
  mapCtx.fillStyle='#103b43';mapCtx.beginPath();mapCtx.arc(90,90,86,0,Math.PI*2);mapCtx.fill()
  mapCtx.strokeStyle='#b7aa77';mapCtx.lineWidth=13;mapCtx.beginPath();mapCtx.arc(90,90,35,0,Math.PI*2);mapCtx.stroke()
  const mark=(x,z,col,r=5)=>{mapCtx.fillStyle=col;mapCtx.beginPath();mapCtx.arc(90+x*2.25,90+z*2.25,r,0,Math.PI*2);mapCtx.fill()}
  npcs.forEach(n=>mark(n.x,n.z,'#d8a8db',4))
  newCharacters.forEach(n=>mark(n.x,n.z,'#f7cc79',4))
  runes.forEach((p,i)=>{if(!state.runes[i])mark(p.x,p.z,['#ffd077','#8af0f0','#f7a6e5'][i],5)})
  mark(0,0,'#f6cf82',5)
  mark(state.x,state.z,'#fff',6)
}
function update(dt){
  if(!state.started)return
  dt=Math.min(dt,.05);state.time+=dt;state.cooldown=Math.max(0,state.cooldown-dt)
  const keys=state.inputs
  const r=Number(keys.has('right'))-Number(keys.has('left'))
  const f=Number(keys.has('up'))-Number(keys.has('down'))
  const length=Math.hypot(r,f)
  const speed=keys.has('run')?8.4:5.1
  if(length){
    const dx=(Math.cos(state.yaw)*r+Math.sin(state.yaw)*f)/length
    const dz=(Math.sin(state.yaw)*r-Math.cos(state.yaw)*f)/length
    const nx=state.x+dx*speed*dt,nz=state.z+dz*speed*dt
    if(canMove(nx,state.z))state.x=nx
    if(canMove(state.x,nz))state.z=nz
    state.heading=Math.atan2(dx,dz)*180/Math.PI
  }
  if(keys.has('camera-left'))state.yaw-=dt*1.2
  if(keys.has('camera-right'))state.yaw+=dt*1.2
  avatarRoot.setPosition(state.x,0,state.z)
  avatarRoot.setEulerAngles(0,state.heading+state.headingOffset,0)
  const target=new pc.Vec3(state.x+Math.sin(state.yaw)*10,7,state.z+Math.cos(state.yaw)*10)
  camera.setPosition(new pc.Vec3().lerp(camera.getPosition(),target,1-Math.exp(-dt*7)))
  camera.lookAt(state.x,1.6,state.z)
  if(portalOrb){
    portalOrb.rotate(0,dt*45,dt*11)
    const s=1+Math.sin(state.time*1.8)*.15;portalOrb.setLocalScale(1.5*s,1.5*s,1.5*s)
  }
  state.runeEntities.forEach(({e,light},i)=>{
    if(state.runes[i])return
    e.setPosition(runes[i].x,1.8+Math.sin(state.time*2+i)*.3,runes[i].z)
    e.rotate(0,dt*70,0)
    if(state.quest&&dist(state.x,state.z,runes[i].x,runes[i].z)<2.2){
      state.runes[i]=true;e.enabled=false;light.enabled=false
      message(['Has recogido la runa dorada.','Has recogido la runa turquesa.','Has recogido la runa magenta.'][i])
      updateHud()
    }
  })
  if(state.pulse>0){
    state.pulse-=dt
    pulseEntity.enabled=true;pulseEntity.setPosition(state.x,.9,state.z)
    const s=1+(1-state.pulse/.75)*7
    pulseEntity.setLocalScale(s,.12,s)
  }else pulseEntity.enabled=false
  if(Math.floor(state.time*5)!==state.lastTick){
    state.lastTick=Math.floor(state.time*5)
    drawMap()
    if(state.cooldown===0)updateHud()
  }
}
function attachControls(){
  const mapping={w:'up',arrowup:'up',a:'left',arrowleft:'left',s:'down',arrowdown:'down',d:'right',arrowright:'right',shift:'run',q:'camera-left',c:'camera-right'}
  window.addEventListener('keydown',event=>{
    if(document.activeElement?.tagName==='INPUT')return
    const key=event.key.toLowerCase()
    if(mapping[key]){event.preventDefault();state.inputs.add(mapping[key])}
    if(event.repeat)return
    if(key===' '){event.preventDefault();spell()}
    if(key==='f'||key==='e')interact()
    if(key==='r')reset()
  })
  window.addEventListener('keyup',event=>{if(mapping[event.key.toLowerCase()])state.inputs.delete(mapping[event.key.toLowerCase()])})
  window.addEventListener('blur',()=>state.inputs.clear())
  document.querySelectorAll('[data-key]').forEach(button=>{
    const key=button.dataset.key
    button.addEventListener('pointerdown',event=>{
      event.preventDefault();button.setPointerCapture(event.pointerId)
      state.inputs.add(key);button.classList.add('pressed')
    })
    const release=()=>{state.inputs.delete(key);button.classList.remove('pressed')}
    button.addEventListener('pointerup',release)
    button.addEventListener('pointercancel',release)
    button.addEventListener('lostpointercapture',release)
  })
  let drag=null
  canvas.addEventListener('pointerdown',event=>{drag={id:event.pointerId,x:event.clientX};canvas.setPointerCapture(event.pointerId)})
  canvas.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return
    state.yaw+=(event.clientX-drag.x)*.006;drag.x=event.clientX
  })
  canvas.addEventListener('pointerup',()=>drag=null)
  canvas.addEventListener('pointercancel',()=>drag=null)
  canvas.addEventListener('lostpointercapture',()=>drag=null)
  canvas.addEventListener('contextmenu',event=>event.preventDefault())
  document.getElementById('talk').onclick=interact
  document.getElementById('spell').onclick=spell
  document.getElementById('restart').onclick=reset
  const runButton=document.getElementById('run')
  runButton.addEventListener('pointerdown',event=>{event.preventDefault();runButton.setPointerCapture(event.pointerId);state.inputs.add('run')})
  const stop=()=>state.inputs.delete('run')
  runButton.addEventListener('pointerup',stop)
  runButton.addEventListener('pointercancel',stop)
  runButton.addEventListener('lostpointercapture',stop)
  document.querySelectorAll('[data-avatar]').forEach(b=>b.onclick=()=>selectAvatar(b.dataset.avatar))
}
startButton.onclick=async()=>{
  startButton.disabled=true
  loading.textContent='Iniciando el motor PlayCanvas…'
  try{
    await createEngine()
    attachControls()
    state.started=true
    veil.style.display='none'
    canvas.focus({preventScroll:true})
    updateHud()
    loading.textContent='Cargando el avatar y habitantes originales de EXO…'
    populate().catch(error=>console.warn('Carga parcial de personajes',error))
  }catch(error){
    console.error(error)
    startButton.disabled=false
    loading.textContent='No se pudo iniciar PlayCanvas en este navegador. Prueba Chrome o Safari actualizado.'
  }
}
window.addEventListener('pagehide',()=>{state.disposed=true;state.cleanup?.()})
