const cases=[
['Android + Web','A chat can turn into a plan. I built messaging, calls, notes and a calendar around one account, with a shared API for Android and the web.','React Native · Node.js · Socket.IO · MySQL','https://sifat.email/work/syncaura.html','Open app','https://app.syncaura.site'],
['Open source','When a shop makes a sale, the stock count and accounts need to agree. I connected checkout, inventory and accounting through one PostgreSQL database across branches.','Laravel · React · TypeScript · PostgreSQL','https://sifat.email/work/bos.html','Source code','https://github.com/hellosifat-dev/Bos'],
['Self-hosted','I built a single dashboard for personal inboxes, shared mailboxes and a developer sending API. The mail server runs on infrastructure you control.','Next.js · Postfix · Dovecot · Rspamd','https://sifat.email/work/cognova-mail.html','Try demo','https://mail-demo.sifat.codes'],
['In development','I’m building a local assistant that understands Bangla and English. It shows you the Python it proposes to run, then executes it in isolation on Windows.','Python · React · TypeScript','https://agent.sifat.cloud','', '']
];
projects.push(['CogNova Models','cognova'],['Sifat.cloud','sifat-cloud'])
cases.push(['AI research','I trained CogNova 3.0 from scratch and tested later chat and vision models for SI-Agent. I package them for local use so a conversation can stay on the computer.','Bangla NLP · Vision · Local inference','https://cognova.sifat.codes','Explore SI-Agent','https://agent.sifat.cloud'],['Infrastructure','I built the hosting platform running this portfolio. A GitHub push starts a build, the server checks the new version and routes traffic to it over HTTPS. Previous versions stay available for rollback.','Linux · Docker · GitHub · HTTPS','https://sifat.email/work/sifat-cloud.html','Platform tour','https://about.sifat.cloud/en/'])
const captions=['Messaging & personal workspace','Checkout, stock & accounting','Private email for teams','A bilingual desktop assistant','Language & vision on local hardware','From a Git push to a live site']
cards.innerHTML=projects.map(([name,id],j)=>{
const [kind,story,stack,url,cta,link]=cases[j];
return `<article id="${id}"><a class="shot" href="${url}"><div class="chrome"><span>● ● ●</span>${name} &nbsp; / &nbsp; Preview</div><img decoding="async" src="${id}.webp" alt="${name} interface"></a><div><small>0${j+1} &nbsp; / &nbsp; ${kind.toUpperCase()}</small><h3>${name}</h3><strong>${captions[j]}</strong><p>${story}</p><div class="stack">${stack.split(" · ").map(s=>`<em>${s}</em>`).join("")}</div><a class="detail" href="${url}">${j===3||j===4?'Visit project':'Case study'} ↗</a>${cta?`<a class="detail" href="${link}">${cta} ↗</a>`:''}</div></article>`}).join('')
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');reveal.unobserve(e.target)}}))
document.querySelectorAll('article,#about').forEach(el=>reveal.observe(el))


