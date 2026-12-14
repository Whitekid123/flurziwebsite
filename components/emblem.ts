import * as T from "three";

// The two interlocking pieces follow the silhouette of the Flurzi wordmark.
export function mountEmblem(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32,1,.1,30);
  camera.position.z=6;
  const rig = new T.Group();
  scene.add(rig);
  const outline = new T.Shape();
  outline.moveTo(-1,-.025);
  for (const [x,y] of [[-.155,1.01],[1,.16],[.54,.12],[-.11,.61],[-.57,.015]]) outline.lineTo(x,y);
  outline.closePath();
  const geo = new T.ExtrudeGeometry(outline,{depth:.22, bevelSize:.028,bevelThickness:.034,bevelSegments:5});
  geo.translate(0,0,-.11);
  // Analytic studio reflections avoid generating an environment cubemap on mobile.
  const clock = {value:0};
  function enamel(color:number,glass=false){
    return new T.ShaderMaterial({
      uniforms:{paint:{value:new T.Color(color)},clock,glass:{value:glass}},
      vertexShader:`
        varying vec3 n, v;
        void main(){
          vec4 eye=modelViewMatrix*vec4(position,1.);
          n=normalMatrix*normal;
          v=-eye.xyz;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`
        varying vec3 n, v;
        uniform vec3 paint;
        uniform float clock;
        uniform bool glass;
        float band(float d,float width){return 1.-smoothstep(0.,width,abs(d));}
        void main(){
          vec3 N=normalize(n), V=normalize(v);
          vec3 R=reflect(-V,N);
          float fresnel=pow(1.-max(0.,dot(N,V)),3.);
          float u=R.x*.87+R.y*.47+R.z*.22;
          float strip=band(u-sin(clock*1.18)*1.18,.16);
          float edge=band(R.y+.5,.08)+band(R.y-.56,.18)+band(R.x+.7,.055);
          float light=.42+.62*max(0.,dot(N,normalize(vec3(-.7,.9,1.))));
          vec3 col=paint*(light*(.77+.35*sin(6.*u+clock))+.6*strip);
          col+=vec3(.80,.94,1.)*(.18*strip+.62*edge+.53*fresnel);
          if(glass){
            float face=.5+.5*sin(R.x*6.+R.z*3.+clock);
            col=mix(vec3(.018,.05,.18),paint,face*face);
            col+=vec3(.11,.23,.36)*(.6+R.y)+.6*(strip+edge)+fresnel;
          }
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
        }`
    });
  }
  const top=new T.Mesh(geo,enamel(0xb9ed25));
  const base=new T.Mesh(geo,enamel(0x137aff));
  base.rotation.z=Math.PI;
  const jewel=new T.Mesh(new T.OctahedronGeometry(.36),enamel(0xb4efff,true));
  jewel.scale.set(.74,1.25,.75);
  jewel.rotation.z=.15;
  rig.add(top,base,jewel);
  const section=canvas.closest("section")!;
  let mx=0,my=0,time=0,last=0,frame=0,visible=false,turn=0,target=0;
  function aim(e:PointerEvent){
    const rect=section.getBoundingClientRect();
    mx=(e.clientX/rect.width-.5)*.72;my=(.5-(e.clientY-rect.top)/rect.height)*.55;
  }
  function reset(){mx=my=0}
  function spin(){target+=Math.PI*2}
  const button=canvas.parentElement!;
  const resize=new ResizeObserver(()=>{
    const size=Math.min(800,Math.ceil(canvas.clientWidth*devicePixelRatio));
    renderer.setSize(size,size,false);
  });
  resize.observe(canvas);
  function render(now:number){
    const dt=Math.min((now-last)*.001,.12);
    last=now;time+=dt;
    const scroll=T.MathUtils.clamp(-section.getBoundingClientRect().top/section.offsetHeight,0,1);
    const entry=Math.pow(Math.max(0,1-time/2.1),3);
    const release=Math.pow(Math.max(0,Math.cos((time-5.3)*Math.PI/4)),6);
    const split=entry*1.5+.32*release+scroll*1.25;
    turn=T.MathUtils.damp(turn,target,3.8,dt);
    rig.rotation.y=T.MathUtils.damp(rig.rotation.y,mx+.35*Math.sin(time*1.14)-entry*4+scroll*5+turn,7,dt);
    rig.rotation.x=T.MathUtils.damp(rig.rotation.x,my+.19*Math.cos(time*.92)+scroll,6,dt);
    rig.rotation.z=.085*Math.sin(time)-entry*1.7;
    rig.position.y=.08*Math.sin(time*1.35);
    top.position.set(-split*.44,split,split*.4);
    base.position.copy(top.position).negate();
    top.rotation.x=split*2.6;
    base.rotation.x=-split*2.6;
    jewel.rotation.y=time*1.55;
    jewel.position.z=release*.85;
    clock.value=time;
    renderer.render(scene,camera);
    canvas.style.opacity="1";
    frame=requestAnimationFrame(render);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(visible&&!document.hidden&&section.dataset.paused!=="true"){
      last=performance.now();frame=requestAnimationFrame(render);
    }
  }
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  view.observe(canvas);
  const pause=new MutationObserver(sync);
  pause.observe(section,{attributes:true,attributeFilter:["data-paused"]});
  document.addEventListener("visibilitychange",sync);
  section.addEventListener("pointermove",aim);
  section.addEventListener("pointerleave",reset);
  button.addEventListener("click",spin);
  return ()=>{
    cancelAnimationFrame(frame);resize.disconnect();view.disconnect();pause.disconnect();
    document.removeEventListener("visibilitychange",sync);
    section.removeEventListener("pointermove",aim);
    section.removeEventListener("pointerleave",reset);
    button.removeEventListener("click",spin);
    geo.dispose();jewel.geometry.dispose();
    for(const part of [top,base,jewel]) part.material.dispose();
    renderer.dispose();
  };
}
