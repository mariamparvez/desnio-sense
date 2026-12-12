'use strict';
// Typo-tolerant, ranked product search. Runs in the browser; no external service.
(function(root){
 const FIELDS=[['title',5],['singular',4],['collectionName',3],['style',2],['audience',2],['desc',1]];
 const SYNONYMS={tee:'tshirt',tees:'tshirt',tshirts:'tshirt','t-shirt':'tshirt','t-shirts':'tshirt',shirt:'tshirt',shirts:'tshirt',mobile:'case',cover:'case',covers:'case',phone:'case',cup:'mug',cups:'mug',coffee:'mug',hoody:'hoodie',hoodies:'hoodie',bag:'tote',bags:'tote',totes:'tote',notebook:'journal',diary:'journal',sticker:'sticker',stickers:'sticker'};
 const norm=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/t[\s-]?shirts?/g,'tshirt').replace(/[^a-z0-9؀-ۿ]+/g,' ').trim();
 const words=s=>norm(s).split(' ').filter(Boolean);
 // Damerau-Levenshtein distance, stopping early once it exceeds max.
 function distance(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  let prev2=null,prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const cur=[i];let best=i;
   for(let j=1;j<=b.length;j++){let v=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    if(prev2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,prev2[j-2]+1);cur[j]=v;if(v<best)best=v;}
   if(best>max)return max+1;prev2=prev;prev=cur;}
  return prev[b.length];
 }
 // Score one query term against one word: exact > prefix > typo.
 function termScore(term,word){
  if(word===term)return 1;
  if(term.length>=2&&word.startsWith(term))return .8;
  if(term.length>=4&&word.includes(term))return .6;
  const max=term.length<4?0:term.length<8?1:2;
  if(max&&distance(term,word,max)<=max)return .5;
  return 0;
 }
 function index(p){return FIELDS.map(([f,w])=>[words(f==='singular'?[p.singular,p.baseId,p.id].join(' '):p[f]),w]);}
 const cache=new WeakMap();
 function score(p,terms){
  let fields=cache.get(p);if(!fields){fields=index(p);cache.set(p,fields);}
  let total=0;
  for(const raw of terms){const term=SYNONYMS[raw]||raw;let best=0;
   for(const [ws,w] of fields)for(const word of ws){const s=termScore(term,word)*w;if(s>best)best=s;}
   if(!best)return 0; // every term must match somewhere
   total+=best;}
  return total;
 }
 // Returns matching products, best match first; ties keep catalogue order.
 function rank(products,query){
  const terms=words(query);if(!terms.length)return products.slice();
  return products.map((p,i)=>({p,i,s:score(p,terms)})).filter(r=>r.s>0).sort((a,b)=>b.s-a.s||a.i-b.i).map(r=>r.p);
 }
 root.DSSearch={rank,distance,norm};
})(typeof window!=='undefined'?window:globalThis);
