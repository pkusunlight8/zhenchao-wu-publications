const id=x=>document.getElementById(x);
let timer;
document.querySelectorAll(".copy").forEach(b=>b.onclick=async()=>{
 const text=b.dataset.cite;
 let done=false;
 try{await navigator.clipboard.writeText(text);done=true}catch{
 const a=document.createElement("textarea"); a.value=text; a.id="manual"; b.parentElement.after(a); a.select();try{done=document.execCommand("copy")}catch{} if(done)a.remove()
 }
 id("toast").textContent=done?(b.classList.contains("share")?"已复制导读及原文链接 · Reading note copied":"已复制引文 · Reference copied"):"请手动复制选中的引文 · Copy the selected text";clearTimeout(timer);timer=setTimeout(()=>{id("toast").textContent=""},2100);
});
if(id('q')){
 const terms=JSON.parse(id('data').textContent);
 const norm=x=>x.normalize('NFKC').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9\u4e00-\u9fffβγ]+/g,' ').trim();
 const entries=Array.from(document.querySelectorAll('.entry'));
 const tokens=terms.flatMap(([ids,zh,en,...other])=>[...new Set([zh,en,...other].map(norm))].map(key=>({ids,zh,en,key}))).sort((a,b)=>b.key.length-a.key.length);
 const omit=/学术.{0,4}(?:争端|争议|不端|打假|造假|纠纷|举报|质疑|抄袭)|科研.{0,3}(?:不端|打假|造假|诚信调查)|论文.{0,3}(?:造假|打假|撤稿|抄袭|举报|代写|买卖|质疑)|撤稿|撤文|造假|剽窃|打假|署名争议|署名纠纷|学术纠纷|数据伪造|数据篡改|图像操纵|一稿多投|pubpeer|plagiar|misconduct|fraud|retract|integrity investigation|paper mill|data fabrication|falsification|authorship dispute|(?:research|academic|scientific) (?:dispute|controvers|debate|integrity)/i;
 function run(){
 const raw=id('q').value.trim(),q=norm(raw),exclude=omit.test(q),kind=id('kind').value;
 const feature=id('topics');
 if(feature)feature.hidden=!!raw||kind!=='all';
 let s=(' '+q+' ').replace(/([a-z0-9])(?=[\u4e00-\u9fff])|([\u4e00-\u9fff])(?=[a-z0-9])/g,'$1$2 ');
 const matches=[];
 for(const token of tokens){
 const key=token.key.replace(/([a-z0-9])(?=[\u4e00-\u9fff])|([\u4e00-\u9fff])(?=[a-z0-9])/g,'$1$2 ');
 const re=new RegExp('(?<![a-z0-9])'+key+'(?![a-z0-9])','g');
 if(re.test(s)){s=s.replace(re,' ');if(!matches.some(a=>a.zh===token.zh))matches.push(token)}
 }
 const strong=matches.some(m=>!['mr','kp','hap','meta分析','重症','疫苗','mortality','死亡率','呼吸道感染','respiratory infection','恢复','recovery','耐药','临床结局','clinical outcomes','肺炎','pneumonia','生物标志物','biomarker'].includes(m.key));
 let count=0;
 for(const e of entries){
 const n=Number(e.dataset.i),title=norm(e.querySelector('h2').textContent),zh=norm(e.querySelector('p').textContent);
 const doi=e.dataset.doi.toLowerCase(),exact=raw.toLowerCase().replace(/^https?:\/\/doi\.org\/|^doi:\s*/i,'')===doi||raw.replace(/^pmid:\s*/i,'')===e.dataset.pmid&&!!e.dataset.pmid||q===title||q===zh;
 const tagged=matches.length>0&&matches.every(m=>m.ids.includes(n))&&(strong||matches.length>=2);
 const phrase=matches.length===0 && ((q.length>=8&&title.includes(q))||(/[\u4e00-\u9fff]/.test(q)&&q.length>=4&&zh.includes(q)));
 const ok=!exclude&&(kind==='all'||e.dataset.kind===kind)&&(!raw||exact||tagged||phrase);
 e.hidden=!ok;e.style.display=ok?'':'none';
 if(ok){count++;e.querySelector('.match').textContent=!raw?'':exact?'题名或标识符匹配 · Exact match':phrase?'题名匹配 · Title match':'主题匹配 · '+matches.map(m=>/[\u4e00-\u9fff]/.test(raw)?m.zh:m.en).join(' / ')}
 }
 id('number').textContent=count+' 篇文献 · '+count+' results';
 id('message').hidden=!!count;
 id('message').textContent=exclude?'检索范围限于论文研究主题。This index covers research topics in the publications.':'没有明确匹配。请尝试疾病名、指标全称、论文题名或 DOI。 Try a specific topic, title or DOI.';
 }
 id('q').oninput=run;id('kind').onchange=run;id('clear').onclick=()=>{id('q').value='';id('kind').value='all';run();id('q').focus()};
 document.querySelectorAll('.tags button').forEach(b=>b.onclick=()=>{id('q').value=b.textContent;id('kind').value='all';run()});
 run()
}
