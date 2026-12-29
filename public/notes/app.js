const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PAGES=[['index.html','Start here'],['world.html','World hammer'],['climb.html','Climb hammers'],['projects.html','All 385 projects'],['databases.html','Four old databases'],['runtimes.html','Where to run them'],['emulation.html','Other processors'],['reprozip.html','ReproZip']];
const G={
hammer:'A general method for getting old software to run. The same steps are used on every project, with no fixes made for one project.',
world:'The complete surroundings of an old program: its Linux release, its language version and its packages, all from the same period.',
container:'A program run with its own set of files, so it sees an old Linux even though the server is new. It still uses the server’s own kernel.',
kernel:'The core of an operating system. Programs ask it to open files, start other programs and use the network.',
vm:'Virtual machine: a whole computer simulated inside another, with its own kernel. When the processor type matches, it runs at close to full speed.',
kvm:'The part of Linux that runs virtual machines on the real processor, at close to full speed.',
emulation:'Running a program made for one type of processor on another, by translating its instructions while it runs. It is slow.',
qemu:'A program that emulates processors. It can emulate a whole computer (“full QEMU”) or only one program (“qemu-user”).',
rosetta:'Apple’s translator, which runs Intel programs on Apple’s ARM processors.',
runtime:'What a program needs in order to run, such as a certain version of Node, Python or Ruby.',
functional:'A small task the software must do correctly. A web server must answer a request; a compiler must compile something. “It installed” does not count.',
light:'A test that only shows that the program starts, not that its features work.',
proxy:'A small server between the project and the package registries. It hides every version published after the chosen date.',
syscall:'A request from a program to the kernel, such as “read this file”.',
gvisor:'A container tool from Google that answers most kernel requests itself, instead of passing them to the server’s kernel.',
reprozip:'A tool that watches an experiment run, notes every file it uses, and packs them so that others can run it again.',
trace:'Watching a program and recording each file it opens and each program it starts.',
ptrace:'The Linux feature that lets one program watch another. The watched program pauses at each event.',
seccomp:'A Linux filter that decides which kernel requests need attention. Here it lets ReproZip skip the ones it does not care about.',
regression:'A project’s own collection of tests, run to check that nothing has broken.',
cluster:'Several database servers that work together as one.',
wasm:'WebAssembly: a compact program format that browsers and Node can run quickly.',
jit:'A translator that turns often-used code into fast machine code while the program runs.',
control:'The same test without the tool. It shows which passes would have happened anyway.',
median:'The middle value when all the runs are put in order.',
snapshot:'A saved copy of a running virtual machine. It can be resumed without starting up again.',
registry:'The public site that packages are downloaded from: npm for Node, PyPI for Python, RubyGems for Ruby.'};
{const me=location.pathname.split('/').pop()||'index.html';
 document.body.insertAdjacentHTML('afterbegin','<nav aria-label="Pages"><a href="../">← revival</a><div class="w">'+PAGES.map(([u,t])=>`<a href="${u}"${u===me?' aria-current="page"':''}>${t}</a>`).join('')+'</div></nav><div id="pop" role="status" hidden></div><div id="tip" hidden></div>');
 const c=$('nav [aria-current]');if(c)c.parentNode.scrollLeft=c.offsetLeft-60;}
function place(b,r){b.hidden=false;const w=b.offsetWidth,x=Math.max(12,Math.min(r.left+r.width/2-w/2,document.documentElement.clientWidth-w-12));let y=r.bottom+8;if(y+b.offsetHeight>innerHeight)y=r.top-b.offsetHeight-8;b.style.left=x+scrollX+'px';b.style.top=y+scrollY+'px'}
const tip=t=>{const b=$('#tip');b.textContent=t.dataset.tip;place(b,t.getBoundingClientRect())};
document.addEventListener('pointerover',e=>{const t=e.target.closest?.('[data-tip]');t?tip(t):$('#tip').hidden=true});
document.addEventListener('focusin',e=>{const t=e.target.closest?.('[data-tip]');t?tip(t):$('#tip').hidden=true});
document.addEventListener('scroll',()=>$('#tip').hidden=true,{passive:true});
document.addEventListener('click',e=>{const d=e.target.closest?.('dfn'),b=$('#pop');if(d){e.preventDefault();b.textContent=G[d.dataset.g]||'';place(b,d.getBoundingClientRect())}else b.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#pop').hidden=$('#tip').hidden=true;if((e.key==='Enter'||e.key===' ')&&e.target.tagName==='DFN'){e.preventDefault();e.target.click()}});
const prep=(r=document)=>{for(const d of $$('dfn',r)){d.tabIndex=0;d.setAttribute('role','button')}
 for(const e of $$('[data-t]',r)){const t=T[e.dataset.t],wide=t.head.length>4,cut=+e.dataset.skip||0;e.className='scroll'+(wide?' wide':'');e.tabIndex=wide?0:-1;
  e.innerHTML=`<table class="${wide?'':'stack'}"><thead><tr>${t.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${t.head[i].replace(/<[^>]*>/g,'')}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`}};
function bars(el,rows,o={}){const m=o.max||Math.max(...rows.map(r=>r.v)),f=o.fmt||(v=>v);
 el.innerHTML=rows.map(r=>`<div class="bar${r.dim?' dim':''}" ${r.tip?`tabindex="0" data-tip="${esc(r.tip)}"`:''}><span>${r.l}${r.n?`<small>${r.n}</small>`:''}</span><span class="t"><i style="width:${r.v==null?0:r.v/m*76}%;${r.c?`background:${r.c}`:''}"></i><em>${r.v==null?'not run':f(r.v)}</em></span></div>`).join('')}
function seg(el,opts,cb,cur=0){el.className='seg';el.innerHTML=opts.map((o,i)=>`<button type="button" aria-pressed="${i===cur}">${o}</button>`).join('');
 const go=i=>{$$('button',el).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));cb(i)};$$('button',el).forEach((b,i)=>b.onclick=()=>go(i));cb(cur);return go}
const num=s=>{const m=String(s).replace(/,/g,'').replace(/<[^>]*>/g,'').match(/-?\d+(\.\d+)?/);return m?+m[0]:null};
const kind=p=>p.st==='works'?(p.dep==='light'?'lite':'full'):p.st==='fail'?'no':'off';
const KN={full:'Works, main function tested',lite:'Works, light test only',no:'Fails',off:'Not really tested'};
const KEY='<div class="key">'+Object.keys(KN).map(k=>`<span><i class="r-${k}"></i>${KN[k]}</span>`).join('')+'</div>';
const CAUSE={'dependency gone':'A download is gone','undocumented dependency':'Needs something its docs do not mention','period runtime unavailable':'No runtime image that old, or it cannot run here','dependency drift':'A dependency changed','broken build file':'Its own build files are broken','old code, old compiler':'Old code and compiler do not match','dependency install order':'Packages installed in the wrong order','needs another Linux version':'Needs another Linux version','hammer error':'Our server could not run it'};
const TYPE={'JVM, PHP, .NET, Erlang, Haskell, Lua':'Java, PHP, .NET and others','Python and machine learning':'Python and ML','Browser libraries and games':'Browser and games'};
function dot(p){return `<a class="r-${kind(p)}" href="projects.html#${p.id}" aria-label="${esc(p.n)}" data-tip="${esc(p.n+' ('+p.rd.slice(0,4)+'). '+p.d+'. '+(p.cd?'Fails: '+p.cd:KN[kind(p)]))}"></a>`}
function ready(){prep();const h=$('header .w');if(h&&$$('details').length>2&&!h.dataset.no){const b=document.createElement('button');b.className='btn all';b.textContent='Open all detail';b.onclick=()=>{const o=b.textContent[0]==='O';$$('details').forEach(d=>d.open=o);b.textContent=o?'Close all detail':'Open all detail'};h.prepend(b)}
 const go=()=>{const e=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(e){for(let d=e;d;d=d.parentElement)if(d.tagName==='DETAILS')d.open=true;e.scrollIntoView()}};addEventListener('hashchange',go);if(location.hash)setTimeout(go,30)}
