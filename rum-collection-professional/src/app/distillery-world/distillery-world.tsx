"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Distillery = {
  id: string; name: string; country_code: string; country_name: string; status: "active" | "closed";
  distillation_types: string[]; raw_material: string | null; location: string | null; notes: string | null;
  source_url: string | null; source_name: string | null; source_checked_at: string | null;
};
type Arc = number[][];
type Geometry = { type: string; arcs?: number[][] | number[][][]; properties?: { name?: string }; id?: string | number };
type Topology = { type: "Topology"; transform: { scale: [number, number]; translate: [number, number] }; arcs: Arc[]; objects: { countries: { geometries: Geometry[] } } };

const COUNTRY_CODES: Record<string, string> = {
  Barbados:"BRB",Jamaica:"JAM",Guyana:"GUY","Trinidad and Tobago":"TTO", "Saint Lucia":"LCA",
  Belize:"BLZ","Antigua and Barbuda":"ATG",Grenada:"GRD",Haiti:"HTI",Martinique:"MTQ"
};

function decodeArc(index: number, topology: Topology, cache: Map<number, [number,number][]>) {
  const key = index < 0 ? ~index : index;
  if (!cache.has(key)) {
    let x = 0, y = 0;
    const points = topology.arcs[key].map(([dx,dy]) => {
      x += dx; y += dy;
      return [x * topology.transform.scale[0] + topology.transform.translate[0], y * topology.transform.scale[1] + topology.transform.translate[1]] as [number,number];
    });
    cache.set(key, points);
  }
  const points = cache.get(key)!;
  return index < 0 ? [...points].reverse() : points;
}
function geometryRings(geometry: Geometry, topology: Topology, cache: Map<number,[number,number][]>): [number,number][][] {
  if (!geometry.arcs) return [];
  const polygons = geometry.type === "Polygon" ? [geometry.arcs as number[][]] : geometry.type === "MultiPolygon" ? geometry.arcs as number[][][] : [];
  return polygons.flatMap(poly => poly.map(ring => ring.flatMap((arcIndex, i) => {
    const pts = decodeArc(arcIndex, topology, cache);
    return i ? pts.slice(1) : pts;
  })));
}
function project(lon:number, lat:number, width:number, height:number, rotation:number, tilt:number, zoom:number) {
  const lambda=(lon+rotation)*Math.PI/180, phi=lat*Math.PI/180, beta=tilt*Math.PI/180;
  const x=Math.cos(phi)*Math.sin(lambda);
  const y=Math.sin(phi)*Math.cos(beta)-Math.cos(phi)*Math.cos(lambda)*Math.sin(beta);
  const z=Math.sin(phi)*Math.sin(beta)+Math.cos(phi)*Math.cos(lambda)*Math.cos(beta);
  const radius=Math.min(width,height)*.43*zoom;
  return {x:width/2+radius*x,y:height/2-radius*y,z};
}
function inside(point:[number,number], polygon:{x:number,y:number,z:number}[]) {
  let hit=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const a=polygon[i],b=polygon[j];
    if((a.y>point[1]) !== (b.y>point[1]) && point[0] < (b.x-a.x)*(point[1]-a.y)/(b.y-a.y)+a.x) hit=!hit;
  }
  return hit;
}

export default function DistilleryWorld() {
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const wrapperRef=useRef<HTMLDivElement>(null);
  const topologyRef=useRef<Topology|null>(null);
  const cacheRef=useRef(new Map<number,[number,number][]>());
  const viewRef=useRef({rotation:0,tilt:0,zoom:1});
  const dragging=useRef(false);
  const last=useRef({x:0,y:0});
  const pinch=useRef(0);
  const [ready,setReady]=useState(false);
  const [error,setError]=useState("");
  const [selected,setSelected]=useState<{name:string;code:string}|null>(null);
  const [distilleries,setDistilleries]=useState<Distillery[]>([]);
  const [loading,setLoading]=useState(false);
  const [dataError,setDataError]=useState("");
  const [zoom,setZoom]=useState(1);
  const draw=useCallback(()=>{
    const canvas=canvasRef.current,topology=topologyRef.current;
    if(!canvas||!topology)return;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const w=rect.width,h=rect.height,{rotation,tilt,zoom}=viewRef.current;
    ctx.clearRect(0,0,w,h);
    const grad=ctx.createRadialGradient(w*.5,h*.45,10,w*.5,h*.5,Math.max(w,h)*.6);
    grad.addColorStop(0,"#1b2930");grad.addColorStop(1,"#080e12");ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    const radius=Math.min(w,h)*.43*zoom;
    ctx.beginPath();ctx.arc(w/2,h/2,radius,0,Math.PI*2);ctx.fillStyle="#0d2932";ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(w/2,h/2,radius,0,Math.PI*2);ctx.clip();
    ctx.strokeStyle="rgba(180,205,195,.12)";ctx.lineWidth=.7;
    for(let lon=-180;lon<180;lon+=30){ctx.beginPath();for(let lat=-88;lat<=88;lat+=2){const p=project(lon,lat,w,h,rotation,tilt,zoom);if(p.z>=0){if(lat===-88)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}}ctx.stroke();}
    for(let lat=-60;lat<=60;lat+=30){ctx.beginPath();for(let lon=-180;lon<=180;lon+=2){const p=project(lon,lat,w,h,rotation,tilt,zoom);if(p.z>=0){if(lon===-180)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}}ctx.stroke();}
    const countries=topology.objects.countries.geometries;
    for(const country of countries){
      const name=country.properties?.name??"";
      const code=COUNTRY_CODES[name];
      const chosen=selected?.name===name;
      const rings=geometryRings(country,topology,cacheRef.current);
      for(const ring of rings){
        const projected=ring.map(([lon,lat])=>project(lon,lat,w,h,rotation,tilt,zoom));
        ctx.beginPath();let started=false;
        for(const p of projected){if(p.z>=0){if(!started){ctx.moveTo(p.x,p.y);started=true;}else ctx.lineTo(p.x,p.y);}else started=false;}
        if(started)ctx.closePath();
        if(chosen){ctx.fillStyle="rgba(198,163,106,.5)";ctx.fill();ctx.strokeStyle="#f0cb85";ctx.lineWidth=1.5;ctx.stroke();}
        else {ctx.fillStyle=code?"rgba(118,151,137,.12)":"rgba(94,116,117,.08)";ctx.fill();ctx.strokeStyle="rgba(194,205,190,.42)";ctx.lineWidth=.65;ctx.stroke();}
      }
    }
    ctx.restore();
    ctx.beginPath();ctx.arc(w/2,h/2,radius,0,Math.PI*2);ctx.strokeStyle="rgba(204,174,119,.6)";ctx.lineWidth=1;ctx.stroke();
    const shine=ctx.createRadialGradient(w*.34,h*.3,2,w*.5,h*.5,radius*1.2);shine.addColorStop(0,"rgba(255,255,255,.10)");shine.addColorStop(1,"rgba(0,0,0,.22)");ctx.fillStyle=shine;ctx.beginPath();ctx.arc(w/2,h/2,radius,0,Math.PI*2);ctx.fill();
  },[selected]);
  useEffect(()=>{
    let cancelled=false;
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then(r=>{if(!r.ok)throw new Error("Mappa geografica non disponibile");return r.json();}).then(data=>{
      if(cancelled)return;topologyRef.current=data as Topology;setReady(true);
    }).catch(e=>setError(e.message||"Impossibile caricare la mappa."));
    return()=>{cancelled=true;};
  },[]);
  useEffect(()=>{if(!ready)return;draw();const observer=new ResizeObserver(draw);if(wrapperRef.current)observer.observe(wrapperRef.current);return()=>observer.disconnect();},[ready,draw]);
  useEffect(()=>{
    if(!selected){setDistilleries([]);return;}
    let cancelled=false;setLoading(true);setDataError("");
    const {createBrowserClient}=require("@supabase/ssr");
    const supabase=createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    supabase.from("distilleries").select("*").eq("country_code",selected.code).order("name").then(({data,error}:{data:Distillery[]|null,error:Error|null})=>{
      if(cancelled)return;if(error)setDataError("Non è stato possibile caricare le distillerie.");else setDistilleries(data??[]);setLoading(false);
    });
    return()=>{cancelled=true;};
  },[selected]);
  const chooseCountry=(x:number,y:number)=>{
    const topology=topologyRef.current,canvas=canvasRef.current;if(!topology||!canvas)return;
    const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height,{rotation,tilt,zoom}=viewRef.current;
    const cx=x-rect.left,cy=y-rect.top,dx=(cx-w/2)/(Math.min(w,h)*.43*zoom),dy=-(cy-h/2)/(Math.min(w,h)*.43*zoom);
    if(dx*dx+dy*dy>1)return;
    const z=Math.sqrt(Math.max(0,1-dx*dx-dy*dy)),beta=tilt*Math.PI/180;
    const yy=dy*Math.cos(beta)+z*Math.sin(beta),zz=z*Math.cos(beta)-dy*Math.sin(beta);
    const lat=Math.asin(Math.max(-1,Math.min(1,yy)))*180/Math.PI;
    const lon=(Math.atan2(dx,zz)*180/Math.PI-rotation+540)%360-180;
    for(const country of topology.objects.countries.geometries){
      const name=country.properties?.name??"",code=COUNTRY_CODES[name];if(!code)continue;
      const rings=geometryRings(country,topology,cacheRef.current);
      if(rings.some(r=>inside([lon,lat],r.map(([a,b])=>project(a,b,w,h,rotation,tilt,zoom))))){setSelected({name,code});return;}
    }
  };
  const pointerDown=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(e.pointerType==="touch"&&e.isPrimary===false)return;dragging.current=true;last.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);};
  const pointerMove=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(!dragging.current)return;const dx=e.clientX-last.current.x,dy=e.clientY-last.current.y;last.current={x:e.clientX,y:e.clientY};viewRef.current.rotation+=dx*.45;viewRef.current.tilt=Math.max(-80,Math.min(80,viewRef.current.tilt+dy*.35));draw();};
  const pointerUp=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(!dragging.current)return;const moved=Math.hypot(e.clientX-last.current.x,e.clientY-last.current.y);dragging.current=false;if(moved<4)chooseCountry(e.clientX,e.clientY);};
  const wheel=(e:React.WheelEvent<HTMLCanvasElement>)=>{e.preventDefault();viewRef.current.zoom=Math.max(.8,Math.min(3.5,viewRef.current.zoom*Math.exp(-e.deltaY*.001)));setZoom(viewRef.current.zoom);draw();};
  const setZoomBy=(factor:number)=>{viewRef.current.zoom=Math.max(.8,Math.min(3.5,viewRef.current.zoom*factor));setZoom(viewRef.current.zoom);draw();};
  const active=distilleries.filter(d=>d.status==="active"),closed=distilleries.filter(d=>d.status==="closed");
  return <main className="shell world-shell">
    <header className="topbar"><a className="brand" href="/">RUM COLLECTION</a><nav className="nav"><a href="/catalogue">Catalogue</a><a href="/distillery-world" aria-current="page">Distillery World</a><a href="/login">Sign in</a></nav></header>
    <section className="world-intro"><div className="kicker">The geography of rum</div><h1>Distillery World.</h1><p className="lead">Explore the world’s rum-producing countries, discover their distilleries and compare traditional production methods.</p></section>
    <section className="world-map-section">
      <div className="world-map-heading"><div><span className="kicker">Interactive globe</span><h2>Explore the Earth</h2></div><div className="world-zoom"><button onClick={()=>setZoomBy(1/1.2)} aria-label="Zoom out">−</button><span>{Math.round(zoom*100)}%</span><button onClick={()=>setZoomBy(1.2)} aria-label="Zoom in">+</button><button onClick={()=>{viewRef.current={rotation:0,tilt:0,zoom:1};setZoom(1);draw();}} aria-label="Reset globe">Reset</button></div></div>
      <div className="world-globe" ref={wrapperRef}>
        {error?<div className="world-map-error">{error}</div>:!ready?<div className="world-map-loading">Loading world map…</div>:<canvas ref={canvasRef} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>dragging.current=false} onWheel={wheel} aria-label="Interactive rotatable globe. Drag to rotate, scroll or pinch to zoom, click a country to select it."/>}
        <div className="world-map-hint">DRAG TO ROTATE · SCROLL TO ZOOM · SELECT A COUNTRY</div>
      </div>
      <p className="world-map-caption">Move freely around the globe. Country borders are outlined; select a country to explore its distilleries.</p>
    </section>
    <section className="world-results" aria-live="polite">
      {!selected?<div className="world-empty"><span className="kicker">Select a country</span><h2>Where shall we explore?</h2><p>Choose a country on the globe to load its active and closed rum distilleries.</p></div>:<>
        <div className="world-country-title"><div><span className="kicker">Selected country</span><h2>{selected.name}</h2></div><button onClick={()=>setSelected(null)}>Clear selection</button></div>
        {loading?<p className="world-loading">Loading distillery directory…</p>:dataError?<p className="world-loading">{dataError}</p>:<>
          <div className="world-counts"><span>{distilleries.length} distilleries listed</span><span>{active.length} active · {closed.length} closed</span></div>
          {distilleries.length===0?<div className="world-empty"><h3>No distilleries in the directory yet</h3><p>The country is selectable on the globe. Its directory will appear as verified records are added.</p></div>:<>
            <div className="world-group"><div className="world-group-heading"><h3>Active distilleries</h3><span>{active.length}</span></div>{active.length?active.map(d=><DistilleryCard key={d.id} item={d}/>):<p className="world-no-items">No active distilleries recorded.</p>}</div>
            <div className="world-group"><div className="world-group-heading"><h3>Closed distilleries</h3><span>{closed.length}</span></div>{closed.length?closed.map(d=><DistilleryCard key={d.id} item={d}/>):<p className="world-no-items">No closed distilleries recorded.</p>}</div>
          </>}
        </>}
      </>}
    </section>
    <footer className="footer">RUM COLLECTION · DISTILLERY WORLD · Directory records are progressively researched and verified.</footer>
  </main>;
}
function DistilleryCard({item}:{item:Distillery}){
  return <article className="distillery-card">
    <div className="distillery-card-head"><div><h4>{item.name}</h4><p>{[item.location,item.country_name].filter(Boolean).join(" · ")}</p></div><span className={item.status==="active"?"status-active":"status-closed"}>{item.status==="active"?"Active":"Closed"}</span></div>
    <div className="distillery-facts"><div><span>Distillation type</span><strong>{item.distillation_types?.length?item.distillation_types.join(" · "):"Not yet verified"}</strong></div>{item.raw_material&&<div><span>Raw material</span><strong>{item.raw_material}</strong></div>}</div>
    {item.notes&&<p className="distillery-notes">{item.notes}</p>}
    {item.source_url&&<a className="distillery-source" href={item.source_url} target="_blank" rel="noreferrer">Source: {item.source_name??"Reference"} ↗</a>}
  </article>;
}
