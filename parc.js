/* ===== STATUS PARC (TEST) : bascule tableau <-> machines dans la meme page ===== */
(function(){
    var SB_URL='https://hiqfwfixvlsoryfxtitf.supabase.co';
    var SB_KEY='sb_publishable_lOOtIN4Fm_iNHp1lcF1qxw_eq5a0CPo';
    var KEY='status_parc_test';
    var FALLBACK=[['cpl4','CPL-4'],['cpl5','CPL-5'],['mmxdclefg','CARCASA-2'],['ref4','REF-4'],['ref5','REF-5'],['km1000','KM-1000'],['e800','E-800'],['rrc1','AMC-1'],['mmxdcl9qc','3K-2'],['mmxdcl50y','3K-1']];
    var STATES=[['prod','En Production'],['arret','Arr\u00eat'],['change','Changement de serie'],['noorder','Pas de order']];
    var IMG={prod:'3-machine1.png',arret:'4-machine2.png',change:'1-machine3.png',noorder:'2-machine4.png'};
    var CLR={prod:['#16a34a','#ffffff'],arret:['#dc2626','#ffffff'],change:['#facc15','#0f172a'],noorder:['#ffffff','#0f172a']};
    var machines=FALLBACK.slice(), state={}, visible=false;

    var css='.stsel{width:100%;margin-top:8px;padding:8px 6px;border-radius:10px;border:2px solid #cbd5e1;font-weight:700;font-size:12px;font-family:inherit;cursor:pointer;text-align:center}'
        +'.stsel:disabled{opacity:.65;cursor:not-allowed}';
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

    var tableView=document.getElementById('table-view');
    var mv=document.createElement('main');
    mv.id='status-parc-view';
    mv.className='flex-1 max-w-[1600px] w-full mx-auto px-3 py-4';
    mv.style.display='none';
    mv.innerHTML='<div id="parc-lock-banner" class="bg-rose-700 text-white text-sm font-semibold rounded-xl px-4 py-3 mb-4 max-w-xl mx-auto">&#128065; Lecture seule. Appuyez sur &laquo; Login &raquo; pour modifier.</div>'
        +'<div id="parc-grid" class="grid grid-cols-2 gap-4 max-w-xl mx-auto"></div>';
    tableView.parentNode.insertBefore(mv,tableView.nextSibling);

    function authed(){try{return window.suiviAuthed?window.suiviAuthed():(localStorage.getItem('suivi_auth')==='1')}catch(e){return false}}
    function norm(v){
        if(v===true)return 'arret';
        if(v==='arret'||v==='change'||v==='noorder'||v==='prod')return v;
        return 'prod';
    }
    function buildGrid(){
        var grid=document.getElementById('parc-grid');grid.innerHTML='';
        machines.forEach(function(m){
            var id=m[0],name=m[1];
            if(!(id in state))state[id]='prod';
            var d=document.createElement('div');
            var opts='';
            STATES.forEach(function(s2){opts+='<option value="'+s2[0]+'">'+s2[1]+'</option>';});
            d.innerHTML='<p class="text-center font-bold text-slate-700 mb-2">'+name+'</p>'
                +'<img id="tg-img-'+id+'" src="'+IMG.prod+'" alt="'+name+'" class="w-full" style="filter:drop-shadow(0 5px 10px rgba(15,23,42,.18))">'
                +'<select id="tg-sw-'+id+'" class="stsel" disabled>'+opts+'</select>';
            grid.appendChild(d);
            document.getElementById('tg-sw-'+id).addEventListener('change',function(e){state[id]=e.target.value;render();save();});
        });
    }
    function render(){
        var a=authed();
        machines.forEach(function(m){
            var id=m[0];
            var s2=norm(state[id]);state[id]=s2;
            var img=document.getElementById('tg-img-'+id);if(img)img.src=IMG[s2];
            var sw=document.getElementById('tg-sw-'+id);if(!sw)return;
            sw.value=s2;
            sw.disabled=!a;
            sw.style.background=CLR[s2][0];
            sw.style.color=CLR[s2][1];
            sw.style.borderColor=s2==='noorder'?'#94a3b8':CLR[s2][0];
        });
        var lb=document.getElementById('parc-lock-banner');if(lb)lb.style.display=a?'none':'block';
    }
    async function load(){
        try{
            var r=await fetch(SB_URL+'/rest/v1/suivi_days?key=eq.'+KEY+'&select=payload',{headers:{apikey:SB_KEY}});
            if(!r.ok)return;
            var rows=await r.json();
            if(rows&&rows[0]&&rows[0].payload){
                machines.forEach(function(m){if(m[0] in rows[0].payload)state[m[0]]=norm(rows[0].payload[m[0]]);});
                render();
            }
        }catch(e){}
    }
    var saveT=null;
    function save(){ if(saveT)clearTimeout(saveT); saveT=setTimeout(doSave,400); }
    async function doSave(){
        try{
            var now=new Date().toISOString();
            await fetch(SB_URL+'/rest/v1/suivi_days',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({key:KEY,payload:Object.assign({updatedAt:now},state),updated_at:now})});
        }catch(e){}
    }
    async function loadMachines(){
        try{
            var r=await fetch(SB_URL+'/rest/v1/suivi_settings?id=eq.1&select=data',{headers:{apikey:SB_KEY}});
            if(!r.ok)return;
            var rows=await r.json();
            var ms=rows&&rows[0]&&rows[0].data&&rows[0].data.machines;
            if(Array.isArray(ms)&&ms.length){machines=ms.filter(function(m){return m&&m.id&&m.name}).map(function(m){return [String(m.id),String(m.name)]});}
        }catch(e){}
    }
    window.toggleStatusParc=function(){
        visible=!visible;
        tableView.style.display=visible?'none':'';
        mv.style.display=visible?'':'none';
        var btn=document.getElementById('status-parc-btn');
        var ic=btn?btn.querySelector('i'):null;if(ic)ic.className=visible?'fa-solid fa-table':'fa-solid fa-gauge-high';
        if(visible){render();load();}
        window.scrollTo(0,0);
    };
    (async function(){await loadMachines();buildGrid();render();load();})();
    setInterval(function(){if(visible){render();if(!document.hidden)load();}},10000);
})();
