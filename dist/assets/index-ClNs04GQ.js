var vl=Object.defineProperty;var _l=(r,e,t)=>e in r?vl(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t;var C=(r,e,t)=>_l(r,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const o of s.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function t(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(i){if(i.ep)return;i.ep=!0;const s=t(i);fetch(i.href,s)}})();function gn(r,...e){let t=2166136261,n=-624069552;const i=e.join("\0");for(let s=0;s<i.length;s++){const o=i.charCodeAt(s);t^=o,t=Math.imul(t,16777619),n^=o,n=Math.imul(n,16777619)^n>>>15}return`${r}_${(t>>>0).toString(36)}${(n>>>0).toString(36).padStart(7,"0")}`}class xl{constructor(e={}){C(this,"documents",new Map);C(this,"passages",new Map);C(this,"passagesByVersion",new Map);C(this,"relations",new Map);C(this,"linkDocuments");C(this,"passageToRelations",new Map);C(this,"orderedCache",new Map);this.linkDocuments=e.linkDocuments??!1}addDocument(e,t,n={}){const i=gn("doc",e,t),s=this.documents.get(i);if(s){const h=s.versions.get(s.currentVersionId);return h&&h.content===t?s:this.addVersion(i,t,n)}const o=gn("ver",i,t),a=Date.now(),c={versionId:o,documentId:i,timestamp:a,content:t,metadata:n},l={documentId:i,title:e,versions:new Map([[o,c]]),currentVersionId:o,metadata:n};return this.documents.set(i,l),this.segmentDocument(i,o,t),this.linkAcrossDocuments(i),l}addVersion(e,t,n={}){const i=this.documents.get(e);if(!i)throw new Error(`Document not found: ${e}`);const s=gn("ver",e,t,i.versions.size);if(i.versions.has(s))return i;const o={versionId:s,documentId:e,timestamp:Date.now(),content:t,metadata:n};return i.versions.set(s,o),i.currentVersionId=s,i.metadata={...i.metadata,...n},this.segmentDocument(e,s,t),this.linkAcrossDocuments(e),i}getDocument(e){return this.documents.get(e)}getCurrentVersion(e){const t=this.documents.get(e);if(t)return t.versions.get(t.currentVersionId)}ordered(e,t,n){const i=`${e}|${t}|${n}`;let s=this.orderedCache.get(i);if(!s){const o=this.getPassagesByDocument(e,t).filter(a=>a.level===n).sort((a,c)=>a.span[0]-c.span[0]);s={list:o,index:new Map(o.map((a,c)=>[a.passageId,c]))},this.orderedCache.set(i,s)}return s}storePassage(e){const t=`${e.documentId}|${e.versionId}`;for(const s of["paragraph","sentence"])this.orderedCache.delete(`${t}|${s}`);let n=this.passagesByVersion.get(t);n||this.passagesByVersion.set(t,n=[]);const i=this.passages.has(e.passageId)?n.findIndex(s=>s.passageId===e.passageId):-1;i>=0?n[i]=e:n.push(e),this.passages.set(e.passageId,e)}segmentDocument(e,t,n){const i=n.split(`

`).filter(a=>a.trim().length>0);let s=0,o=null;i.forEach((a,c)=>{const l=n.indexOf(a.trim(),s),h=l+a.length;s=h;const u=gn("psg",e,t,"paragraph",l,h),d={passageId:u,documentId:e,versionId:t,span:[l,h],text:a.trim(),level:"paragraph",childrenIds:[],metadata:{paragraphIndex:c}};this.storePassage(d);const f=a.trim().split(new RegExp("(?<=[.!?])\\s+")).filter(v=>v.trim().length>0);let g=l;f.forEach((v,p)=>{const m=n.indexOf(v.trim(),g),b=m+v.trim().length;g=b;const M=gn("psg",e,t,"sentence",m,b),T={passageId:M,documentId:e,versionId:t,span:[m,b],text:v.trim(),level:"sentence",parentId:u,childrenIds:[],metadata:{sentenceIndex:p}};if(this.storePassage(T),d.childrenIds.push(M),p>0){const R=d.childrenIds[p-1];this.addRelation({sourceId:R,targetId:M,type:"structural",confidence:1,source:"structural",metadata:{relationType:"next-sentence"}}),this.addRelation({sourceId:M,targetId:R,type:"structural",confidence:1,source:"structural",metadata:{relationType:"previous-sentence"}})}}),c>0&&o&&(this.addRelation({sourceId:o,targetId:u,type:"structural",confidence:1,source:"structural",metadata:{relationType:"next-paragraph"}}),this.addRelation({sourceId:u,targetId:o,type:"structural",confidence:1,source:"structural",metadata:{relationType:"previous-paragraph"}})),o=u})}linkAcrossDocuments(e){if(!this.linkDocuments)return;const t=s=>new Set((s.toLowerCase().match(/[\p{L}]{5,}/gu)||[]).map(o=>o.slice(0,5))),n=s=>{var a;const o=(a=this.documents.get(s))==null?void 0:a.currentVersionId;return o?this.getPassagesByDocument(s,o).filter(c=>c.level==="paragraph"):[]},i=n(e).map(s=>({p:s,st:t(s.text)}));for(const s of this.documents.keys()){if(s===e)continue;const o=n(s).map(c=>({p:c,st:t(c.text)})),a=new Map;o.forEach((c,l)=>c.st.forEach(h=>{let u=a.get(h);u||a.set(h,u=[]),u.push(l)}));for(const{p:c,st:l}of i){const h=new Map;for(const d of l)for(const f of a.get(d)??[])h.set(f,(h.get(f)??0)+1);const u=Array.from(h,([d,f])=>{const g=o[d].st;return{b:o[d].p,shared:f,jaccard:f/Math.max(1,l.size+g.size-f),i:d}}).filter(d=>d.shared>=2).sort((d,f)=>f.jaccard-d.jaccard||d.i-f.i).slice(0,3);for(const d of u)for(const[f,g]of[[c,d.b],[d.b,c]])this.addRelation({sourceId:f.passageId,targetId:g.passageId,type:"reference",confidence:Math.min(1,.4+d.jaccard*3),source:"inferred",metadata:{relationType:"shared-words",shared:d.shared}})}}}getPassage(e){return this.passages.get(e)}getPassagesByDocument(e,t){var i;const n=t||((i=this.documents.get(e))==null?void 0:i.currentVersionId);return n?(this.passagesByVersion.get(`${e}|${n}`)??[]).slice():[]}addRelation(e){const t=gn("rel",e.sourceId,e.targetId,e.type,String(e.metadata.relationType||"")),n=this.relations.get(t);if(n)return n;const i={...e,relationId:t};return this.relations.set(t,i),this.passageToRelations.has(e.sourceId)||this.passageToRelations.set(e.sourceId,new Set),this.passageToRelations.get(e.sourceId).add(t),this.passageToRelations.has(e.targetId)||this.passageToRelations.set(e.targetId,new Set),this.passageToRelations.get(e.targetId).add(t),i}getRelationsForPassage(e){const t=this.passageToRelations.get(e);return t?Array.from(t).map(n=>this.relations.get(n)).filter(Boolean):[]}getRelation(e){return this.relations.get(e)}observe(e){var m;const t=this.passages.get(e);if(!t)return null;const n=this.getRelationsForPassage(e);(m=this.documents.get(t.documentId))==null||m.versions.get(t.versionId);const i=this.documents.get(t.documentId);let s;if(t.level==="sentence"&&t.parentId){const b=this.passages.get(t.parentId);s=b?b.childrenIds.map(M=>this.passages.get(M)).filter(Boolean):[]}else s=this.ordered(t.documentId,t.versionId,t.level).list;const o=t.level==="sentence"&&t.parentId?s.findIndex(b=>b.passageId===e):this.ordered(t.documentId,t.versionId,t.level).index.get(e)??-1,a=o>0?s[o-1]:void 0,c=o>=0&&o<s.length-1?s[o+1]:void 0,l=t.parentId?this.passages.get(t.parentId):void 0,h=t.childrenIds.map(b=>this.passages.get(b)).filter(Boolean),u=this.ordered(t.documentId,t.versionId,"paragraph"),d=u.list,f=u.index.get(e)??-1,g=d.length>0?f/(d.length-1||1):0,v=i?Array.from(i.versions.keys()):[],p=Math.max(1,v.indexOf(t.versionId)+1);return{anchorId:e,passage:t,structuralNeighbors:{previous:a,next:c,parent:l,children:h},relations:n,documentContext:{documentId:t.documentId,documentTitle:(i==null?void 0:i.title)||"Unknown",versionId:t.versionId,versionNumber:p,positionInDocument:g,paragraphCount:d.length,metadata:i!=null&&i.metadata?{...i.metadata}:{}}}}getAllPassages(){return Array.from(this.passages.values())}getAllDocuments(){return Array.from(this.documents.values())}clear(){this.documents.clear(),this.passages.clear(),this.relations.clear(),this.passageToRelations.clear()}}class yl{process(e){var c;const{passage:t,structuralNeighbors:n,documentContext:i}=e,s=n.parent,o=t.parentId?s!=null&&s.parentId?2:1:0,a=t.metadata.sectionLevel||(t.level==="paragraph"?0:t.level==="section"?1:t.level==="chapter"?2:0);return{depth:o,orderIndex:t.metadata.paragraphIndex||0,totalSiblings:((c=n.parent)==null?void 0:c.childrenIds.length)||i.paragraphCount||1,hasParent:!!t.parentId,hasChildren:t.childrenIds.length>0,childCount:t.childrenIds.length,positionInDocument:i.positionInDocument,isSectionStart:t.metadata.isSectionStart||!1,isSectionEnd:t.metadata.isSectionEnd||!1,sectionLevel:a,rawMetadata:{...t.metadata}}}processBatch(e){return e.map(t=>this.process(t))}}class Ml{tokenize(e){return e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]}countPunctuation(e){const t={};for(const n of e)/[\p{P}\p{S}]/u.test(n)&&(t[n]=(t[n]||0)+1);return t}entropy(e){const t=e.reduce((n,i)=>n+i,0);return t===0?0:-e.filter(n=>n>0).map(n=>n/t).reduce((n,i)=>n+i*Math.log2(i),0)}process(e){var E,A;const t=e.passage.text,n=this.tokenize(t),i=t.split(/\s+/).filter(P=>P.length>0),s=t.split(new RegExp("(?<=[.!?])\\s+")).filter(P=>P.trim().length>0),o=this.countPunctuation(t),a=Object.values(o).reduce((P,x)=>P+x,0),c=n.map(P=>P.length),l={};for(const P of c)l[P]=(l[P]||0)+1;const h=this.entropy(Object.values(l)),u={};for(const P of i.map(x=>x.toLowerCase()))u[P]=(u[P]||0)+1;const d=Object.values(u).filter(P=>P>1).length,f=i.length>0?d/Object.keys(u).length:0,g={};for(const P of t.toLowerCase())g[P]=(g[P]||0)+1;const v=Object.values(g).filter(P=>P>1).length,p=t.length>0?v/Object.keys(g).length:0,m=((E=t.match(/[A-Z]/g))==null?void 0:E.length)||0,b=((A=t.match(/[A-Za-z]/g))==null?void 0:A.length)||1,M=m/b,T=i.filter(P=>/^[A-Z][a-z]+$/.test(P)).length,R=i.filter(P=>/^[A-Z]{2,}$/.test(P)).length;return{charLength:t.length,tokenCount:n.length,wordCount:i.length,sentenceCount:s.length,avgSentenceLength:s.length>0?t.length/s.length:0,avgWordLength:i.length>0?t.length/i.length:0,tokenRhythmEntropy:h,punctuationDensity:t.length>0?a/t.length:0,punctuationTypes:o,hasQuestionMark:t.includes("?"),hasExclamationMark:t.includes("!"),hasEllipsis:t.includes("…")||t.includes("..."),hasQuotes:/["'„"''«»]/.test(t),wordRepetitionRate:f,charRepetitionRate:p,uppercaseRatio:M,titleCaseWords:T,allCapsWords:R,textPreview:t.slice(0,100)+(t.length>100?"...":"")}}processBatch(e){return e.map(t=>this.process(t))}}const Sl=new Set(["the","a","an","and","or","but","in","on","at","to","for","of","with","by","from","as","is","was","are","were","be","been","being","have","has","had","do","does","did","will","would","could","should","may","might","must","can","this","that","these","those","i","you","he","she","it","we","they","me","him","her","us","them","my","your","his","her","its","our","their","mine","yours","hers","ours","theirs","am","is","are","was","were"]),bl=["ing","ed","ize","ise","ate","ify","en"],El=["able","ible","al","ful","less","ous","ive","ent","ant","ic","ical","ish","like","y"];class wl{tokenize(e){return e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]}getCharNgrams(e,t){const n=e.toLowerCase().replace(/\s+/g,""),i=[];for(let s=0;s<=n.length-t;s++)i.push(n.slice(s,s+t));return i}getWordNgrams(e,t){const n=[];for(let i=0;i<=e.length-t;i++)n.push(e.slice(i,i+t).join(" "));return n}entropy(e){const t={};for(const i of e)t[i]=(t[i]||0)+1;const n=e.length;return n===0?0:-Object.values(t).reduce((i,s)=>{const o=s/n;return i+o*Math.log2(o)},0)}brunetsIndex(e){const t=e.length,n=new Set(e).size/t;return t===0||n===0?0:Math.pow(t,1-Math.pow(n,.172))}honoresStatistic(e){const t={};for(const s of e)t[s]=(t[s]||0)+1;const n=Object.keys(t).length,i=Object.values(t).filter(s=>s===1).length;return n===0||i===0?0:100*Math.log10(n)/Math.max(1-i/n,1/(n+1))}process(e){const t=e.passage.text,n=this.tokenize(t),i=t.split(/\s+/).filter($=>$.length>0);if(n.length===0)return this.emptySignal();const o=new Set(n).size,a=o/n.length,c={};for(const $ of n)c[$]=(c[$]||0)+1;const l=Object.values(c).filter($=>$===1).length,h=o>0?l/o:0,u=this.getCharNgrams(t,2),d=this.getCharNgrams(t,3),f=this.getWordNgrams(n,2),g=this.entropy(u),v=this.entropy(d),p=this.entropy(f),m=this.brunetsIndex(n),b=this.honoresStatistic(n);let M=0,T=0,R=0,E=0,A=0,P=0,x=0,y=0;for(const $ of i){const X=$.toLowerCase();Sl.has(X)&&E++,/^[A-Z][a-z]+$/.test($)&&!/^[A-Z][a-z]+[.!?]/.test($)&&M++,bl.some(le=>X.endsWith(le))&&T++,El.some(le=>X.endsWith(le))&&R++,/[A-Z].*[A-Z]|[0-9]|[-_][A-Za-z]/.test($)&&A++,/^\d+(\.\d+)?$/.test($)&&P++,/\d{4}[-/.]\d{2}[-/.]\d{2}|\d{2}[-/.]\d{2}[-/.]\d{4}/.test($)&&x++,/https?:\/\/|www\./.test($)&&y++}const L=i.length||1,G=E/L,H=A/L,K=P/L,Y=p,j=Object.entries(c).sort(($,X)=>X[1]-$[1]).slice(0,10).map(([$,X])=>({word:$,count:X}));return{uniqueWordCount:o,typeTokenRatio:a,hapaxLegomenaRatio:h,charBigramEntropy:g,charTrigramEntropy:v,wordBigramEntropy:p,brunetsIndex:m,honoresStatistic:b,nounLikeCount:M,verbLikeCount:T,adjectiveLikeCount:R,functionWordRatio:G,technicalTermDensity:H,numberDensity:K,dateLikePatterns:x,urlLikePatterns:y,localCooccurrenceEntropy:Y,topWords:j}}emptySignal(){return{uniqueWordCount:0,typeTokenRatio:0,hapaxLegomenaRatio:0,charBigramEntropy:0,charTrigramEntropy:0,wordBigramEntropy:0,brunetsIndex:0,honoresStatistic:0,nounLikeCount:0,verbLikeCount:0,adjectiveLikeCount:0,functionWordRatio:0,technicalTermDensity:0,numberDensity:0,dateLikePatterns:0,urlLikePatterns:0,localCooccurrenceEntropy:0,topWords:[]}}processBatch(e){return e.map(t=>this.process(t))}}class Tl{constructor(){C(this,"temporalExpressions",[/\b(yesterday|today|tomorrow|now|then|later|earlier|before|after)\b/gi,/\b(\d{1,2}[:.]\d{2})\b/g,/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,/\b(\d{4})\b/g,/\b(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\b/gi]);C(this,"tensePatterns",{past:/\b(was|were|had|did|went|came|saw|said|thought|felt|knew|took|gave|made|got)\b/gi,present:/\b(is|are|am|has|have|do|does|go|goes|come|comes|see|sees|say|says|think|thinks|feel|feels|know|knows|take|takes|give|gives|make|makes|get|gets)\b/gi,future:/\b(will|shall|going to|gonna|would|could|should|might|may)\b/gi})}process(e){const{passage:t,documentContext:n}=e,i=t.text,s=n.versionNumber;let o=0,a=!1,c=!1,l=!1;for(const d of this.temporalExpressions){const f=i.match(d);f&&(o+=f.length,(/\d{4}[-/.]\d{2}/.test(f[0])||/\d{2}[-/.]\d{2}[-/.]\d{4}/.test(f[0]))&&(a=!0),/yesterday|today|tomorrow|now|then|later|earlier|before|after/i.test(f[0])&&(c=!0),/seconds?|minutes?|hours?|days?|weeks?|months?|years?/i.test(f[0])&&(l=!0))}const h={};for(const[d,f]of Object.entries(this.tensePatterns)){const g=i.match(f);h[d]=g?g.length:0}const u=t.metadata.paragraphIndex||0;return{documentTimestamp:null,documentAge:null,versionNumber:s,sequenceIndex:u,totalInSequence:0,relativePosition:n.positionInDocument,changeMagnitude:0,changeType:"none",precedesEventCount:0,followsEventCount:0,isEventBoundary:t.metadata.isSectionStart||!1,temporalExpressionCount:o,hasExplicitDate:a,hasRelativeTime:c,hasDuration:l,tenseDistribution:h,visitCount:0,lastVisitTime:null,timeSinceLastVisit:null,firstVisitTime:null}}enrichWithHistory(e,t){const n=Date.now();return{...e,visitCount:t.visitCount,lastVisitTime:t.lastVisitTime,timeSinceLastVisit:t.lastVisitTime?n-t.lastVisitTime:null,firstVisitTime:t.firstVisitTime}}processBatch(e){return e.map(t=>this.process(t))}}const Al=[{type:"person",pattern:/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g},{type:"organization",pattern:/\b[A-Z][a-z]+ (Inc|Corp|Ltd|LLC|Company|Corporation|Group|Institute|University|Foundation)\b/g},{type:"location",pattern:/\b[A-Z][a-z]+ (City|County|State|Country|Province|Region|District)\b/g},{type:"date",pattern:/\b\d{1,2} [-/.] \d{1,2} [-/.] \d{2,4}\b/g},{type:"money",pattern:/\$\d+(?:,\d{3})*(?:\.\d{2})?\b/g},{type:"percent",pattern:/\b\d+(?:\.\d+)?%\b/g}];class Cl{process(e){const{passage:t,relations:n}=e,i=t.text,s={},o=[],a=[];for(const R of n)s[R.type]=(s[R.type]||0)+1,R.sourceId===t.passageId&&o.push({type:R.type,targetId:R.targetId,confidence:R.confidence,source:R.source}),R.targetId===t.passageId&&a.push({type:R.type,sourceId:R.sourceId,confidence:R.confidence,source:R.source});const c=i.match(/["'„"''«»][^"'„"''«»]+["'„"''«»]/g)||[],l=[];let h=0;for(const R of c){const E=i.indexOf(R,h);E>=0&&(l.push({start:E,end:E+R.length}),h=E+R.length)}const u=[],d={};for(const{type:R,pattern:E}of Al){const A=i.match(E);A&&(u.push(...A),d[R]=(d[R]||0)+A.length)}let f=0;for(const R of o)e.structuralNeighbors.children.find(E=>E.passageId===R.targetId);const g=n.map(R=>R.confidence),v=g.length>0?g.reduce((R,E)=>R+E,0)/g.length:0,p=g.length>0?Math.min(...g):0,m=g.length>0?Math.max(...g):0,b=n.length,M=n.filter(R=>n.some(E=>E.sourceId===R.targetId&&E.targetId===R.sourceId)).length,T=b>1?M/(b*(b-1)):0;return{explicitRelationCount:n.length,relationsByType:s,outgoingRelations:o,incomingRelations:a,hasExplicitReference:c.length>0,referenceCount:c.length,quotedTextSpans:l,entityMentionCount:u.length,uniqueEntities:[...new Set(u)],entityTypes:d,crossDocumentLinks:f,localClusteringCoefficient:T,pagerankScore:0,betweennessCentrality:0,avgConfidence:v,minConfidence:p,maxConfidence:m}}processBatch(e){return e.map(t=>this.process(t))}}class Rl{process(e){const{passage:t,documentContext:n}=e,i={...n.metadata||{},...t.metadata,...n};return{documentId:t.documentId,documentTitle:n.documentTitle,author:i.author||null,sourceType:i.sourceType||null,language:i.language||"hu",publicationDate:i.publicationDate||null,passageId:t.passageId,versionId:t.versionId,span:t.span,isOriginal:i.isOriginal!==!1,editingMarkers:i.editingMarkers||0,revisionNumber:i.revisionNumber||null,speakerId:i.speakerId||null,speakerRole:i.speakerRole||null,speakerConfidence:i.speakerConfidence||0,hasPeerReview:i.hasPeerReview||!1,citationCount:i.citationCount||null,sourceReputation:i.sourceReputation||null}}processBatch(e){return e.map(t=>this.process(t))}}class Pl{constructor(){C(this,"structure",new yl);C(this,"surface",new Ml);C(this,"lexical",new wl);C(this,"temporal",new Tl);C(this,"relations",new Cl);C(this,"provenance",new Rl)}process(e){const t=gn("obs",e.passage.passageId,e.passage.versionId);return{structure:this.structure.process(e),surface:this.surface.process(e),lexical:this.lexical.process(e),temporal:this.temporal.process(e),relations:this.relations.process(e),provenance:this.provenance.process(e),observationId:t,timestamp:Date.now(),passageId:e.anchorId}}processBatch(e){return e.map(t=>this.process(t))}getStructureProcessor(){return this.structure}getSurfaceProcessor(){return this.surface}getLexicalProcessor(){return this.lexical}getTemporalProcessor(){return this.temporal}getRelationsProcessor(){return this.relations}getProvenanceProcessor(){return this.provenance}}class Il{constructor(){C(this,"channels",new Map);C(this,"normalizationStats",new Map);C(this,"sampleBuffers",new Map);C(this,"bufferSize",1e3);C(this,"normalizationFrozen",!1)}registerChannel(e){const t=e.channelId||gn("chn",e.name,e.sensorFamilies.join(",")),n={...e,channelId:t};return this.channels.set(t,n),this.sampleBuffers.set(t,[]),n}getChannel(e){return this.channels.get(e)}getAllChannels(){return Array.from(this.channels.values())}getEnabledChannels(){return Array.from(this.channels.values()).filter(e=>e.enabled)}updateChannel(e,t){const n=this.channels.get(e);n&&this.channels.set(e,{...n,...t})}removeChannel(e){this.channels.delete(e),this.normalizationStats.delete(e),this.sampleBuffers.delete(e)}extractVector(e,t){const n=[];for(const i of t)switch(i){case"structure":{const s=e.structure;n.push(s.depth,s.orderIndex,s.totalSiblings,s.hasParent?1:0,s.hasChildren?1:0,s.childCount,s.positionInDocument,s.isSectionStart?1:0,s.isSectionEnd?1:0,s.sectionLevel);break}case"surface":{const s=e.surface;n.push(s.charLength,s.tokenCount,s.wordCount,s.sentenceCount,s.avgSentenceLength,s.avgWordLength,s.tokenRhythmEntropy,s.punctuationDensity,s.hasQuestionMark?1:0,s.hasExclamationMark?1:0,s.hasEllipsis?1:0,s.hasQuotes?1:0,s.wordRepetitionRate,s.charRepetitionRate,s.uppercaseRatio,s.titleCaseWords,s.allCapsWords);break}case"lexical":{const s=e.lexical;n.push(s.uniqueWordCount,s.typeTokenRatio,s.hapaxLegomenaRatio,s.charBigramEntropy,s.charTrigramEntropy,s.wordBigramEntropy,s.brunetsIndex,s.honoresStatistic,s.nounLikeCount,s.verbLikeCount,s.adjectiveLikeCount,s.functionWordRatio,s.technicalTermDensity,s.numberDensity,s.dateLikePatterns,s.urlLikePatterns,s.localCooccurrenceEntropy);break}case"temporal":{const s=e.temporal;n.push(s.documentAge||0,s.versionNumber||0,s.sequenceIndex,s.totalInSequence,s.relativePosition,s.changeMagnitude,s.precedesEventCount,s.followsEventCount,s.isEventBoundary?1:0,s.temporalExpressionCount,s.hasExplicitDate?1:0,s.hasRelativeTime?1:0,s.hasDuration?1:0,s.tenseDistribution.past||0,s.tenseDistribution.present||0,s.tenseDistribution.future||0,s.visitCount,s.timeSinceLastVisit||0);break}case"relations":{const s=e.relations;n.push(s.explicitRelationCount,s.outgoingRelations.length,s.incomingRelations.length,s.hasExplicitReference?1:0,s.referenceCount,s.entityMentionCount,s.uniqueEntities.length,s.crossDocumentLinks,s.localClusteringCoefficient,s.avgConfidence,s.minConfidence,s.maxConfidence);break}case"provenance":{const s=e.provenance;n.push(s.isOriginal?1:0,s.editingMarkers,s.revisionNumber||0,s.speakerConfidence,s.hasPeerReview?1:0,s.citationCount||0,s.sourceReputation||0);break}}return n}updateNormalizationParams(e,t){const n=this.sampleBuffers.get(e)||[];if(n.push(t),n.length>this.bufferSize&&n.shift(),this.sampleBuffers.set(e,n),n.length>=10){const i=t.length,s=new Array(i).fill(0),o=new Array(i).fill(1/0),a=new Array(i).fill(-1/0);for(const l of n)for(let h=0;h<i;h++)s[h]+=l[h],o[h]=Math.min(o[h],l[h]),a[h]=Math.max(a[h],l[h]);for(let l=0;l<i;l++)s[l]/=n.length;const c=new Array(i).fill(0);for(const l of n)for(let h=0;h<i;h++){const u=l[h]-s[h];c[h]+=u*u}for(let l=0;l<i;l++)c[l]=Math.sqrt(c[l]/n.length)||1;this.normalizationStats.set(e,{mean:s,std:c,min:o,max:a})}}normalize(e,t){return e.map((n,i)=>t.std[i]>0?(n-t.mean[i])/t.std[i]:0)}calibrateNormalization(e){this.resetNormalization();for(const t of this.getEnabledChannels()){const n=e.map(l=>this.extractVector(l,t.sensorFamilies));if(n.length<10)continue;const i=n[0].length,s=new Array(i).fill(0),o=new Array(i).fill(1/0),a=new Array(i).fill(-1/0);for(const l of n)for(let h=0;h<i;h++)s[h]+=l[h],o[h]=Math.min(o[h],l[h]),a[h]=Math.max(a[h],l[h]);for(let l=0;l<i;l++)s[l]/=n.length;const c=new Array(i).fill(0);for(const l of n)for(let h=0;h<i;h++)c[h]+=(l[h]-s[h])**2;for(let l=0;l<i;l++)c[l]=Math.sqrt(c[l]/n.length)||1;this.normalizationStats.set(t.channelId,{mean:s,std:c,min:o,max:a})}this.normalizationFrozen=!0}freezeNormalization(){this.normalizationFrozen=!0}isNormalizationFrozen(){return this.normalizationFrozen}resetNormalization(){this.normalizationStats.clear(),this.sampleBuffers.clear();for(const e of this.channels.keys())this.sampleBuffers.set(e,[]);this.normalizationFrozen=!1}processBundle(e){const t=this.getEnabledChannels(),n=[],i=[],s=[];for(const o of t){const a=this.extractVector(e,o.sensorFamilies);this.normalizationFrozen||this.updateNormalizationParams(o.channelId,a);const c=this.normalizationStats.get(o.channelId),l=(c?this.normalize(a,c):a).map(d=>d*o.weight),h={};for(const d of o.sensorFamilies)h[d]=e[d];const u={channelId:o.channelId,vector:l,rawData:h,metadata:{sensorFamiliesUsed:o.sensorFamilies,dimensionCount:l.length,normalizationParams:c||{mean:[],std:[],min:[],max:[]}}};n.push(u),i.push(...l),s.push(o.channelId)}return{observationId:e.observationId,timestamp:e.timestamp,passageId:e.passageId,channels:n,combinedVector:i,channelOrder:s}}}function Ll(r){r.registerChannel({channelId:"structural-nav",name:"Structural Navigation",description:"Document structure and positional signals",sensorFamilies:["structure","temporal"],enabled:!0,weight:1}),r.registerChannel({channelId:"surface-form",name:"Surface Form",description:"Sentence length, punctuation and rhythm; style signals",sensorFamilies:["surface"],enabled:!0,weight:.25}),r.registerChannel({channelId:"lexical-content",name:"Lexical Content",description:"Vocabulary and n-gram patterns; identity signals",sensorFamilies:["lexical"],enabled:!0,weight:1}),r.registerChannel({channelId:"relational-context",name:"Relational Context",description:"Explicit relations, references, and entity connections",sensorFamilies:["relations","provenance"],enabled:!0,weight:1}),r.registerChannel({channelId:"full-spectrum",name:"Full Spectrum",description:"All sensor families combined",sensorFamilies:["structure","surface","lexical","temporal","relations","provenance"],enabled:!1,weight:.25}),r.registerChannel({channelId:"minimal-structure",name:"Minimal Structure",description:"Only document structure signals",sensorFamilies:["structure"],enabled:!0,weight:.5})}function Oo(r){return{observationId:r.observationId,timestamp:r.timestamp,anonymousChannels:r.anonymousChannels.map(e=>({anonChannelId:e.anonChannelId,vector:[...e.vector],dimensionCount:e.dimensionCount})),combinedVector:[...r.combinedVector]}}class Dl{constructor(e){C(this,"transforms",new Map);C(this,"channelIdMap",new Map);C(this,"anonIdMap",new Map);C(this,"rng");C(this,"anonIdCounter",0);let t=e||Date.now();this.rng=()=>(t=(t*1664525+1013904223)%4294967296,t/4294967296)}generateTransform(e,t){const n=Array.from({length:t},(a,c)=>c);for(let a=n.length-1;a>0;a--){const c=Math.floor(this.rng()*(a+1));[n[a],n[c]]=[n[c],n[a]]}const i=Array.from({length:t},()=>this.rng()>.5?1:-1),s=Array.from({length:t},()=>.5+this.rng()*2),o=Array.from({length:t},()=>(this.rng()-.5)*2);return{channelId:e,dimensionCount:t,permutation:n,signFlips:i,scaleFactors:s,offsets:o,timestamp:Date.now()}}applyTransform(e,t){const n=new Array(e.length);for(let i=0;i<e.length;i++){const s=t.permutation[i];s<e.length?n[i]=e[s]*t.signFlips[i]*t.scaleFactors[i]+t.offsets[i]:n[i]=0}return n}generateAnonChannelId(){return this.anonIdCounter++,`ch_${this.anonIdCounter.toString(36)}`}anonymize(e,t){const n=new Map,i=[];for(const a of e.channels){let c=this.channelIdMap.get(a.channelId);c||(c=this.generateAnonChannelId(),this.channelIdMap.set(a.channelId,c),this.anonIdMap.set(c,a.channelId)),n.set(a.channelId,c);let l=this.transforms.get(a.channelId);(!l||l.dimensionCount!==a.vector.length)&&(l=this.generateTransform(a.channelId,a.vector.length),this.transforms.set(a.channelId,l)),i.push(l)}const s=[],o=[];for(const a of e.channels){const c=n.get(a.channelId),l=this.transforms.get(a.channelId),h=this.applyTransform(a.vector,l);s.push({anonChannelId:c,vector:h,dimensionCount:h.length}),o.push(...h)}return{observationId:e.observationId,timestamp:e.timestamp,anonymousChannels:s,combinedVector:o,observerMapping:{observationId:e.observationId,originalPassageId:e.passageId,channelMapping:n,transforms:i,groundTruth:t}}}getChannelMapping(){return new Map(this.channelIdMap)}getTransforms(){return new Map(this.transforms)}reverseAnonymize(e){const t=[];for(const n of e.anonymousChannels){const i=this.anonIdMap.get(n.anonChannelId);if(!i)continue;const s=this.transforms.get(i);if(!s)continue;const o=new Array(n.vector.length);for(let a=0;a<n.vector.length;a++){const c=s.permutation[a];c<o.length&&(o[c]=(n.vector[a]-s.offsets[a])/(s.signFlips[a]*s.scaleFactors[a]))}t.push({channelId:i,vector:o,rawData:{},metadata:{sensorFamiliesUsed:[],dimensionCount:o.length,normalizationParams:{mean:[],std:[],min:[],max:[]}}})}return{observationId:e.observationId,timestamp:e.timestamp,passageId:e.observerMapping.originalPassageId,channels:t,combinedVector:e.combinedVector,channelOrder:Array.from(e.observerMapping.channelMapping.keys())}}reset(){this.transforms.clear(),this.channelIdMap.clear(),this.anonIdMap.clear(),this.anonIdCounter=0}}class Nl{constructor(){C(this,"profiles",new Map);C(this,"passageToProfile",new Map);C(this,"maxProfiles",1e4)}addProfile(e){const t=`prof_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,n={...e,profileId:t};if(this.profiles.size>=this.maxProfiles){const i=Array.from(this.profiles.values()).sort((s,o)=>s.lastVisitTime-o.lastVisitTime)[0];i&&(this.profiles.delete(i.profileId),this.passageToProfile.delete(i.passageId))}return this.profiles.set(t,n),this.passageToProfile.set(e.passageId,t),n}getProfile(e){return this.profiles.get(e)}getProfileByPassage(e){const t=this.passageToProfile.get(e);return t?this.profiles.get(t):void 0}updateVisit(e){const t=this.profiles.get(e);t&&(t.visitCount++,t.lastVisitTime=Date.now())}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let o=0;o<e.length;o++)n+=e[o]*t[o],i+=e[o]*e[o],s+=t[o]*t[o];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}channelCosineSimilarity(e,t){const n={},i=new Map(t.map(s=>[s.anonChannelId,s.vector]));for(const s of e){const o=i.get(s.anonChannelId);o&&(n[s.anonChannelId]=this.cosineSimilarity(s.vector,o))}return n}findSimilar(e,t=10,n=.1){const i=[];for(const s of this.profiles.values()){if(!s.anonymousObservation)continue;const o=this.channelCosineSimilarity(e.anonymousChannels,s.anonymousObservation.anonymousChannels),a=Object.values(o);if(a.length===0)continue;const c=a.reduce((l,h)=>l+h,0)/a.length;c>=n&&i.push({profile:s,similarity:c,channelSimilarities:o})}return i.sort((s,o)=>o.similarity-s.similarity).slice(0,t)}getAllProfiles(){return Array.from(this.profiles.values())}getProfileCount(){return this.profiles.size}clear(){this.profiles.clear(),this.passageToProfile.clear()}}let Ki;const Ul=new Uint8Array(16);function Ol(){if(!Ki&&(Ki=typeof crypto<"u"&&crypto.getRandomValues&&crypto.getRandomValues.bind(crypto),!Ki))throw new Error("crypto.getRandomValues() not supported. See https://github.com/uuidjs/uuid#getrandomvalues-not-supported");return Ki(Ul)}const Mt=[];for(let r=0;r<256;++r)Mt.push((r+256).toString(16).slice(1));function Fl(r,e=0){return Mt[r[e+0]]+Mt[r[e+1]]+Mt[r[e+2]]+Mt[r[e+3]]+"-"+Mt[r[e+4]]+Mt[r[e+5]]+"-"+Mt[r[e+6]]+Mt[r[e+7]]+"-"+Mt[r[e+8]]+Mt[r[e+9]]+"-"+Mt[r[e+10]]+Mt[r[e+11]]+Mt[r[e+12]]+Mt[r[e+13]]+Mt[r[e+14]]+Mt[r[e+15]]}const zl=typeof crypto<"u"&&crypto.randomUUID&&crypto.randomUUID.bind(crypto),Fo={randomUUID:zl};function Ye(r,e,t){if(Fo.randomUUID&&!r)return Fo.randomUUID();r=r||{};const n=r.random||(r.rng||Ol)();return n[6]=n[6]&15|64,n[8]=n[8]&63|128,Fl(n)}class go{constructor(e=10,t=.01){C(this,"map");C(this,"initialDimensions");C(this,"learningRate");this.initialDimensions=e,this.learningRate=t,this.map={nodes:new Map,edges:new Map,dimensionCount:e,isGeometric:!1,lastUpdated:Date.now(),version:0,projection:null}}setProjection(e){this.map.projection=e}getMap(){return this.map}ensureNode(e,t,n){let i=Array.from(this.map.nodes.values()).find(s=>s.passageId===e);if(!i){const s=n.combinedVector.slice(0,this.initialDimensions);for(;s.length<this.initialDimensions;)s.push(0);i={nodeId:`node_${Ye().slice(0,8)}`,passageId:e,profileId:t,position:s,visitCount:0,lastVisitTime:0,firstVisitTime:Date.now(),clusterId:null,centrality:0},this.map.nodes.set(i.nodeId,i)}return i.visitCount++,i.lastVisitTime=Date.now(),i.profileId=t,i}getNodeByPassage(e){return Array.from(this.map.nodes.values()).find(t=>t.passageId===e)}ensureStructuralNode(e,t=null){const n=this.getNodeByPassage(e);if(n)return n;const i=new Array(this.initialDimensions).fill(0);if(t)for(let l=0;l<Math.min(t.length,i.length);l++)i[l]=t[l]||0;let s=2166136261;for(let l=0;l<e.length;l++)s^=e.charCodeAt(l),s=Math.imul(s,16777619);const o=(s>>>0)%1e3/1e3*Math.PI*2,a=.5+(s>>>10)%100/100;i[0]+=Math.cos(o)*a,i[1]+=Math.sin(o)*a,i[2]+=Math.sin(o*1.7)*a*.5;const c={nodeId:`node_${Ye().slice(0,8)}`,passageId:e,profileId:"",position:i,visitCount:0,lastVisitTime:0,firstVisitTime:Date.now(),clusterId:null,centrality:0};return this.map.nodes.set(c.nodeId,c),c}getNode(e){return this.map.nodes.get(e)}ensureEdge(e,t,n=[],i=1){let s=Array.from(this.map.edges.values()).find(o=>o.sourceId===e&&o.targetId===t||o.sourceId===t&&o.targetId===e);if(!s)s={edgeId:`edge_${Ye().slice(0,8)}`,sourceId:e,targetId:t,weight:i,relationTypes:[...n],traversalCount:0,lastTraversalTime:0,isBidirectional:!1,predictiveness:0},this.map.edges.set(s.edgeId,s);else{s.weight=Math.max(s.weight,i);for(const o of n)s.relationTypes.includes(o)||s.relationTypes.push(o)}return s}recordTraversal(e,t){const n=Array.from(this.map.edges.values()).find(i=>i.sourceId===e&&i.targetId===t);n&&(n.traversalCount++,n.lastTraversalTime=Date.now())}getEdgesFrom(e){return Array.from(this.map.edges.values()).filter(t=>t.sourceId===e)}getEdgesTo(e){return Array.from(this.map.edges.values()).filter(t=>t.targetId===e)}getAllEdges(e){return Array.from(this.map.edges.values()).filter(t=>t.sourceId===e||t.targetId===e)}updatePositionsFromObservation(e,t){const n=this.map.nodes.get(e);if(!n)return;const i=t.combinedVector.slice(0,this.initialDimensions);for(;i.length<this.initialDimensions;)i.push(0);for(let s=0;s<this.initialDimensions;s++){const o=i[s]-n.position[s];n.position[s]+=o*this.learningRate}}computeForceLayout(e=50){const t=Array.from(this.map.nodes.values()),n=Array.from(this.map.edges.values());if(t.length<2)return;const i=100,s=1e4,o=.9;for(let a=0;a<e;a++){const c=new Map;for(const l of t)c.set(l.nodeId,new Array(this.initialDimensions).fill(0));for(let l=0;l<t.length;l++)for(let h=l+1;h<t.length;h++){const u=t[l],d=t[h],f=c.get(u.nodeId);for(let g=0;g<this.initialDimensions;g++){const v=u.position[g]-d.position[g],p=Math.abs(v)||.01,m=s/(p*p);f[g]+=v>0?m:-m;const b=c.get(d.nodeId);b[g]-=v>0?m:-m}}for(const l of n){const h=this.map.nodes.get(l.sourceId),u=this.map.nodes.get(l.targetId);if(!h||!u)continue;const d=c.get(h.nodeId),f=c.get(u.nodeId);for(let g=0;g<this.initialDimensions;g++){const v=u.position[g]-h.position[g],p=Math.abs(v)||.01,m=p*p/i*l.weight;d[g]+=v>0?m:-m,f[g]-=v>0?m:-m}}for(const l of t){const h=c.get(l.nodeId);for(let u=0;u<this.initialDimensions;u++)l.position[u]+=h[u]*o}}this.map.isGeometric=!0,this.map.lastUpdated=Date.now(),this.map.version++}detectClusters(){const e=new Set;let t=0;for(const n of this.map.nodes.values()){if(e.has(n.nodeId))continue;const i=`cluster_${t++}`,s=[n.nodeId];for(;s.length>0;){const o=s.shift();if(e.has(o))continue;e.add(o);const a=this.map.nodes.get(o);a&&(a.clusterId=i);for(const c of this.getAllEdges(o)){const l=c.sourceId===o?c.targetId:c.sourceId;e.has(l)||s.push(l)}}}}computeCentrality(e=20,t=.85){var a;const n=Array.from(this.map.nodes.values()),i=n.map(c=>c.nodeId),s=new Map(i.map(c=>[c,1/i.length])),o=new Map;for(const c of this.map.edges.values())o.has(c.sourceId)||o.set(c.sourceId,[]),o.get(c.sourceId).push(c.targetId);for(let c=0;c<e;c++){const l=new Map,h=(1-t)/i.length;for(const d of i){let f=h;for(const g of this.map.edges.values())if(g.targetId===d){const v=s.get(g.sourceId)||0,p=((a=o.get(g.sourceId))==null?void 0:a.length)||1;f+=t*v/p}l.set(d,f)}const u=Array.from(l.values()).reduce((d,f)=>d+f,0);for(const[d,f]of l)s.set(d,f/u)}for(const c of n)c.centrality=s.get(c.nodeId)||0}getNavigationContext(e){if(!e)return{currentNodeId:null,candidateNodes:Array.from(this.map.nodes.values()),edgeWeights:new Map,uncertainty:1};const t=this.map.nodes.get(e);if(!t)return{currentNodeId:null,candidateNodes:Array.from(this.map.nodes.values()),edgeWeights:new Map,uncertainty:1};const n=this.getAllEdges(e),i=[],s=new Map;for(const c of n){const l=c.sourceId===e?c.targetId:c.sourceId,h=this.map.nodes.get(l);h&&(i.push(h),s.set(c.edgeId,c.weight))}const o=n.length>0?n.reduce((c,l)=>c+l.predictiveness,0)/n.length:0,a=Math.max(0,1-t.visitCount*.1-o);return{currentNodeId:e,candidateNodes:i,edgeWeights:s,uncertainty:a}}toJSON(){return JSON.stringify({nodes:Array.from(this.map.nodes.entries()),edges:Array.from(this.map.edges.entries()),dimensionCount:this.map.dimensionCount,isGeometric:this.map.isGeometric,lastUpdated:this.map.lastUpdated,version:this.map.version})}static fromJSON(e){const t=JSON.parse(e),n=new go(t.dimensionCount);return n.map.nodes=new Map(t.nodes),n.map.edges=new Map(t.edges),n.map.isGeometric=t.isGeometric,n.map.lastUpdated=t.lastUpdated,n.map.version=t.version,n}}class Ns{constructor(e=96,t){C(this,"state");C(this,"stateDimension");this.stateDimension=e,this.state=this.createInitialState(e,t)}createInitialState(e,t){let n=t||Date.now();const i=()=>(n=(n*1664525+1013904223)%4294967296,n/4294967296);return{readerId:`reader_${Ye().slice(0,8)}`,sessionId:`session_${Ye().slice(0,8)}`,stateVector:Array.from({length:e},()=>(i()-.5)*.1),stateDimension:e,uncertainty:1,confidence:0,observationCount:0,actionCount:0,lastObservationTime:0,lastActionTime:0,learningRate:.01,adaptationRate:.005,pressure:0,saturation:0,momentum:new Array(e).fill(0),recentStates:[],recentObservations:[],maxHistoryLength:100}}getState(){return this.state}getStateVector(){return[...this.state.stateVector]}getUncertainty(){return this.state.uncertainty}getConfidence(){return this.state.confidence}perceive(e){const t=Date.now(),n=this.stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);this.state.recentObservations.push(i),this.state.recentObservations.length>this.state.maxHistoryLength&&this.state.recentObservations.shift();for(let a=0;a<n;a++){const c=i[a]-this.state.stateVector[a];this.state.momentum[a]=this.state.momentum[a]*.9+c*this.state.learningRate,this.state.stateVector[a]+=this.state.momentum[a]}const s=this.computeSurprise(i);this.state.pressure=Math.min(1,this.state.pressure*.95+s*.1);const o=Math.sqrt(this.state.stateVector.reduce((a,c)=>a+c*c,0));this.state.saturation=Math.tanh(o),this.state.uncertainty=Math.max(.01,Math.min(1,this.state.uncertainty*.99+s*.1-this.state.observationCount*1e-4)),this.state.confidence=1-this.state.uncertainty,this.state.observationCount++,this.state.lastObservationTime=t,this.state.recentStates.push([...this.state.stateVector]),this.state.recentStates.length>this.state.maxHistoryLength&&this.state.recentStates.shift()}computeSurprise(e){let t=0;for(let n=0;n<this.stateDimension;n++){const i=e[n]-this.state.stateVector[n];t+=i*i}return Math.min(1,Math.sqrt(t/this.stateDimension))}recordAction(e,t){const n=Date.now(),i=this.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);for(let o=0;o<i;o++)this.state.stateVector[o]+=s[o]*this.state.adaptationRate;switch(t){case"success":this.state.pressure=Math.max(0,this.state.pressure-.1),this.state.uncertainty=Math.max(.01,this.state.uncertainty*.9);break;case"failure":this.state.pressure=Math.min(1,this.state.pressure+.2),this.state.uncertainty=Math.min(1,this.state.uncertainty*1.2);break;case"ambiguous":this.state.pressure=Math.min(1,this.state.pressure+.05),this.state.uncertainty=Math.min(1,this.state.uncertainty*1.05);break}this.state.confidence=1-this.state.uncertainty,this.state.actionCount++,this.state.lastActionTime=n}predictNextObservation(){const e=new Array(this.stateDimension);for(let t=0;t<this.stateDimension;t++)e[t]=this.state.stateVector[t]+this.state.momentum[t];return e}computePredictionError(e){const t=this.predictNextObservation(),n=Math.min(t.length,e.length,this.stateDimension);let i=0;for(let s=0;s<n;s++){const o=e[s]-t[s];i+=o*o}return Math.sqrt(i/n)}discriminate(e){const t=[],n=this.state.stateVector;for(const i of e){const s=i.slice(0,this.stateDimension);for(;s.length<this.stateDimension;)s.push(0);let o=0,a=0,c=0;for(let h=0;h<this.stateDimension;h++)o+=n[h]*s[h],a+=n[h]*n[h],c+=s[h]*s[h];const l=a>0&&c>0?o/(Math.sqrt(a)*Math.sqrt(c)):0;t.push(l)}return t}toJSON(){return JSON.stringify(this.state)}static fromJSON(e,t){const n=JSON.parse(e),i=new Ns(t);return i.state=n,i}reset(e){this.state=this.createInitialState(this.stateDimension,e)}}class Us{constructor(e,t){C(this,"stateManager");C(this,"patterns",new Map);C(this,"eventLog",[]);C(this,"maxEvents",1e4);C(this,"maxPatterns",1e3);C(this,"patternThreshold",.85);C(this,"rng");this.stateManager=e;let n=t||Date.now();this.rng=()=>(n=(n*1664525+1013904223)%4294967296,n/4294967296)}recordPerception(e){const t=this.stateManager.getState();this.logEvent({type:"perception",observationVector:e,stateVector:t.stateVector,metadata:{uncertainty:t.uncertainty,pressure:t.pressure}})}recordAction(e,t){const n=this.stateManager.getState();this.logEvent({type:"action",observationVector:[],stateVector:n.stateVector,actionVector:e,outcome:t,metadata:{}})}recordPredictionError(e){const t=this.stateManager.getState();this.logEvent({type:"prediction_error",observationVector:[],stateVector:t.stateVector,predictionError:e,metadata:{}})}logEvent(e){const t={...e,eventId:`evt_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,timestamp:Date.now()};this.eventLog.push(t),this.eventLog.length>this.maxEvents&&this.eventLog.shift()}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let o=0;o<e.length;o++)n+=e[o]*t[o],i+=e[o]*e[o],s+=t[o]*t[o];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}findMatchingPattern(e){let t=null,n=this.patternThreshold;for(const i of this.patterns.values()){const s=this.cosineSimilarity(e,i.prototype);s>n&&(n=s,t=i)}return t}learnFromObservation(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);let s=this.findMatchingPattern(i);if(s){for(let a=0;a<n;a++)s.prototype[a]=s.prototype[a]*(1-.1)+i[a]*.1;s.count++,s.strength=Math.min(1,s.strength+.01),s.lastSeen=Date.now()}else if(this.patterns.size<this.maxPatterns){const o=`pat_${Date.now()}_${Math.random().toString(36).slice(2,9)}`;s={patternId:o,prototype:[...i],count:1,strength:.5,lastSeen:Date.now(),associatedActions:new Map,contexts:[]},this.patterns.set(o,s)}return s}learnActionOutcome(e,t,n){if(!n)return;const i=this.patterns.get(n);if(!i)return;const s=this.vectorToKey(e),o=i.associatedActions.get(s)||.5,a=t==="success"?1:t==="failure"?0:.5,c=o*.9+a*.1;i.associatedActions.set(s,c)}vectorToKey(e){return e.map(t=>Math.round(t*100)).join(",")}scoreObservation(e){const t=this.stateManager.getState().stateDimension,n=e.slice(0,t);for(;n.length<t;)n.push(0);let i=-1/0;for(const s of this.patterns.values()){const o=this.cosineSimilarity(n,s.prototype);if(o>0){const a=Math.log(o)+Math.log(s.strength);i=Math.max(i,a)}}return i===-1/0?-10:i}scoreAction(e,t){const n=this.findMatchingPattern(t);if(!n)return .5;const i=this.vectorToKey(e);return n.associatedActions.get(i)||.5}adapt(e,t){const n=this.stateManager.getState(),i=n.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);const o=t.slice(0,i);for(;o.length<i;)o.push(0);const a=n.adaptationRate;for(let c=0;c<i;c++){const l=o[c]-s[c];n.stateVector[c]+=l*a}}getStats(){const t=this.eventLog.slice(-100).filter(i=>i.type==="prediction_error"&&i.predictionError!==void 0).map(i=>i.predictionError),n=t.length>0?t.reduce((i,s)=>i+s,0)/t.length:0;return{totalEvents:this.eventLog.length,patternCount:this.patterns.size,avgPredictionError:n,recentAdaptationRate:this.stateManager.getState().adaptationRate}}getPatterns(){return Array.from(this.patterns.values()).sort((e,t)=>t.strength-e.strength)}getPattern(e){return this.patterns.get(e)}getRecentEvents(e=100){return this.eventLog.slice(-e)}toJSON(){return JSON.stringify({patterns:Array.from(this.patterns.entries()),eventLog:this.eventLog.slice(-1e3),patternThreshold:this.patternThreshold})}static fromJSON(e,t){const n=JSON.parse(e),i=new Us(t);return i.patterns=new Map(n.patterns.map(([s,o])=>[s,{...o,associatedActions:new Map(o.associatedActions)}])),i.eventLog=n.eventLog||[],i.patternThreshold=n.patternThreshold||.85,i}clear(){this.patterns.clear(),this.eventLog.length=0}}class zo{constructor(e){C(this,"stateManager");C(this,"observationHistory",[]);C(this,"predictionErrors",[]);C(this,"maxHistory",500);this.stateManager=e}estimate(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);const s=this.computeAleatoricUncertainty(i),o=this.computeEpistemicUncertainty(i),a=Math.min(1,s+o),c=1-a;return{aleatoric:s,epistemic:o,total:a,confidence:c}}computeAleatoricUncertainty(e){if(this.observationHistory.length<10)return .5;const t=e.length,n=this.observationHistory.slice(-50),i=[];for(let o=0;o<t;o++){const a=n.map(h=>h[o]),c=a.reduce((h,u)=>h+u,0)/a.length,l=a.reduce((h,u)=>h+(u-c)**2,0)/a.length;i.push(l)}const s=i.reduce((o,a)=>o+a,0)/i.length;return Math.min(1,s*10)}computeEpistemicUncertainty(e){const t=this.stateManager.getState();let n=t.uncertainty*.5;const i=this.computeNovelty(e);n+=i*.3;const s=t.observationCount>0?this.stateManager.computePredictionError(e):1;return n+=s*.2,Math.min(1,n)}computeNovelty(e){if(this.observationHistory.length<5)return 1;let t=1/0;for(const n of this.observationHistory.slice(-100)){let i=0;for(let o=0;o<e.length;o++){const a=e[o]-n[o];i+=a*a}const s=Math.sqrt(i/e.length);t=Math.min(t,s)}return Math.min(1,t*2)}decomposeSources(e){const t=[],n=this.stateManager.getState(),i=n.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);if(this.observationHistory.length>=10){const l=this.computeAleatoricUncertainty(s);l>.1&&t.push({source:"observation_noise",magnitude:l,description:"Variability in repeated observations of similar passages"})}n.uncertainty>.1&&t.push({source:"model_uncertainty",magnitude:n.uncertainty*.5,description:"Internal model uncertainty from limited experience"});const o=this.computeStateAmbiguity(s);o>.1&&t.push({source:"state_ambiguity",magnitude:o,description:"Current state matches multiple learned patterns"});const a=n.observationCount>0?this.stateManager.computePredictionError(s):1;a>.1&&t.push({source:"prediction_error",magnitude:a*.2,description:"Difference between predicted and actual observation"});const c=this.computeNovelty(s);return c>.1&&t.push({source:"novelty",magnitude:c*.3,description:"Observation differs significantly from all past experience"}),t}computeStateAmbiguity(e){return this.stateManager.getState().saturation*.5}recordObservation(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);this.observationHistory.push(i),this.observationHistory.length>this.maxHistory&&this.observationHistory.shift()}recordPredictionError(e){this.predictionErrors.push(e),this.predictionErrors.length>this.maxHistory&&this.predictionErrors.shift()}calibrate(e){if(e.length===0)return 0;const t=10,n=new Array(t).fill(0),i=new Array(t).fill(0),s=new Array(t).fill(0);for(const a of e){const c=1-a,l=Math.min(t-1,Math.floor(c*t));n[l]++,i[l]+=a,s[l]+=c}let o=0;for(let a=0;a<t;a++)if(n[a]>0){const c=i[a]/n[a],l=s[a]/n[a];o+=n[a]/e.length*Math.abs(l-(1-c))}return o}}class Os{constructor(){C(this,"visits",[]);C(this,"passageMemories",new Map);C(this,"temporalContext");C(this,"maxVisits",5e4);C(this,"maxPassageMemories",1e4);C(this,"currentVisitStart",0);this.temporalContext={currentSequence:[],recentPassages:[],returnHistory:new Map,sessionStartTime:Date.now()}}startVisit(e,t,n,i){if(this.currentVisitStart=Date.now(),this.temporalContext.currentSequence.length>0){const s=this.temporalContext.currentSequence[this.temporalContext.currentSequence.length-1];s.dwellTime=this.currentVisitStart-s.timestamp}}endVisit(e,t,n,i,s,o){const a=Date.now(),c=a-this.currentVisitStart,l={visitId:`visit_${Ye().slice(0,8)}`,passageId:e,timestamp:this.currentVisitStart,observationId:t,stateVector:[...n],uncertainty:i,actionTaken:s,outcome:o,dwellTime:c};this.visits.push(l),this.visits.length>this.maxVisits&&this.visits.shift(),this.updatePassageMemory(l),this.temporalContext.currentSequence.push(l),this.temporalContext.recentPassages.push(e),this.temporalContext.recentPassages.length>50&&this.temporalContext.recentPassages.shift();const h=this.temporalContext.returnHistory.get(e)||[];return h.push(this.currentVisitStart),h.length>20&&h.shift(),this.temporalContext.returnHistory.set(e,h),this.currentVisitStart=a,l}updatePassageMemory(e){let t=this.passageMemories.get(e.passageId);if(t||(t={passageId:e.passageId,visitCount:0,firstVisitTime:e.timestamp,lastVisitTime:e.timestamp,totalDwellTime:0,avgUncertainty:0,commonActions:new Map,outcomes:new Map,associatedPatterns:[],strength:0},this.passageMemories.set(e.passageId,t)),t.visitCount++,t.lastVisitTime=e.timestamp,t.totalDwellTime+=e.dwellTime,t.avgUncertainty=(t.avgUncertainty*(t.visitCount-1)+e.uncertainty)/t.visitCount,e.actionTaken){const i=t.commonActions.get(e.actionTaken)||0;t.commonActions.set(e.actionTaken,i+1)}if(e.outcome){const i=t.outcomes.get(e.outcome)||0;t.outcomes.set(e.outcome,i+1)}const n=1/(1+(Date.now()-t.lastVisitTime)/(1e3*60*60*24));if(t.strength=Math.min(1,Math.log10(t.visitCount+1)*n*(1-t.avgUncertainty)),this.passageMemories.size>this.maxPassageMemories){let i=null;for(const s of this.passageMemories.values())(!i||s.strength<i.strength)&&(i=s);i&&this.passageMemories.delete(i.passageId)}}getPassageMemory(e){return this.passageMemories.get(e)}getVisitHistory(e,t=10){return this.visits.filter(n=>n.passageId===e).slice(-t).reverse()}getRecentVisits(e=20){return this.visits.slice(-e).reverse()}getTemporalContext(){return this.temporalContext}getReturnIntervals(e){const t=this.temporalContext.returnHistory.get(e)||[],n=[];for(let i=1;i<t.length;i++)n.push(t[i]-t[i-1]);return n}getAvgReturnInterval(e){const t=this.getReturnIntervals(e);return t.length===0?null:t.reduce((n,i)=>n+i,0)/t.length}getSessionPassages(){return[...this.temporalContext.recentPassages]}getOneTimeVisits(){return Array.from(this.passageMemories.values()).filter(e=>e.visitCount===1)}getMostVisited(e=10){return Array.from(this.passageMemories.values()).sort((t,n)=>n.visitCount-t.visitCount).slice(0,e)}getStrongestMemories(e=10){return Array.from(this.passageMemories.values()).sort((t,n)=>n.strength-t.strength).slice(0,e)}getWorkingMemory(e=5){return this.temporalContext.currentSequence.slice(-e)}predictNextPassage(e){const t={};for(let s=0;s<this.visits.length-1;s++)if(this.visits[s].passageId===e){const o=this.visits[s+1].passageId;t[o]=(t[o]||0)+1}let n=null,i=0;for(const[s,o]of Object.entries(t))o>i&&(i=o,n=s);return n}getStats(){const e=Array.from(this.passageMemories.values()),t=this.visits.length,n=e.length,i=e.reduce((c,l)=>c+l.totalDwellTime,0),s=t>0?i/t:0;let o=null,a=null;for(const c of e)(!o||c.strength>o.strength)&&(o=c),(!a||c.strength<a.strength)&&(a=c);return{totalVisits:t,uniquePassages:n,totalDwellTime:i,avgDwellTime:s,strongestMemory:o,weakestMemory:a}}toJSON(){return JSON.stringify({visits:this.visits.slice(-1e3),passageMemories:Array.from(this.passageMemories.entries()),temporalContext:{currentSequence:this.temporalContext.currentSequence.slice(-100),recentPassages:this.temporalContext.recentPassages,returnHistory:Array.from(this.temporalContext.returnHistory.entries()),sessionStartTime:this.temporalContext.sessionStartTime}})}static fromJSON(e){var i,s,o,a;const t=JSON.parse(e),n=new Os;return n.visits=t.visits||[],n.passageMemories=new Map((t.passageMemories||[]).map(([c,l])=>[c,{...l,commonActions:new Map(l.commonActions),outcomes:new Map(l.outcomes)}])),n.temporalContext={currentSequence:((i=t.temporalContext)==null?void 0:i.currentSequence)||[],recentPassages:((s=t.temporalContext)==null?void 0:s.recentPassages)||[],returnHistory:new Map(((o=t.temporalContext)==null?void 0:o.returnHistory)||[]),sessionStartTime:((a=t.temporalContext)==null?void 0:a.sessionStartTime)||Date.now()},n}clear(){this.visits.length=0,this.passageMemories.clear(),this.temporalContext={currentSequence:[],recentPassages:[],returnHistory:new Map,sessionStartTime:Date.now()}}}class Fs{constructor(e){C(this,"stateManager");C(this,"trials",[]);C(this,"maxTrials",1e4);this.stateManager=e}discriminateSameDifferent(e,t){const n=e.combinedVector,i=t.combinedVector,s=this.cosineSimilarity(n,i);return{trialId:"",scores:[s],normalizedScores:[1],choice:0,confidence:s,entropy:0,isCorrect:null}}discriminateOddOneOut(e,t){const n=e.combinedVector,i=t.map(u=>this.cosineSimilarity(n,u.combinedVector)),s=i.indexOf(Math.min(...i)),o=i.map(u=>1-u),a=o.reduce((u,d)=>u+d,0)||1,c=o.map(u=>u/a),l=Math.max(...c),h=-c.reduce((u,d)=>u+(d>0?d*Math.log2(d):0),0);return{trialId:"",scores:i,normalizedScores:c,choice:s,confidence:l,entropy:h,isCorrect:null}}discriminateMatching(e,t){const n=e.combinedVector,i=t.map(d=>this.cosineSimilarity(n,d.combinedVector)),s=i.indexOf(Math.max(...i)),o=Math.max(...i),a=i.map(d=>Math.exp(d-o)),c=a.reduce((d,f)=>d+f,0),l=a.map(d=>d/c),h=Math.max(...l),u=-l.reduce((d,f)=>d+(f>0?f*Math.log2(f):0),0);return{trialId:"",scores:i,normalizedScores:l,choice:s,confidence:h,entropy:u,isCorrect:null}}discriminateCategorization(e,t){const n=e.combinedVector,s=Array.from(t.keys()).map(f=>this.cosineSimilarity(n,t.get(f).combinedVector)),o=s.indexOf(Math.max(...s)),a=Math.max(...s),c=s.map(f=>Math.exp(f-a)),l=c.reduce((f,g)=>f+g,0),h=c.map(f=>f/l),u=Math.max(...h),d=-h.reduce((f,g)=>f+(g>0?g*Math.log2(g):0),0);return{trialId:"",scores:s,normalizedScores:h,choice:o,confidence:u,entropy:d,isCorrect:null}}cosineSimilarity(e,t){const n=Math.min(e.length,t.length);if(n===0)return 0;let i=0,s=0,o=0;for(let a=0;a<n;a++)i+=e[a]*t[a],s+=e[a]*e[a],o+=t[a]*t[a];return s===0||o===0?0:i/(Math.sqrt(s)*Math.sqrt(o))}runTrial(e,t,n,i,s={}){const o=Date.now();let a;switch(e){case"same_different":a=this.discriminateSameDifferent(t,n[0]);break;case"odd_one_out":a=this.discriminateOddOneOut(t,n);break;case"matching":a=this.discriminateMatching(t,n);break;case"categorization":const u=new Map;n.forEach((d,f)=>u.set(`cat_${f}`,d)),a=this.discriminateCategorization(t,u);break}a.trialId=`trial_${Ye().slice(0,8)}`;const c=Date.now()-o,l=a.choice===i,h={trialId:a.trialId,timestamp:o,type:e,referenceObservation:t,targetObservations:n,correctIndex:i,readerChoice:a.choice,readerScores:a.scores,isCorrect:l,responseTime:c,metadata:s};return this.trials.push(h),this.trials.length>this.maxTrials&&this.trials.shift(),h}getStats(){const e=this.trials.filter(c=>c.isCorrect!==null),t=e.filter(c=>c.isCorrect).length,n=e.length,i={};for(const c of e)i[c.type]||(i[c.type]={trials:0,correct:0,accuracy:0}),i[c.type].trials++,c.isCorrect&&i[c.type].correct++,i[c.type].accuracy=i[c.type].correct/i[c.type].trials;const s=e.length>0?e.reduce((c,l)=>{const h=Math.max(...l.readerScores);return c+h},0)/e.length:0,o=e.length>0?e.reduce((c,l)=>{const h=l.readerScores,u=Math.max(...h),d=h.map(p=>Math.exp(p-u)),f=d.reduce((p,m)=>p+m,0),v=-d.map(p=>p/f).reduce((p,m)=>p+(m>0?m*Math.log2(m):0),0);return c+v},0)/e.length:0,a=e.length>0?e.reduce((c,l)=>c+(l.responseTime||0),0)/e.length:0;return{totalTrials:this.trials.length,correctTrials:t,accuracy:n>0?t/n:0,avgConfidence:s,avgEntropy:o,avgResponseTime:a,byType:i}}getRecentTrials(e=100){return this.trials.slice(-e)}getTrialsByType(e){return this.trials.filter(t=>t.type===e)}async runAblationStudy(e,t){const n={};await e(t);for(const i of t){const s=t.filter(o=>o!==i);await e(s),n[`without_${i}`]={totalTrials:0,correctTrials:0,accuracy:0,avgConfidence:0,avgEntropy:0,avgResponseTime:0,byType:{}}}return n}toJSON(){return JSON.stringify({trials:this.trials.slice(-1e3)})}static fromJSON(e,t){const n=JSON.parse(e),i=new Fs(t);return i.trials=n.trials||[],i}clear(){this.trials.length=0}}class Fi{constructor(e,t,n={}){C(this,"stateManager");C(this,"worldMap");C(this,"config");C(this,"choiceHistory",[]);C(this,"outcomeHistory",[]);C(this,"rng");this.stateManager=e,this.worldMap=t,this.config={temperature:1,explorationRate:.1,pressureThreshold:.1,uncertaintyThreshold:.9,minOptions:2,maxOptions:8,...n};let i=Date.now();this.rng=()=>(i=(i*1664525+1013904223)%4294967296,i/4294967296)}generateOptions(e,t,n){var u;const i=[],s=this.worldMap.getNavigationContext(((u=this.worldMap.getNodeByPassage(t))==null?void 0:u.nodeId)||null),o=this.createContinueOption(t,n);o&&i.push(o);const a=this.createStructuralOptions(t,n);i.push(...a);const c=this.createReferenceOptions(t,n);i.push(...c);const l=this.createReturnOption(n);l&&i.push(l);const h=this.createExploreOptions(s,n);return i.push(...h),i.push(this.createStopOption()),i.push(this.createWaitOption()),i.slice(0,this.config.maxOptions)}createContinueOption(e,t){return{actionId:`act_continue_${Ye().slice(0,6)}`,type:"continue",targetPassageId:null,label:"Continue to next passage",features:this.encodeActionFeatures("continue",!1,1),metadata:{relationType:"structural-next",confidence:.9,distance:1,isVisited:!1}}}createStructuralOptions(e,t){const n=this.worldMap.getNodeByPassage(e);if(!n)return[];const i=[],s=this.worldMap.getAllEdges(n.nodeId);for(const o of s.slice(0,4)){const a=o.sourceId===n.nodeId?o.targetId:o.sourceId,c=this.worldMap.getNode(a);if(!c)continue;const l=t.has(c.passageId);i.push({actionId:`act_struct_${Ye().slice(0,6)}`,type:"structural_neighbor",targetPassageId:c.passageId,label:`Structural neighbor (${o.relationTypes.join(", ")})`,features:this.encodeActionFeatures("structural_neighbor",l,o.weight),metadata:{relationType:o.relationTypes[0],confidence:o.weight,distance:1,isVisited:l}})}return i}createReferenceOptions(e,t){const n=this.worldMap.getNodeByPassage(e);if(!n)return[];const i=[],s=this.worldMap.getAllEdges(n.nodeId);for(const o of s){if(!o.relationTypes.some(h=>["reference","quote","reply","contradiction"].includes(h)))continue;const a=o.sourceId===n.nodeId?o.targetId:o.sourceId,c=this.worldMap.getNode(a);if(!c)continue;const l=t.has(c.passageId);i.push({actionId:`act_ref_${Ye().slice(0,6)}`,type:"reference_link",targetPassageId:c.passageId,label:`Reference link (${o.relationTypes.join(", ")})`,features:this.encodeActionFeatures("reference_link",l,o.weight),metadata:{relationType:o.relationTypes[0],confidence:o.weight,distance:1,isVisited:l}})}return i.slice(0,3)}createReturnOption(e){if(e.size<2)return null;const t=Array.from(e),n=t[t.length-2];return{actionId:`act_return_${Ye().slice(0,6)}`,type:"return",targetPassageId:n,label:"Return to previous passage",features:this.encodeActionFeatures("return",!0,.8),metadata:{relationType:"return",confidence:.8,distance:0,isVisited:!0}}}createExploreOptions(e,t){const n=[];for(const i of e.candidateNodes.slice(0,3))t.has(i.passageId)||n.push({actionId:`act_explore_${Ye().slice(0,6)}`,type:"explore",targetPassageId:i.passageId,label:`Explore unvisited (centrality: ${i.centrality.toFixed(2)})`,features:this.encodeActionFeatures("explore",!1,i.centrality),metadata:{relationType:"explore",confidence:i.centrality,distance:2,isVisited:!1}});return n}createStopOption(){return{actionId:`act_stop_${Ye().slice(0,6)}`,type:"stop",targetPassageId:null,label:"Stop reading",features:this.encodeActionFeatures("stop",!1,0),metadata:{relationType:"stop",confidence:1,distance:0,isVisited:!1}}}createWaitOption(){return{actionId:`act_wait_${Ye().slice(0,6)}`,type:"wait",targetPassageId:null,label:"Wait for more input",features:this.encodeActionFeatures("wait",!1,0),metadata:{relationType:"wait",confidence:1,distance:0,isVisited:!1}}}encodeActionFeatures(e,t,n){return[...{continue:[1,0,0,0,0,0,0],structural_neighbor:[0,1,0,0,0,0,0],reference_link:[0,0,1,0,0,0,0],return:[0,0,0,1,0,0,0],explore:[0,0,0,0,1,0,0],stop:[0,0,0,0,0,1,0],wait:[0,0,0,0,0,0,1]}[e],t?1:0,n,0,0,0]}selectAction(e,t,n){const i=this.stateManager.getState(),s=this.generateOptions(e,t,n);if(s.length<this.config.minOptions)for(;s.length<this.config.minOptions;)s.push(this.createWaitOption());const o=this.scoreOptions(s,i.stateVector),a=this.softmax(o,this.config.temperature);let c;this.rng()<this.config.explorationRate?c=Math.floor(this.rng()*s.length):c=a.indexOf(Math.max(...a));const l=-a.reduce((d,f)=>d+(f>0?f*Math.log2(f):0),0),h=a[c],u={choiceId:`choice_${Ye().slice(0,8)}`,timestamp:Date.now(),selectedActionId:s[c].actionId,selectedOption:s[c],allOptions:s,scores:o,normalizedScores:a,entropy:l,confidence:h,stateVector:[...i.stateVector],pressure:i.pressure,uncertainty:i.uncertainty};return this.choiceHistory.push(u),this.choiceHistory.length>1e3&&this.choiceHistory.shift(),u}scoreOptions(e,t){return e.map(n=>{let i=0;const s=Math.min(t.length,n.features.length);for(let o=0;o<s;o++)i+=t[o]*n.features[o];return i*=n.metadata.confidence||1,n.type!=="stop"&&n.type!=="wait"&&(i+=t.length>12?t[12]*.5:0),(n.type==="explore"||n.type==="wait")&&(i+=(1-(t.length>13?t[13]:.5))*.3),n.type==="explore"&&n.metadata.isVisited&&(i-=.5),i})}softmax(e,t){if(t<=0){const o=new Array(e.length).fill(0);return o[e.indexOf(Math.max(...e))]=1,o}const n=Math.max(...e),i=e.map(o=>Math.exp((o-n)/t)),s=i.reduce((o,a)=>o+a,0);return i.map(o=>o/s)}recordOutcome(e){this.outcomeHistory.push(e),this.outcomeHistory.length>1e3&&this.outcomeHistory.shift();const t=this.choiceHistory.find(n=>n.choiceId===e.choiceId);if(t){e.technicalSuccess||e.status;const n=t.selectedOption.features;this.stateManager.recordAction(n,e.technicalSuccess?"success":e.status==="ambiguous"?"ambiguous":"failure")}}getChoiceHistory(e=100){return this.choiceHistory.slice(-e)}getOutcomeHistory(e=100){return this.outcomeHistory.slice(-e)}getActionDistribution(){const e={continue:0,structural_neighbor:0,reference_link:0,return:0,explore:0,stop:0,wait:0};for(const t of this.choiceHistory)e[t.selectedOption.type]++;return e}getSuccessRateByAction(){const e={continue:{total:0,success:0,rate:0},structural_neighbor:{total:0,success:0,rate:0},reference_link:{total:0,success:0,rate:0},return:{total:0,success:0,rate:0},explore:{total:0,success:0,rate:0},stop:{total:0,success:0,rate:0},wait:{total:0,success:0,rate:0}};for(const t of this.outcomeHistory){const n=this.choiceHistory.find(i=>i.choiceId===t.choiceId);if(n){const i=n.selectedOption.type;e[i].total++,t.technicalSuccess&&e[i].success++,e[i].rate=e[i].total>0?e[i].success/e[i].total:0}}return e}toJSON(){return JSON.stringify({config:this.config,choiceHistory:this.choiceHistory.slice(-500),outcomeHistory:this.outcomeHistory.slice(-500)})}static fromJSON(e,t,n){const i=JSON.parse(e),s=new Fi(t,n,i.config);return s.choiceHistory=i.choiceHistory||[],s.outcomeHistory=i.outcomeHistory||[],s}}class vo{constructor(e={}){C(this,"config");C(this,"stateManager");C(this,"learningEngine");C(this,"uncertaintyEstimator");C(this,"memory");C(this,"discriminator");C(this,"actionSelector",null);C(this,"textWorld",null);C(this,"textProcessors",null);C(this,"channelRegistry",null);C(this,"collector",null);C(this,"profileStore",null);C(this,"worldMap",null);C(this,"currentPassageId",null);C(this,"currentObservation",null);C(this,"visitedPassages",new Set);C(this,"sessionStartTime",Date.now());this.config={stateDimension:96,enableLearning:!0,enableMemory:!0,enableDiscrimination:!0,enableActionSelection:!0,...e},this.stateManager=new Ns(this.config.stateDimension,this.config.seed),this.learningEngine=new Us(this.stateManager,this.config.seed),this.uncertaintyEstimator=new zo(this.stateManager),this.memory=new Os,this.discriminator=new Fs(this.stateManager)}setTextWorld(e){this.textWorld=e}setTextProcessors(e){this.textProcessors=e}setChannelRegistry(e){this.channelRegistry=e}setCollector(e){this.collector=e}setProfileStore(e){this.profileStore=e}setWorldMap(e){this.worldMap=e,this.config.enableActionSelection&&e&&(this.actionSelector=new Fi(this.stateManager,e))}perceive(e){if(!this.textWorld||!this.textProcessors||!this.channelRegistry||!this.collector)throw new Error("Dependencies not set: TextWorld, TextProcessors, ChannelRegistry, Collector required");const t=this.textWorld.observe(e);if(!t)return null;const n=this.textProcessors.process(t),i=this.channelRegistry.processBundle(n),s={passageText:t.passage.text,documentTitle:t.documentContext.documentTitle,positionInDocument:t.documentContext.positionInDocument},o=Oo(this.collector.anonymize(i,s));this.stateManager.perceive(o.combinedVector),this.uncertaintyEstimator.recordObservation(o.combinedVector);const a=this.stateManager.computePredictionError(o.combinedVector);if(this.uncertaintyEstimator.recordPredictionError(a),this.config.enableLearning&&(this.learningEngine.recordPerception(o.combinedVector),this.learningEngine.learnFromObservation(o.combinedVector)),this.config.enableMemory&&this.memory.startVisit(e,o.observationId,this.stateManager.getStateVector(),this.stateManager.getUncertainty()),this.profileStore){const c=this.profileStore.getProfileByPassage(e);c?this.profileStore.updateVisit(c.profileId):this.profileStore.addProfile({passageId:e,timestamp:Date.now(),sensorBundle:n,anonymousObservation:o,visitCount:1,lastVisitTime:Date.now(),metadata:{}})}if(this.worldMap){const c=this.worldMap.ensureNode(e,"",o);this.worldMap.updatePositionsFromObservation(c.nodeId,o);const l=[t.structuralNeighbors.previous,t.structuralNeighbors.next,t.structuralNeighbors.parent,...t.structuralNeighbors.children].filter(h=>!!h);for(const h of l){const u=this.worldMap.ensureStructuralNode(h.passageId,c.position);this.worldMap.ensureEdge(c.nodeId,u.nodeId,["structural"],1)}for(const h of t.relations){if(h.type!=="reference"||h.sourceId!==e)continue;const u=this.worldMap.ensureStructuralNode(h.targetId,c.position);this.worldMap.ensureEdge(c.nodeId,u.nodeId,["reference"],h.confidence)}}return this.currentPassageId=e,this.currentObservation=o,this.visitedPassages.add(e),o}completeVisit(e,t){!this.currentPassageId||!this.currentObservation||this.config.enableMemory&&this.memory.endVisit(this.currentPassageId,this.currentObservation.observationId,this.stateManager.getStateVector(),this.stateManager.getUncertainty(),e,t)}discriminate(e,t,n,i){if(!this.config.enableDiscrimination||!this.textWorld||!this.textProcessors||!this.channelRegistry||!this.collector)return null;const s=c=>{const l=this.textWorld.observe(c);if(!l)return null;const h=this.textProcessors.process(l),u=this.channelRegistry.processBundle(h),d={passageText:l.passage.text,documentTitle:l.documentContext.documentTitle,positionInDocument:l.documentContext.positionInDocument};return Oo(this.collector.anonymize(u,d))},o=s(t),a=n.map(s).filter(c=>c!==null);return!o||a.length===0?null:this.discriminator.runTrial(e,o,a,i)}chooseAction(){return!this.config.enableActionSelection||!this.actionSelector||!this.currentObservation||!this.currentPassageId?null:this.actionSelector.selectAction(this.currentObservation,this.currentPassageId,this.visitedPassages)}async executeAction(e){var n;const t={choiceId:e.choiceId,timestamp:Date.now(),status:"resolved",resolvedPassageId:e.selectedOption.targetPassageId,sourceText:e.selectedOption.targetPassageId?"Simulated source text...":null,provenance:{simulated:!0},technicalSuccess:!!e.selectedOption.targetPassageId,readerSatisfaction:0,newObservation:null};if((n=this.actionSelector)==null||n.recordOutcome(t),this.completeVisit(e.selectedOption.type,t.technicalSuccess?"success":"failure"),t.resolvedPassageId&&t.technicalSuccess){const i=this.perceive(t.resolvedPassageId);i&&(t.newObservation=i)}return t}recordActionOutcome(e){var t;(t=this.actionSelector)==null||t.recordOutcome(e),this.completeVisit(e.newObservation?"navigate":"observe",e.technicalSuccess?"success":"failure")}async navigationStep(){if(!this.currentPassageId)return{choice:null,outcome:null};const e=this.chooseAction();if(!e)return{choice:null,outcome:null};const t=await this.executeAction(e);return{choice:e,outcome:t}}getStateManager(){return this.stateManager}getLearningEngine(){return this.learningEngine}getUncertaintyEstimator(){return this.uncertaintyEstimator}getMemory(){return this.memory}getDiscriminator(){return this.discriminator}getActionSelector(){return this.actionSelector}getCurrentPassageId(){return this.currentPassageId}getCurrentObservation(){return this.currentObservation}getVisitedPassages(){return Array.from(this.visitedPassages)}getSnapshot(){var t;const e=this.stateManager.getState();return{readerId:e.readerId,timestamp:Date.now(),stateVector:e.stateVector,uncertainty:e.uncertainty,confidence:e.confidence,pressure:e.pressure,observationCount:e.observationCount,actionCount:e.actionCount,currentPassageId:this.currentPassageId,visitedPassages:Array.from(this.visitedPassages),choiceHistoryLength:((t=this.actionSelector)==null?void 0:t.getChoiceHistory().length)||0,memoryStats:this.memory.getStats(),learningStats:this.learningEngine.getStats(),discriminationStats:this.discriminator.getStats()}}resetSession(e){this.stateManager.reset(e),this.learningEngine.clear(),this.uncertaintyEstimator=new zo(this.stateManager),this.memory.clear(),this.discriminator.clear(),this.actionSelector&&this.worldMap&&(this.actionSelector=new Fi(this.stateManager,this.worldMap)),this.currentPassageId=null,this.currentObservation=null,this.visitedPassages.clear(),this.sessionStartTime=Date.now()}toJSON(){var e;return JSON.stringify({config:this.config,stateManager:this.stateManager.toJSON(),learningEngine:this.learningEngine.toJSON(),memory:this.memory.toJSON(),discriminator:this.discriminator.toJSON(),actionSelector:(e=this.actionSelector)==null?void 0:e.toJSON(),currentPassageId:this.currentPassageId,visitedPassages:Array.from(this.visitedPassages),sessionStartTime:this.sessionStartTime})}static fromJSON(e){const t=JSON.parse(e),n=new vo(t.config);return n.stateManager=Ns.fromJSON(t.stateManager,t.config.stateDimension),n.learningEngine=Us.fromJSON(t.learningEngine,n.stateManager),n.memory=Os.fromJSON(t.memory),n.discriminator=Fs.fromJSON(t.discriminator,n.stateManager),t.actionSelector&&n.worldMap&&(n.actionSelector=Fi.fromJSON(t.actionSelector,n.stateManager,n.worldMap)),n.currentPassageId=t.currentPassageId,n.visitedPassages=new Set(t.visitedPassages),n.sessionStartTime=t.sessionStartTime,n}}const be={NXP:12,NX:14,FEEL:6,NY:8,NA:6,MAXC:100,MERGE_THR:.6,CONSOLIDATE_MAX:4,FORGET_N:3,FORGET_AGE:600,THR:1.8,SET:[.5,.7,.45,.15],W:[1,1.5,.6,.5],GAMMA:.8,KAPPA:.3,H:5,TEMP:.05,PERIOD:240,GMAX:.5,TRACE_MAX:320,RESTS_TO_SLEEP:16,AWAKE_TO_SLEEP:150,SLEEP_TICKS:120},zi=["rest","continue","structural_neighbor","reference_link","return","explore"],kl={rest:0,continue:.25,structural_neighbor:.3,reference_link:.35,return:.25,explore:.4};class or{constructor(e){C(this,"s");this.s=e>>>0||1}next(){let e=this.s+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}normal(e=0,t=1){const n=Math.max(1e-9,this.next()),i=this.next();return e+t*Math.sqrt(-2*Math.log(n))*Math.cos(2*Math.PI*i)}choice(e){const t=this.next();let n=0;for(let i=0;i<e.length;i++)if(n+=e[i],t<n)return i;return e.length-1}}const Xn=(r,e,t)=>Math.min(t,Math.max(e,r)),Is=r=>{let e=-1/0;for(const i of r)e=Math.max(e,i);const t=r.map(i=>Math.exp(i-e)),n=t.reduce((i,s)=>i+s,0);return t.map(i=>i/n)},ko=r=>Math.round(r*1e3)/1e3;function Bl(r,e=3){const t=r.slice();let n=0;for(;n<t.length;){let i=n;for(;i<t.length&&r[i]===r[n];)i++;if(i-n<e&&n>0)for(let s=n;s<i;s++)t[s]=t[n-1];n=i}return t}class Vl{constructor(e,t="wanting"){C(this,"seed");C(this,"rng");C(this,"A");C(this,"c");C(this,"h");C(this,"mu",[]);C(this,"vr",[]);C(this,"n",[]);C(this,"Q",[]);C(this,"F",[]);C(this,"T",[]);C(this,"pid",[]);C(this,"lastSeen",[]);C(this,"nextPid",0);C(this,"born",0);C(this,"merged",0);C(this,"forgotten",0);C(this,"xavg",new Array(be.NX).fill(.5));C(this,"belief",null);C(this,"felt",0);C(this,"hist",[]);C(this,"prev",0);C(this,"reading",-1);C(this,"mode","awake");C(this,"trace",[]);C(this,"reports",[]);C(this,"age",0);C(this,"rests",0);C(this,"awake",0);C(this,"sleeps",0);C(this,"lastAct",0);C(this,"lastR",null);C(this,"lastNov",0);C(this,"lastXi",[]);C(this,"policy");C(this,"actCounts",new Array(be.NA).fill(0));C(this,"projSeed");C(this,"projRows",[]);C(this,"senseN",0);C(this,"senseMean",new Array(be.NXP).fill(0));C(this,"senseM2",new Array(be.NXP).fill(0));this.policy=t,this.seed=e>>>0,this.rng=new or(this.seed);const n=new or(this.seed^1540483477);this.A=Array.from({length:be.FEEL},()=>Array.from({length:4},()=>n.normal(0,1.8))),this.c=Array.from({length:be.FEEL},()=>n.normal(0,.3)),this.h=be.SET.slice(),this.h[0]=.4,this.projSeed=(this.seed^2654435769)>>>0}ensureProjection(e){var i;if(this.projRows.length&&this.projRows[0].length>=e)return;const t=new or(this.projSeed),n=Math.max(e,((i=this.projRows[0])==null?void 0:i.length)??0);this.projRows=Array.from({length:be.NXP},()=>Array.from({length:n},()=>t.normal(0,1/Math.sqrt(n))))}sense(e,t,n){this.ensureProjection(e.length);const i=this.projRows.map(o=>{let a=0;for(let c=0;c<e.length;c++){const l=e[c];Number.isFinite(l)&&(a+=o[c]*Xn(l,-6,6))}return a});this.senseN++;const s=[];for(let o=0;o<be.NXP;o++){const a=i[o]-this.senseMean[o];this.senseMean[o]+=a/this.senseN,this.senseM2[o]+=a*(i[o]-this.senseMean[o]);const c=this.senseN>1?Math.sqrt(this.senseM2[o]/(this.senseN-1)):0,l=c>1e-9?(i[o]-this.senseMean[o])/c:0;s.push(.5+.4*Math.tanh(l/2))}return s.push(t,n),s.map(o=>o+this.rng.normal(0,.04))}parts(e,t){const n=this.mu[t],i=this.vr[t];let s=0,o=0;for(let a=0;a<e.length;a++){const c=e[a]-n[a],l=-.5*(c*c/i[a]+Math.log(2*Math.PI*i[a]));a<be.NX?s+=l:o+=l}return[s,o]}loglik(e,t){const n=e.concat(t);let i=0;for(const s of this.n)i+=s;return this.mu.map((s,o)=>{const[a,c]=this.parts(n,o);return Math.log(this.n[o]/i)+a+c})}interpret(e,t){return this.mu.length?Is(this.loglik(e,t)):[]}learn(e,t){const n=e.concat(t);if(this.mu.length){let i=0,s=-1/0;for(let u=0;u<this.mu.length;u++){const[d,f]=this.parts(n,u);d+f>s&&(s=d+f,i=u)}let o=0,a=0;const c=this.mu[i],l=this.vr[i];for(let u=0;u<n.length;u++){const d=(n[u]-c[u])**2/l[u];u<be.NX?o+=d:a+=d}if(Math.max(o/be.NX,a/be.NY)<be.THR||this.mu.length>=be.MAXC){this.n[i]+=1,this.lastSeen[i]=this.age;const u=Math.min(.5,Math.max(1/this.n[i],.02)),d=Math.min(u,.05);for(let f=0;f<n.length;f++){const g=n[f]-c[f];c[f]+=u*g,l[f]=Xn((1-d)*l[f]+d*g*g,.01,.5)}return i}if(this.mu.length>=be.MAXC){const u=this.closestPair();u&&this.mergePatterns(u[0],u[1])}}return this.mu.push(n.slice()),this.pid.push(this.nextPid++),this.lastSeen.push(this.age),this.born++,this.vr.push(n.map(()=>.3)),this.n.push(1),this.Q.push(new Array(be.NA).fill(0)),this.F.push(.3),this.T.forEach(i=>i.push(0)),this.T.push(new Array(this.mu.length).fill(0)),this.mu.length-1}patternDistance(e,t){const n=this.mu[e],i=this.mu[t],s=this.vr[e],o=this.vr[t];let a=0,c=0;for(let l=0;l<n.length;l++){const h=(n[l]-i[l])**2/Math.min(s[l],o[l]);l<be.NX?a+=h:c+=h}return Math.max(a/be.NX,c/be.NY)}closestPair(){let e=null;for(let t=0;t<this.mu.length;t++)for(let n=t+1;n<this.mu.length;n++){const i=this.patternDistance(t,n);(!e||i<e[2])&&(e=[t,n,i])}return e}mergePatterns(e,t){const[n,i]=this.n[e]>=this.n[t]?[e,t]:[t,e],s=this.n[n],o=this.n[i],a=o/(s+o),c=this.mu[n],l=this.mu[i],h=this.vr[n],u=this.vr[i];for(let f=0;f<c.length;f++){const g=(1-a)*c[f]+a*l[f];h[f]=Xn((1-a)*h[f]+a*u[f],.01,.5),c[f]=g}for(let f=0;f<be.NA;f++)this.Q[n][f]=(1-a)*this.Q[n][f]+a*this.Q[i][f];this.F[n]=(1-a)*this.F[n]+a*this.F[i],this.n[n]=s+o,this.lastSeen[n]=Math.max(this.lastSeen[n],this.lastSeen[i]),this.T[n].forEach((f,g)=>this.T[n][g]+=this.T[i][g]),this.T.forEach(f=>f[n]+=f[i]);const d=f=>{f[n]+=f[i]};this.belief&&d(this.belief),this.hist.forEach(d),this.prev===i&&(this.prev=n),this.reading===i&&(this.reading=n),this.trace.forEach(f=>{f.k===i&&(f.k=n)}),this.removePattern(i),this.merged++}removePattern(e){for(const i of[this.mu,this.vr,this.n,this.Q,this.F,this.T,this.pid,this.lastSeen])i.splice(e,1);this.T.forEach(i=>i.splice(e,1));const t=i=>{i.splice(e,1);const s=i.reduce((o,a)=>o+a,0);if(s>0)for(let o=0;o<i.length;o++)i[o]/=s};this.belief&&t(this.belief),this.hist.forEach(t);const n=i=>i>e?i-1:i===e?0:i;this.prev=n(this.prev),this.reading=this.reading<0?this.reading:n(this.reading),this.trace.forEach(i=>i.k=n(i.k))}consolidate(){for(let e=0;e<be.CONSOLIDATE_MAX&&this.mu.length>2;e++){const t=this.closestPair();if(!t||t[2]>=be.MERGE_THR)break;this.mergePatterns(t[0],t[1])}for(let e=0;e<be.CONSOLIDATE_MAX&&this.mu.length>2;e++){let t=-1;for(let n=0;n<this.mu.length;n++)if(n!==this.prev&&this.n[n]<be.FORGET_N&&this.age-this.lastSeen[n]>be.FORGET_AGE){t=n;break}if(t<0)break;this.removePattern(t),this.forgotten++}}distress(e=this.h){let t=0;for(let n=0;n<4;n++)t+=be.W[n]*(e[n]-be.SET[n])**2;return Math.sqrt(t)}feel(e){const t=this.A.map((n,i)=>Math.tanh(n.reduce((s,o,a)=>s+o*(this.h[a]-.5),0)+this.c[i])+this.rng.normal(0,.08));return t.push(e+this.rng.normal(0,.1)),t.push(3*this.distress()),t}bodyStep(e,t,n){let i=0;for(let o=0;o<be.NX;o++)o<be.NXP&&(i+=Math.abs(e[o]-this.xavg[o])),this.xavg[o]+=.05*(e[o]-this.xavg[o]);i/=be.NXP,this.lastNov=i;const s=this.h;s[0]+=.02*(.33-s[0])+.02*Math.min(i,.4),s[1]+=.02*(.7-s[1])-.08*Math.max(0,i-.25)-(n.failed?.05:0),s[2]+=.03*(.2+.6*Xn(n.connected,0,1)-s[2]),s[3]=.85*s[3]+.15*kl[zi[t]],this.h=s.map(o=>Xn(o+this.rng.normal(0,.003),0,1))}qv(e,t){let n=0;for(let i=0;i<e.length;i++)n+=e[i]*this.Q[i][t];return n}choose(e){let t=0;if(this.mode==="awake"&&this.policy==="random"){const n=e.map((i,s)=>i?s:-1).filter(i=>i>=0);return n[Math.floor(this.rng.next()*n.length)]??0}if(this.mode==="awake"&&this.belief&&this.belief.length){const n=[];for(let i=0;i<be.NA;i++)n.push(this.qv(this.belief,i)/be.TEMP);t=this.rng.choice(Is(n))}else this.mode==="awake"&&(t=Math.floor(this.rng.next()*be.NA));return e[t]||(t=0),t}live(e,t,n){this.age++;const i=e>0?1:0;this.bodyStep(t,e,n);const s=this.feel(i);this.lastXi=s;const o=this.learn(t,s),a=this.interpret(t,s);this.T[this.prev]&&(this.T[this.prev][o]+=1);const c=s[be.NY-1]/3;this.hist.push(this.belief||a);let l=0;if(this.hist.length>be.H){const u=this.hist.shift();let d=0;u.forEach((g,v)=>d+=g*this.F[v]);const f=c-d;u.forEach((g,v)=>this.F[v]+=.05*g*f),l=Math.abs(f)}let h=null;if(this.belief&&this.belief.length){h=10*(this.felt-c)-.1*c-be.KAPPA*10*l;let u=-1/0;for(let g=0;g<be.NA;g++)u=Math.max(u,this.qv(a,g));const d=this.qv(this.belief,e),f=h+be.GAMMA*u;for(let g=0;g<this.belief.length;g++)this.Q[g][e]+=.1*this.belief[g]*(f-d)}return this.belief=a,this.felt=c,this.prev=o,this.reading=o,this.lastAct=e,this.lastR=h,this.actCounts[e]++,this.rests=e===0?this.rests+1:0,this.awake++,{act:e,reading:this.pid[o],reward:h,felt:c}}shouldSleep(){return this.mode!=="awake"?!1:this.rests>=be.RESTS_TO_SLEEP||this.rests>0&&this.awake>=be.AWAKE_TO_SLEEP}imagined(e){const t=this.T[e]||[],n=t.reduce((s,o)=>s+o,0)+.01*this.mu.length,i=new Array(be.NX).fill(0);return this.mu.forEach((s,o)=>{const a=((t[o]||0)+.01)/n;for(let c=0;c<be.NX;c++)i[c]+=a*s[c]}),i}sleepTick(e,t){const n=[.2*Math.sin(t/47),.18*Math.sin(t/71+1),.15*Math.sin(t/29+2),.05*Math.sin(t/19)];this.h=this.h.map((h,u)=>Xn(h+.05*(be.SET[u]+n[u]-h)+this.rng.normal(0,.01),0,1));const i=this.feel(0),s=t%be.PERIOD/be.PERIOD,o=.03+be.GMAX*(.5-.5*Math.cos(2*Math.PI*s))**2,a=this.imagined(this.prev),c=e.map((h,u)=>o*h+(1-o)*a[u]+this.rng.normal(0,.1));let l=this.prev;if(this.mu.length){const h=this.T[this.prev]||[],u=this.loglik(c,i),d=h.reduce((g,v)=>g+v,0)+.01*this.mu.length,f=Is(u.map((g,v)=>g+Math.log(((h[v]||0)+.01)/d)));l=this.rng.choice(f)}this.prev=l,this.reading=l,this.trace.push({y:i.map(ko),k:l,g:ko(o)}),this.trace.length>be.TRACE_MAX&&this.trace.shift()}sleep(e,t=be.SLEEP_TICKS){this.mode="asleep";for(let i=0;i<t;i++)this.sleepTick(e,i);this.sleeps++,this.rests=0,this.awake=0,this.belief=null,this.hist=[],this.mode="awake";const n=this.wake(e,t);return this.consolidate(),n}wake(e,t){const n=this.trace.slice(-80);if(!n.length||!this.mu.length)return null;const i=n.map(l=>l.k),s=[];let o=i[0];for(const l of n){const h=this.imagined(o),u=e.map((g,v)=>.7*g+.3*h[v]),d=this.loglik(u,l.y);let f=0;for(let g=1;g<d.length;g++)d[g]>d[f]&&(f=g);s.push(f),o=f}const a=l=>Bl(l).map(h=>this.pid[h]),c={age:this.age,ticks:t,dreamt:a(i),report:a(s)};return this.reports.unshift(c),this.reports=this.reports.slice(0,6),c}snapshot(){const e={};return zi.forEach((t,n)=>e[t]=this.actCounts[n]),{mode:this.mode,age:this.age,hidden:this.h.slice(),distress:this.distress(),felt:this.felt,patterns:this.mu.length,patternsBorn:this.born,patternsMerged:this.merged,patternsForgotten:this.forgotten,reading:this.reading>=0?this.pid[this.reading]:-1,lastAct:zi[this.lastAct],lastReward:this.lastR,rests:this.rests,sleeps:this.sleeps,actCounts:e,lastReport:this.reports[0]??null,novelty:this.lastNov,feltChannels:this.lastXi.slice()}}}function Hl(){return[{ruleId:"guard_valid_action",name:"Valid Action",description:"Action must be from the offered set",validate:(r,e)=>({allowed:!0})},{ruleId:"guard_not_stale",name:"Not Stale",description:"Action must reference current passage",validate:(r,e)=>(r.actionType==="continue"||r.actionType==="structural_neighbor")&&!e.currentPassageId?{allowed:!1,reason:"No current passage for relative action"}:{allowed:!0}},{ruleId:"guard_session_limit",name:"Session Action Limit",description:"Prevent infinite loops",validate:(r,e)=>e.actionCount>1e3?{allowed:!1,reason:"Session action limit exceeded"}:{allowed:!0}},{ruleId:"guard_pressure_threshold",name:"Pressure Threshold",description:"Require minimum pressure for exploratory actions",validate:(r,e)=>(r.actionType==="explore"||r.actionType==="reference_link")&&r.pressure<.1?{allowed:!1,reason:"Insufficient pressure for exploratory action"}:{allowed:!0}}]}class Gl{constructor(e){C(this,"textWorld");C(this,"guards",[]);C(this,"requestLog",[]);C(this,"responseLog",[]);C(this,"maxLogSize",1e4);this.textWorld=e,this.guards=Hl()}addGuard(e){this.guards.push(e)}removeGuard(e){this.guards=this.guards.filter(t=>t.ruleId!==e)}execute(e,t){const n={requestId:`req_${Ye().slice(0,8)}`,timestamp:Date.now(),choiceId:e.choiceId,actionId:e.selectedActionId,actionType:e.selectedOption.type,targetPassageId:e.selectedOption.targetPassageId,readerStateHash:this.hashState(e.stateVector),pressure:e.pressure,uncertainty:e.uncertainty};for(const s of this.guards){const o=s.validate(n,t);if(!o.allowed){const a={requestId:n.requestId,status:"refused",selectedActionId:n.actionId,resolvedAnchorId:null,source:null,confidence:0,provenance:{refusedBy:s.ruleId,reason:o.reason}};return this.logRequest(n),this.logResponse(a),a}}const i=this.executeAction(n,t);return this.logRequest(n),this.logResponse(i),i}executeAction(e,t){const{actionType:n,targetPassageId:i}=e;try{let s=null,o="resolved",a=1;switch(n){case"continue":s=this.resolveContinue(t.currentPassageId);break;case"structural_neighbor":s=i&&this.textWorld.getPassage(i)||null;break;case"reference_link":s=i&&this.textWorld.getPassage(i)||null;break;case"return":s=i&&this.textWorld.getPassage(i)||null;break;case"explore":s=i&&this.textWorld.getPassage(i)||null;break;case"stop":return this.createResponse(e,"resolved",null,null,1,{action:"stop"});case"wait":return this.createResponse(e,"resolved",null,null,1,{action:"wait"});default:return this.createResponse(e,"error",null,null,0,{error:"Unknown action type"})}s?s.passageId!==i&&i&&(o="ambiguous",a=.5):(o="empty",a=0);const c=s?{documentId:s.documentId,version:s.versionId,span:s.span,text:s.text}:null;return this.createResponse(e,o,(s==null?void 0:s.passageId)||null,c,a,{actionType:n,targetPassageId:i})}catch(s){return this.createResponse(e,"error",null,null,0,{error:s instanceof Error?s.message:"Unknown error"})}}resolveContinue(e){const t=this.textWorld.getPassage(e);if(!t)return null;const n=this.textWorld.getPassagesByDocument(t.documentId,t.versionId).filter(s=>s.level==="paragraph").sort((s,o)=>s.span[0]-o.span[0]),i=n.findIndex(s=>s.passageId===e);return i>=0&&i<n.length-1?n[i+1]:null}createResponse(e,t,n,i,s,o){return{requestId:e.requestId,status:t,selectedActionId:e.actionId,resolvedAnchorId:n,source:i,confidence:s,provenance:o}}hashState(e){let t=0;for(const n of e)t=(t<<5)-t+Math.round(n*1e3)|0;return t.toString(16)}logRequest(e){this.requestLog.push(e),this.requestLog.length>this.maxLogSize&&this.requestLog.shift()}logResponse(e){this.responseLog.push(e),this.responseLog.length>this.maxLogSize&&this.responseLog.shift()}getRequestLog(e=100){return this.requestLog.slice(-e)}getResponseLog(e=100){return this.responseLog.slice(-e)}getGuardRules(){return[...this.guards]}}class Wl{constructor(e){C(this,"textWorld");C(this,"resolutionLog",[]);C(this,"maxLogSize",5e3);this.textWorld=e}resolve(e){const t=[],n=(s,o,a)=>{t.push({step:t.length+1,description:s,input:o,output:a,timestamp:Date.now()})};n("Resolution started",{actionType:e.actionType,targetAnchorId:e.targetAnchorId},{});let i;try{switch(e.actionType){case"continue":i=this.resolveContinue(e,n);break;case"structural_neighbor":case"reference_link":case"return":case"explore":i=this.resolveDirectAnchor(e,n);break;case"stop":case"wait":i=this.createResult(e,"resolved",null,null,1,{action:e.actionType},t);break;default:i=this.createResult(e,"error",null,null,0,{error:"Unknown action type"},t)}}catch(s){i=this.createResult(e,"error",null,null,0,{error:s instanceof Error?s.message:"Resolution error"},t)}return this.resolutionLog.push(i),this.resolutionLog.length>this.maxLogSize&&this.resolutionLog.shift(),i}resolveContinue(e,t){const n=e.readerContext.currentPassageId;if(!n)return this.createResult(e,"stale",null,null,0,{reason:"No current passage"},[]);const i=this.textWorld.getPassage(n);if(!i)return this.createResult(e,"stale",null,null,0,{reason:"Current passage not found"},[]);t("Find next structural passage",{currentPassageId:n,level:i.level},{});const s=this.textWorld.getPassagesByDocument(i.documentId,i.versionId).filter(a=>a.level==="paragraph").sort((a,c)=>a.span[0]-c.span[0]),o=s.findIndex(a=>a.passageId===n);if(t("Locate current index",{currentIndex:o,totalPassages:s.length},{currentIndex:o}),o>=0&&o<s.length-1){const a=s[o+1];return t("Resolve next passage",{nextPassageId:a.passageId},{resolved:!0}),this.createResult(e,"resolved",a.passageId,this.toSource(a),1,{},[])}return t("No next passage",{},{atEnd:!0}),this.createResult(e,"empty",null,null,0,{reason:"End of document"},[])}resolveDirectAnchor(e,t){const n=e.targetAnchorId;if(!n)return this.createResult(e,"ambiguous",null,null,0,{reason:"No target anchor provided"},[]);t("Direct anchor lookup",{targetAnchorId:n},{});const i=this.textWorld.getPassage(n);if(!i)return t("Anchor not found",{targetAnchorId:n},{found:!1}),this.createResult(e,"empty",null,null,0,{reason:"Target passage not found"},[]);t("Anchor found",{passageId:i.passageId},{found:!0});const s=this.textWorld.getCurrentVersion(i.documentId);return s&&i.versionId!==s.versionId?(t("Version mismatch",{passageVersion:i.versionId,currentVersion:s.versionId},{stale:!0}),this.createResult(e,"stale",i.passageId,this.toSource(i),.5,{reason:"Passage version outdated"},[])):this.createResult(e,"resolved",i.passageId,this.toSource(i),1,{},[])}toSource(e){return{documentId:e.documentId,version:e.versionId,span:e.span,text:e.text,passage:e}}createResult(e,t,n,i,s,o,a){return{requestId:e.requestId,status:t,selectedActionId:e.actionId,resolvedAnchorId:n,source:i,confidence:s,provenance:{...o,resolvedAt:Date.now()},resolutionPath:a}}resolveBatch(e){return e.map(t=>this.resolve(t))}getResolutionLog(e=100){return this.resolutionLog.slice(-e)}replayResolution(e){return this.resolutionLog.find(t=>t.requestId===e)||null}verifyDeterministic(e,t){const n=this.resolve(e);return n.status===t.status&&n.resolvedAnchorId===t.resolvedAnchorId&&n.confidence===t.confidence}}class Xl{constructor(e){C(this,"textWorld");C(this,"retrievalLog",[]);C(this,"maxLogSize",5e3);this.textWorld=e}fetch(e,t){const i={retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,passageId:e,timestamp:Date.now(),context:t||{requestId:"",actionType:"",readerState:{}}};let s;try{const o=this.textWorld.getPassage(e);if(!o)s=this.createResult(i,"not_found",null,"Passage not found");else{const a=this.textWorld.getDocument(o.documentId);if(!a)s=this.createResult(i,"not_found",null,"Document not found");else{const c=a.versions.get(a.currentVersionId);c&&o.versionId!==c.versionId?s=this.createResult(i,"version_mismatch",this.toSourcePassage(o),"Passage version differs from current document version"):s=this.createResult(i,"success",this.toSourcePassage(o))}}}catch(o){s=this.createResult(i,"error",null,o instanceof Error?o.message:"Retrieval error")}return this.retrievalLog.push(s),this.retrievalLog.length>this.maxLogSize&&this.retrievalLog.shift(),s.passage}fetchWithProvenance(e,t){const i={retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,passageId:e,timestamp:Date.now(),context:t||{requestId:"",actionType:"",readerState:{}}};let s;try{const o=this.textWorld.getPassage(e);if(!o)s=this.createResult(i,"not_found",null,"Passage not found");else{const a=this.textWorld.getDocument(o.documentId);if(!a)s=this.createResult(i,"not_found",null,"Document not found");else{const c=a.versions.get(a.currentVersionId);c&&o.versionId!==c.versionId?s=this.createResult(i,"version_mismatch",this.toSourcePassage(o),"Passage version differs from current document version"):s=this.createResult(i,"success",this.toSourcePassage(o))}}}catch(o){s=this.createResult(i,"error",null,o instanceof Error?o.message:"Retrieval error")}return this.retrievalLog.push(s),this.retrievalLog.length>this.maxLogSize&&this.retrievalLog.shift(),s}fetchBatch(e){return e.map(t=>this.fetch(t)).filter(t=>t!==null)}toSourcePassage(e){const t=this.textWorld.getDocument(e.documentId);return{passageId:e.passageId,documentId:e.documentId,documentTitle:(t==null?void 0:t.title)||"Unknown",versionId:e.versionId,span:e.span,text:e.text,level:e.level,metadata:{...e.metadata},retrievedAt:Date.now(),retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`}}createResult(e,t,n,i){return{retrievalId:e.retrievalId,status:t,passage:n,errorMessage:i,provenance:{requestedPassageId:e.passageId,requestedAt:e.timestamp,context:e.context}}}getRetrievalLog(e=100){return this.retrievalLog.slice(-e)}replayRetrieval(e){return this.retrievalLog.find(t=>t.retrievalId===e)||null}}class Bo{constructor(){C(this,"renderLog",[]);C(this,"maxLogSize",5e3);C(this,"llmGenerator",null)}setLLMGenerator(e){this.llmGenerator=e}async render(e){let t;switch(e.mode){case"verbatim":t=this.renderVerbatim(e);break;case"excerpt":t=this.renderExcerpt(e);break;case"summary":t=await this.renderSummary(e);break;case"paraphrase":t=await this.renderParaphrase(e);break;case"translation":t=await this.renderTranslation(e);break;default:t=this.createErrorResult(e,`Unknown render mode: ${e.mode}`)}return t.timestamp=Date.now(),this.renderLog.push(t),this.renderLog.length>this.maxLogSize&&this.renderLog.shift(),t}renderVerbatim(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");let t=e.passage.text;if(e.options.highlightSpan&&e.options.highlightSpan[0]>=0){const[n,i]=e.options.highlightSpan;n<t.length&&i<=t.length&&n<i&&(t=t.slice(0,n)+">>>"+t.slice(n,i)+"<<<"+t.slice(i))}return e.options.maxLength&&t.length>e.options.maxLength&&(t=t.slice(0,e.options.maxLength)+"..."),{requestId:e.requestId,mode:"verbatim",content:t,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,warnings:[]},timestamp:0}}renderExcerpt(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");const t=e.options.maxLength||500;let n=e.passage.text;if(n.length>t){const i=n.slice(0,t),s=Math.max(i.lastIndexOf("."),i.lastIndexOf("!"),i.lastIndexOf("?"));s>t*.5?n=i.slice(0,s+1)+" [...]":n=i+"..."}return{requestId:e.requestId,mode:"excerpt",content:n,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,warnings:["Excerpt may be truncated"]},timestamp:0}}async renderSummary(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.extractiveSummary(e);try{const t=e.options.summaryLength||"medium",n=this.buildSummaryPrompt(e.passage.text,t),i=await this.llmGenerator.generate(n,{maxTokens:t==="short"?50:t==="medium"?150:300});return{requestId:e.requestId,mode:"summary",content:i,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{length:t,prompt:n},warnings:["Generated summary - verify against original"]},timestamp:0}}catch{return this.extractiveSummary(e)}}extractiveSummary(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");const t=e.passage.text.split(new RegExp("(?<=[.!?])\\s+")).filter(s=>s.trim().length>0),n=e.options.summaryLength==="short"?1:e.options.summaryLength==="medium"?3:5,i=t.slice(0,n).join(" ");return{requestId:e.requestId,mode:"summary",content:i,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"extractive",warnings:["Extractive summary (first sentences)"]},timestamp:0}}async renderParaphrase(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.createErrorResult(e,"LLM generator not available for paraphrase");try{const t=`Paraphrase the following text, preserving its exact meaning but using different words:

${e.passage.text}`,n=await this.llmGenerator.generate(t,{maxTokens:200});return{requestId:e.requestId,mode:"paraphrase",content:n,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{prompt:t},warnings:["Generated paraphrase - verify against original"]},timestamp:0}}catch(t){return this.createErrorResult(e,`Paraphrase failed: ${t}`)}}async renderTranslation(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.createErrorResult(e,"LLM generator not available for translation");const t=e.options.language||"English";try{const n=`Translate the following text to ${t}:

${e.passage.text}`,i=await this.llmGenerator.generate(n,{maxTokens:300});return{requestId:e.requestId,mode:"translation",content:i,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{prompt:n,targetLanguage:t},warnings:["Generated translation - verify against original"]},timestamp:0}}catch(n){return this.createErrorResult(e,`Translation failed: ${n}`)}}buildSummaryPrompt(e,t){return`Summarize the following text ${{short:"in 1-2 sentences",medium:"in 3-5 sentences",long:"in a paragraph"}[t]}:

${e}`}createErrorResult(e,t){var n,i,s,o,a,c;return{requestId:e.requestId,mode:e.mode,content:`[ERROR] ${t}`,isGenerated:!0,sourcePassageId:((n=e.passage)==null?void 0:n.passageId)||null,provenance:{originalText:((i=e.passage)==null?void 0:i.text)||"",originalSpan:((s=e.passage)==null?void 0:s.span)||[0,0],documentId:((o=e.passage)==null?void 0:o.documentId)||"",documentTitle:((a=e.passage)==null?void 0:a.documentTitle)||"",versionId:((c=e.passage)==null?void 0:c.versionId)||"",warnings:[t]},timestamp:0}}getRenderLog(e=100){return this.renderLog.slice(-e)}verifySourceFidelity(e){return!e.isGenerated&&e.provenance.originalText?e.provenance.originalText.includes(e.content.replace(">>>","").replace("<<<","").replace(" [...]","").replace("...","")):!0}}let $l=class{constructor(){C(this,"modelName","mock-generator")}async generate(e,t){return await new Promise(n=>setTimeout(n,10)),`[MOCK GENERATED] ${e.slice(0,50)}...`}};class jl{constructor(e,t={}){C(this,"llm",null);C(this,"stateManager");C(this,"config");C(this,"offerLog",[]);C(this,"evaluationLog",[]);C(this,"maxLogSize",1e3);this.stateManager=e,this.config={maxBursts:4,maxWordsPerBurst:8,temperature:.7,includeSilence:!0,evaluationDimensions:8,...t}}setLLM(e){this.llm=e}async offer(e,t=8){if(!this.llm)return this.createEmptyOffer(e);const n=`offer_${Ye().slice(0,8)}`,i=Math.min(t,this.config.maxWordsPerBurst),s=i*2,o=this.buildPrompt(e,i);try{const a=this.llm,l=(await a.generate(o,{maxTokens:s,temperature:this.config.temperature,n:this.config.maxBursts})).map((d,f)=>({burstId:`burst_${n}_${f}`,text:d.trim(),wordCount:d.trim().split(/\s+/).length,features:this.extractBurstFeatures(d,e),metadata:{promptUsed:o,modelName:a.modelName,temperature:this.config.temperature,generatedAt:Date.now()}})),h={burstId:`burst_${n}_silence`,text:"[silence]",wordCount:0,features:this.extractSilenceFeatures(),metadata:{promptUsed:"silence",modelName:"system",temperature:0,generatedAt:Date.now()}},u={offerId:n,transcript:e,candidates:l,silenceOption:h,timestamp:Date.now()};return this.offerLog.push(u),this.offerLog.length>this.maxLogSize&&this.offerLog.shift(),u}catch{return this.createEmptyOffer(e)}}buildPrompt(e,t){return`${e}

Continue briefly (max ${t} words):`}extractBurstFeatures(e,t){const n=[];n.push(Math.min(1,e.length/100)),n.push(Math.min(1,e.split(/\s+/).length/20));const i=new Set(e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]),s=new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]),o=[...i].filter(h=>s.has(h)).length,a=new Set([...i,...s]).size;n.push(a>0?o/a:0),n.push((e.match(/[.!?]/g)||[]).length/Math.max(1,e.length/100)),n.push((e.match(/[,;:]/g)||[]).length/Math.max(1,e.length/100));const c=e.split(/\s+/).filter(h=>h.length>0),l=c.filter(h=>/^[A-Z]/.test(h)).length;for(n.push(c.length>0?l/c.length:0),n.push(e.includes("?")?1:0),n.push(e.includes("!")?1:0);n.length<this.config.evaluationDimensions;)n.push(0);return n.slice(0,this.config.evaluationDimensions)}extractSilenceFeatures(){return new Array(this.config.evaluationDimensions).fill(0).map((e,t)=>t===0?-1:0)}createEmptyOffer(e){const t=`offer_${Ye().slice(0,8)}_empty`,n={burstId:`burst_${t}_silence`,text:"[silence]",wordCount:0,features:this.extractSilenceFeatures(),metadata:{promptUsed:"silence",modelName:"system",temperature:0,generatedAt:Date.now()}};return{offerId:t,transcript:e,candidates:[],silenceOption:n,timestamp:Date.now()}}evaluateBursts(e,t){const n=this.stateManager.getState(),i=[];for(const c of e.candidates){const l=this.evaluateSingleBurst(c,t,n);i.push(l)}const s=this.evaluateSingleBurst(e.silenceOption,t,n);i.push(s);let o=0,a=-1/0;for(let c=0;c<i.length;c++){const l=i[c].scores.alignment;l>a&&(a=l,o=c)}return i[o].chosen=!0,this.evaluationLog.push(...i),this.evaluationLog.length>this.maxLogSize&&this.evaluationLog.shift(),i}evaluateSingleBurst(e,t,n){const i=e.features,s=Math.min(i.length,t.length);let o=0,a=0,c=0;for(let g=0;g<s;g++)o+=i[g]*t[g],a+=i[g]*i[g],c+=t[g]*t[g];const l=a>0&&c>0?o/(Math.sqrt(a)*Math.sqrt(c)):0,h=i[2]||0,u=1-Math.min(1,e.wordCount/20)*.5,d=this.stateManager.computePredictionError(i),f=Math.min(1,d);return{burstId:e.burstId,wordCount:e.wordCount,scores:{relevance:h,fluency:u,surprise:f,alignment:l},chosen:!1,evaluationTime:Date.now()}}async steerAndOffer(e,t,n,i=8){return console.warn("Activation steering requires LLM internals access - not implemented"),this.offer(e,i)}getOfferLog(e=50){return this.offerLog.slice(-e)}getEvaluationLog(e=100){return this.evaluationLog.slice(-e)}getSpeechStats(){const e=this.offerLog.length;let t=0,n=0,i=0;for(const s of this.evaluationLog)s.chosen&&(s.burstId.includes("silence")?n++:i+=s.wordCount,t++);return{totalOffers:e,totalBursts:t,silenceRate:t>0?n/t:0,avgBurstLength:t>0?i/t:0}}}function ql(r,e){return new jl(r,e)}class Yl{constructor(){C(this,"modelName","mock-llm");C(this,"counter",0)}async generate(e,t){const n=t.n||1,i=(e.match(/[\p{L}\p{N}]+/gu)||[]).slice(-3),s=[];for(let o=0;o<n;o++)this.counter++,s.push(`[mock ${this.counter}] ${i.join(" ")||"folytatás"} ${o+1}`);return s}}class _o{constructor(e,t,n={}){C(this,"mouth");C(this,"stateManager");C(this,"config");C(this,"conversation");C(this,"turnLog",[]);C(this,"maxLogSize",1e3);this.mouth=e,this.stateManager=t,this.config={maxTurns:100,autoAdvance:!0,silenceTimeout:5e3,evaluationThreshold:.3,...n},this.conversation={transcript:"",turnHistory:[],isActive:!0,lastSpeakerTime:0,consecutiveSilence:0}}async takeTurn(){if(!this.conversation.isActive)return null;if(this.conversation.turnHistory.length>=this.config.maxTurns)return this.conversation.isActive=!1,null;const e=`turn_${Ye().slice(0,8)}`,t=Date.now(),n=await this.mouth.offer(this.conversation.transcript,8),i=this.stateManager.getStateVector(),s=this.mouth.evaluateBursts(n,i),o=s.find(u=>u.chosen),a=o?o.burstId.includes("silence")?n.silenceOption:n.candidates.find(u=>u.burstId===o.burstId)||null:null,c=(a==null?void 0:a.text)==="[silence]"?null:(a==null?void 0:a.text)||null,l=this.generateEfferenceCopy(a,i),h={turnId:e,timestamp:t,transcript:this.conversation.transcript,offer:n,evaluations:s,chosenBurst:a,spokenText:c,efferenceCopy:l,actualFeedback:null,predictionError:null};return c?(this.conversation.transcript+=(this.conversation.transcript?" ":"")+c,this.conversation.consecutiveSilence=0):this.conversation.consecutiveSilence++,this.conversation.lastSpeakerTime=Date.now(),this.conversation.turnHistory.push(h),this.turnLog.push(h),this.turnLog.length>this.maxLogSize&&this.turnLog.shift(),h}processFeedback(e,t){const n=this.turnLog.find(i=>i.turnId===e);if(n){if(n.actualFeedback=t,n.efferenceCopy.length>0&&t.combinedVector.length>0){const i=Math.min(n.efferenceCopy.length,t.combinedVector.length);let s=0;for(let o=0;o<i;o++){const a=t.combinedVector[o]-n.efferenceCopy[o];s+=a*a}n.predictionError=Math.sqrt(s/i)}this.stateManager.perceive(t.combinedVector)}}generateEfferenceCopy(e,t){if(!e||e.text==="[silence]")return t.map(o=>o*.95);const n=e.features,i=Math.min(t.length,n.length),s=[...t];for(let o=0;o<i;o++)s[o]=t[o]*.9+n[o]*.1;return s}startConversation(e=""){this.conversation={transcript:e,turnHistory:[],isActive:!0,lastSpeakerTime:Date.now(),consecutiveSilence:0}}endConversation(){this.conversation.isActive=!1}pauseConversation(){this.conversation.isActive=!1}resumeConversation(){this.conversation.isActive=!0}getConversationStats(){const e=this.turnLog,t=e.filter(o=>o.spokenText!==null).length,n=e.filter(o=>o.spokenText===null).length,i=e.reduce((o,a)=>{var c;return o+(((c=a.spokenText)==null?void 0:c.split(/\s+/).length)||0)},0),s=e.filter(o=>o.predictionError!==null).map(o=>o.predictionError);return{totalTurns:e.length,spokenTurns:t,silentTurns:n,avgWordsPerTurn:e.length>0?i/e.length:0,avgPredictionError:s.length>0?s.reduce((o,a)=>o+a,0)/s.length:0,silenceRate:e.length>0?n/e.length:0}}getRecentTurns(e=10){return this.turnLog.slice(-e)}getTranscript(){return this.conversation.transcript}isActive(){return this.conversation.isActive}toJSON(){return JSON.stringify({config:this.config,conversation:this.conversation,turnLog:this.turnLog.slice(-100)})}static fromJSON(e,t,n){const i=JSON.parse(e),s=new _o(t,n,i.config);return s.conversation=i.conversation,s.turnLog=i.turnLog||[],s}}function Kl(r,e,t){return new _o(r,e,t)}function Zl(r){return[{ruleId:"permit_read_own_documents",name:"Read Own Documents",description:"Allow reading passages from documents in the world",permission:"read_passage",condition:e=>e.targetPassageId?!!r.getPassage(e.targetPassageId):!1,effect:"allow",priority:10},{ruleId:"permit_structural_navigation",name:"Structural Navigation",description:"Allow moving to structurally adjacent passages",permission:"navigate_structural",condition:e=>e.actionType==="structural_neighbor",effect:"allow",priority:20},{ruleId:"permit_reference_navigation",name:"Reference Navigation",description:"Allow following explicit references and quotes",permission:"navigate_references",condition:e=>e.actionType==="reference_link",effect:"allow",priority:20},{ruleId:"permit_return_navigation",name:"Return Navigation",description:"Allow returning to previously visited passages",permission:"navigate_return",condition:e=>e.actionType==="return"&&e.visitedPassages.has(e.targetPassageId||""),effect:"allow",priority:20},{ruleId:"permit_explore_navigation",name:"Explore Navigation",description:"Allow exploring unvisited neighbors (with pressure check)",permission:"navigate_explore",condition:e=>e.actionType==="explore"&&e.readerPressure>.1,effect:"allow",priority:15},{ruleId:"deny_unknown_passage",name:"Deny Unknown Passage",description:"Deny access to passages not in TextWorld",permission:"read_passage",condition:e=>e.targetPassageId?!r.getPassage(e.targetPassageId):!1,effect:"deny",priority:100},{ruleId:"deny_excessive_actions",name:"Deny Excessive Actions",description:"Prevent runaway action loops",permission:"navigate_structural",condition:e=>e.actionCount>500,effect:"deny",priority:90},{ruleId:"deny_high_uncertainty_explore",name:"Deny High Uncertainty Explore",description:"Prevent exploration when uncertainty is too high",permission:"navigate_explore",condition:e=>e.actionType==="explore"&&e.readerUncertainty>.9,effect:"deny",priority:50}]}class xo{constructor(e=[]){C(this,"rules",[]);C(this,"decisionLog",[]);C(this,"maxLogSize",5e3);this.rules=[...e].sort((t,n)=>n.priority-t.priority)}addRule(e){this.rules.push(e),this.rules.sort((t,n)=>n.priority-t.priority)}removeRule(e){this.rules=this.rules.filter(t=>t.ruleId!==e)}evaluate(e){const t=[],n=[];let i="deny",s="No matching allow rule";for(const a of this.rules)try{if(a.condition(e)){if(t.push(a.ruleId),a.effect==="allow")i="allow",s=`Allowed by rule: ${a.name}`;else if(a.effect==="deny"){i="deny",n.push(a.ruleId),s=`Denied by rule: ${a.name}`;break}}}catch{n.push(`${a.ruleId}:error`),i="deny",s=`Rule evaluation error: ${a.name}`;break}const o={allowed:i==="allow",permission:e.actionType,matchedRules:t,deniedRules:n,reason:s,metadata:{actionType:e.actionType,targetPassageId:e.targetPassageId,evaluatedAt:Date.now()}};return this.decisionLog.push(o),this.decisionLog.length>this.maxLogSize&&this.decisionLog.shift(),o}evaluateBatch(e){return e.map(t=>this.evaluate(t))}getDecisionLog(e=100){return this.decisionLog.slice(-e)}getDecisionsForAction(e){return this.decisionLog.filter(t=>t.metadata.actionType===e)}getDenialRate(){return this.decisionLog.length===0?0:this.decisionLog.filter(e=>!e.allowed).length/this.decisionLog.length}toJSON(){return JSON.stringify({rules:this.rules.map(e=>({...e,condition:e.condition.toString()})),decisionLog:this.decisionLog.slice(-1e3)})}static fromJSON(e){const t=JSON.parse(e),n=new xo;return n.decisionLog=t.decisionLog||[],n}}function Jl(r){return new xo(Zl(r))}class yo{constructor(){C(this,"policies",new Map);C(this,"defaultPolicy");C(this,"decisionLog",[]);C(this,"maxLogSize",1e4);this.defaultPolicy=this.createDefaultPolicy()}createDefaultPolicy(){return{policyId:"default",name:"Default Policy",description:"Allow all read operations, deny write/delete",documentRules:[{ruleId:"default_read_all",documentPattern:"*",permissions:["read"],conditions:[]}],operationRules:[{ruleId:"default_read_ops",operation:"read",targetType:"document",permissions:["allow"],conditions:[]},{ruleId:"default_read_passage",operation:"read",targetType:"passage",permissions:["allow"],conditions:[]},{ruleId:"default_navigate",operation:"navigate",targetType:"passage",permissions:["allow"],conditions:[]},{ruleId:"default_write_deny",operation:"write",targetType:"document",permissions:["deny"],conditions:[]}],defaultAllow:!0}}addPolicy(e){this.policies.set(e.policyId,e)}removePolicy(e){return e==="default"?!1:this.policies.delete(e)}getPolicy(e){return this.policies.get(e)}evaluate(e){const t=[this.defaultPolicy,...Array.from(this.policies.values())].sort((n,i)=>i.documentRules.length-n.documentRules.length);for(const n of t){for(const i of n.documentRules)if(this.matchPattern(e.targetId,i.documentPattern)&&this.checkConditions(e,i.conditions)&&i.permissions.includes("read")&&e.operation==="read")return this.createDecision(e,"allow",n.policyId,[i.ruleId],"Document rule allows read");for(const i of n.operationRules)if(i.operation===e.operation&&i.targetType===e.targetType&&this.checkConditions(e,i.conditions))for(const s of i.permissions){if(s==="allow")return this.createDecision(e,"allow",n.policyId,[i.ruleId],"Operation rule allows");if(s==="deny")return this.createDecision(e,"deny",n.policyId,[i.ruleId],"Operation rule denies");if(s==="require_approval")return this.createDecision(e,"require_approval",n.policyId,[i.ruleId],"Requires approval")}}return this.createDecision(e,this.defaultPolicy.defaultAllow?"allow":"deny","default",[],"Default policy")}matchPattern(e,t){if(t==="*"||t===e)return!0;const n=t.replace(/\*/g,".*").replace(/\?/g,".");return new RegExp(`^${n}$`).test(e)}checkConditions(e,t){for(const n of t){const i=e.context[n.attribute];if(i===void 0)return!1;let s=!1;switch(n.operator){case"equals":s=i===n.value;break;case"not_equals":s=i!==n.value;break;case"contains":s=String(i).includes(String(n.value));break;case"matches":s=new RegExp(String(n.value)).test(String(i));break;case"gt":s=Number(i)>Number(n.value);break;case"lt":s=Number(i)<Number(n.value);break}if(!s)return!1}return!0}createDecision(e,t,n,i,s){const o=t==="allow",a={requestId:e.requestId,allowed:o,decision:t,matchedPolicy:n,matchedRules:i,reason:s,expiresAt:null};return this.decisionLog.push(a),this.decisionLog.length>this.maxLogSize&&this.decisionLog.shift(),a}evaluateBatch(e){return e.map(t=>this.evaluate(t))}getDecisionLog(e=100){return this.decisionLog.slice(-e)}getDenialRate(){return this.decisionLog.length===0?0:this.decisionLog.filter(e=>!e.allowed).length/this.decisionLog.length}toJSON(){return JSON.stringify({policies:Array.from(this.policies.entries()),defaultPolicy:this.defaultPolicy,decisionLog:this.decisionLog.slice(-1e3)})}static fromJSON(e){const t=JSON.parse(e),n=new yo;return n.policies=new Map(t.policies||[]),n.defaultPolicy=t.defaultPolicy||n.defaultPolicy,n.decisionLog=t.decisionLog||[],n}}function Ql(){return new yo}class eh{constructor(e,t,n="0.1.0"){C(this,"currentSession",null);C(this,"sessions",new Map);C(this,"configHash");C(this,"seed");C(this,"version");this.configHash=this.hashConfig(e),this.seed=t,this.version=n}hashConfig(e){const t=JSON.stringify(e);let n=0;for(let i=0;i<t.length;i++)n=(n<<5)-n+t.charCodeAt(i)|0;return n.toString(16)}startSession(e,t={}){const n=`session_${Ye().slice(0,8)}`;return this.currentSession={sessionId:n,readerId:e,startTime:Date.now(),endTime:null,events:[],config:t,summary:{totalEvents:0,perceptionCount:0,actionCount:0,discriminationTrials:0,speechTurns:0,errors:0,avgUncertainty:0,finalStateVector:[]}},this.sessions.set(n,this.currentSession),this.recordEvent({type:"session_start",publicData:{sessionId:n,readerId:e},privateData:{config:t}}),n}endSession(){if(!this.currentSession)return null;this.recordEvent({type:"session_end",publicData:{sessionId:this.currentSession.sessionId},privateData:{}}),this.currentSession.endTime=Date.now(),this.updateSummary();const e=this.currentSession;return this.currentSession=null,e}getCurrentSession(){return this.currentSession}getSession(e){return this.sessions.get(e)}getAllSessions(){return Array.from(this.sessions.values())}recordEvent(e){if(!this.currentSession)return;const t={eventId:`evt_${Ye().slice(0,8)}`,timestamp:Date.now(),sessionId:this.currentSession.sessionId,readerId:this.currentSession.readerId,metadata:{seed:this.seed,version:this.version,configHash:this.configHash,piiFiltered:!0},...e};this.currentSession.events.push(t)}recordPerception(e,t,n,i={}){this.recordEvent({type:"perception",publicData:{passageId:e,vectorDim:t.length,uncertainty:n},privateData:{fullVector:t,...i}}),this.currentSession&&this.currentSession.summary.perceptionCount++}recordActionChoice(e,t,n,i,s,o={}){this.recordEvent({type:"action_choice",publicData:{choiceId:e,options:t,selectedIndex:n,entropy:s},privateData:{scores:i,...o}}),this.currentSession&&this.currentSession.summary.actionCount++}recordActionExecution(e,t,n,i={}){this.recordEvent({type:"action_execution",publicData:{requestId:e,status:t,resolvedPassageId:n},privateData:i})}recordOutcome(e,t,n,i={}){this.recordEvent({type:"outcome",publicData:{choiceId:e,technicalSuccess:t,readerSatisfaction:n},privateData:i})}recordLearningUpdate(e,t,n,i={}){this.recordEvent({type:"learning_update",publicData:{patternId:e,patternStrength:t,predictionError:n},privateData:i})}recordDiscriminationTrial(e,t,n,i,s,o={}){this.recordEvent({type:"discrimination_trial",publicData:{trialId:e,type:t,isCorrect:n,confidence:i,entropy:s},privateData:o}),this.currentSession&&this.currentSession.summary.discriminationTrials++}recordSpeechOffer(e,t,n={}){this.recordEvent({type:"speech_offer",publicData:{offerId:e,numCandidates:t},privateData:n})}recordSpeechEvaluation(e,t,n,i,s={}){this.recordEvent({type:"speech_evaluation",publicData:{offerId:e,chosenBurstId:t,isSilence:n,alignment:i},privateData:s})}recordSpeechUtterance(e,t,n,i,s={}){this.recordEvent({type:"speech_utterance",publicData:{turnId:e,textLength:t.length,isSilence:n,predictionError:i},privateData:{fullText:t,...s}}),this.currentSession&&this.currentSession.summary.speechTurns++}recordError(e,t={}){this.recordEvent({type:"error",publicData:{message:e.message,stack:e.stack},privateData:{context:t}}),this.currentSession&&this.currentSession.summary.errors++}recordCustom(e,t,n={}){this.recordEvent({type:"custom",publicData:{...t,customType:e},privateData:n})}updateSummary(){if(!this.currentSession)return;const e=this.currentSession.summary;e.totalEvents=this.currentSession.events.length;const t=this.currentSession.events.filter(n=>n.type==="perception");t.length>0&&(e.avgUncertainty=t.reduce((n,i)=>n+i.publicData.uncertainty,0)/t.length)}exportSession(e,t=!1){const n=this.sessions.get(e);if(!n)return null;const i={...n,events:n.events.map(s=>({...s,privateData:t?s.privateData:{}}))};return JSON.stringify(i,null,2)}exportAllSessions(e=!1){const t={version:this.version,seed:this.seed,configHash:this.configHash,sessions:Array.from(this.sessions.values()).map(n=>({...n,events:n.events.map(i=>({...i,privateData:e?i.privateData:{}}))}))};return JSON.stringify(t,null,2)}getReplayEvents(e,t){const n=this.sessions.get(e);return n?t?n.events.filter(i=>t.includes(i.type)):n.events:[]}verifyReplay(e,t){const n=this.sessions.get(e);return n?n.events.length===t:!1}}function th(r,e){return new eh(r,e)}class nh{constructor(e){C(this,"traceRecorder");this.traceRecorder=e}computePerceptionStability(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("perception_stability");const n=t.events.filter(c=>c.type==="perception");if(n.length<2)return this.emptyMetric("perception_stability",n.length);const i=new Map;for(const c of n){const l=c.publicData.passageId,h=c.privateData.fullVector;l&&h&&(i.has(l)||i.set(l,[]),i.get(l).push(h))}let s=0,o=0;for(const[c,l]of i)if(l.length>=2)for(let h=0;h<l.length-1;h++)for(let u=h+1;u<l.length;u++)s+=this.cosineSimilarity(l[h],l[u]),o++;const a=o>0?s/o:0;return{metricId:`metric_${Date.now()}`,name:"perception_stability",value:a,sampleSize:o,timestamp:Date.now(),metadata:{repeatedPassages:i.size}}}computePerceptionSensitivity(e,t){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyMetric("perception_sensitivity");const i=new Map;for(const c of n.events.filter(l=>l.type==="perception")){const l=c.publicData.passageId,h=c.privateData.fullVector;l&&h&&i.set(l,h)}let s=0,o=0;for(const{base:c,perturbed:l}of t){const h=i.get(c),u=i.get(l);h&&u&&(o++,this.cosineSimilarity(h,u)<.9&&s++)}const a=o>0?s/o:0;return{metricId:`metric_${Date.now()}`,name:"perception_sensitivity",value:a,sampleSize:o,timestamp:Date.now(),metadata:{detectedChanges:s,totalPairs:o}}}computeDiscriminationAccuracy(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("discrimination_accuracy");const n=t.events.filter(o=>o.type==="discrimination_trial");if(n.length===0)return this.emptyMetric("discrimination_accuracy");const i=n.filter(o=>o.publicData.isCorrect===!0).length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"discrimination_accuracy",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{correct:i,total:n.length}}}computeDiscriminationAUC(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("discrimination_auc");const n=t.events.filter(c=>c.type==="discrimination_trial");if(n.length===0)return this.emptyMetric("discrimination_auc");const i=n.filter(c=>c.publicData.isCorrect===!0).map(c=>c.publicData.confidence),s=n.filter(c=>c.publicData.isCorrect===!1).map(c=>c.publicData.confidence);if(i.length===0||s.length===0)return this.emptyMetric("discrimination_auc",n.length);let o=0;for(const c of i)for(const l of s)c>l?o++:c===l&&(o+=.5);const a=o/(i.length*s.length);return{metricId:`metric_${Date.now()}`,name:"discrimination_auc",value:a,sampleSize:n.length,timestamp:Date.now(),metadata:{correctCount:i.length,incorrectCount:s.length}}}computeNavigationSuccessRate(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("navigation_success_rate");const n=t.events.filter(o=>o.type==="action_execution");if(n.length===0)return this.emptyMetric("navigation_success_rate");const i=n.filter(o=>o.publicData.status==="resolved").length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"navigation_success_rate",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{resolved:i,total:n.length}}}computeReturnUtility(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("return_utility");const n=t.events.filter(o=>o.type==="action_choice"&&o.privateData.actionType==="return");if(n.length===0)return this.emptyMetric("return_utility");let i=0;for(const o of n){const a=o.publicData.choiceId,c=t.events.find(l=>l.type==="outcome"&&l.publicData.choiceId===a);c&&c.publicData.technicalSuccess&&Number(c.publicData.readerSatisfaction)>0&&i++}const s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"return_utility",value:s,sampleSize:n.length,timestamp:Date.now(),metadata:{usefulReturns:i,totalReturns:n.length}}}computePredictionErrorReduction(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("prediction_error_reduction");const n=t.events.filter(h=>h.type==="learning_update");if(n.length<10)return this.emptyMetric("prediction_error_reduction",n.length);const i=n.map(h=>h.publicData.predictionError),s=i.slice(0,Math.floor(i.length/2)),o=i.slice(Math.floor(i.length/2)),a=s.reduce((h,u)=>h+u,0)/s.length,c=o.reduce((h,u)=>h+u,0)/o.length,l=a>0?(a-c)/a:0;return{metricId:`metric_${Date.now()}`,name:"prediction_error_reduction",value:l,sampleSize:i.length,timestamp:Date.now(),metadata:{firstHalfAvg:a,secondHalfAvg:c}}}computeSpeechQuality(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("speech_quality");const n=t.events.filter(a=>a.type==="speech_utterance"&&!a.publicData.isSilence);if(n.length===0)return this.emptyMetric("speech_quality");const i=n.map(a=>a.publicData.predictionError).filter(a=>a!==null),s=i.length>0?i.reduce((a,c)=>a+c,0)/i.length:0,o=Math.max(0,1-s);return{metricId:`metric_${Date.now()}`,name:"speech_quality",value:o,sampleSize:n.length,timestamp:Date.now(),metadata:{avgPredictionError:s,utteranceCount:n.length}}}computeSilenceRate(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("silence_rate");const n=t.events.filter(o=>o.type==="speech_utterance");if(n.length===0)return this.emptyMetric("silence_rate");const i=n.filter(o=>o.publicData.isSilence).length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"silence_rate",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{silenceCount:i,totalUtterances:n.length}}}computeLabelLeakage(e,t){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyMetric("label_leakage");const i=n.events.filter(s=>s.type==="discrimination_trial");return i.length<20?this.emptyMetric("label_leakage",i.length):{metricId:`metric_${Date.now()}`,name:"label_leakage",value:0,sampleSize:i.length,timestamp:Date.now(),metadata:{note:"Requires controlled permutation test"}}}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let o=0;o<e.length;o++)n+=e[o]*t[o],i+=e[o]*e[o],s+=t[o]*t[o];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}binomialCI(e,t){if(t===0)return[0,0];const n=e/t,i=1.96,s=Math.sqrt(n*(1-n)/t);return[Math.max(0,n-i*s),Math.min(1,n+i*s)]}emptyMetric(e,t=0){return{metricId:`metric_${Date.now()}`,name:e,value:0,sampleSize:t,timestamp:Date.now(),metadata:{note:"Insufficient data"}}}computeAllMetrics(e){return[this.computePerceptionStability(e),this.computeDiscriminationAccuracy(e),this.computeDiscriminationAUC(e),this.computeNavigationSuccessRate(e),this.computeReturnUtility(e),this.computePredictionErrorReduction(e),this.computeSpeechQuality(e),this.computeSilenceRate(e)]}computeExperimentMetrics(e,t){const n=[];for(const s of t){const o=this.computeAllMetrics(s);n.push(...o)}const i=this.aggregateMetrics(n);return{experimentId:e,sessionIds:t,metrics:i,computedAt:Date.now(),config:{}}}aggregateMetrics(e){const t=new Map;for(const i of e)t.has(i.name)||t.set(i.name,[]),t.get(i.name).push(i);const n=[];for(const[i,s]of t){const o=s.map(l=>l.value),a=o.reduce((l,h)=>l+h,0)/o.length,c=s.reduce((l,h)=>l+h.sampleSize,0);n.push({metricId:`metric_agg_${Date.now()}`,name:i,value:a,sampleSize:c,timestamp:Date.now(),metadata:{sessions:s.length,min:Math.min(...o),max:Math.max(...o),std:Math.sqrt(o.reduce((l,h)=>l+(h-a)**2,0)/o.length)}})}return n}}function ih(r){return new nh(r)}class sh{constructor(e,t){C(this,"traceRecorder");C(this,"collector");this.traceRecorder=e,this.collector=t}async runLabelPermutationTest(e,t={numPermutations:1e3,alpha:.05,testStatistic:"accuracy"}){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyResult("label_permutation_test",e,"Session not found");const i=n.events.filter(u=>u.type==="discrimination_trial");if(i.length<10)return this.emptyResult("label_permutation_test",e,"Insufficient trials");const s=i.map(u=>u.privateData.correctIndex),o=i.map(u=>u.publicData.readerChoice),a=this.computeStatistic(s,o,t.testStatistic);let c=0;for(let u=0;u<t.numPermutations;u++){const d=this.shuffle([...s]);this.computeStatistic(d,o,t.testStatistic)>=a&&c++}const l=(c+1)/(t.numPermutations+1),h=l<t.alpha;return{testId:`leak_${Ye().slice(0,8)}`,name:"label_permutation_test",sessionId:e,nullHypothesis:"Reader performance is independent of observer labels",alternativeHypothesis:"Reader performance depends on observer labels",statistic:a,pValue:l,significant:h,alpha:t.alpha,sampleSize:i.length,metadata:{originalStatistic:a,extremeCount:c,permutations:t.numPermutations,testStatistic:t.testStatistic},timestamp:Date.now()}}computeStatistic(e,t,n){switch(n){case"accuracy":return e.filter((i,s)=>i===t[s]).length/e.length;case"auc":return this.simpleAUC(e,t);case"correlation":return this.pearsonCorrelation(e.map(i=>i===0?0:1),t.map(i=>i===0?0:1));default:return 0}}simpleAUC(e,t){const n=e.map((o,a)=>({label:o,pred:t[a]})).filter(o=>o.label===1).map(o=>o.pred),i=e.map((o,a)=>({label:o,pred:t[a]})).filter(o=>o.label===0).map(o=>o.pred);if(n.length===0||i.length===0)return .5;let s=0;for(const o of n)for(const a of i)o>a?s++:o===a&&(s+=.5);return s/(n.length*i.length)}pearsonCorrelation(e,t){const n=Math.min(e.length,t.length);if(n<2)return 0;const i=e.reduce((l,h)=>l+h,0)/n,s=t.reduce((l,h)=>l+h,0)/n;let o=0,a=0,c=0;for(let l=0;l<n;l++){const h=e[l]-i,u=t[l]-s;o+=h*u,a+=h*h,c+=u*u}return a===0||c===0?0:o/Math.sqrt(a*c)}async runFieldScrambleTest(e,t={fieldsToScramble:["hm","label","category"],numTrials:100,alpha:.05}){return this.traceRecorder.getSession(e)?{testId:`leak_${Ye().slice(0,8)}`,name:"field_scramble_test",sessionId:e,nullHypothesis:"Reader performance is unaffected by scrambling observer fields",alternativeHypothesis:"Reader performance degrades when observer fields are scrambled",statistic:0,pValue:1,significant:!1,alpha:t.alpha,sampleSize:0,metadata:{note:"Requires experimental re-run with scrambled data",fieldsToScramble:t.fieldsToScramble,numTrials:t.numTrials},timestamp:Date.now()}:this.emptyResult("field_scramble_test",e,"Session not found")}async verifyAnonymization(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyResult("anonymization_verification",e,"Session not found");const n=t.events.filter(u=>u.type==="perception");if(n.length<20)return this.emptyResult("anonymization_verification",e,"Insufficient perceptions");const i=[],s=[];for(const u of n){const d=u.privateData.fullVector,f=u.privateData.groundTruthLabel;d&&f&&(i.push(d),s.push(f))}if(i.length<20)return this.emptyResult("anonymization_verification",e,"Insufficient labeled data");const o=this.computeMutualInformation(i,s),a=Math.max(...o),c=o.reduce((u,d)=>u+d,0)/o.length,l=.01,h=a>l;return{testId:`leak_${Ye().slice(0,8)}`,name:"anonymization_verification",sessionId:e,nullHypothesis:"Anonymous vectors contain no information about ground truth labels",alternativeHypothesis:"Anonymous vectors leak ground truth label information",statistic:a,pValue:h?.01:.5,significant:h,alpha:.05,sampleSize:i.length,metadata:{maxMutualInfo:a,avgMutualInfo:c,dimensionCount:i[0].length,uniqueLabels:new Set(s).size,threshold:l},timestamp:Date.now()}}computeMutualInformation(e,t){const n=e[0].length,i=[...new Set(t)],s=new Map(i.map((a,c)=>[a,c])),o=[];for(let a=0;a<n;a++){const c=e.map(b=>b[a]),l=Math.min(...c),h=Math.max(...c),u=10,d=(h-l)/u||1,f=new Array(u).fill(0).map(()=>new Array(i.length).fill(0)),g=new Array(u).fill(0),v=new Array(i.length).fill(0);for(let b=0;b<e.length;b++){const M=Math.min(u-1,Math.floor((c[b]-l)/d)),T=s.get(t[b]);f[M][T]++,g[M]++,v[T]++}const p=e.length;let m=0;for(let b=0;b<u;b++)for(let M=0;M<i.length;M++){const T=f[b][M]/p;if(T>0){const R=g[b]/p,E=v[M]/p;m+=T*Math.log2(T/(R*E))}}o.push(m)}return o}async runChannelAblationTest(e,t){return this.traceRecorder.getSession(e)?t.map(i=>({testId:`leak_${Ye().slice(0,8)}`,name:"channel_ablation_test",sessionId:e,nullHypothesis:`Removing channel ${i} does not affect discrimination performance`,alternativeHypothesis:`Channel ${i} carries label information`,statistic:0,pValue:1,significant:!1,alpha:.05,sampleSize:0,metadata:{channelName:i,note:"Requires experimental re-run"},timestamp:Date.now()})):[this.emptyResult("channel_ablation",e,"Session not found")]}shuffle(e){for(let t=e.length-1;t>0;t--){const n=Math.floor(Math.random()*(t+1));[e[t],e[n]]=[e[n],e[t]]}return e}emptyResult(e,t,n){return{testId:`leak_${Ye().slice(0,8)}`,name:e,sessionId:t,nullHypothesis:"",alternativeHypothesis:"",statistic:0,pValue:1,significant:!1,alpha:.05,sampleSize:0,metadata:{note:n},timestamp:Date.now()}}async runFullLeakageSuite(e){const t=[];return t.push(await this.runLabelPermutationTest(e)),t.push(await this.verifyAnonymization(e)),t.push(await this.runFieldScrambleTest(e)),t}}function rh(r,e){return new sh(r,e)}class oh{constructor(e,t,n){C(this,"traceRecorder");C(this,"metricsComputer");C(this,"leakageDetector");this.traceRecorder=e,this.metricsComputer=t,this.leakageDetector=n}async generateSessionReport(e){const t=this.traceRecorder.getSession(e);if(!t)throw new Error(`Session not found: ${e}`);const n=(t.endTime||Date.now())-t.startTime,i=this.metricsComputer.computeAllMetrics(e),s=await this.leakageDetector.runFullLeakageSuite(e),o=t.events.slice(0,50).map(a=>`[${new Date(a.timestamp).toISOString()}] ${a.type}: ${JSON.stringify(a.publicData).slice(0,100)}`);return{reportId:`rpt_${Date.now()}`,sessionId:e,readerId:t.readerId,generatedAt:Date.now(),duration:n,summary:{totalEvents:t.events.length,perceptions:t.summary.perceptionCount,actions:t.summary.actionCount,discriminationTrials:t.summary.discriminationTrials,speechTurns:t.summary.speechTurns,errors:t.summary.errors},metrics:i,leakageTests:s,timeline:o}}async generateExperimentReport(e,t,n){const i=this.metricsComputer.computeExperimentMetrics(e,t),s=[];for(const l of t){const h=await this.leakageDetector.runFullLeakageSuite(l);s.push(...h)}const o=this.buildExperimentSections(i,s),a=this.drawConclusions(i,s),c=this.generateRecommendations(i,s);return{reportId:`rpt_${Date.now()}`,experimentId:e,title:n,generatedAt:Date.now(),sessions:t,sections:o,metrics:i.metrics,leakageTests:s,conclusions:a,recommendations:c}}buildExperimentSections(e,t){const n=[];n.push({title:"Experiment Overview",level:1,content:`Experiment ${e.experimentId} across ${e.sessionIds.length} sessions. 
      Computed ${e.metrics.length} aggregated metrics at ${new Date(e.computedAt).toISOString()}.`});const i=this.groupMetricsByCategory(e.metrics);for(const[s,o]of Object.entries(i))n.push({title:s,level:2,content:o.map(a=>`- **${a.name}**: ${a.value.toFixed(4)} (n=${a.sampleSize})${a.confidenceInterval?` [CI: ${a.confidenceInterval[0].toFixed(3)}-${a.confidenceInterval[1].toFixed(3)}]`:""}`).join(`
`)});return n.push({title:"Leakage Detection",level:1,content:t.map(s=>`- **${s.name}**: ${s.significant?"⚠️ SIGNIFICANT LEAKAGE":"✓ No leakage detected"} (p=${s.pValue.toFixed(4)}, stat=${s.statistic.toFixed(4)})`).join(`
`)}),n}groupMetricsByCategory(e){const t={};for(const n of e){const i=n.name.split("_")[0];t[i]||(t[i]=[]),t[i].push(n)}return t}drawConclusions(e,t){const n=[],i=t.filter(c=>c.significant);i.length>0?n.push(`⚠️ CRITICAL: ${i.length} significant leakage(s) detected. Results may be invalid.`):n.push("✓ No significant observer leakage detected.");const s=e.metrics.find(c=>c.name==="discrimination_accuracy");s&&(s.value>.7?n.push(`✓ Strong discrimination accuracy: ${s.value.toFixed(3)}`):s.value>.55?n.push(`~ Moderate discrimination accuracy: ${s.value.toFixed(3)} (above chance)`):n.push(`✗ Weak discrimination accuracy: ${s.value.toFixed(3)} (near chance)`));const o=e.metrics.find(c=>c.name==="navigation_success_rate");o&&n.push(`Navigation success rate: ${o.value.toFixed(3)}`);const a=e.metrics.find(c=>c.name==="prediction_error_reduction");return a&&a.value>.1&&n.push(`✓ Prediction error reduced by ${(a.value*100).toFixed(1)}% over session`),n}generateRecommendations(e,t){const n=[];t.filter(c=>c.significant).length>0&&n.push("URGENT: Fix leakage before drawing conclusions. Check anonymization and channel separation.");const s=e.metrics.find(c=>c.name==="discrimination_accuracy");s&&s.value<.6&&n.push("Discrimination near chance. Consider: more training, better sensors, or different task.");const o=e.metrics.find(c=>c.name==="perception_stability");o&&o.value<.8&&n.push("Low perception stability. Check sensor reproducibility and anonymization consistency.");const a=e.metrics.find(c=>c.name==="navigation_success_rate");return a&&a.value<.8&&n.push("Navigation success rate low. Verify Hand/Resolver logic and TextWorld connectivity."),n.length===0&&n.push("All core metrics healthy. Consider advancing to next experimental phase."),n}formatSessionReport(e){return`# Session Report: ${e.sessionId}

**Reader**: ${e.readerId}  
**Generated**: ${new Date(e.generatedAt).toISOString()}  
**Duration**: ${(e.duration/1e3).toFixed(1)}s

## Summary
- Total Events: ${e.summary.totalEvents}
- Perceptions: ${e.summary.perceptions}
- Actions: ${e.summary.actions}
- Discrimination Trials: ${e.summary.discriminationTrials}
- Speech Turns: ${e.summary.speechTurns}
- Errors: ${e.summary.errors}

## Metrics
${e.metrics.map(t=>`- **${t.name}**: ${t.value.toFixed(4)} (n=${t.sampleSize})`).join(`
`)}

## Leakage Tests
${e.leakageTests.map(t=>`- **${t.name}**: ${t.significant?"⚠️ LEAK":"✓ OK"} (p=${t.pValue.toFixed(4)})`).join(`
`)}

## Timeline (first 50 events)
${e.timeline.join(`
`)}
`}formatExperimentReport(e){return`# Experiment Report: ${e.title}

**Experiment ID**: ${e.experimentId}  
**Generated**: ${new Date(e.generatedAt).toISOString()}  
**Sessions**: ${e.sessions.length}

## Sections
${e.sections.map(t=>`${"#".repeat(t.level)} ${t.title}

${t.content}`).join(`

`)}

## Conclusions
${e.conclusions.map(t=>`- ${t}`).join(`
`)}

## Recommendations
${e.recommendations.map(t=>`- ${t}`).join(`
`)}

## Metrics Summary
${e.metrics.map(t=>`- **${t.name}**: ${t.value.toFixed(4)} (n=${t.sampleSize})`).join(`
`)}

## Leakage Tests
${e.leakageTests.map(t=>`- **${t.name}**: ${t.significant?"⚠️ LEAK":"✓ OK"} (p=${t.pValue.toFixed(4)})`).join(`
`)}
`}}function ah(r,e,t){return new oh(r,e,t)}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Mo="165",$n={ROTATE:0,DOLLY:1,PAN:2},jn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ch=0,Vo=1,lh=2,Cc=1,hh=2,sn=3,an=0,Ct=1,rn=2,yn=0,Bn=1,zs=2,Ho=3,Go=4,uh=5,On=100,dh=101,fh=102,ph=103,mh=104,gh=200,vh=201,_h=202,xh=203,Kr=204,Zr=205,yh=206,Mh=207,Sh=208,bh=209,Eh=210,wh=211,Th=212,Ah=213,Ch=214,Rh=0,Ph=1,Ih=2,ks=3,Lh=4,Dh=5,Nh=6,Uh=7,Rc=0,Oh=1,Fh=2,Mn=0,zh=1,kh=2,Bh=3,Vh=4,Hh=5,Gh=6,Wh=7,Pc=300,vi=301,_i=302,Jr=303,Qr=304,Ks=306,eo=1e3,zn=1001,to=1002,kt=1003,Xh=1004,Zi=1005,Gt=1006,ar=1007,kn=1008,Sn=1009,$h=1010,jh=1011,Bs=1012,Ic=1013,xi=1014,xn=1015,Zs=1016,Lc=1017,Dc=1018,yi=1020,qh=35902,Yh=1021,Kh=1022,qt=1023,Zh=1024,Jh=1025,mi=1026,Mi=1027,Qh=1028,Nc=1029,eu=1030,Uc=1031,Oc=1033,cr=33776,lr=33777,hr=33778,ur=33779,Wo=35840,Xo=35841,$o=35842,jo=35843,qo=36196,Yo=37492,Ko=37496,Zo=37808,Jo=37809,Qo=37810,ea=37811,ta=37812,na=37813,ia=37814,sa=37815,ra=37816,oa=37817,aa=37818,ca=37819,la=37820,ha=37821,dr=36492,ua=36494,da=36495,tu=36283,fa=36284,pa=36285,ma=36286,nu=3200,iu=3201,Fc=0,su=1,_n="",$t="srgb",En="srgb-linear",So="display-p3",Js="display-p3-linear",Vs="linear",et="srgb",Hs="rec709",Gs="p3",qn=7680,ga=519,ru=512,ou=513,au=514,zc=515,cu=516,lu=517,hu=518,uu=519,va=35044,_a="300 es",on=2e3,Ws=2001;class Gn{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const i=this._listeners[e];if(i!==void 0){const s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let s=0,o=i.length;s<o;s++)i[s].call(this,e);e.target=null}}}const St=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ki=Math.PI/180,no=180/Math.PI;function Gi(){const r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(St[r&255]+St[r>>8&255]+St[r>>16&255]+St[r>>24&255]+"-"+St[e&255]+St[e>>8&255]+"-"+St[e>>16&15|64]+St[e>>24&255]+"-"+St[t&63|128]+St[t>>8&255]+"-"+St[t>>16&255]+St[t>>24&255]+St[n&255]+St[n>>8&255]+St[n>>16&255]+St[n>>24&255]).toLowerCase()}function xt(r,e,t){return Math.max(e,Math.min(t,r))}function du(r,e){return(r%e+e)%e}function fr(r,e,t){return(1-t)*r+t*e}function wi(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function Rt(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}const fu={DEG2RAD:ki};class Me{constructor(e=0,t=0){Me.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(xt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*n-o*i+e.x,this.y=s*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ue{constructor(e,t,n,i,s,o,a,c,l){Ue.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,o,a,c,l)}set(e,t,n,i,s,o,a,c,l){const h=this.elements;return h[0]=e,h[1]=i,h[2]=a,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],v=i[0],p=i[3],m=i[6],b=i[1],M=i[4],T=i[7],R=i[2],E=i[5],A=i[8];return s[0]=o*v+a*b+c*R,s[3]=o*p+a*M+c*E,s[6]=o*m+a*T+c*A,s[1]=l*v+h*b+u*R,s[4]=l*p+h*M+u*E,s[7]=l*m+h*T+u*A,s[2]=d*v+f*b+g*R,s[5]=d*p+f*M+g*E,s[8]=d*m+f*T+g*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*s*h+n*a*c+i*s*l-i*o*c}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,d=a*c-h*s,f=l*s-o*c,g=t*u+n*d+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=u*v,e[1]=(i*l-h*n)*v,e[2]=(a*n-i*o)*v,e[3]=d*v,e[4]=(h*t-i*c)*v,e[5]=(i*s-a*t)*v,e[6]=f*v,e[7]=(n*c-l*t)*v,e[8]=(o*t-n*s)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,o,a){const c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-i*l,i*c,-i*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(pr.makeScale(e,t)),this}rotate(e){return this.premultiply(pr.makeRotation(-e)),this}translate(e,t){return this.premultiply(pr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const pr=new Ue;function kc(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function Xs(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function pu(){const r=Xs("canvas");return r.style.display="block",r}const xa={};function Bc(r){r in xa||(xa[r]=!0,console.warn(r))}function mu(r,e,t){return new Promise(function(n,i){function s(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}const ya=new Ue().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Ma=new Ue().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Ji={[En]:{transfer:Vs,primaries:Hs,toReference:r=>r,fromReference:r=>r},[$t]:{transfer:et,primaries:Hs,toReference:r=>r.convertSRGBToLinear(),fromReference:r=>r.convertLinearToSRGB()},[Js]:{transfer:Vs,primaries:Gs,toReference:r=>r.applyMatrix3(Ma),fromReference:r=>r.applyMatrix3(ya)},[So]:{transfer:et,primaries:Gs,toReference:r=>r.convertSRGBToLinear().applyMatrix3(Ma),fromReference:r=>r.applyMatrix3(ya).convertLinearToSRGB()}},gu=new Set([En,Js]),qe={enabled:!0,_workingColorSpace:En,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(r){if(!gu.has(r))throw new Error(`Unsupported working color space, "${r}".`);this._workingColorSpace=r},convert:function(r,e,t){if(this.enabled===!1||e===t||!e||!t)return r;const n=Ji[e].toReference,i=Ji[t].fromReference;return i(n(r))},fromWorkingColorSpace:function(r,e){return this.convert(r,this._workingColorSpace,e)},toWorkingColorSpace:function(r,e){return this.convert(r,e,this._workingColorSpace)},getPrimaries:function(r){return Ji[r].primaries},getTransfer:function(r){return r===_n?Vs:Ji[r].transfer}};function gi(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function mr(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}let Yn;class vu{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Yn===void 0&&(Yn=Xs("canvas")),Yn.width=e.width,Yn.height=e.height;const n=Yn.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Yn}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Xs("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let o=0;o<s.length;o++)s[o]=gi(s[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(gi(t[n]/255)*255):t[n]=gi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let _u=0;class Vc{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:_u++}),this.uuid=Gi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?s.push(gr(i[o].image)):s.push(gr(i[o]))}else s=gr(i);n.url=s}return t||(e.images[this.uuid]=n),n}}function gr(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?vu.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let xu=0;class Pt extends Gn{constructor(e=Pt.DEFAULT_IMAGE,t=Pt.DEFAULT_MAPPING,n=zn,i=zn,s=Gt,o=kn,a=qt,c=Sn,l=Pt.DEFAULT_ANISOTROPY,h=_n){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=Gi(),this.name="",this.source=new Vc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Me(0,0),this.repeat=new Me(1,1),this.center=new Me(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ue,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Pc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case eo:e.x=e.x-Math.floor(e.x);break;case zn:e.x=e.x<0?0:1;break;case to:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case eo:e.y=e.y-Math.floor(e.y);break;case zn:e.y=e.y<0?0:1;break;case to:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Pt.DEFAULT_IMAGE=null;Pt.DEFAULT_MAPPING=Pc;Pt.DEFAULT_ANISOTROPY=1;class nt{constructor(e=0,t=0,n=0,i=1){nt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*s,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*s,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*s,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s;const c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],g=c[9],v=c[2],p=c[6],m=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-v)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+v)<.1&&Math.abs(g+p)<.1&&Math.abs(l+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const M=(l+1)/2,T=(f+1)/2,R=(m+1)/2,E=(h+d)/4,A=(u+v)/4,P=(g+p)/4;return M>T&&M>R?M<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(M),i=E/n,s=A/n):T>R?T<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(T),n=E/i,s=P/i):R<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(R),n=A/s,i=P/s),this.set(n,i,s,t),this}let b=Math.sqrt((p-g)*(p-g)+(u-v)*(u-v)+(d-h)*(d-h));return Math.abs(b)<.001&&(b=1),this.x=(p-g)/b,this.y=(u-v)/b,this.z=(d-h)/b,this.w=Math.acos((l+f+m-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class yu extends Gn{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new nt(0,0,e,t),this.scissorTest=!1,this.viewport=new nt(0,0,e,t);const i={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Gt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const s=new Pt(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);s.flipY=!1,s.generateMipmaps=n.generateMipmaps,s.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,s=this.textures.length;i<s;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Vc(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Vn extends yu{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Hc extends Pt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=kt,this.minFilter=kt,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Mu extends Pt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=kt,this.minFilter=kt,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Hn{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,o,a){let c=n[i+0],l=n[i+1],h=n[i+2],u=n[i+3];const d=s[o+0],f=s[o+1],g=s[o+2],v=s[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=v;return}if(u!==v||c!==d||l!==f||h!==g){let p=1-a;const m=c*d+l*f+h*g+u*v,b=m>=0?1:-1,M=1-m*m;if(M>Number.EPSILON){const R=Math.sqrt(M),E=Math.atan2(R,m*b);p=Math.sin(p*E)/R,a=Math.sin(a*E)/R}const T=a*b;if(c=c*p+d*T,l=l*p+f*T,h=h*p+g*T,u=u*p+v*T,p===1-a){const R=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=R,l*=R,h*=R,u*=R}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,s,o){const a=n[i],c=n[i+1],l=n[i+2],h=n[i+3],u=s[o],d=s[o+1],f=s[o+2],g=s[o+3];return e[t]=a*g+h*u+c*f-l*d,e[t+1]=c*g+h*d+l*u-a*f,e[t+2]=l*g+h*f+a*d-c*u,e[t+3]=h*g-a*u-c*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,s=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(i/2),u=a(s/2),d=c(n/2),f=c(i/2),g=c(s/2);switch(o){case"XYZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"YZX":this._x=d*h*u+l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u-d*f*g;break;case"XZY":this._x=d*h*u-l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],s=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(s-l)*f,this._z=(o-i)*f}else if(n>a&&n>u){const f=2*Math.sqrt(1+n-a-u);this._w=(h-c)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(s+l)/f}else if(a>u){const f=2*Math.sqrt(1+a-n-u);this._w=(s-l)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+u-n-a);this._w=(o-i)/f,this._x=(s+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(xt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,s=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+i*l-s*c,this._y=i*h+o*c+s*a-n*l,this._z=s*h+o*l+n*c-i*a,this._w=o*h-n*a-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,s=this._z,o=this._w;let a=o*e._w+n*e._x+i*e._y+s*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=i,this._z=s,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*i+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-t)*h)/l,d=Math.sin(t*h)/l;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(e=0,t=0,n=0){D.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Sa.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Sa.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=e.elements,o=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*o,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*o,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*o,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,s=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*i-a*n),h=2*(a*t-s*i),u=2*(s*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-s*u,this.z=i+c*u+s*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,s=e.z,o=t.x,a=t.y,c=t.z;return this.x=i*c-s*a,this.y=s*o-n*c,this.z=n*a-i*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return vr.copy(this).projectOnVector(e),this.sub(vr)}reflect(e){return this.sub(vr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(xt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const vr=new D,Sa=new Hn;class Wi{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Bt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Bt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Bt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Bt):Bt.fromBufferAttribute(s,o),Bt.applyMatrix4(e.matrixWorld),this.expandByPoint(Bt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Qi.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Qi.copy(n.boundingBox)),Qi.applyMatrix4(e.matrixWorld),this.union(Qi)}const i=e.children;for(let s=0,o=i.length;s<o;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,Bt),Bt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ti),es.subVectors(this.max,Ti),Kn.subVectors(e.a,Ti),Zn.subVectors(e.b,Ti),Jn.subVectors(e.c,Ti),hn.subVectors(Zn,Kn),un.subVectors(Jn,Zn),Cn.subVectors(Kn,Jn);let t=[0,-hn.z,hn.y,0,-un.z,un.y,0,-Cn.z,Cn.y,hn.z,0,-hn.x,un.z,0,-un.x,Cn.z,0,-Cn.x,-hn.y,hn.x,0,-un.y,un.x,0,-Cn.y,Cn.x,0];return!_r(t,Kn,Zn,Jn,es)||(t=[1,0,0,0,1,0,0,0,1],!_r(t,Kn,Zn,Jn,es))?!1:(ts.crossVectors(hn,un),t=[ts.x,ts.y,ts.z],_r(t,Kn,Zn,Jn,es))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Bt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Bt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Jt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Jt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Jt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Jt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Jt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Jt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Jt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Jt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Jt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Jt=[new D,new D,new D,new D,new D,new D,new D,new D],Bt=new D,Qi=new Wi,Kn=new D,Zn=new D,Jn=new D,hn=new D,un=new D,Cn=new D,Ti=new D,es=new D,ts=new D,Rn=new D;function _r(r,e,t,n,i){for(let s=0,o=r.length-3;s<=o;s+=3){Rn.fromArray(r,s);const a=i.x*Math.abs(Rn.x)+i.y*Math.abs(Rn.y)+i.z*Math.abs(Rn.z),c=e.dot(Rn),l=t.dot(Rn),h=n.dot(Rn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const Su=new Wi,Ai=new D,xr=new D;class Xi{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Su.setFromPoints(e).getCenter(n);let i=0;for(let s=0,o=e.length;s<o;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ai.subVectors(e,this.center);const t=Ai.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Ai,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(xr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ai.copy(e.center).add(xr)),this.expandByPoint(Ai.copy(e.center).sub(xr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Qt=new D,yr=new D,ns=new D,dn=new D,Mr=new D,is=new D,Sr=new D;class $i{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Qt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Qt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Qt.copy(this.origin).addScaledVector(this.direction,t),Qt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){yr.copy(e).add(t).multiplyScalar(.5),ns.copy(t).sub(e).normalize(),dn.copy(this.origin).sub(yr);const s=e.distanceTo(t)*.5,o=-this.direction.dot(ns),a=dn.dot(this.direction),c=-dn.dot(ns),l=dn.lengthSq(),h=Math.abs(1-o*o);let u,d,f,g;if(h>0)if(u=o*c-a,d=o*a-c,g=s*h,u>=0)if(d>=-g)if(d<=g){const v=1/h;u*=v,d*=v,f=u*(u+o*d+2*a)+d*(o*u+d+2*c)+l}else d=s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;else d=-s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;else d<=-g?(u=Math.max(0,-(-o*s+a)),d=u>0?-s:Math.min(Math.max(-s,-c),s),f=-u*u+d*(d+2*c)+l):d<=g?(u=0,d=Math.min(Math.max(-s,-c),s),f=d*(d+2*c)+l):(u=Math.max(0,-(o*s+a)),d=u>0?s:Math.min(Math.max(-s,-c),s),f=-u*u+d*(d+2*c)+l);else d=o>0?-s:s,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(yr).addScaledVector(ns,d),f}intersectSphere(e,t){Qt.subVectors(e.center,this.origin);const n=Qt.dot(this.direction),i=Qt.dot(Qt)-n*n,s=e.radius*e.radius;if(i>s)return null;const o=Math.sqrt(s-i),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,i=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,i=(e.min.x-d.x)*l),h>=0?(s=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||s>i||((s>n||isNaN(n))&&(n=s),(o<i||isNaN(i))&&(i=o),u>=0?(a=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||a>i)||((a>n||n!==n)&&(n=a),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Qt)!==null}intersectTriangle(e,t,n,i,s){Mr.subVectors(t,e),is.subVectors(n,e),Sr.crossVectors(Mr,is);let o=this.direction.dot(Sr),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;dn.subVectors(this.origin,e);const c=a*this.direction.dot(is.crossVectors(dn,is));if(c<0)return null;const l=a*this.direction.dot(Mr.cross(dn));if(l<0||c+l>o)return null;const h=-a*dn.dot(Sr);return h<0?null:this.at(h/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Qe{constructor(e,t,n,i,s,o,a,c,l,h,u,d,f,g,v,p){Qe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,o,a,c,l,h,u,d,f,g,v,p)}set(e,t,n,i,s,o,a,c,l,h,u,d,f,g,v,p){const m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=i,m[1]=s,m[5]=o,m[9]=a,m[13]=c,m[2]=l,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=g,m[11]=v,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/Qn.setFromMatrixColumn(e,0).length(),s=1/Qn.setFromMatrixColumn(e,1).length(),o=1/Qn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,s=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){const d=o*h,f=o*u,g=a*h,v=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+g*l,t[5]=d-v*l,t[9]=-a*c,t[2]=v-d*l,t[6]=g+f*l,t[10]=o*c}else if(e.order==="YXZ"){const d=c*h,f=c*u,g=l*h,v=l*u;t[0]=d+v*a,t[4]=g*a-f,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-g,t[6]=v+d*a,t[10]=o*c}else if(e.order==="ZXY"){const d=c*h,f=c*u,g=l*h,v=l*u;t[0]=d-v*a,t[4]=-o*u,t[8]=g+f*a,t[1]=f+g*a,t[5]=o*h,t[9]=v-d*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){const d=o*h,f=o*u,g=a*h,v=a*u;t[0]=c*h,t[4]=g*l-f,t[8]=d*l+v,t[1]=c*u,t[5]=v*l+d,t[9]=f*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){const d=o*c,f=o*l,g=a*c,v=a*l;t[0]=c*h,t[4]=v-d*u,t[8]=g*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=f*u+g,t[10]=d-v*u}else if(e.order==="XZY"){const d=o*c,f=o*l,g=a*c,v=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+v,t[5]=o*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=a*h,t[10]=v*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(bu,e,Eu)}lookAt(e,t,n){const i=this.elements;return Nt.subVectors(e,t),Nt.lengthSq()===0&&(Nt.z=1),Nt.normalize(),fn.crossVectors(n,Nt),fn.lengthSq()===0&&(Math.abs(n.z)===1?Nt.x+=1e-4:Nt.z+=1e-4,Nt.normalize(),fn.crossVectors(n,Nt)),fn.normalize(),ss.crossVectors(Nt,fn),i[0]=fn.x,i[4]=ss.x,i[8]=Nt.x,i[1]=fn.y,i[5]=ss.y,i[9]=Nt.y,i[2]=fn.z,i[6]=ss.z,i[10]=Nt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],v=n[6],p=n[10],m=n[14],b=n[3],M=n[7],T=n[11],R=n[15],E=i[0],A=i[4],P=i[8],x=i[12],y=i[1],L=i[5],G=i[9],H=i[13],K=i[2],Y=i[6],j=i[10],$=i[14],X=i[3],le=i[7],ue=i[11],pe=i[15];return s[0]=o*E+a*y+c*K+l*X,s[4]=o*A+a*L+c*Y+l*le,s[8]=o*P+a*G+c*j+l*ue,s[12]=o*x+a*H+c*$+l*pe,s[1]=h*E+u*y+d*K+f*X,s[5]=h*A+u*L+d*Y+f*le,s[9]=h*P+u*G+d*j+f*ue,s[13]=h*x+u*H+d*$+f*pe,s[2]=g*E+v*y+p*K+m*X,s[6]=g*A+v*L+p*Y+m*le,s[10]=g*P+v*G+p*j+m*ue,s[14]=g*x+v*H+p*$+m*pe,s[3]=b*E+M*y+T*K+R*X,s[7]=b*A+M*L+T*Y+R*le,s[11]=b*P+M*G+T*j+R*ue,s[15]=b*x+M*H+T*$+R*pe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],v=e[7],p=e[11],m=e[15];return g*(+s*c*u-i*l*u-s*a*d+n*l*d+i*a*f-n*c*f)+v*(+t*c*f-t*l*d+s*o*d-i*o*f+i*l*h-s*c*h)+p*(+t*l*u-t*a*f-s*o*u+n*o*f+s*a*h-n*l*h)+m*(-i*a*h-t*c*u+t*a*d+i*o*u-n*o*d+n*c*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],v=e[13],p=e[14],m=e[15],b=u*p*l-v*d*l+v*c*f-a*p*f-u*c*m+a*d*m,M=g*d*l-h*p*l-g*c*f+o*p*f+h*c*m-o*d*m,T=h*v*l-g*u*l+g*a*f-o*v*f-h*a*m+o*u*m,R=g*u*c-h*v*c-g*a*d+o*v*d+h*a*p-o*u*p,E=t*b+n*M+i*T+s*R;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/E;return e[0]=b*A,e[1]=(v*d*s-u*p*s-v*i*f+n*p*f+u*i*m-n*d*m)*A,e[2]=(a*p*s-v*c*s+v*i*l-n*p*l-a*i*m+n*c*m)*A,e[3]=(u*c*s-a*d*s-u*i*l+n*d*l+a*i*f-n*c*f)*A,e[4]=M*A,e[5]=(h*p*s-g*d*s+g*i*f-t*p*f-h*i*m+t*d*m)*A,e[6]=(g*c*s-o*p*s-g*i*l+t*p*l+o*i*m-t*c*m)*A,e[7]=(o*d*s-h*c*s+h*i*l-t*d*l-o*i*f+t*c*f)*A,e[8]=T*A,e[9]=(g*u*s-h*v*s-g*n*f+t*v*f+h*n*m-t*u*m)*A,e[10]=(o*v*s-g*a*s+g*n*l-t*v*l-o*n*m+t*a*m)*A,e[11]=(h*a*s-o*u*s-h*n*l+t*u*l+o*n*f-t*a*f)*A,e[12]=R*A,e[13]=(h*v*i-g*u*i+g*n*d-t*v*d-h*n*p+t*u*p)*A,e[14]=(g*a*i-o*v*i-g*n*c+t*v*c+o*n*p-t*a*p)*A,e[15]=(o*u*i-h*a*i+h*n*c-t*u*c-o*n*d+t*a*d)*A,this}scale(e){const t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),s=1-n,o=e.x,a=e.y,c=e.z,l=s*o,h=s*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,h*a+n,h*c-i*o,0,l*c-i*a,h*c+i*o,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,o){return this.set(1,n,s,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,s=t._x,o=t._y,a=t._z,c=t._w,l=s+s,h=o+o,u=a+a,d=s*l,f=s*h,g=s*u,v=o*h,p=o*u,m=a*u,b=c*l,M=c*h,T=c*u,R=n.x,E=n.y,A=n.z;return i[0]=(1-(v+m))*R,i[1]=(f+T)*R,i[2]=(g-M)*R,i[3]=0,i[4]=(f-T)*E,i[5]=(1-(d+m))*E,i[6]=(p+b)*E,i[7]=0,i[8]=(g+M)*A,i[9]=(p-b)*A,i[10]=(1-(d+v))*A,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let s=Qn.set(i[0],i[1],i[2]).length();const o=Qn.set(i[4],i[5],i[6]).length(),a=Qn.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],Vt.copy(this);const l=1/s,h=1/o,u=1/a;return Vt.elements[0]*=l,Vt.elements[1]*=l,Vt.elements[2]*=l,Vt.elements[4]*=h,Vt.elements[5]*=h,Vt.elements[6]*=h,Vt.elements[8]*=u,Vt.elements[9]*=u,Vt.elements[10]*=u,t.setFromRotationMatrix(Vt),n.x=s,n.y=o,n.z=a,this}makePerspective(e,t,n,i,s,o,a=on){const c=this.elements,l=2*s/(t-e),h=2*s/(n-i),u=(t+e)/(t-e),d=(n+i)/(n-i);let f,g;if(a===on)f=-(o+s)/(o-s),g=-2*o*s/(o-s);else if(a===Ws)f=-o/(o-s),g=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,o,a=on){const c=this.elements,l=1/(t-e),h=1/(n-i),u=1/(o-s),d=(t+e)*l,f=(n+i)*h;let g,v;if(a===on)g=(o+s)*u,v=-2*u;else if(a===Ws)g=s*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-d,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=v,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Qn=new D,Vt=new Qe,bu=new D(0,0,0),Eu=new D(1,1,1),fn=new D,ss=new D,Nt=new D,ba=new Qe,Ea=new Hn;class Kt{constructor(e=0,t=0,n=0,i=Kt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,s=i[0],o=i[4],a=i[8],c=i[1],l=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(xt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-xt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(xt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-xt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(xt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-xt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ba.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ba,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ea.setFromEuler(this),this.setFromQuaternion(Ea,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Kt.DEFAULT_ORDER="XYZ";class bo{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let wu=0;const wa=new D,ei=new Hn,en=new Qe,rs=new D,Ci=new D,Tu=new D,Au=new Hn,Ta=new D(1,0,0),Aa=new D(0,1,0),Ca=new D(0,0,1),Ra={type:"added"},Cu={type:"removed"},ti={type:"childadded",child:null},br={type:"childremoved",child:null};class yt extends Gn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:wu++}),this.uuid=Gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=yt.DEFAULT_UP.clone();const e=new D,t=new Kt,n=new Hn,i=new D(1,1,1);function s(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Qe},normalMatrix:{value:new Ue}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=yt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=yt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ei.setFromAxisAngle(e,t),this.quaternion.multiply(ei),this}rotateOnWorldAxis(e,t){return ei.setFromAxisAngle(e,t),this.quaternion.premultiply(ei),this}rotateX(e){return this.rotateOnAxis(Ta,e)}rotateY(e){return this.rotateOnAxis(Aa,e)}rotateZ(e){return this.rotateOnAxis(Ca,e)}translateOnAxis(e,t){return wa.copy(e).applyQuaternion(this.quaternion),this.position.add(wa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ta,e)}translateY(e){return this.translateOnAxis(Aa,e)}translateZ(e){return this.translateOnAxis(Ca,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(en.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?rs.copy(e):rs.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Ci.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?en.lookAt(Ci,rs,this.up):en.lookAt(rs,Ci,this.up),this.quaternion.setFromRotationMatrix(en),i&&(en.extractRotation(i.matrixWorld),ei.setFromRotationMatrix(en),this.quaternion.premultiply(ei.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ra),ti.child=e,this.dispatchEvent(ti),ti.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Cu),br.child=e,this.dispatchEvent(br),br.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),en.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),en.multiply(e.parent.matrixWorld)),e.applyMatrix4(en),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ra),ti.child=e,this.dispatchEvent(ti),ti.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let s=0,o=i.length;s<o;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ci,e,Tu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ci,Au,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++){const s=t[n];(s.matrixWorldAutoUpdate===!0||e===!0)&&s.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const i=this.children;for(let s=0,o=i.length;s<o;s++){const a=i[s];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxGeometryCount=this._maxGeometryCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function s(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];s(e.shapes,u)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(s(e.materials,this.material[c]));i.material=a}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];i.animations.push(s(e.animations,c))}}if(t){const a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}yt.DEFAULT_UP=new D(0,1,0);yt.DEFAULT_MATRIX_AUTO_UPDATE=!0;yt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Ht=new D,tn=new D,Er=new D,nn=new D,ni=new D,ii=new D,Pa=new D,wr=new D,Tr=new D,Ar=new D;class Wt{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Ht.subVectors(e,t),i.cross(Ht);const s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){Ht.subVectors(i,t),tn.subVectors(n,t),Er.subVectors(e,t);const o=Ht.dot(Ht),a=Ht.dot(tn),c=Ht.dot(Er),l=tn.dot(tn),h=tn.dot(Er),u=o*l-a*a;if(u===0)return s.set(0,0,0),null;const d=1/u,f=(l*c-a*h)*d,g=(o*h-a*c)*d;return s.set(1-f-g,g,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,nn)===null?!1:nn.x>=0&&nn.y>=0&&nn.x+nn.y<=1}static getInterpolation(e,t,n,i,s,o,a,c){return this.getBarycoord(e,t,n,i,nn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,nn.x),c.addScaledVector(o,nn.y),c.addScaledVector(a,nn.z),c)}static isFrontFacing(e,t,n,i){return Ht.subVectors(n,t),tn.subVectors(e,t),Ht.cross(tn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ht.subVectors(this.c,this.b),tn.subVectors(this.a,this.b),Ht.cross(tn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Wt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Wt.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return Wt.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return Wt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Wt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,s=this.c;let o,a;ni.subVectors(i,n),ii.subVectors(s,n),wr.subVectors(e,n);const c=ni.dot(wr),l=ii.dot(wr);if(c<=0&&l<=0)return t.copy(n);Tr.subVectors(e,i);const h=ni.dot(Tr),u=ii.dot(Tr);if(h>=0&&u<=h)return t.copy(i);const d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(ni,o);Ar.subVectors(e,s);const f=ni.dot(Ar),g=ii.dot(Ar);if(g>=0&&f<=g)return t.copy(s);const v=f*l-c*g;if(v<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(ii,a);const p=h*g-f*u;if(p<=0&&u-h>=0&&f-g>=0)return Pa.subVectors(s,i),a=(u-h)/(u-h+(f-g)),t.copy(i).addScaledVector(Pa,a);const m=1/(p+v+d);return o=v*m,a=d*m,t.copy(n).addScaledVector(ni,o).addScaledVector(ii,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Gc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pn={h:0,s:0,l:0},os={h:0,s:0,l:0};function Cr(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}class Ee{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=$t){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,qe.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=qe.workingColorSpace){return this.r=e,this.g=t,this.b=n,qe.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=qe.workingColorSpace){if(e=du(e,1),t=xt(t,0,1),n=xt(n,0,1),t===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+t):n+t-n*t,o=2*n-s;this.r=Cr(o,s,e+1/3),this.g=Cr(o,s,e),this.b=Cr(o,s,e-1/3)}return qe.toWorkingColorSpace(this,i),this}setStyle(e,t=$t){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=i[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=$t){const n=Gc[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=gi(e.r),this.g=gi(e.g),this.b=gi(e.b),this}copyLinearToSRGB(e){return this.r=mr(e.r),this.g=mr(e.g),this.b=mr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=$t){return qe.fromWorkingColorSpace(bt.copy(this),e),Math.round(xt(bt.r*255,0,255))*65536+Math.round(xt(bt.g*255,0,255))*256+Math.round(xt(bt.b*255,0,255))}getHexString(e=$t){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=qe.workingColorSpace){qe.fromWorkingColorSpace(bt.copy(this),t);const n=bt.r,i=bt.g,s=bt.b,o=Math.max(n,i,s),a=Math.min(n,i,s);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(i-s)/u+(i<s?6:0);break;case i:c=(s-n)/u+2;break;case s:c=(n-i)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=qe.workingColorSpace){return qe.fromWorkingColorSpace(bt.copy(this),t),e.r=bt.r,e.g=bt.g,e.b=bt.b,e}getStyle(e=$t){qe.fromWorkingColorSpace(bt.copy(this),e);const t=bt.r,n=bt.g,i=bt.b;return e!==$t?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(pn),this.setHSL(pn.h+e,pn.s+t,pn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(pn),e.getHSL(os);const n=fr(pn.h,os.h,t),i=fr(pn.s,os.s,t),s=fr(pn.l,os.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const bt=new Ee;Ee.NAMES=Gc;let Ru=0;class Wn extends Gn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ru++}),this.uuid=Gi(),this.name="",this.type="Material",this.blending=Bn,this.side=an,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Kr,this.blendDst=Zr,this.blendEquation=On,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ee(0,0,0),this.blendAlpha=0,this.depthFunc=ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ga,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=qn,this.stencilZFail=qn,this.stencilZPass=qn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Bn&&(n.blending=this.blending),this.side!==an&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Kr&&(n.blendSrc=this.blendSrc),this.blendDst!==Zr&&(n.blendDst=this.blendDst),this.blendEquation!==On&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ks&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ga&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==qn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==qn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==qn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){const o=[];for(const a in s){const c=s[a];delete c.metadata,o.push(c)}return o}if(t){const s=i(e.textures),o=i(e.images);s.length>0&&(n.textures=s),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class $s extends Wn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ee(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kt,this.combine=Rc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const dt=new D,as=new Me;class Yt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=va,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=xn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return Bc("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)as.fromBufferAttribute(this,t),as.applyMatrix3(e),this.setXY(t,as.x,as.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)dt.fromBufferAttribute(this,t),dt.applyMatrix3(e),this.setXYZ(t,dt.x,dt.y,dt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)dt.fromBufferAttribute(this,t),dt.applyMatrix4(e),this.setXYZ(t,dt.x,dt.y,dt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)dt.fromBufferAttribute(this,t),dt.applyNormalMatrix(e),this.setXYZ(t,dt.x,dt.y,dt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)dt.fromBufferAttribute(this,t),dt.transformDirection(e),this.setXYZ(t,dt.x,dt.y,dt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=wi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Rt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=wi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=wi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=wi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=wi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Rt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array),i=Rt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=Rt(t,this.array),n=Rt(n,this.array),i=Rt(i,this.array),s=Rt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==va&&(e.usage=this.usage),e}}class Wc extends Yt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Xc extends Yt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Ze extends Yt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Pu=0;const zt=new Qe,Rr=new yt,si=new D,Ut=new Wi,Ri=new Wi,vt=new D;class ct extends Gn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pu++}),this.uuid=Gi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(kc(e)?Xc:Wc)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new Ue().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return zt.makeRotationFromQuaternion(e),this.applyMatrix4(zt),this}rotateX(e){return zt.makeRotationX(e),this.applyMatrix4(zt),this}rotateY(e){return zt.makeRotationY(e),this.applyMatrix4(zt),this}rotateZ(e){return zt.makeRotationZ(e),this.applyMatrix4(zt),this}translate(e,t,n){return zt.makeTranslation(e,t,n),this.applyMatrix4(zt),this}scale(e,t,n){return zt.makeScale(e,t,n),this.applyMatrix4(zt),this}lookAt(e){return Rr.lookAt(e),Rr.updateMatrix(),this.applyMatrix4(Rr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(si).negate(),this.translate(si.x,si.y,si.z),this}setFromPoints(e){const t=[];for(let n=0,i=e.length;n<i;n++){const s=e[n];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new Ze(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Wi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const s=t[n];Ut.setFromBufferAttribute(s),this.morphTargetsRelative?(vt.addVectors(this.boundingBox.min,Ut.min),this.boundingBox.expandByPoint(vt),vt.addVectors(this.boundingBox.max,Ut.max),this.boundingBox.expandByPoint(vt)):(this.boundingBox.expandByPoint(Ut.min),this.boundingBox.expandByPoint(Ut.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Xi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){const n=this.boundingSphere.center;if(Ut.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){const a=t[s];Ri.setFromBufferAttribute(a),this.morphTargetsRelative?(vt.addVectors(Ut.min,Ri.min),Ut.expandByPoint(vt),vt.addVectors(Ut.max,Ri.max),Ut.expandByPoint(vt)):(Ut.expandByPoint(Ri.min),Ut.expandByPoint(Ri.max))}Ut.getCenter(n);let i=0;for(let s=0,o=e.count;s<o;s++)vt.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(vt));if(t)for(let s=0,o=t.length;s<o;s++){const a=t[s],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)vt.fromBufferAttribute(a,l),c&&(si.fromBufferAttribute(e,l),vt.add(si)),i=Math.max(i,n.distanceToSquared(vt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Yt(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],c=[];for(let P=0;P<n.count;P++)a[P]=new D,c[P]=new D;const l=new D,h=new D,u=new D,d=new Me,f=new Me,g=new Me,v=new D,p=new D;function m(P,x,y){l.fromBufferAttribute(n,P),h.fromBufferAttribute(n,x),u.fromBufferAttribute(n,y),d.fromBufferAttribute(s,P),f.fromBufferAttribute(s,x),g.fromBufferAttribute(s,y),h.sub(l),u.sub(l),f.sub(d),g.sub(d);const L=1/(f.x*g.y-g.x*f.y);isFinite(L)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(L),p.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(L),a[P].add(v),a[x].add(v),a[y].add(v),c[P].add(p),c[x].add(p),c[y].add(p))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let P=0,x=b.length;P<x;++P){const y=b[P],L=y.start,G=y.count;for(let H=L,K=L+G;H<K;H+=3)m(e.getX(H+0),e.getX(H+1),e.getX(H+2))}const M=new D,T=new D,R=new D,E=new D;function A(P){R.fromBufferAttribute(i,P),E.copy(R);const x=a[P];M.copy(x),M.sub(R.multiplyScalar(R.dot(x))).normalize(),T.crossVectors(E,x);const L=T.dot(c[P])<0?-1:1;o.setXYZW(P,M.x,M.y,M.z,L)}for(let P=0,x=b.length;P<x;++P){const y=b[P],L=y.start,G=y.count;for(let H=L,K=L+G;H<K;H+=3)A(e.getX(H+0)),A(e.getX(H+1)),A(e.getX(H+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Yt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new D,s=new D,o=new D,a=new D,c=new D,l=new D,h=new D,u=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){const g=e.getX(d+0),v=e.getX(d+1),p=e.getX(d+2);i.fromBufferAttribute(t,g),s.fromBufferAttribute(t,v),o.fromBufferAttribute(t,p),h.subVectors(o,s),u.subVectors(i,s),h.cross(u),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,p),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)vt.fromBufferAttribute(e,t),vt.normalize(),e.setXYZ(t,vt.x,vt.y,vt.z)}toNonIndexed(){function e(a,c){const l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h);let f=0,g=0;for(let v=0,p=c.length;v<p;v++){a.isInterleavedBufferAttribute?f=c[v]*a.data.stride+a.offset:f=c[v]*h;for(let m=0;m<h;m++)d[g++]=l[f++]}return new Yt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new ct,n=this.index.array,i=this.attributes;for(const a in i){const c=i[a],l=e(c,n);t.setAttribute(a,l)}const s=this.morphAttributes;for(const a in s){const c=[],l=s[a];for(let h=0,u=l.length;h<u;h++){const d=l[h],f=e(d,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const i={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){const f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(i[c]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const i=e.attributes;for(const l in i){const h=i[l];this.setAttribute(l,h.clone(t))}const s=e.morphAttributes;for(const l in s){const h=[],u=s[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let l=0,h=o.length;l<h;l++){const u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ia=new Qe,Pn=new $i,cs=new Xi,La=new D,ri=new D,oi=new D,ai=new D,Pr=new D,ls=new D,hs=new Me,us=new Me,ds=new Me,Da=new D,Na=new D,Ua=new D,fs=new D,ps=new D;class At extends yt{constructor(e=new ct,t=new $s){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const a=this.morphTargetInfluences;if(s&&a){ls.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const h=a[c],u=s[c];h!==0&&(Pr.fromBufferAttribute(u,e),o?ls.addScaledVector(Pr,h):ls.addScaledVector(Pr.sub(t),h))}t.add(ls)}return t}raycast(e,t){const n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),cs.copy(n.boundingSphere),cs.applyMatrix4(s),Pn.copy(e.ray).recast(e.near),!(cs.containsPoint(Pn.origin)===!1&&(Pn.intersectSphere(cs,La)===null||Pn.origin.distanceToSquared(La)>(e.far-e.near)**2))&&(Ia.copy(s).invert(),Pn.copy(e.ray).applyMatrix4(Ia),!(n.boundingBox!==null&&Pn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Pn)))}_computeIntersections(e,t,n){let i;const s=this.geometry,o=this.material,a=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,v=d.length;g<v;g++){const p=d[g],m=o[p.materialIndex],b=Math.max(p.start,f.start),M=Math.min(a.count,Math.min(p.start+p.count,f.start+f.count));for(let T=b,R=M;T<R;T+=3){const E=a.getX(T),A=a.getX(T+1),P=a.getX(T+2);i=ms(this,m,e,n,l,h,u,E,A,P),i&&(i.faceIndex=Math.floor(T/3),i.face.materialIndex=p.materialIndex,t.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const b=a.getX(p),M=a.getX(p+1),T=a.getX(p+2);i=ms(this,o,e,n,l,h,u,b,M,T),i&&(i.faceIndex=Math.floor(p/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,v=d.length;g<v;g++){const p=d[g],m=o[p.materialIndex],b=Math.max(p.start,f.start),M=Math.min(c.count,Math.min(p.start+p.count,f.start+f.count));for(let T=b,R=M;T<R;T+=3){const E=T,A=T+1,P=T+2;i=ms(this,m,e,n,l,h,u,E,A,P),i&&(i.faceIndex=Math.floor(T/3),i.face.materialIndex=p.materialIndex,t.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const b=p,M=p+1,T=p+2;i=ms(this,o,e,n,l,h,u,b,M,T),i&&(i.faceIndex=Math.floor(p/3),t.push(i))}}}}function Iu(r,e,t,n,i,s,o,a){let c;if(e.side===Ct?c=n.intersectTriangle(o,s,i,!0,a):c=n.intersectTriangle(i,s,o,e.side===an,a),c===null)return null;ps.copy(a),ps.applyMatrix4(r.matrixWorld);const l=t.ray.origin.distanceTo(ps);return l<t.near||l>t.far?null:{distance:l,point:ps.clone(),object:r}}function ms(r,e,t,n,i,s,o,a,c,l){r.getVertexPosition(a,ri),r.getVertexPosition(c,oi),r.getVertexPosition(l,ai);const h=Iu(r,e,t,n,ri,oi,ai,fs);if(h){i&&(hs.fromBufferAttribute(i,a),us.fromBufferAttribute(i,c),ds.fromBufferAttribute(i,l),h.uv=Wt.getInterpolation(fs,ri,oi,ai,hs,us,ds,new Me)),s&&(hs.fromBufferAttribute(s,a),us.fromBufferAttribute(s,c),ds.fromBufferAttribute(s,l),h.uv1=Wt.getInterpolation(fs,ri,oi,ai,hs,us,ds,new Me)),o&&(Da.fromBufferAttribute(o,a),Na.fromBufferAttribute(o,c),Ua.fromBufferAttribute(o,l),h.normal=Wt.getInterpolation(fs,ri,oi,ai,Da,Na,Ua,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a,b:c,c:l,normal:new D,materialIndex:0};Wt.getNormal(ri,oi,ai,u.normal),h.face=u}return h}class bi extends ct{constructor(e=1,t=1,n=1,i=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:o};const a=this;i=Math.floor(i),s=Math.floor(s),o=Math.floor(o);const c=[],l=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,t,e,o,s,0),g("z","y","x",1,-1,n,t,-e,o,s,1),g("x","z","y",1,1,e,n,t,i,o,2),g("x","z","y",1,-1,e,n,-t,i,o,3),g("x","y","z",1,-1,e,t,n,i,s,4),g("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(c),this.setAttribute("position",new Ze(l,3)),this.setAttribute("normal",new Ze(h,3)),this.setAttribute("uv",new Ze(u,2));function g(v,p,m,b,M,T,R,E,A,P,x){const y=T/A,L=R/P,G=T/2,H=R/2,K=E/2,Y=A+1,j=P+1;let $=0,X=0;const le=new D;for(let ue=0;ue<j;ue++){const pe=ue*L-H;for(let Be=0;Be<Y;Be++){const We=Be*y-G;le[v]=We*b,le[p]=pe*M,le[m]=K,l.push(le.x,le.y,le.z),le[v]=0,le[p]=0,le[m]=E>0?1:-1,h.push(le.x,le.y,le.z),u.push(Be/A),u.push(1-ue/P),$+=1}}for(let ue=0;ue<P;ue++)for(let pe=0;pe<A;pe++){const Be=d+pe+Y*ue,We=d+pe+Y*(ue+1),q=d+(pe+1)+Y*(ue+1),te=d+(pe+1)+Y*ue;c.push(Be,We,te),c.push(We,q,te),X+=6}a.addGroup(f,X,x),f+=X,d+=$}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new bi(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Si(r){const e={};for(const t in r){e[t]={};for(const n in r[t]){const i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function wt(r){const e={};for(let t=0;t<r.length;t++){const n=Si(r[t]);for(const i in n)e[i]=n[i]}return e}function Lu(r){const e=[];for(let t=0;t<r.length;t++)e.push(r[t].clone());return e}function $c(r){const e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:qe.workingColorSpace}const Du={clone:Si,merge:wt};var Nu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Uu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class bn extends Wn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Nu,this.fragmentShader=Uu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Si(e.uniforms),this.uniformsGroups=Lu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const o=this.uniforms[i].value;o&&o.isTexture?t.uniforms[i]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[i]={type:"m4",value:o.toArray()}:t.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class jc extends yt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=on}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const mn=new D,Oa=new Me,Fa=new Me;class Ot extends jc{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=no*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ki*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return no*2*Math.atan(Math.tan(ki*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){mn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(mn.x,mn.y).multiplyScalar(-e/mn.z),mn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(mn.x,mn.y).multiplyScalar(-e/mn.z)}getViewSize(e,t){return this.getViewBounds(e,Oa,Fa),t.subVectors(Fa,Oa)}setViewOffset(e,t,n,i,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ki*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;s+=o.offsetX*i/c,t-=o.offsetY*n/l,i*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const ci=-90,li=1;class Ou extends yt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Ot(ci,li,e,t);i.layers=this.layers,this.add(i);const s=new Ot(ci,li,e,t);s.layers=this.layers,this.add(s);const o=new Ot(ci,li,e,t);o.layers=this.layers,this.add(o);const a=new Ot(ci,li,e,t);a.layers=this.layers,this.add(a);const c=new Ot(ci,li,e,t);c.layers=this.layers,this.add(c);const l=new Ot(ci,li,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,s,o,a,c]=t;for(const l of t)this.remove(l);if(e===on)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Ws)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,o,a,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,s),e.setRenderTarget(n,1,i),e.render(t,o),e.setRenderTarget(n,2,i),e.render(t,a),e.setRenderTarget(n,3,i),e.render(t,c),e.setRenderTarget(n,4,i),e.render(t,l),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class qc extends Pt{constructor(e,t,n,i,s,o,a,c,l,h){e=e!==void 0?e:[],t=t!==void 0?t:vi,super(e,t,n,i,s,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Fu extends Vn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new qc(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Gt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new bi(5,5,5),s=new bn({name:"CubemapFromEquirect",uniforms:Si(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ct,blending:yn});s.uniforms.tEquirect.value=t;const o=new At(i,s),a=t.minFilter;return t.minFilter===kn&&(t.minFilter=Gt),new Ou(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,n,i){const s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(s)}}const Ir=new D,zu=new D,ku=new Ue;class vn{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=Ir.subVectors(n,t).cross(zu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(Ir),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||ku.getNormalMatrix(e),i=this.coplanarPoint(Ir).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const In=new Xi,gs=new D;class Eo{constructor(e=new vn,t=new vn,n=new vn,i=new vn,s=new vn,o=new vn){this.planes=[e,t,n,i,s,o]}set(e,t,n,i,s,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(s),a[5].copy(o),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=on){const n=this.planes,i=e.elements,s=i[0],o=i[1],a=i[2],c=i[3],l=i[4],h=i[5],u=i[6],d=i[7],f=i[8],g=i[9],v=i[10],p=i[11],m=i[12],b=i[13],M=i[14],T=i[15];if(n[0].setComponents(c-s,d-l,p-f,T-m).normalize(),n[1].setComponents(c+s,d+l,p+f,T+m).normalize(),n[2].setComponents(c+o,d+h,p+g,T+b).normalize(),n[3].setComponents(c-o,d-h,p-g,T-b).normalize(),n[4].setComponents(c-a,d-u,p-v,T-M).normalize(),t===on)n[5].setComponents(c+a,d+u,p+v,T+M).normalize();else if(t===Ws)n[5].setComponents(a,u,v,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),In.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),In.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(In)}intersectsSprite(e){return In.center.set(0,0,0),In.radius=.7071067811865476,In.applyMatrix4(e.matrixWorld),this.intersectsSphere(In)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(gs.x=i.normal.x>0?e.max.x:e.min.x,gs.y=i.normal.y>0?e.max.y:e.min.y,gs.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(gs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Yc(){let r=null,e=!1,t=null,n=null;function i(s,o){t(s,o),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function Bu(r){const e=new WeakMap;function t(a,c){const l=a.array,h=a.usage,u=l.byteLength,d=r.createBuffer();r.bindBuffer(c,d),r.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=r.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=r.HALF_FLOAT:f=r.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=r.SHORT;else if(l instanceof Uint32Array)f=r.UNSIGNED_INT;else if(l instanceof Int32Array)f=r.INT;else if(l instanceof Int8Array)f=r.BYTE;else if(l instanceof Uint8Array)f=r.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){const h=c.array,u=c._updateRange,d=c.updateRanges;if(r.bindBuffer(l,a),u.count===-1&&d.length===0&&r.bufferSubData(l,0,h),d.length!==0){for(let f=0,g=d.length;f<g;f++){const v=d[f];r.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}u.count!==-1&&(r.bufferSubData(l,u.offset*h.BYTES_PER_ELEMENT,h,u.offset,u.count),u.count=-1),c.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=e.get(a);c&&(r.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isGLBufferAttribute){const h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}a.isInterleavedBufferAttribute&&(a=a.data);const l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:i,remove:s,update:o}}class Qs extends ct{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const s=e/2,o=t/2,a=Math.floor(n),c=Math.floor(i),l=a+1,h=c+1,u=e/a,d=t/c,f=[],g=[],v=[],p=[];for(let m=0;m<h;m++){const b=m*d-o;for(let M=0;M<l;M++){const T=M*u-s;g.push(T,-b,0),v.push(0,0,1),p.push(M/a),p.push(1-m/c)}}for(let m=0;m<c;m++)for(let b=0;b<a;b++){const M=b+l*m,T=b+l*(m+1),R=b+1+l*(m+1),E=b+1+l*m;f.push(M,T,E),f.push(T,R,E)}this.setIndex(f),this.setAttribute("position",new Ze(g,3)),this.setAttribute("normal",new Ze(v,3)),this.setAttribute("uv",new Ze(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Qs(e.width,e.height,e.widthSegments,e.heightSegments)}}var Vu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Hu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Gu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Wu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,$u=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ju=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,qu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Yu=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Ku=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Zu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ju=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Qu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ed=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,td=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,nd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,id=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,sd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,rd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,od=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ad=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,cd=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ld=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( batchId );
	vColor.xyz *= batchingColor.xyz;
#endif`,hd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ud=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,dd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,fd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,pd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,md=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,gd=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vd="gl_FragColor = linearToOutputTexel( gl_FragColor );",_d=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,xd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,yd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Md=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Sd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Ed=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,wd=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Td=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ad=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Cd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Rd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Pd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Id=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ld=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Dd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Nd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ud=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Od=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Fd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,zd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,kd=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Bd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Vd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Hd=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Gd=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Wd=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xd=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,$d=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,jd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,qd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Yd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Kd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Jd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Qd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ef=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,tf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,nf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,sf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,of=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,af=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,cf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,hf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,uf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,df=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ff=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,pf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,mf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,gf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,vf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,_f=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,xf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,yf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Mf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Sf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return shadow;
	}
#endif`,Ef=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,wf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Tf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Af=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Cf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Rf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Pf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,If=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Lf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Df=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Nf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Uf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Of=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ff=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,zf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Bf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Vf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Hf=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Wf=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$f=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,qf=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,Yf=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Kf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Zf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Jf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ep=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,tp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,np=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ip=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,sp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,op=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ap=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,cp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,lp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,up=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,dp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,pp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,gp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,vp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,_p=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,xp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,yp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ne={alphahash_fragment:Vu,alphahash_pars_fragment:Hu,alphamap_fragment:Gu,alphamap_pars_fragment:Wu,alphatest_fragment:Xu,alphatest_pars_fragment:$u,aomap_fragment:ju,aomap_pars_fragment:qu,batching_pars_vertex:Yu,batching_vertex:Ku,begin_vertex:Zu,beginnormal_vertex:Ju,bsdfs:Qu,iridescence_fragment:ed,bumpmap_pars_fragment:td,clipping_planes_fragment:nd,clipping_planes_pars_fragment:id,clipping_planes_pars_vertex:sd,clipping_planes_vertex:rd,color_fragment:od,color_pars_fragment:ad,color_pars_vertex:cd,color_vertex:ld,common:hd,cube_uv_reflection_fragment:ud,defaultnormal_vertex:dd,displacementmap_pars_vertex:fd,displacementmap_vertex:pd,emissivemap_fragment:md,emissivemap_pars_fragment:gd,colorspace_fragment:vd,colorspace_pars_fragment:_d,envmap_fragment:xd,envmap_common_pars_fragment:yd,envmap_pars_fragment:Md,envmap_pars_vertex:Sd,envmap_physical_pars_fragment:Dd,envmap_vertex:bd,fog_vertex:Ed,fog_pars_vertex:wd,fog_fragment:Td,fog_pars_fragment:Ad,gradientmap_pars_fragment:Cd,lightmap_pars_fragment:Rd,lights_lambert_fragment:Pd,lights_lambert_pars_fragment:Id,lights_pars_begin:Ld,lights_toon_fragment:Nd,lights_toon_pars_fragment:Ud,lights_phong_fragment:Od,lights_phong_pars_fragment:Fd,lights_physical_fragment:zd,lights_physical_pars_fragment:kd,lights_fragment_begin:Bd,lights_fragment_maps:Vd,lights_fragment_end:Hd,logdepthbuf_fragment:Gd,logdepthbuf_pars_fragment:Wd,logdepthbuf_pars_vertex:Xd,logdepthbuf_vertex:$d,map_fragment:jd,map_pars_fragment:qd,map_particle_fragment:Yd,map_particle_pars_fragment:Kd,metalnessmap_fragment:Zd,metalnessmap_pars_fragment:Jd,morphinstance_vertex:Qd,morphcolor_vertex:ef,morphnormal_vertex:tf,morphtarget_pars_vertex:nf,morphtarget_vertex:sf,normal_fragment_begin:rf,normal_fragment_maps:of,normal_pars_fragment:af,normal_pars_vertex:cf,normal_vertex:lf,normalmap_pars_fragment:hf,clearcoat_normal_fragment_begin:uf,clearcoat_normal_fragment_maps:df,clearcoat_pars_fragment:ff,iridescence_pars_fragment:pf,opaque_fragment:mf,packing:gf,premultiplied_alpha_fragment:vf,project_vertex:_f,dithering_fragment:xf,dithering_pars_fragment:yf,roughnessmap_fragment:Mf,roughnessmap_pars_fragment:Sf,shadowmap_pars_fragment:bf,shadowmap_pars_vertex:Ef,shadowmap_vertex:wf,shadowmask_pars_fragment:Tf,skinbase_vertex:Af,skinning_pars_vertex:Cf,skinning_vertex:Rf,skinnormal_vertex:Pf,specularmap_fragment:If,specularmap_pars_fragment:Lf,tonemapping_fragment:Df,tonemapping_pars_fragment:Nf,transmission_fragment:Uf,transmission_pars_fragment:Of,uv_pars_fragment:Ff,uv_pars_vertex:zf,uv_vertex:kf,worldpos_vertex:Bf,background_vert:Vf,background_frag:Hf,backgroundCube_vert:Gf,backgroundCube_frag:Wf,cube_vert:Xf,cube_frag:$f,depth_vert:jf,depth_frag:qf,distanceRGBA_vert:Yf,distanceRGBA_frag:Kf,equirect_vert:Zf,equirect_frag:Jf,linedashed_vert:Qf,linedashed_frag:ep,meshbasic_vert:tp,meshbasic_frag:np,meshlambert_vert:ip,meshlambert_frag:sp,meshmatcap_vert:rp,meshmatcap_frag:op,meshnormal_vert:ap,meshnormal_frag:cp,meshphong_vert:lp,meshphong_frag:hp,meshphysical_vert:up,meshphysical_frag:dp,meshtoon_vert:fp,meshtoon_frag:pp,points_vert:mp,points_frag:gp,shadow_vert:vp,shadow_frag:_p,sprite_vert:xp,sprite_frag:yp},oe={common:{diffuse:{value:new Ee(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ue}},envmap:{envMap:{value:null},envMapRotation:{value:new Ue},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ue}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ue}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ue},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ue},normalScale:{value:new Me(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ue},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ue}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ue}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ue}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ee(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ee(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0},uvTransform:{value:new Ue}},sprite:{diffuse:{value:new Ee(16777215)},opacity:{value:1},center:{value:new Me(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}}},jt={basic:{uniforms:wt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.fog]),vertexShader:Ne.meshbasic_vert,fragmentShader:Ne.meshbasic_frag},lambert:{uniforms:wt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,oe.lights,{emissive:{value:new Ee(0)}}]),vertexShader:Ne.meshlambert_vert,fragmentShader:Ne.meshlambert_frag},phong:{uniforms:wt([oe.common,oe.specularmap,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,oe.lights,{emissive:{value:new Ee(0)},specular:{value:new Ee(1118481)},shininess:{value:30}}]),vertexShader:Ne.meshphong_vert,fragmentShader:Ne.meshphong_frag},standard:{uniforms:wt([oe.common,oe.envmap,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.roughnessmap,oe.metalnessmap,oe.fog,oe.lights,{emissive:{value:new Ee(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag},toon:{uniforms:wt([oe.common,oe.aomap,oe.lightmap,oe.emissivemap,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.gradientmap,oe.fog,oe.lights,{emissive:{value:new Ee(0)}}]),vertexShader:Ne.meshtoon_vert,fragmentShader:Ne.meshtoon_frag},matcap:{uniforms:wt([oe.common,oe.bumpmap,oe.normalmap,oe.displacementmap,oe.fog,{matcap:{value:null}}]),vertexShader:Ne.meshmatcap_vert,fragmentShader:Ne.meshmatcap_frag},points:{uniforms:wt([oe.points,oe.fog]),vertexShader:Ne.points_vert,fragmentShader:Ne.points_frag},dashed:{uniforms:wt([oe.common,oe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ne.linedashed_vert,fragmentShader:Ne.linedashed_frag},depth:{uniforms:wt([oe.common,oe.displacementmap]),vertexShader:Ne.depth_vert,fragmentShader:Ne.depth_frag},normal:{uniforms:wt([oe.common,oe.bumpmap,oe.normalmap,oe.displacementmap,{opacity:{value:1}}]),vertexShader:Ne.meshnormal_vert,fragmentShader:Ne.meshnormal_frag},sprite:{uniforms:wt([oe.sprite,oe.fog]),vertexShader:Ne.sprite_vert,fragmentShader:Ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Ue},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ne.background_vert,fragmentShader:Ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ue}},vertexShader:Ne.backgroundCube_vert,fragmentShader:Ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ne.cube_vert,fragmentShader:Ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ne.equirect_vert,fragmentShader:Ne.equirect_frag},distanceRGBA:{uniforms:wt([oe.common,oe.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ne.distanceRGBA_vert,fragmentShader:Ne.distanceRGBA_frag},shadow:{uniforms:wt([oe.lights,oe.fog,{color:{value:new Ee(0)},opacity:{value:1}}]),vertexShader:Ne.shadow_vert,fragmentShader:Ne.shadow_frag}};jt.physical={uniforms:wt([jt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ue},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ue},clearcoatNormalScale:{value:new Me(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ue},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ue},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ue},sheen:{value:0},sheenColor:{value:new Ee(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ue},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ue},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ue},transmissionSamplerSize:{value:new Me},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ue},attenuationDistance:{value:0},attenuationColor:{value:new Ee(0)},specularColor:{value:new Ee(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ue},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ue},anisotropyVector:{value:new Me},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ue}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag};const vs={r:0,b:0,g:0},Ln=new Kt,Mp=new Qe;function Sp(r,e,t,n,i,s,o){const a=new Ee(0);let c=s===!0?0:1,l,h,u=null,d=0,f=null;function g(b){let M=b.isScene===!0?b.background:null;return M&&M.isTexture&&(M=(b.backgroundBlurriness>0?t:e).get(M)),M}function v(b){let M=!1;const T=g(b);T===null?m(a,c):T&&T.isColor&&(m(T,1),M=!0);const R=r.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,o):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(r.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function p(b,M){const T=g(M);T&&(T.isCubeTexture||T.mapping===Ks)?(h===void 0&&(h=new At(new bi(1,1,1),new bn({name:"BackgroundCubeMaterial",uniforms:Si(jt.backgroundCube.uniforms),vertexShader:jt.backgroundCube.vertexShader,fragmentShader:jt.backgroundCube.fragmentShader,side:Ct,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(R,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Ln.copy(M.backgroundRotation),Ln.x*=-1,Ln.y*=-1,Ln.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Ln.y*=-1,Ln.z*=-1),h.material.uniforms.envMap.value=T,h.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Mp.makeRotationFromEuler(Ln)),h.material.toneMapped=qe.getTransfer(T.colorSpace)!==et,(u!==T||d!==T.version||f!==r.toneMapping)&&(h.material.needsUpdate=!0,u=T,d=T.version,f=r.toneMapping),h.layers.enableAll(),b.unshift(h,h.geometry,h.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new At(new Qs(2,2),new bn({name:"BackgroundMaterial",uniforms:Si(jt.background.uniforms),vertexShader:jt.background.vertexShader,fragmentShader:jt.background.fragmentShader,side:an,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=qe.getTransfer(T.colorSpace)!==et,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(u!==T||d!==T.version||f!==r.toneMapping)&&(l.material.needsUpdate=!0,u=T,d=T.version,f=r.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function m(b,M){b.getRGB(vs,$c(r)),n.buffers.color.setClear(vs.r,vs.g,vs.b,M,o)}return{getClearColor:function(){return a},setClearColor:function(b,M=1){a.set(b),c=M,m(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(b){c=b,m(a,c)},render:v,addToRenderList:p}}function bp(r,e){const t=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=d(null);let s=i,o=!1;function a(y,L,G,H,K){let Y=!1;const j=u(H,G,L);s!==j&&(s=j,l(s.object)),Y=f(y,H,G,K),Y&&g(y,H,G,K),K!==null&&e.update(K,r.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,T(y,L,G,H),K!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(K).buffer))}function c(){return r.createVertexArray()}function l(y){return r.bindVertexArray(y)}function h(y){return r.deleteVertexArray(y)}function u(y,L,G){const H=G.wireframe===!0;let K=n[y.id];K===void 0&&(K={},n[y.id]=K);let Y=K[L.id];Y===void 0&&(Y={},K[L.id]=Y);let j=Y[H];return j===void 0&&(j=d(c()),Y[H]=j),j}function d(y){const L=[],G=[],H=[];for(let K=0;K<t;K++)L[K]=0,G[K]=0,H[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:G,attributeDivisors:H,object:y,attributes:{},index:null}}function f(y,L,G,H){const K=s.attributes,Y=L.attributes;let j=0;const $=G.getAttributes();for(const X in $)if($[X].location>=0){const ue=K[X];let pe=Y[X];if(pe===void 0&&(X==="instanceMatrix"&&y.instanceMatrix&&(pe=y.instanceMatrix),X==="instanceColor"&&y.instanceColor&&(pe=y.instanceColor)),ue===void 0||ue.attribute!==pe||pe&&ue.data!==pe.data)return!0;j++}return s.attributesNum!==j||s.index!==H}function g(y,L,G,H){const K={},Y=L.attributes;let j=0;const $=G.getAttributes();for(const X in $)if($[X].location>=0){let ue=Y[X];ue===void 0&&(X==="instanceMatrix"&&y.instanceMatrix&&(ue=y.instanceMatrix),X==="instanceColor"&&y.instanceColor&&(ue=y.instanceColor));const pe={};pe.attribute=ue,ue&&ue.data&&(pe.data=ue.data),K[X]=pe,j++}s.attributes=K,s.attributesNum=j,s.index=H}function v(){const y=s.newAttributes;for(let L=0,G=y.length;L<G;L++)y[L]=0}function p(y){m(y,0)}function m(y,L){const G=s.newAttributes,H=s.enabledAttributes,K=s.attributeDivisors;G[y]=1,H[y]===0&&(r.enableVertexAttribArray(y),H[y]=1),K[y]!==L&&(r.vertexAttribDivisor(y,L),K[y]=L)}function b(){const y=s.newAttributes,L=s.enabledAttributes;for(let G=0,H=L.length;G<H;G++)L[G]!==y[G]&&(r.disableVertexAttribArray(G),L[G]=0)}function M(y,L,G,H,K,Y,j){j===!0?r.vertexAttribIPointer(y,L,G,K,Y):r.vertexAttribPointer(y,L,G,H,K,Y)}function T(y,L,G,H){v();const K=H.attributes,Y=G.getAttributes(),j=L.defaultAttributeValues;for(const $ in Y){const X=Y[$];if(X.location>=0){let le=K[$];if(le===void 0&&($==="instanceMatrix"&&y.instanceMatrix&&(le=y.instanceMatrix),$==="instanceColor"&&y.instanceColor&&(le=y.instanceColor)),le!==void 0){const ue=le.normalized,pe=le.itemSize,Be=e.get(le);if(Be===void 0)continue;const We=Be.buffer,q=Be.type,te=Be.bytesPerElement,de=q===r.INT||q===r.UNSIGNED_INT||le.gpuType===Ic;if(le.isInterleavedBufferAttribute){const ae=le.data,Oe=ae.stride,Re=le.offset;if(ae.isInstancedInterleavedBuffer){for(let Ve=0;Ve<X.locationSize;Ve++)m(X.location+Ve,ae.meshPerAttribute);y.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let Ve=0;Ve<X.locationSize;Ve++)p(X.location+Ve);r.bindBuffer(r.ARRAY_BUFFER,We);for(let Ve=0;Ve<X.locationSize;Ve++)M(X.location+Ve,pe/X.locationSize,q,ue,Oe*te,(Re+pe/X.locationSize*Ve)*te,de)}else{if(le.isInstancedBufferAttribute){for(let ae=0;ae<X.locationSize;ae++)m(X.location+ae,le.meshPerAttribute);y.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let ae=0;ae<X.locationSize;ae++)p(X.location+ae);r.bindBuffer(r.ARRAY_BUFFER,We);for(let ae=0;ae<X.locationSize;ae++)M(X.location+ae,pe/X.locationSize,q,ue,pe*te,pe/X.locationSize*ae*te,de)}}else if(j!==void 0){const ue=j[$];if(ue!==void 0)switch(ue.length){case 2:r.vertexAttrib2fv(X.location,ue);break;case 3:r.vertexAttrib3fv(X.location,ue);break;case 4:r.vertexAttrib4fv(X.location,ue);break;default:r.vertexAttrib1fv(X.location,ue)}}}}b()}function R(){P();for(const y in n){const L=n[y];for(const G in L){const H=L[G];for(const K in H)h(H[K].object),delete H[K];delete L[G]}delete n[y]}}function E(y){if(n[y.id]===void 0)return;const L=n[y.id];for(const G in L){const H=L[G];for(const K in H)h(H[K].object),delete H[K];delete L[G]}delete n[y.id]}function A(y){for(const L in n){const G=n[L];if(G[y.id]===void 0)continue;const H=G[y.id];for(const K in H)h(H[K].object),delete H[K];delete G[y.id]}}function P(){x(),o=!0,s!==i&&(s=i,l(s.object))}function x(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:P,resetDefaultState:x,dispose:R,releaseStatesOfGeometry:E,releaseStatesOfProgram:A,initAttributes:v,enableAttribute:p,disableUnusedAttributes:b}}function Ep(r,e,t){let n;function i(l){n=l}function s(l,h){r.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,u){u!==0&&(r.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function a(l,h,u){if(u===0)return;const d=e.get("WEBGL_multi_draw");if(d===null)for(let f=0;f<u;f++)this.render(l[f],h[f]);else{d.multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];t.update(f,n,1)}}function c(l,h,u,d){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)o(l[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v];for(let v=0;v<d.length;v++)t.update(g,n,d[v])}}this.setMode=i,this.render=s,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function wp(r,e,t,n){let i;function s(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const E=e.get("EXT_texture_filter_anisotropic");i=r.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(E){return!(E!==qt&&n.convert(E)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){const A=E===Zs&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==Sn&&n.convert(E)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==xn&&!A)}function c(E){if(E==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=t.logarithmicDepthBuffer===!0,d=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),f=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=r.getParameter(r.MAX_TEXTURE_SIZE),v=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),p=r.getParameter(r.MAX_VERTEX_ATTRIBS),m=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),b=r.getParameter(r.MAX_VARYING_VECTORS),M=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),T=f>0,R=r.getParameter(r.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,maxTextures:d,maxVertexTextures:f,maxTextureSize:g,maxCubemapSize:v,maxAttributes:p,maxVertexUniforms:m,maxVaryings:b,maxFragmentUniforms:M,vertexTextures:T,maxSamples:R}}function Tp(r){const e=this;let t=null,n=0,i=!1,s=!1;const o=new vn,a=new Ue,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,v=u.clipIntersection,p=u.clipShadows,m=r.get(u);if(!i||g===null||g.length===0||s&&!p)s?h(null):l();else{const b=s?0:n,M=b*4;let T=m.clippingState||null;c.value=T,T=h(g,d,M,f);for(let R=0;R!==M;++R)T[R]=t[R];m.clippingState=T,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=b}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,g){const v=u!==null?u.length:0;let p=null;if(v!==0){if(p=c.value,g!==!0||p===null){const m=f+v*4,b=d.matrixWorldInverse;a.getNormalMatrix(b),(p===null||p.length<m)&&(p=new Float32Array(m));for(let M=0,T=f;M!==v;++M,T+=4)o.copy(u[M]).applyMatrix4(b,a),o.normal.toArray(p,T),p[T+3]=o.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,p}}function Ap(r){let e=new WeakMap;function t(o,a){return a===Jr?o.mapping=vi:a===Qr&&(o.mapping=_i),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Jr||a===Qr)if(e.has(o)){const c=e.get(o).texture;return t(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new Fu(c.height);return l.fromEquirectangularTexture(r,o),e.set(o,l),o.addEventListener("dispose",i),t(l.texture,o.mapping)}else return null}}return o}function i(o){const a=o.target;a.removeEventListener("dispose",i);const c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}class Kc extends jc{constructor(e=-1,t=1,n=1,i=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let s=n-e,o=n+e,a=i+t,c=i-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,o=s+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const fi=4,za=[.125,.215,.35,.446,.526,.582],Fn=20,Lr=new Kc,ka=new Ee;let Dr=null,Nr=0,Ur=0,Or=!1;const Un=(1+Math.sqrt(5))/2,hi=1/Un,Ba=[new D(-Un,hi,0),new D(Un,hi,0),new D(-hi,0,Un),new D(hi,0,Un),new D(0,Un,-hi),new D(0,Un,hi),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)];class Va{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){Dr=this._renderer.getRenderTarget(),Nr=this._renderer.getActiveCubeFace(),Ur=this._renderer.getActiveMipmapLevel(),Or=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,i,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wa(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ga(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Dr,Nr,Ur),this._renderer.xr.enabled=Or,e.scissorTest=!1,_s(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===vi||e.mapping===_i?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Dr=this._renderer.getRenderTarget(),Nr=this._renderer.getActiveCubeFace(),Ur=this._renderer.getActiveMipmapLevel(),Or=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Gt,minFilter:Gt,generateMipmaps:!1,type:Zs,format:qt,colorSpace:En,depthBuffer:!1},i=Ha(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ha(e,t,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Cp(s)),this._blurMaterial=Rp(s,e,t)}return i}_compileMaterial(e){const t=new At(this._lodPlanes[0],e);this._renderer.compile(t,Lr)}_sceneToCubeUV(e,t,n,i){const a=new Ot(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(ka),h.toneMapping=Mn,h.autoClear=!1;const f=new $s({name:"PMREM.Background",side:Ct,depthWrite:!1,depthTest:!1}),g=new At(new bi,f);let v=!1;const p=e.background;p?p.isColor&&(f.color.copy(p),e.background=null,v=!0):(f.color.copy(ka),v=!0);for(let m=0;m<6;m++){const b=m%3;b===0?(a.up.set(0,c[m],0),a.lookAt(l[m],0,0)):b===1?(a.up.set(0,0,c[m]),a.lookAt(0,l[m],0)):(a.up.set(0,c[m],0),a.lookAt(0,0,l[m]));const M=this._cubeSize;_s(i,b*M,m>2?M:0,M,M),h.setRenderTarget(i),v&&h.render(g,a),h.render(e,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,e.background=p}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===vi||e.mapping===_i;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wa()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ga());const s=i?this._cubemapMaterial:this._equirectMaterial,o=new At(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=e;const c=this._cubeSize;_s(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,Lr)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodPlanes.length;for(let s=1;s<i;s++){const o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Ba[(i-s-1)%Ba.length];this._blur(e,s-1,s,o,a)}t.autoClear=n}_blur(e,t,n,i,s){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,i,"latitudinal",s),this._halfBlur(o,e,n,n,i,"longitudinal",s)}_halfBlur(e,t,n,i,s,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new At(this._lodPlanes[i],l),d=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*Fn-1),v=s/g,p=isFinite(s)?1+Math.floor(h*v):Fn;p>Fn&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Fn}`);const m=[];let b=0;for(let A=0;A<Fn;++A){const P=A/v,x=Math.exp(-P*P/2);m.push(x),A===0?b+=x:A<p&&(b+=2*x)}for(let A=0;A<m.length;A++)m[A]=m[A]/b;d.envMap.value=e.texture,d.samples.value=p,d.weights.value=m,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);const{_lodMax:M}=this;d.dTheta.value=g,d.mipInt.value=M-n;const T=this._sizeLods[i],R=3*T*(i>M-fi?i-M+fi:0),E=4*(this._cubeSize-T);_s(t,R,E,3*T,2*T),c.setRenderTarget(t),c.render(u,Lr)}}function Cp(r){const e=[],t=[],n=[];let i=r;const s=r-fi+1+za.length;for(let o=0;o<s;o++){const a=Math.pow(2,i);t.push(a);let c=1/a;o>r-fi?c=za[o-r+fi-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,v=3,p=2,m=1,b=new Float32Array(v*g*f),M=new Float32Array(p*g*f),T=new Float32Array(m*g*f);for(let E=0;E<f;E++){const A=E%3*2/3-1,P=E>2?0:-1,x=[A,P,0,A+2/3,P,0,A+2/3,P+1,0,A,P,0,A+2/3,P+1,0,A,P+1,0];b.set(x,v*g*E),M.set(d,p*g*E);const y=[E,E,E,E,E,E];T.set(y,m*g*E)}const R=new ct;R.setAttribute("position",new Yt(b,v)),R.setAttribute("uv",new Yt(M,p)),R.setAttribute("faceIndex",new Yt(T,m)),e.push(R),i>fi&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Ha(r,e,t){const n=new Vn(r,e,t);return n.texture.mapping=Ks,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function _s(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function Rp(r,e,t){const n=new Float32Array(Fn),i=new D(0,1,0);return new bn({name:"SphericalGaussianBlur",defines:{n:Fn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:wo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:yn,depthTest:!1,depthWrite:!1})}function Ga(){return new bn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:wo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:yn,depthTest:!1,depthWrite:!1})}function Wa(){return new bn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:wo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:yn,depthTest:!1,depthWrite:!1})}function wo(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Pp(r){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Jr||c===Qr,h=c===vi||c===_i;if(l||h){let u=e.get(a);const d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new Va(r)),u=l?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{const f=a.image;return l&&f&&f.height>0||h&&f&&i(f)?(t===null&&(t=new Va(r)),u=l?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",s),u.texture):null}}}return a}function i(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function s(a){const c=a.target;c.removeEventListener("dispose",s);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function Ip(r){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&Bc("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Lp(r,e,t,n){const i={},s=new WeakMap;function o(u){const d=u.target;d.index!==null&&e.remove(d.index);for(const g in d.attributes)e.remove(d.attributes[g]);for(const g in d.morphAttributes){const v=d.morphAttributes[g];for(let p=0,m=v.length;p<m;p++)e.remove(v[p])}d.removeEventListener("dispose",o),delete i[d.id];const f=s.get(d);f&&(e.remove(f),s.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(u,d){return i[d.id]===!0||(d.addEventListener("dispose",o),i[d.id]=!0,t.memory.geometries++),d}function c(u){const d=u.attributes;for(const g in d)e.update(d[g],r.ARRAY_BUFFER);const f=u.morphAttributes;for(const g in f){const v=f[g];for(let p=0,m=v.length;p<m;p++)e.update(v[p],r.ARRAY_BUFFER)}}function l(u){const d=[],f=u.index,g=u.attributes.position;let v=0;if(f!==null){const b=f.array;v=f.version;for(let M=0,T=b.length;M<T;M+=3){const R=b[M+0],E=b[M+1],A=b[M+2];d.push(R,E,E,A,A,R)}}else if(g!==void 0){const b=g.array;v=g.version;for(let M=0,T=b.length/3-1;M<T;M+=3){const R=M+0,E=M+1,A=M+2;d.push(R,E,E,A,A,R)}}else return;const p=new(kc(d)?Xc:Wc)(d,1);p.version=v;const m=s.get(u);m&&e.remove(m),s.set(u,p)}function h(u){const d=s.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return s.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function Dp(r,e,t){let n;function i(d){n=d}let s,o;function a(d){s=d.type,o=d.bytesPerElement}function c(d,f){r.drawElements(n,f,s,d*o),t.update(f,n,1)}function l(d,f,g){g!==0&&(r.drawElementsInstanced(n,f,s,d*o,g),t.update(f,n,g))}function h(d,f,g){if(g===0)return;const v=e.get("WEBGL_multi_draw");if(v===null)for(let p=0;p<g;p++)this.render(d[p]/o,f[p]);else{v.multiDrawElementsWEBGL(n,f,0,s,d,0,g);let p=0;for(let m=0;m<g;m++)p+=f[m];t.update(p,n,1)}}function u(d,f,g,v){if(g===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<d.length;m++)l(d[m]/o,f[m],v[m]);else{p.multiDrawElementsInstancedWEBGL(n,f,0,s,d,0,v,0,g);let m=0;for(let b=0;b<g;b++)m+=f[b];for(let b=0;b<v.length;b++)t.update(m,n,v[b])}}this.setMode=i,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Np(r){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,o,a){switch(t.calls++,o){case r.TRIANGLES:t.triangles+=a*(s/3);break;case r.LINES:t.lines+=a*(s/2);break;case r.LINE_STRIP:t.lines+=a*(s-1);break;case r.LINE_LOOP:t.lines+=a*s;break;case r.POINTS:t.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Up(r,e,t){const n=new WeakMap,i=new nt;function s(o,a,c){const l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(a);if(d===void 0||d.count!==u){let y=function(){P.dispose(),n.delete(a),a.removeEventListener("dispose",y)};var f=y;d!==void 0&&d.texture.dispose();const g=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,p=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],b=a.morphAttributes.normal||[],M=a.morphAttributes.color||[];let T=0;g===!0&&(T=1),v===!0&&(T=2),p===!0&&(T=3);let R=a.attributes.position.count*T,E=1;R>e.maxTextureSize&&(E=Math.ceil(R/e.maxTextureSize),R=e.maxTextureSize);const A=new Float32Array(R*E*4*u),P=new Hc(A,R,E,u);P.type=xn,P.needsUpdate=!0;const x=T*4;for(let L=0;L<u;L++){const G=m[L],H=b[L],K=M[L],Y=R*E*4*L;for(let j=0;j<G.count;j++){const $=j*x;g===!0&&(i.fromBufferAttribute(G,j),A[Y+$+0]=i.x,A[Y+$+1]=i.y,A[Y+$+2]=i.z,A[Y+$+3]=0),v===!0&&(i.fromBufferAttribute(H,j),A[Y+$+4]=i.x,A[Y+$+5]=i.y,A[Y+$+6]=i.z,A[Y+$+7]=0),p===!0&&(i.fromBufferAttribute(K,j),A[Y+$+8]=i.x,A[Y+$+9]=i.y,A[Y+$+10]=i.z,A[Y+$+11]=K.itemSize===4?i.w:1)}}d={count:u,texture:P,size:new Me(R,E)},n.set(a,d),a.addEventListener("dispose",y)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(r,"morphTexture",o.morphTexture,t);else{let g=0;for(let p=0;p<l.length;p++)g+=l[p];const v=a.morphTargetsRelative?1:1-g;c.getUniforms().setValue(r,"morphTargetBaseInfluence",v),c.getUniforms().setValue(r,"morphTargetInfluences",l)}c.getUniforms().setValue(r,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}return{update:s}}function Op(r,e,t,n){let i=new WeakMap;function s(c){const l=n.render.frame,h=c.geometry,u=e.get(c,h);if(i.get(u)!==l&&(e.update(u),i.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),i.get(c)!==l&&(t.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,r.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){const d=c.skeleton;i.get(d)!==l&&(d.update(),i.set(d,l))}return u}function o(){i=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:o}}class Zc extends Pt{constructor(e,t,n,i,s,o,a,c,l,h=mi){if(h!==mi&&h!==Mi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===mi&&(n=xi),n===void 0&&h===Mi&&(n=yi),super(null,i,s,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:kt,this.minFilter=c!==void 0?c:kt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Jc=new Pt,Qc=new Zc(1,1);Qc.compareFunction=zc;const el=new Hc,tl=new Mu,nl=new qc,Xa=[],$a=[],ja=new Float32Array(16),qa=new Float32Array(9),Ya=new Float32Array(4);function Ei(r,e,t){const n=r[0];if(n<=0||n>0)return r;const i=e*t;let s=Xa[i];if(s===void 0&&(s=new Float32Array(i),Xa[i]=s),e!==0){n.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,r[o].toArray(s,a)}return s}function pt(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function mt(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function er(r,e){let t=$a[e];t===void 0&&(t=new Int32Array(e),$a[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function Fp(r,e){const t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function zp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(pt(t,e))return;r.uniform2fv(this.addr,e),mt(t,e)}}function kp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(pt(t,e))return;r.uniform3fv(this.addr,e),mt(t,e)}}function Bp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(pt(t,e))return;r.uniform4fv(this.addr,e),mt(t,e)}}function Vp(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(pt(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),mt(t,e)}else{if(pt(t,n))return;Ya.set(n),r.uniformMatrix2fv(this.addr,!1,Ya),mt(t,n)}}function Hp(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(pt(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),mt(t,e)}else{if(pt(t,n))return;qa.set(n),r.uniformMatrix3fv(this.addr,!1,qa),mt(t,n)}}function Gp(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(pt(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),mt(t,e)}else{if(pt(t,n))return;ja.set(n),r.uniformMatrix4fv(this.addr,!1,ja),mt(t,n)}}function Wp(r,e){const t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function Xp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(pt(t,e))return;r.uniform2iv(this.addr,e),mt(t,e)}}function $p(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(pt(t,e))return;r.uniform3iv(this.addr,e),mt(t,e)}}function jp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(pt(t,e))return;r.uniform4iv(this.addr,e),mt(t,e)}}function qp(r,e){const t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function Yp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(pt(t,e))return;r.uniform2uiv(this.addr,e),mt(t,e)}}function Kp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(pt(t,e))return;r.uniform3uiv(this.addr,e),mt(t,e)}}function Zp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(pt(t,e))return;r.uniform4uiv(this.addr,e),mt(t,e)}}function Jp(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);const s=this.type===r.SAMPLER_2D_SHADOW?Qc:Jc;t.setTexture2D(e||s,i)}function Qp(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||tl,i)}function em(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||nl,i)}function tm(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||el,i)}function nm(r){switch(r){case 5126:return Fp;case 35664:return zp;case 35665:return kp;case 35666:return Bp;case 35674:return Vp;case 35675:return Hp;case 35676:return Gp;case 5124:case 35670:return Wp;case 35667:case 35671:return Xp;case 35668:case 35672:return $p;case 35669:case 35673:return jp;case 5125:return qp;case 36294:return Yp;case 36295:return Kp;case 36296:return Zp;case 35678:case 36198:case 36298:case 36306:case 35682:return Jp;case 35679:case 36299:case 36307:return Qp;case 35680:case 36300:case 36308:case 36293:return em;case 36289:case 36303:case 36311:case 36292:return tm}}function im(r,e){r.uniform1fv(this.addr,e)}function sm(r,e){const t=Ei(e,this.size,2);r.uniform2fv(this.addr,t)}function rm(r,e){const t=Ei(e,this.size,3);r.uniform3fv(this.addr,t)}function om(r,e){const t=Ei(e,this.size,4);r.uniform4fv(this.addr,t)}function am(r,e){const t=Ei(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function cm(r,e){const t=Ei(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function lm(r,e){const t=Ei(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function hm(r,e){r.uniform1iv(this.addr,e)}function um(r,e){r.uniform2iv(this.addr,e)}function dm(r,e){r.uniform3iv(this.addr,e)}function fm(r,e){r.uniform4iv(this.addr,e)}function pm(r,e){r.uniform1uiv(this.addr,e)}function mm(r,e){r.uniform2uiv(this.addr,e)}function gm(r,e){r.uniform3uiv(this.addr,e)}function vm(r,e){r.uniform4uiv(this.addr,e)}function _m(r,e,t){const n=this.cache,i=e.length,s=er(t,i);pt(n,s)||(r.uniform1iv(this.addr,s),mt(n,s));for(let o=0;o!==i;++o)t.setTexture2D(e[o]||Jc,s[o])}function xm(r,e,t){const n=this.cache,i=e.length,s=er(t,i);pt(n,s)||(r.uniform1iv(this.addr,s),mt(n,s));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||tl,s[o])}function ym(r,e,t){const n=this.cache,i=e.length,s=er(t,i);pt(n,s)||(r.uniform1iv(this.addr,s),mt(n,s));for(let o=0;o!==i;++o)t.setTextureCube(e[o]||nl,s[o])}function Mm(r,e,t){const n=this.cache,i=e.length,s=er(t,i);pt(n,s)||(r.uniform1iv(this.addr,s),mt(n,s));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||el,s[o])}function Sm(r){switch(r){case 5126:return im;case 35664:return sm;case 35665:return rm;case 35666:return om;case 35674:return am;case 35675:return cm;case 35676:return lm;case 5124:case 35670:return hm;case 35667:case 35671:return um;case 35668:case 35672:return dm;case 35669:case 35673:return fm;case 5125:return pm;case 36294:return mm;case 36295:return gm;case 36296:return vm;case 35678:case 36198:case 36298:case 36306:case 35682:return _m;case 35679:case 36299:case 36307:return xm;case 35680:case 36300:case 36308:case 36293:return ym;case 36289:case 36303:case 36311:case 36292:return Mm}}class bm{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=nm(t.type)}}class Em{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Sm(t.type)}}class wm{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let s=0,o=i.length;s!==o;++s){const a=i[s];a.setValue(e,t[a.id],n)}}}const Fr=/(\w+)(\])?(\[|\.)?/g;function Ka(r,e){r.seq.push(e),r.map[e.id]=e}function Tm(r,e,t){const n=r.name,i=n.length;for(Fr.lastIndex=0;;){const s=Fr.exec(n),o=Fr.lastIndex;let a=s[1];const c=s[2]==="]",l=s[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===i){Ka(t,l===void 0?new bm(a,r,e):new Em(a,r,e));break}else{let u=t.map[a];u===void 0&&(u=new wm(a),Ka(t,u)),t=u}}}class Ls{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const s=e.getActiveUniform(t,i),o=e.getUniformLocation(t,s.name);Tm(s,o,this)}}setValue(e,t,n,i){const s=this.map[t];s!==void 0&&s.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,o=t.length;s!==o;++s){const a=t[s],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,s=e.length;i!==s;++i){const o=e[i];o.id in t&&n.push(o)}return n}}function Za(r,e,t){const n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}const Am=37297;let Cm=0;function Rm(r,e){const t=r.split(`
`),n=[],i=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=i;o<s;o++){const a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}function Pm(r){const e=qe.getPrimaries(qe.workingColorSpace),t=qe.getPrimaries(r);let n;switch(e===t?n="":e===Gs&&t===Hs?n="LinearDisplayP3ToLinearSRGB":e===Hs&&t===Gs&&(n="LinearSRGBToLinearDisplayP3"),r){case En:case Js:return[n,"LinearTransferOETF"];case $t:case So:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",r),[n,"LinearTransferOETF"]}}function Ja(r,e,t){const n=r.getShaderParameter(e,r.COMPILE_STATUS),i=r.getShaderInfoLog(e).trim();if(n&&i==="")return"";const s=/ERROR: 0:(\d+)/.exec(i);if(s){const o=parseInt(s[1]);return t.toUpperCase()+`

`+i+`

`+Rm(r.getShaderSource(e),o)}else return i}function Im(r,e){const t=Pm(e);return`vec4 ${r}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function Lm(r,e){let t;switch(e){case zh:t="Linear";break;case kh:t="Reinhard";break;case Bh:t="OptimizedCineon";break;case Vh:t="ACESFilmic";break;case Gh:t="AgX";break;case Wh:t="Neutral";break;case Hh:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function Dm(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ni).join(`
`)}function Nm(r){const e=[];for(const t in r){const n=r[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Um(r,e){const t={},n=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const s=r.getActiveAttrib(e,i),o=s.name;let a=1;s.type===r.FLOAT_MAT2&&(a=2),s.type===r.FLOAT_MAT3&&(a=3),s.type===r.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:r.getAttribLocation(e,o),locationSize:a}}return t}function Ni(r){return r!==""}function Qa(r,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ec(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Om=/^[ \t]*#include +<([\w\d./]+)>/gm;function io(r){return r.replace(Om,zm)}const Fm=new Map;function zm(r,e){let t=Ne[e];if(t===void 0){const n=Fm.get(e);if(n!==void 0)t=Ne[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return io(t)}const km=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function tc(r){return r.replace(km,Bm)}function Bm(r,e,t,n){let i="";for(let s=parseInt(e);s<parseInt(t);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function nc(r){let e=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?e+=`
#define HIGH_PRECISION`:r.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Vm(r){let e="SHADOWMAP_TYPE_BASIC";return r.shadowMapType===Cc?e="SHADOWMAP_TYPE_PCF":r.shadowMapType===hh?e="SHADOWMAP_TYPE_PCF_SOFT":r.shadowMapType===sn&&(e="SHADOWMAP_TYPE_VSM"),e}function Hm(r){let e="ENVMAP_TYPE_CUBE";if(r.envMap)switch(r.envMapMode){case vi:case _i:e="ENVMAP_TYPE_CUBE";break;case Ks:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Gm(r){let e="ENVMAP_MODE_REFLECTION";if(r.envMap)switch(r.envMapMode){case _i:e="ENVMAP_MODE_REFRACTION";break}return e}function Wm(r){let e="ENVMAP_BLENDING_NONE";if(r.envMap)switch(r.combine){case Rc:e="ENVMAP_BLENDING_MULTIPLY";break;case Oh:e="ENVMAP_BLENDING_MIX";break;case Fh:e="ENVMAP_BLENDING_ADD";break}return e}function Xm(r){const e=r.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function $m(r,e,t,n){const i=r.getContext(),s=t.defines;let o=t.vertexShader,a=t.fragmentShader;const c=Vm(t),l=Hm(t),h=Gm(t),u=Wm(t),d=Xm(t),f=Dm(t),g=Nm(s),v=i.createProgram();let p,m,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ni).join(`
`),p.length>0&&(p+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Ni).join(`
`),m.length>0&&(m+=`
`)):(p=[nc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ni).join(`
`),m=[nc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Mn?"#define TONE_MAPPING":"",t.toneMapping!==Mn?Ne.tonemapping_pars_fragment:"",t.toneMapping!==Mn?Lm("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ne.colorspace_pars_fragment,Im("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ni).join(`
`)),o=io(o),o=Qa(o,t),o=ec(o,t),a=io(a),a=Qa(a,t),a=ec(a,t),o=tc(o),a=tc(a),t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,p=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,m=["#define varying in",t.glslVersion===_a?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===_a?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const M=b+p+o,T=b+m+a,R=Za(i,i.VERTEX_SHADER,M),E=Za(i,i.FRAGMENT_SHADER,T);i.attachShader(v,R),i.attachShader(v,E),t.index0AttributeName!==void 0?i.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function A(L){if(r.debug.checkShaderErrors){const G=i.getProgramInfoLog(v).trim(),H=i.getShaderInfoLog(R).trim(),K=i.getShaderInfoLog(E).trim();let Y=!0,j=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(Y=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,v,R,E);else{const $=Ja(i,R,"vertex"),X=Ja(i,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+G+`
`+$+`
`+X)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(H===""||K==="")&&(j=!1);j&&(L.diagnostics={runnable:Y,programLog:G,vertexShader:{log:H,prefix:p},fragmentShader:{log:K,prefix:m}})}i.deleteShader(R),i.deleteShader(E),P=new Ls(i,v),x=Um(i,v)}let P;this.getUniforms=function(){return P===void 0&&A(this),P};let x;this.getAttributes=function(){return x===void 0&&A(this),x};let y=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=i.getProgramParameter(v,Am)),y},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Cm++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=R,this.fragmentShader=E,this}let jm=0;class qm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),s=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(s)===!1&&(o.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Ym(e),t.set(e,n)),n}}class Ym{constructor(e){this.id=jm++,this.code=e,this.usedTimes=0}}function Km(r,e,t,n,i,s,o){const a=new bo,c=new qm,l=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,y,L,G,H){const K=G.fog,Y=H.geometry,j=x.isMeshStandardMaterial?G.environment:null,$=(x.isMeshStandardMaterial?t:e).get(x.envMap||j),X=$&&$.mapping===Ks?$.image.height:null,le=g[x.type];x.precision!==null&&(f=i.getMaxPrecision(x.precision),f!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",f,"instead."));const ue=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,pe=ue!==void 0?ue.length:0;let Be=0;Y.morphAttributes.position!==void 0&&(Be=1),Y.morphAttributes.normal!==void 0&&(Be=2),Y.morphAttributes.color!==void 0&&(Be=3);let We,q,te,de;if(le){const Xe=jt[le];We=Xe.vertexShader,q=Xe.fragmentShader}else We=x.vertexShader,q=x.fragmentShader,c.update(x),te=c.getVertexShaderID(x),de=c.getFragmentShaderID(x);const ae=r.getRenderTarget(),Oe=H.isInstancedMesh===!0,Re=H.isBatchedMesh===!0,Ve=!!x.map,N=!!x.matcap,He=!!$,ke=!!x.aoMap,Je=!!x.lightMap,ye=!!x.bumpMap,Ge=!!x.normalMap,Fe=!!x.displacementMap,Pe=!!x.emissiveMap,it=!!x.metalnessMap,I=!!x.roughnessMap,S=x.anisotropy>0,B=x.clearcoat>0,Z=x.dispersion>0,Q=x.iridescence>0,ee=x.sheen>0,ve=x.transmission>0,re=S&&!!x.anisotropyMap,se=B&&!!x.clearcoatMap,Ie=B&&!!x.clearcoatNormalMap,ne=B&&!!x.clearcoatRoughnessMap,me=Q&&!!x.iridescenceMap,ze=Q&&!!x.iridescenceThicknessMap,we=ee&&!!x.sheenColorMap,ce=ee&&!!x.sheenRoughnessMap,Le=!!x.specularMap,De=!!x.specularColorMap,st=!!x.specularIntensityMap,_=ve&&!!x.transmissionMap,V=ve&&!!x.thicknessMap,F=!!x.gradientMap,W=!!x.alphaMap,J=x.alphaTest>0,_e=!!x.alphaHash,Ce=!!x.extensions;let rt=Mn;x.toneMapped&&(ae===null||ae.isXRRenderTarget===!0)&&(rt=r.toneMapping);const lt={shaderID:le,shaderType:x.type,shaderName:x.name,vertexShader:We,fragmentShader:q,defines:x.defines,customVertexShaderID:te,customFragmentShaderID:de,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:f,batching:Re,batchingColor:Re&&H._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&H.instanceColor!==null,instancingMorph:Oe&&H.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ae===null?r.outputColorSpace:ae.isXRRenderTarget===!0?ae.texture.colorSpace:En,alphaToCoverage:!!x.alphaToCoverage,map:Ve,matcap:N,envMap:He,envMapMode:He&&$.mapping,envMapCubeUVHeight:X,aoMap:ke,lightMap:Je,bumpMap:ye,normalMap:Ge,displacementMap:d&&Fe,emissiveMap:Pe,normalMapObjectSpace:Ge&&x.normalMapType===su,normalMapTangentSpace:Ge&&x.normalMapType===Fc,metalnessMap:it,roughnessMap:I,anisotropy:S,anisotropyMap:re,clearcoat:B,clearcoatMap:se,clearcoatNormalMap:Ie,clearcoatRoughnessMap:ne,dispersion:Z,iridescence:Q,iridescenceMap:me,iridescenceThicknessMap:ze,sheen:ee,sheenColorMap:we,sheenRoughnessMap:ce,specularMap:Le,specularColorMap:De,specularIntensityMap:st,transmission:ve,transmissionMap:_,thicknessMap:V,gradientMap:F,opaque:x.transparent===!1&&x.blending===Bn&&x.alphaToCoverage===!1,alphaMap:W,alphaTest:J,alphaHash:_e,combine:x.combine,mapUv:Ve&&v(x.map.channel),aoMapUv:ke&&v(x.aoMap.channel),lightMapUv:Je&&v(x.lightMap.channel),bumpMapUv:ye&&v(x.bumpMap.channel),normalMapUv:Ge&&v(x.normalMap.channel),displacementMapUv:Fe&&v(x.displacementMap.channel),emissiveMapUv:Pe&&v(x.emissiveMap.channel),metalnessMapUv:it&&v(x.metalnessMap.channel),roughnessMapUv:I&&v(x.roughnessMap.channel),anisotropyMapUv:re&&v(x.anisotropyMap.channel),clearcoatMapUv:se&&v(x.clearcoatMap.channel),clearcoatNormalMapUv:Ie&&v(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ne&&v(x.clearcoatRoughnessMap.channel),iridescenceMapUv:me&&v(x.iridescenceMap.channel),iridescenceThicknessMapUv:ze&&v(x.iridescenceThicknessMap.channel),sheenColorMapUv:we&&v(x.sheenColorMap.channel),sheenRoughnessMapUv:ce&&v(x.sheenRoughnessMap.channel),specularMapUv:Le&&v(x.specularMap.channel),specularColorMapUv:De&&v(x.specularColorMap.channel),specularIntensityMapUv:st&&v(x.specularIntensityMap.channel),transmissionMapUv:_&&v(x.transmissionMap.channel),thicknessMapUv:V&&v(x.thicknessMap.channel),alphaMapUv:W&&v(x.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Ge||S),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!Y.attributes.uv&&(Ve||W),fog:!!K,useFog:x.fog===!0,fogExp2:!!K&&K.isFogExp2,flatShading:x.flatShading===!0,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:H.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:pe,morphTextureStride:Be,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:x.dithering,shadowMapEnabled:r.shadowMap.enabled&&L.length>0,shadowMapType:r.shadowMap.type,toneMapping:rt,decodeVideoTexture:Ve&&x.map.isVideoTexture===!0&&qe.getTransfer(x.map.colorSpace)===et,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===rn,flipSided:x.side===Ct,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Ce&&x.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:Ce&&x.extensions.multiDraw===!0&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return lt.vertexUv1s=l.has(1),lt.vertexUv2s=l.has(2),lt.vertexUv3s=l.has(3),l.clear(),lt}function m(x){const y=[];if(x.shaderID?y.push(x.shaderID):(y.push(x.customVertexShaderID),y.push(x.customFragmentShaderID)),x.defines!==void 0)for(const L in x.defines)y.push(L),y.push(x.defines[L]);return x.isRawShaderMaterial===!1&&(b(y,x),M(y,x),y.push(r.outputColorSpace)),y.push(x.customProgramCacheKey),y.join()}function b(x,y){x.push(y.precision),x.push(y.outputColorSpace),x.push(y.envMapMode),x.push(y.envMapCubeUVHeight),x.push(y.mapUv),x.push(y.alphaMapUv),x.push(y.lightMapUv),x.push(y.aoMapUv),x.push(y.bumpMapUv),x.push(y.normalMapUv),x.push(y.displacementMapUv),x.push(y.emissiveMapUv),x.push(y.metalnessMapUv),x.push(y.roughnessMapUv),x.push(y.anisotropyMapUv),x.push(y.clearcoatMapUv),x.push(y.clearcoatNormalMapUv),x.push(y.clearcoatRoughnessMapUv),x.push(y.iridescenceMapUv),x.push(y.iridescenceThicknessMapUv),x.push(y.sheenColorMapUv),x.push(y.sheenRoughnessMapUv),x.push(y.specularMapUv),x.push(y.specularColorMapUv),x.push(y.specularIntensityMapUv),x.push(y.transmissionMapUv),x.push(y.thicknessMapUv),x.push(y.combine),x.push(y.fogExp2),x.push(y.sizeAttenuation),x.push(y.morphTargetsCount),x.push(y.morphAttributeCount),x.push(y.numDirLights),x.push(y.numPointLights),x.push(y.numSpotLights),x.push(y.numSpotLightMaps),x.push(y.numHemiLights),x.push(y.numRectAreaLights),x.push(y.numDirLightShadows),x.push(y.numPointLightShadows),x.push(y.numSpotLightShadows),x.push(y.numSpotLightShadowsWithMaps),x.push(y.numLightProbes),x.push(y.shadowMapType),x.push(y.toneMapping),x.push(y.numClippingPlanes),x.push(y.numClipIntersection),x.push(y.depthPacking)}function M(x,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),x.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.skinning&&a.enable(4),y.morphTargets&&a.enable(5),y.morphNormals&&a.enable(6),y.morphColors&&a.enable(7),y.premultipliedAlpha&&a.enable(8),y.shadowMapEnabled&&a.enable(9),y.doubleSided&&a.enable(10),y.flipSided&&a.enable(11),y.useDepthPacking&&a.enable(12),y.dithering&&a.enable(13),y.transmission&&a.enable(14),y.sheen&&a.enable(15),y.opaque&&a.enable(16),y.pointsUvs&&a.enable(17),y.decodeVideoTexture&&a.enable(18),y.alphaToCoverage&&a.enable(19),x.push(a.mask)}function T(x){const y=g[x.type];let L;if(y){const G=jt[y];L=Du.clone(G.uniforms)}else L=x.uniforms;return L}function R(x,y){let L;for(let G=0,H=h.length;G<H;G++){const K=h[G];if(K.cacheKey===y){L=K,++L.usedTimes;break}}return L===void 0&&(L=new $m(r,y,x,s),h.push(L)),L}function E(x){if(--x.usedTimes===0){const y=h.indexOf(x);h[y]=h[h.length-1],h.pop(),x.destroy()}}function A(x){c.remove(x)}function P(){c.dispose()}return{getParameters:p,getProgramCacheKey:m,getUniforms:T,acquireProgram:R,releaseProgram:E,releaseShaderCache:A,programs:h,dispose:P}}function Zm(){let r=new WeakMap;function e(s){let o=r.get(s);return o===void 0&&(o={},r.set(s,o)),o}function t(s){r.delete(s)}function n(s,o,a){r.get(s)[o]=a}function i(){r=new WeakMap}return{get:e,remove:t,update:n,dispose:i}}function Jm(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function ic(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function sc(){const r=[];let e=0;const t=[],n=[],i=[];function s(){e=0,t.length=0,n.length=0,i.length=0}function o(u,d,f,g,v,p){let m=r[e];return m===void 0?(m={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:p},r[e]=m):(m.id=u.id,m.object=u,m.geometry=d,m.material=f,m.groupOrder=g,m.renderOrder=u.renderOrder,m.z=v,m.group=p),e++,m}function a(u,d,f,g,v,p){const m=o(u,d,f,g,v,p);f.transmission>0?n.push(m):f.transparent===!0?i.push(m):t.push(m)}function c(u,d,f,g,v,p){const m=o(u,d,f,g,v,p);f.transmission>0?n.unshift(m):f.transparent===!0?i.unshift(m):t.unshift(m)}function l(u,d){t.length>1&&t.sort(u||Jm),n.length>1&&n.sort(d||ic),i.length>1&&i.sort(d||ic)}function h(){for(let u=e,d=r.length;u<d;u++){const f=r[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:i,init:s,push:a,unshift:c,finish:h,sort:l}}function Qm(){let r=new WeakMap;function e(n,i){const s=r.get(n);let o;return s===void 0?(o=new sc,r.set(n,[o])):i>=s.length?(o=new sc,s.push(o)):o=s[i],o}function t(){r=new WeakMap}return{get:e,dispose:t}}function eg(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new Ee};break;case"SpotLight":t={position:new D,direction:new D,color:new Ee,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Ee,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Ee,groundColor:new Ee};break;case"RectAreaLight":t={color:new Ee,position:new D,halfWidth:new D,halfHeight:new D};break}return r[e.id]=t,t}}}function tg(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=t,t}}}let ng=0;function ig(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function sg(r){const e=new eg,t=tg(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new D);const i=new D,s=new Qe,o=new Qe;function a(l){let h=0,u=0,d=0;for(let x=0;x<9;x++)n.probe[x].set(0,0,0);let f=0,g=0,v=0,p=0,m=0,b=0,M=0,T=0,R=0,E=0,A=0;l.sort(ig);for(let x=0,y=l.length;x<y;x++){const L=l[x],G=L.color,H=L.intensity,K=L.distance,Y=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)h+=G.r*H,u+=G.g*H,d+=G.b*H;else if(L.isLightProbe){for(let j=0;j<9;j++)n.probe[j].addScaledVector(L.sh.coefficients[j],H);A++}else if(L.isDirectionalLight){const j=e.get(L);if(j.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const $=L.shadow,X=t.get(L);X.shadowBias=$.bias,X.shadowNormalBias=$.normalBias,X.shadowRadius=$.radius,X.shadowMapSize=$.mapSize,n.directionalShadow[f]=X,n.directionalShadowMap[f]=Y,n.directionalShadowMatrix[f]=L.shadow.matrix,b++}n.directional[f]=j,f++}else if(L.isSpotLight){const j=e.get(L);j.position.setFromMatrixPosition(L.matrixWorld),j.color.copy(G).multiplyScalar(H),j.distance=K,j.coneCos=Math.cos(L.angle),j.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),j.decay=L.decay,n.spot[v]=j;const $=L.shadow;if(L.map&&(n.spotLightMap[R]=L.map,R++,$.updateMatrices(L),L.castShadow&&E++),n.spotLightMatrix[v]=$.matrix,L.castShadow){const X=t.get(L);X.shadowBias=$.bias,X.shadowNormalBias=$.normalBias,X.shadowRadius=$.radius,X.shadowMapSize=$.mapSize,n.spotShadow[v]=X,n.spotShadowMap[v]=Y,T++}v++}else if(L.isRectAreaLight){const j=e.get(L);j.color.copy(G).multiplyScalar(H),j.halfWidth.set(L.width*.5,0,0),j.halfHeight.set(0,L.height*.5,0),n.rectArea[p]=j,p++}else if(L.isPointLight){const j=e.get(L);if(j.color.copy(L.color).multiplyScalar(L.intensity),j.distance=L.distance,j.decay=L.decay,L.castShadow){const $=L.shadow,X=t.get(L);X.shadowBias=$.bias,X.shadowNormalBias=$.normalBias,X.shadowRadius=$.radius,X.shadowMapSize=$.mapSize,X.shadowCameraNear=$.camera.near,X.shadowCameraFar=$.camera.far,n.pointShadow[g]=X,n.pointShadowMap[g]=Y,n.pointShadowMatrix[g]=L.shadow.matrix,M++}n.point[g]=j,g++}else if(L.isHemisphereLight){const j=e.get(L);j.skyColor.copy(L.color).multiplyScalar(H),j.groundColor.copy(L.groundColor).multiplyScalar(H),n.hemi[m]=j,m++}}p>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=oe.LTC_FLOAT_1,n.rectAreaLTC2=oe.LTC_FLOAT_2):(n.rectAreaLTC1=oe.LTC_HALF_1,n.rectAreaLTC2=oe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const P=n.hash;(P.directionalLength!==f||P.pointLength!==g||P.spotLength!==v||P.rectAreaLength!==p||P.hemiLength!==m||P.numDirectionalShadows!==b||P.numPointShadows!==M||P.numSpotShadows!==T||P.numSpotMaps!==R||P.numLightProbes!==A)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=p,n.point.length=g,n.hemi.length=m,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=T,n.spotShadowMap.length=T,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=T+R-E,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=A,P.directionalLength=f,P.pointLength=g,P.spotLength=v,P.rectAreaLength=p,P.hemiLength=m,P.numDirectionalShadows=b,P.numPointShadows=M,P.numSpotShadows=T,P.numSpotMaps=R,P.numLightProbes=A,n.version=ng++)}function c(l,h){let u=0,d=0,f=0,g=0,v=0;const p=h.matrixWorldInverse;for(let m=0,b=l.length;m<b;m++){const M=l[m];if(M.isDirectionalLight){const T=n.directional[u];T.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),T.direction.sub(i),T.direction.transformDirection(p),u++}else if(M.isSpotLight){const T=n.spot[f];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(p),T.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),T.direction.sub(i),T.direction.transformDirection(p),f++}else if(M.isRectAreaLight){const T=n.rectArea[g];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(p),o.identity(),s.copy(M.matrixWorld),s.premultiply(p),o.extractRotation(s),T.halfWidth.set(M.width*.5,0,0),T.halfHeight.set(0,M.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),g++}else if(M.isPointLight){const T=n.point[d];T.position.setFromMatrixPosition(M.matrixWorld),T.position.applyMatrix4(p),d++}else if(M.isHemisphereLight){const T=n.hemi[v];T.direction.setFromMatrixPosition(M.matrixWorld),T.direction.transformDirection(p),v++}}}return{setup:a,setupView:c,state:n}}function rc(r){const e=new sg(r),t=[],n=[];function i(h){l.camera=h,t.length=0,n.length=0}function s(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}const l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:a,setupLightsView:c,pushLight:s,pushShadow:o}}function rg(r){let e=new WeakMap;function t(i,s=0){const o=e.get(i);let a;return o===void 0?(a=new rc(r),e.set(i,[a])):s>=o.length?(a=new rc(r),o.push(a)):a=o[s],a}function n(){e=new WeakMap}return{get:t,dispose:n}}class og extends Wn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=nu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class ag extends Wn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const cg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,lg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function hg(r,e,t){let n=new Eo;const i=new Me,s=new Me,o=new nt,a=new og({depthPacking:iu}),c=new ag,l={},h=t.maxTextureSize,u={[an]:Ct,[Ct]:an,[rn]:rn},d=new bn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Me},radius:{value:4}},vertexShader:cg,fragmentShader:lg}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new ct;g.setAttribute("position",new Yt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new At(g,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Cc;let m=this.type;this.render=function(E,A,P){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||E.length===0)return;const x=r.getRenderTarget(),y=r.getActiveCubeFace(),L=r.getActiveMipmapLevel(),G=r.state;G.setBlending(yn),G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);const H=m!==sn&&this.type===sn,K=m===sn&&this.type!==sn;for(let Y=0,j=E.length;Y<j;Y++){const $=E[Y],X=$.shadow;if(X===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;i.copy(X.mapSize);const le=X.getFrameExtents();if(i.multiply(le),s.copy(X.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/le.x),i.x=s.x*le.x,X.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/le.y),i.y=s.y*le.y,X.mapSize.y=s.y)),X.map===null||H===!0||K===!0){const pe=this.type!==sn?{minFilter:kt,magFilter:kt}:{};X.map!==null&&X.map.dispose(),X.map=new Vn(i.x,i.y,pe),X.map.texture.name=$.name+".shadowMap",X.camera.updateProjectionMatrix()}r.setRenderTarget(X.map),r.clear();const ue=X.getViewportCount();for(let pe=0;pe<ue;pe++){const Be=X.getViewport(pe);o.set(s.x*Be.x,s.y*Be.y,s.x*Be.z,s.y*Be.w),G.viewport(o),X.updateMatrices($,pe),n=X.getFrustum(),T(A,P,X.camera,$,this.type)}X.isPointLightShadow!==!0&&this.type===sn&&b(X,P),X.needsUpdate=!1}m=this.type,p.needsUpdate=!1,r.setRenderTarget(x,y,L)};function b(E,A){const P=e.update(v);d.defines.VSM_SAMPLES!==E.blurSamples&&(d.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Vn(i.x,i.y)),d.uniforms.shadow_pass.value=E.map.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,r.setRenderTarget(E.mapPass),r.clear(),r.renderBufferDirect(A,null,P,d,v,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,r.setRenderTarget(E.map),r.clear(),r.renderBufferDirect(A,null,P,f,v,null)}function M(E,A,P,x){let y=null;const L=P.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(L!==void 0)y=L;else if(y=P.isPointLight===!0?c:a,r.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const G=y.uuid,H=A.uuid;let K=l[G];K===void 0&&(K={},l[G]=K);let Y=K[H];Y===void 0&&(Y=y.clone(),K[H]=Y,A.addEventListener("dispose",R)),y=Y}if(y.visible=A.visible,y.wireframe=A.wireframe,x===sn?y.side=A.shadowSide!==null?A.shadowSide:A.side:y.side=A.shadowSide!==null?A.shadowSide:u[A.side],y.alphaMap=A.alphaMap,y.alphaTest=A.alphaTest,y.map=A.map,y.clipShadows=A.clipShadows,y.clippingPlanes=A.clippingPlanes,y.clipIntersection=A.clipIntersection,y.displacementMap=A.displacementMap,y.displacementScale=A.displacementScale,y.displacementBias=A.displacementBias,y.wireframeLinewidth=A.wireframeLinewidth,y.linewidth=A.linewidth,P.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const G=r.properties.get(y);G.light=P}return y}function T(E,A,P,x,y){if(E.visible===!1)return;if(E.layers.test(A.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&y===sn)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,E.matrixWorld);const H=e.update(E),K=E.material;if(Array.isArray(K)){const Y=H.groups;for(let j=0,$=Y.length;j<$;j++){const X=Y[j],le=K[X.materialIndex];if(le&&le.visible){const ue=M(E,le,x,y);E.onBeforeShadow(r,E,A,P,H,ue,X),r.renderBufferDirect(P,null,H,ue,E,X),E.onAfterShadow(r,E,A,P,H,ue,X)}}}else if(K.visible){const Y=M(E,K,x,y);E.onBeforeShadow(r,E,A,P,H,Y,null),r.renderBufferDirect(P,null,H,Y,E,null),E.onAfterShadow(r,E,A,P,H,Y,null)}}const G=E.children;for(let H=0,K=G.length;H<K;H++)T(G[H],A,P,x,y)}function R(E){E.target.removeEventListener("dispose",R);for(const P in l){const x=l[P],y=E.target.uuid;y in x&&(x[y].dispose(),delete x[y])}}}function ug(r){function e(){let _=!1;const V=new nt;let F=null;const W=new nt(0,0,0,0);return{setMask:function(J){F!==J&&!_&&(r.colorMask(J,J,J,J),F=J)},setLocked:function(J){_=J},setClear:function(J,_e,Ce,rt,lt){lt===!0&&(J*=rt,_e*=rt,Ce*=rt),V.set(J,_e,Ce,rt),W.equals(V)===!1&&(r.clearColor(J,_e,Ce,rt),W.copy(V))},reset:function(){_=!1,F=null,W.set(-1,0,0,0)}}}function t(){let _=!1,V=null,F=null,W=null;return{setTest:function(J){J?de(r.DEPTH_TEST):ae(r.DEPTH_TEST)},setMask:function(J){V!==J&&!_&&(r.depthMask(J),V=J)},setFunc:function(J){if(F!==J){switch(J){case Rh:r.depthFunc(r.NEVER);break;case Ph:r.depthFunc(r.ALWAYS);break;case Ih:r.depthFunc(r.LESS);break;case ks:r.depthFunc(r.LEQUAL);break;case Lh:r.depthFunc(r.EQUAL);break;case Dh:r.depthFunc(r.GEQUAL);break;case Nh:r.depthFunc(r.GREATER);break;case Uh:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}F=J}},setLocked:function(J){_=J},setClear:function(J){W!==J&&(r.clearDepth(J),W=J)},reset:function(){_=!1,V=null,F=null,W=null}}}function n(){let _=!1,V=null,F=null,W=null,J=null,_e=null,Ce=null,rt=null,lt=null;return{setTest:function(Xe){_||(Xe?de(r.STENCIL_TEST):ae(r.STENCIL_TEST))},setMask:function(Xe){V!==Xe&&!_&&(r.stencilMask(Xe),V=Xe)},setFunc:function(Xe,ht,ut){(F!==Xe||W!==ht||J!==ut)&&(r.stencilFunc(Xe,ht,ut),F=Xe,W=ht,J=ut)},setOp:function(Xe,ht,ut){(_e!==Xe||Ce!==ht||rt!==ut)&&(r.stencilOp(Xe,ht,ut),_e=Xe,Ce=ht,rt=ut)},setLocked:function(Xe){_=Xe},setClear:function(Xe){lt!==Xe&&(r.clearStencil(Xe),lt=Xe)},reset:function(){_=!1,V=null,F=null,W=null,J=null,_e=null,Ce=null,rt=null,lt=null}}}const i=new e,s=new t,o=new n,a=new WeakMap,c=new WeakMap;let l={},h={},u=new WeakMap,d=[],f=null,g=!1,v=null,p=null,m=null,b=null,M=null,T=null,R=null,E=new Ee(0,0,0),A=0,P=!1,x=null,y=null,L=null,G=null,H=null;const K=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let Y=!1,j=0;const $=r.getParameter(r.VERSION);$.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec($)[1]),Y=j>=1):$.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),Y=j>=2);let X=null,le={};const ue=r.getParameter(r.SCISSOR_BOX),pe=r.getParameter(r.VIEWPORT),Be=new nt().fromArray(ue),We=new nt().fromArray(pe);function q(_,V,F,W){const J=new Uint8Array(4),_e=r.createTexture();r.bindTexture(_,_e),r.texParameteri(_,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(_,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let Ce=0;Ce<F;Ce++)_===r.TEXTURE_3D||_===r.TEXTURE_2D_ARRAY?r.texImage3D(V,0,r.RGBA,1,1,W,0,r.RGBA,r.UNSIGNED_BYTE,J):r.texImage2D(V+Ce,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,J);return _e}const te={};te[r.TEXTURE_2D]=q(r.TEXTURE_2D,r.TEXTURE_2D,1),te[r.TEXTURE_CUBE_MAP]=q(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),te[r.TEXTURE_2D_ARRAY]=q(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),te[r.TEXTURE_3D]=q(r.TEXTURE_3D,r.TEXTURE_3D,1,1),i.setClear(0,0,0,1),s.setClear(1),o.setClear(0),de(r.DEPTH_TEST),s.setFunc(ks),ye(!1),Ge(Vo),de(r.CULL_FACE),ke(yn);function de(_){l[_]!==!0&&(r.enable(_),l[_]=!0)}function ae(_){l[_]!==!1&&(r.disable(_),l[_]=!1)}function Oe(_,V){return h[_]!==V?(r.bindFramebuffer(_,V),h[_]=V,_===r.DRAW_FRAMEBUFFER&&(h[r.FRAMEBUFFER]=V),_===r.FRAMEBUFFER&&(h[r.DRAW_FRAMEBUFFER]=V),!0):!1}function Re(_,V){let F=d,W=!1;if(_){F=u.get(V),F===void 0&&(F=[],u.set(V,F));const J=_.textures;if(F.length!==J.length||F[0]!==r.COLOR_ATTACHMENT0){for(let _e=0,Ce=J.length;_e<Ce;_e++)F[_e]=r.COLOR_ATTACHMENT0+_e;F.length=J.length,W=!0}}else F[0]!==r.BACK&&(F[0]=r.BACK,W=!0);W&&r.drawBuffers(F)}function Ve(_){return f!==_?(r.useProgram(_),f=_,!0):!1}const N={[On]:r.FUNC_ADD,[dh]:r.FUNC_SUBTRACT,[fh]:r.FUNC_REVERSE_SUBTRACT};N[ph]=r.MIN,N[mh]=r.MAX;const He={[gh]:r.ZERO,[vh]:r.ONE,[_h]:r.SRC_COLOR,[Kr]:r.SRC_ALPHA,[Eh]:r.SRC_ALPHA_SATURATE,[Sh]:r.DST_COLOR,[yh]:r.DST_ALPHA,[xh]:r.ONE_MINUS_SRC_COLOR,[Zr]:r.ONE_MINUS_SRC_ALPHA,[bh]:r.ONE_MINUS_DST_COLOR,[Mh]:r.ONE_MINUS_DST_ALPHA,[wh]:r.CONSTANT_COLOR,[Th]:r.ONE_MINUS_CONSTANT_COLOR,[Ah]:r.CONSTANT_ALPHA,[Ch]:r.ONE_MINUS_CONSTANT_ALPHA};function ke(_,V,F,W,J,_e,Ce,rt,lt,Xe){if(_===yn){g===!0&&(ae(r.BLEND),g=!1);return}if(g===!1&&(de(r.BLEND),g=!0),_!==uh){if(_!==v||Xe!==P){if((p!==On||M!==On)&&(r.blendEquation(r.FUNC_ADD),p=On,M=On),Xe)switch(_){case Bn:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case zs:r.blendFunc(r.ONE,r.ONE);break;case Ho:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Go:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",_);break}else switch(_){case Bn:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case zs:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case Ho:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Go:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",_);break}m=null,b=null,T=null,R=null,E.set(0,0,0),A=0,v=_,P=Xe}return}J=J||V,_e=_e||F,Ce=Ce||W,(V!==p||J!==M)&&(r.blendEquationSeparate(N[V],N[J]),p=V,M=J),(F!==m||W!==b||_e!==T||Ce!==R)&&(r.blendFuncSeparate(He[F],He[W],He[_e],He[Ce]),m=F,b=W,T=_e,R=Ce),(rt.equals(E)===!1||lt!==A)&&(r.blendColor(rt.r,rt.g,rt.b,lt),E.copy(rt),A=lt),v=_,P=!1}function Je(_,V){_.side===rn?ae(r.CULL_FACE):de(r.CULL_FACE);let F=_.side===Ct;V&&(F=!F),ye(F),_.blending===Bn&&_.transparent===!1?ke(yn):ke(_.blending,_.blendEquation,_.blendSrc,_.blendDst,_.blendEquationAlpha,_.blendSrcAlpha,_.blendDstAlpha,_.blendColor,_.blendAlpha,_.premultipliedAlpha),s.setFunc(_.depthFunc),s.setTest(_.depthTest),s.setMask(_.depthWrite),i.setMask(_.colorWrite);const W=_.stencilWrite;o.setTest(W),W&&(o.setMask(_.stencilWriteMask),o.setFunc(_.stencilFunc,_.stencilRef,_.stencilFuncMask),o.setOp(_.stencilFail,_.stencilZFail,_.stencilZPass)),Pe(_.polygonOffset,_.polygonOffsetFactor,_.polygonOffsetUnits),_.alphaToCoverage===!0?de(r.SAMPLE_ALPHA_TO_COVERAGE):ae(r.SAMPLE_ALPHA_TO_COVERAGE)}function ye(_){x!==_&&(_?r.frontFace(r.CW):r.frontFace(r.CCW),x=_)}function Ge(_){_!==ch?(de(r.CULL_FACE),_!==y&&(_===Vo?r.cullFace(r.BACK):_===lh?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):ae(r.CULL_FACE),y=_}function Fe(_){_!==L&&(Y&&r.lineWidth(_),L=_)}function Pe(_,V,F){_?(de(r.POLYGON_OFFSET_FILL),(G!==V||H!==F)&&(r.polygonOffset(V,F),G=V,H=F)):ae(r.POLYGON_OFFSET_FILL)}function it(_){_?de(r.SCISSOR_TEST):ae(r.SCISSOR_TEST)}function I(_){_===void 0&&(_=r.TEXTURE0+K-1),X!==_&&(r.activeTexture(_),X=_)}function S(_,V,F){F===void 0&&(X===null?F=r.TEXTURE0+K-1:F=X);let W=le[F];W===void 0&&(W={type:void 0,texture:void 0},le[F]=W),(W.type!==_||W.texture!==V)&&(X!==F&&(r.activeTexture(F),X=F),r.bindTexture(_,V||te[_]),W.type=_,W.texture=V)}function B(){const _=le[X];_!==void 0&&_.type!==void 0&&(r.bindTexture(_.type,null),_.type=void 0,_.texture=void 0)}function Z(){try{r.compressedTexImage2D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function Q(){try{r.compressedTexImage3D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function ee(){try{r.texSubImage2D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function ve(){try{r.texSubImage3D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function re(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function se(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function Ie(){try{r.texStorage2D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function ne(){try{r.texStorage3D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function me(){try{r.texImage2D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function ze(){try{r.texImage3D.apply(r,arguments)}catch(_){console.error("THREE.WebGLState:",_)}}function we(_){Be.equals(_)===!1&&(r.scissor(_.x,_.y,_.z,_.w),Be.copy(_))}function ce(_){We.equals(_)===!1&&(r.viewport(_.x,_.y,_.z,_.w),We.copy(_))}function Le(_,V){let F=c.get(V);F===void 0&&(F=new WeakMap,c.set(V,F));let W=F.get(_);W===void 0&&(W=r.getUniformBlockIndex(V,_.name),F.set(_,W))}function De(_,V){const W=c.get(V).get(_);a.get(V)!==W&&(r.uniformBlockBinding(V,W,_.__bindingPointIndex),a.set(V,W))}function st(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),l={},X=null,le={},h={},u=new WeakMap,d=[],f=null,g=!1,v=null,p=null,m=null,b=null,M=null,T=null,R=null,E=new Ee(0,0,0),A=0,P=!1,x=null,y=null,L=null,G=null,H=null,Be.set(0,0,r.canvas.width,r.canvas.height),We.set(0,0,r.canvas.width,r.canvas.height),i.reset(),s.reset(),o.reset()}return{buffers:{color:i,depth:s,stencil:o},enable:de,disable:ae,bindFramebuffer:Oe,drawBuffers:Re,useProgram:Ve,setBlending:ke,setMaterial:Je,setFlipSided:ye,setCullFace:Ge,setLineWidth:Fe,setPolygonOffset:Pe,setScissorTest:it,activeTexture:I,bindTexture:S,unbindTexture:B,compressedTexImage2D:Z,compressedTexImage3D:Q,texImage2D:me,texImage3D:ze,updateUBOMapping:Le,uniformBlockBinding:De,texStorage2D:Ie,texStorage3D:ne,texSubImage2D:ee,texSubImage3D:ve,compressedTexSubImage2D:re,compressedTexSubImage3D:se,scissor:we,viewport:ce,reset:st}}function dg(r,e,t,n,i,s,o){const a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Me,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,S){return f?new OffscreenCanvas(I,S):Xs("canvas")}function v(I,S,B){let Z=1;const Q=it(I);if((Q.width>B||Q.height>B)&&(Z=B/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){const ee=Math.floor(Z*Q.width),ve=Math.floor(Z*Q.height);u===void 0&&(u=g(ee,ve));const re=S?g(ee,ve):u;return re.width=ee,re.height=ve,re.getContext("2d").drawImage(I,0,0,ee,ve),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+ee+"x"+ve+")."),re}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),I;return I}function p(I){return I.generateMipmaps&&I.minFilter!==kt&&I.minFilter!==Gt}function m(I){r.generateMipmap(I)}function b(I,S,B,Z,Q=!1){if(I!==null){if(r[I]!==void 0)return r[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let ee=S;if(S===r.RED&&(B===r.FLOAT&&(ee=r.R32F),B===r.HALF_FLOAT&&(ee=r.R16F),B===r.UNSIGNED_BYTE&&(ee=r.R8)),S===r.RED_INTEGER&&(B===r.UNSIGNED_BYTE&&(ee=r.R8UI),B===r.UNSIGNED_SHORT&&(ee=r.R16UI),B===r.UNSIGNED_INT&&(ee=r.R32UI),B===r.BYTE&&(ee=r.R8I),B===r.SHORT&&(ee=r.R16I),B===r.INT&&(ee=r.R32I)),S===r.RG&&(B===r.FLOAT&&(ee=r.RG32F),B===r.HALF_FLOAT&&(ee=r.RG16F),B===r.UNSIGNED_BYTE&&(ee=r.RG8)),S===r.RG_INTEGER&&(B===r.UNSIGNED_BYTE&&(ee=r.RG8UI),B===r.UNSIGNED_SHORT&&(ee=r.RG16UI),B===r.UNSIGNED_INT&&(ee=r.RG32UI),B===r.BYTE&&(ee=r.RG8I),B===r.SHORT&&(ee=r.RG16I),B===r.INT&&(ee=r.RG32I)),S===r.RGB&&B===r.UNSIGNED_INT_5_9_9_9_REV&&(ee=r.RGB9_E5),S===r.RGBA){const ve=Q?Vs:qe.getTransfer(Z);B===r.FLOAT&&(ee=r.RGBA32F),B===r.HALF_FLOAT&&(ee=r.RGBA16F),B===r.UNSIGNED_BYTE&&(ee=ve===et?r.SRGB8_ALPHA8:r.RGBA8),B===r.UNSIGNED_SHORT_4_4_4_4&&(ee=r.RGBA4),B===r.UNSIGNED_SHORT_5_5_5_1&&(ee=r.RGB5_A1)}return(ee===r.R16F||ee===r.R32F||ee===r.RG16F||ee===r.RG32F||ee===r.RGBA16F||ee===r.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function M(I,S){let B;return I?S===null||S===xi||S===yi?B=r.DEPTH24_STENCIL8:S===xn?B=r.DEPTH32F_STENCIL8:S===Bs&&(B=r.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===xi||S===yi?B=r.DEPTH_COMPONENT24:S===xn?B=r.DEPTH_COMPONENT32F:S===Bs&&(B=r.DEPTH_COMPONENT16),B}function T(I,S){return p(I)===!0||I.isFramebufferTexture&&I.minFilter!==kt&&I.minFilter!==Gt?Math.log2(Math.max(S.width,S.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?S.mipmaps.length:1}function R(I){const S=I.target;S.removeEventListener("dispose",R),A(S),S.isVideoTexture&&h.delete(S)}function E(I){const S=I.target;S.removeEventListener("dispose",E),x(S)}function A(I){const S=n.get(I);if(S.__webglInit===void 0)return;const B=I.source,Z=d.get(B);if(Z){const Q=Z[S.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&P(I),Object.keys(Z).length===0&&d.delete(B)}n.remove(I)}function P(I){const S=n.get(I);r.deleteTexture(S.__webglTexture);const B=I.source,Z=d.get(B);delete Z[S.__cacheKey],o.memory.textures--}function x(I){const S=n.get(I);if(I.depthTexture&&I.depthTexture.dispose(),I.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(S.__webglFramebuffer[Z]))for(let Q=0;Q<S.__webglFramebuffer[Z].length;Q++)r.deleteFramebuffer(S.__webglFramebuffer[Z][Q]);else r.deleteFramebuffer(S.__webglFramebuffer[Z]);S.__webglDepthbuffer&&r.deleteRenderbuffer(S.__webglDepthbuffer[Z])}else{if(Array.isArray(S.__webglFramebuffer))for(let Z=0;Z<S.__webglFramebuffer.length;Z++)r.deleteFramebuffer(S.__webglFramebuffer[Z]);else r.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&r.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&r.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let Z=0;Z<S.__webglColorRenderbuffer.length;Z++)S.__webglColorRenderbuffer[Z]&&r.deleteRenderbuffer(S.__webglColorRenderbuffer[Z]);S.__webglDepthRenderbuffer&&r.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const B=I.textures;for(let Z=0,Q=B.length;Z<Q;Z++){const ee=n.get(B[Z]);ee.__webglTexture&&(r.deleteTexture(ee.__webglTexture),o.memory.textures--),n.remove(B[Z])}n.remove(I)}let y=0;function L(){y=0}function G(){const I=y;return I>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+i.maxTextures),y+=1,I}function H(I){const S=[];return S.push(I.wrapS),S.push(I.wrapT),S.push(I.wrapR||0),S.push(I.magFilter),S.push(I.minFilter),S.push(I.anisotropy),S.push(I.internalFormat),S.push(I.format),S.push(I.type),S.push(I.generateMipmaps),S.push(I.premultiplyAlpha),S.push(I.flipY),S.push(I.unpackAlignment),S.push(I.colorSpace),S.join()}function K(I,S){const B=n.get(I);if(I.isVideoTexture&&Fe(I),I.isRenderTargetTexture===!1&&I.version>0&&B.__version!==I.version){const Z=I.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{We(B,I,S);return}}t.bindTexture(r.TEXTURE_2D,B.__webglTexture,r.TEXTURE0+S)}function Y(I,S){const B=n.get(I);if(I.version>0&&B.__version!==I.version){We(B,I,S);return}t.bindTexture(r.TEXTURE_2D_ARRAY,B.__webglTexture,r.TEXTURE0+S)}function j(I,S){const B=n.get(I);if(I.version>0&&B.__version!==I.version){We(B,I,S);return}t.bindTexture(r.TEXTURE_3D,B.__webglTexture,r.TEXTURE0+S)}function $(I,S){const B=n.get(I);if(I.version>0&&B.__version!==I.version){q(B,I,S);return}t.bindTexture(r.TEXTURE_CUBE_MAP,B.__webglTexture,r.TEXTURE0+S)}const X={[eo]:r.REPEAT,[zn]:r.CLAMP_TO_EDGE,[to]:r.MIRRORED_REPEAT},le={[kt]:r.NEAREST,[Xh]:r.NEAREST_MIPMAP_NEAREST,[Zi]:r.NEAREST_MIPMAP_LINEAR,[Gt]:r.LINEAR,[ar]:r.LINEAR_MIPMAP_NEAREST,[kn]:r.LINEAR_MIPMAP_LINEAR},ue={[ru]:r.NEVER,[uu]:r.ALWAYS,[ou]:r.LESS,[zc]:r.LEQUAL,[au]:r.EQUAL,[hu]:r.GEQUAL,[cu]:r.GREATER,[lu]:r.NOTEQUAL};function pe(I,S){if(S.type===xn&&e.has("OES_texture_float_linear")===!1&&(S.magFilter===Gt||S.magFilter===ar||S.magFilter===Zi||S.magFilter===kn||S.minFilter===Gt||S.minFilter===ar||S.minFilter===Zi||S.minFilter===kn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(I,r.TEXTURE_WRAP_S,X[S.wrapS]),r.texParameteri(I,r.TEXTURE_WRAP_T,X[S.wrapT]),(I===r.TEXTURE_3D||I===r.TEXTURE_2D_ARRAY)&&r.texParameteri(I,r.TEXTURE_WRAP_R,X[S.wrapR]),r.texParameteri(I,r.TEXTURE_MAG_FILTER,le[S.magFilter]),r.texParameteri(I,r.TEXTURE_MIN_FILTER,le[S.minFilter]),S.compareFunction&&(r.texParameteri(I,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(I,r.TEXTURE_COMPARE_FUNC,ue[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===kt||S.minFilter!==Zi&&S.minFilter!==kn||S.type===xn&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const B=e.get("EXT_texture_filter_anisotropic");r.texParameterf(I,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function Be(I,S){let B=!1;I.__webglInit===void 0&&(I.__webglInit=!0,S.addEventListener("dispose",R));const Z=S.source;let Q=d.get(Z);Q===void 0&&(Q={},d.set(Z,Q));const ee=H(S);if(ee!==I.__cacheKey){Q[ee]===void 0&&(Q[ee]={texture:r.createTexture(),usedTimes:0},o.memory.textures++,B=!0),Q[ee].usedTimes++;const ve=Q[I.__cacheKey];ve!==void 0&&(Q[I.__cacheKey].usedTimes--,ve.usedTimes===0&&P(S)),I.__cacheKey=ee,I.__webglTexture=Q[ee].texture}return B}function We(I,S,B){let Z=r.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(Z=r.TEXTURE_2D_ARRAY),S.isData3DTexture&&(Z=r.TEXTURE_3D);const Q=Be(I,S),ee=S.source;t.bindTexture(Z,I.__webglTexture,r.TEXTURE0+B);const ve=n.get(ee);if(ee.version!==ve.__version||Q===!0){t.activeTexture(r.TEXTURE0+B);const re=qe.getPrimaries(qe.workingColorSpace),se=S.colorSpace===_n?null:qe.getPrimaries(S.colorSpace),Ie=S.colorSpace===_n||re===se?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,S.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,S.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ie);let ne=v(S.image,!1,i.maxTextureSize);ne=Pe(S,ne);const me=s.convert(S.format,S.colorSpace),ze=s.convert(S.type);let we=b(S.internalFormat,me,ze,S.colorSpace,S.isVideoTexture);pe(Z,S);let ce;const Le=S.mipmaps,De=S.isVideoTexture!==!0,st=ve.__version===void 0||Q===!0,_=ee.dataReady,V=T(S,ne);if(S.isDepthTexture)we=M(S.format===Mi,S.type),st&&(De?t.texStorage2D(r.TEXTURE_2D,1,we,ne.width,ne.height):t.texImage2D(r.TEXTURE_2D,0,we,ne.width,ne.height,0,me,ze,null));else if(S.isDataTexture)if(Le.length>0){De&&st&&t.texStorage2D(r.TEXTURE_2D,V,we,Le[0].width,Le[0].height);for(let F=0,W=Le.length;F<W;F++)ce=Le[F],De?_&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,me,ze,ce.data):t.texImage2D(r.TEXTURE_2D,F,we,ce.width,ce.height,0,me,ze,ce.data);S.generateMipmaps=!1}else De?(st&&t.texStorage2D(r.TEXTURE_2D,V,we,ne.width,ne.height),_&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,ne.width,ne.height,me,ze,ne.data)):t.texImage2D(r.TEXTURE_2D,0,we,ne.width,ne.height,0,me,ze,ne.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){De&&st&&t.texStorage3D(r.TEXTURE_2D_ARRAY,V,we,Le[0].width,Le[0].height,ne.depth);for(let F=0,W=Le.length;F<W;F++)if(ce=Le[F],S.format!==qt)if(me!==null)if(De){if(_)if(S.layerUpdates.size>0){for(const J of S.layerUpdates){const _e=ce.width*ce.height;t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,J,ce.width,ce.height,1,me,ce.data.slice(_e*J,_e*(J+1)),0,0)}S.clearLayerUpdates()}else t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,0,ce.width,ce.height,ne.depth,me,ce.data,0,0)}else t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,F,we,ce.width,ce.height,ne.depth,0,ce.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else De?_&&t.texSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,0,ce.width,ce.height,ne.depth,me,ze,ce.data):t.texImage3D(r.TEXTURE_2D_ARRAY,F,we,ce.width,ce.height,ne.depth,0,me,ze,ce.data)}else{De&&st&&t.texStorage2D(r.TEXTURE_2D,V,we,Le[0].width,Le[0].height);for(let F=0,W=Le.length;F<W;F++)ce=Le[F],S.format!==qt?me!==null?De?_&&t.compressedTexSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,me,ce.data):t.compressedTexImage2D(r.TEXTURE_2D,F,we,ce.width,ce.height,0,ce.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):De?_&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,me,ze,ce.data):t.texImage2D(r.TEXTURE_2D,F,we,ce.width,ce.height,0,me,ze,ce.data)}else if(S.isDataArrayTexture)if(De){if(st&&t.texStorage3D(r.TEXTURE_2D_ARRAY,V,we,ne.width,ne.height,ne.depth),_)if(S.layerUpdates.size>0){let F;switch(ze){case r.UNSIGNED_BYTE:switch(me){case r.ALPHA:F=1;break;case r.LUMINANCE:F=1;break;case r.LUMINANCE_ALPHA:F=2;break;case r.RGB:F=3;break;case r.RGBA:F=4;break;default:throw new Error(`Unknown texel size for format ${me}.`)}break;case r.UNSIGNED_SHORT_4_4_4_4:case r.UNSIGNED_SHORT_5_5_5_1:case r.UNSIGNED_SHORT_5_6_5:F=1;break;default:throw new Error(`Unknown texel size for type ${ze}.`)}const W=ne.width*ne.height*F;for(const J of S.layerUpdates)t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,J,ne.width,ne.height,1,me,ze,ne.data.slice(W*J,W*(J+1)));S.clearLayerUpdates()}else t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,me,ze,ne.data)}else t.texImage3D(r.TEXTURE_2D_ARRAY,0,we,ne.width,ne.height,ne.depth,0,me,ze,ne.data);else if(S.isData3DTexture)De?(st&&t.texStorage3D(r.TEXTURE_3D,V,we,ne.width,ne.height,ne.depth),_&&t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,me,ze,ne.data)):t.texImage3D(r.TEXTURE_3D,0,we,ne.width,ne.height,ne.depth,0,me,ze,ne.data);else if(S.isFramebufferTexture){if(st)if(De)t.texStorage2D(r.TEXTURE_2D,V,we,ne.width,ne.height);else{let F=ne.width,W=ne.height;for(let J=0;J<V;J++)t.texImage2D(r.TEXTURE_2D,J,we,F,W,0,me,ze,null),F>>=1,W>>=1}}else if(Le.length>0){if(De&&st){const F=it(Le[0]);t.texStorage2D(r.TEXTURE_2D,V,we,F.width,F.height)}for(let F=0,W=Le.length;F<W;F++)ce=Le[F],De?_&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,me,ze,ce):t.texImage2D(r.TEXTURE_2D,F,we,me,ze,ce);S.generateMipmaps=!1}else if(De){if(st){const F=it(ne);t.texStorage2D(r.TEXTURE_2D,V,we,F.width,F.height)}_&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,me,ze,ne)}else t.texImage2D(r.TEXTURE_2D,0,we,me,ze,ne);p(S)&&m(Z),ve.__version=ee.version,S.onUpdate&&S.onUpdate(S)}I.__version=S.version}function q(I,S,B){if(S.image.length!==6)return;const Z=Be(I,S),Q=S.source;t.bindTexture(r.TEXTURE_CUBE_MAP,I.__webglTexture,r.TEXTURE0+B);const ee=n.get(Q);if(Q.version!==ee.__version||Z===!0){t.activeTexture(r.TEXTURE0+B);const ve=qe.getPrimaries(qe.workingColorSpace),re=S.colorSpace===_n?null:qe.getPrimaries(S.colorSpace),se=S.colorSpace===_n||ve===re?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,S.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,S.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,se);const Ie=S.isCompressedTexture||S.image[0].isCompressedTexture,ne=S.image[0]&&S.image[0].isDataTexture,me=[];for(let W=0;W<6;W++)!Ie&&!ne?me[W]=v(S.image[W],!0,i.maxCubemapSize):me[W]=ne?S.image[W].image:S.image[W],me[W]=Pe(S,me[W]);const ze=me[0],we=s.convert(S.format,S.colorSpace),ce=s.convert(S.type),Le=b(S.internalFormat,we,ce,S.colorSpace),De=S.isVideoTexture!==!0,st=ee.__version===void 0||Z===!0,_=Q.dataReady;let V=T(S,ze);pe(r.TEXTURE_CUBE_MAP,S);let F;if(Ie){De&&st&&t.texStorage2D(r.TEXTURE_CUBE_MAP,V,Le,ze.width,ze.height);for(let W=0;W<6;W++){F=me[W].mipmaps;for(let J=0;J<F.length;J++){const _e=F[J];S.format!==qt?we!==null?De?_&&t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,J,0,0,_e.width,_e.height,we,_e.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,J,Le,_e.width,_e.height,0,_e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):De?_&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,J,0,0,_e.width,_e.height,we,ce,_e.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,J,Le,_e.width,_e.height,0,we,ce,_e.data)}}}else{if(F=S.mipmaps,De&&st){F.length>0&&V++;const W=it(me[0]);t.texStorage2D(r.TEXTURE_CUBE_MAP,V,Le,W.width,W.height)}for(let W=0;W<6;W++)if(ne){De?_&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,0,0,0,me[W].width,me[W].height,we,ce,me[W].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,0,Le,me[W].width,me[W].height,0,we,ce,me[W].data);for(let J=0;J<F.length;J++){const Ce=F[J].image[W].image;De?_&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,J+1,0,0,Ce.width,Ce.height,we,ce,Ce.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,J+1,Le,Ce.width,Ce.height,0,we,ce,Ce.data)}}else{De?_&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,0,0,0,we,ce,me[W]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,0,Le,we,ce,me[W]);for(let J=0;J<F.length;J++){const _e=F[J];De?_&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,J+1,0,0,we,ce,_e.image[W]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+W,J+1,Le,we,ce,_e.image[W])}}}p(S)&&m(r.TEXTURE_CUBE_MAP),ee.__version=Q.version,S.onUpdate&&S.onUpdate(S)}I.__version=S.version}function te(I,S,B,Z,Q,ee){const ve=s.convert(B.format,B.colorSpace),re=s.convert(B.type),se=b(B.internalFormat,ve,re,B.colorSpace);if(!n.get(S).__hasExternalTextures){const ne=Math.max(1,S.width>>ee),me=Math.max(1,S.height>>ee);Q===r.TEXTURE_3D||Q===r.TEXTURE_2D_ARRAY?t.texImage3D(Q,ee,se,ne,me,S.depth,0,ve,re,null):t.texImage2D(Q,ee,se,ne,me,0,ve,re,null)}t.bindFramebuffer(r.FRAMEBUFFER,I),Ge(S)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Z,Q,n.get(B).__webglTexture,0,ye(S)):(Q===r.TEXTURE_2D||Q>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,Z,Q,n.get(B).__webglTexture,ee),t.bindFramebuffer(r.FRAMEBUFFER,null)}function de(I,S,B){if(r.bindRenderbuffer(r.RENDERBUFFER,I),S.depthBuffer){const Z=S.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,ee=M(S.stencilBuffer,Q),ve=S.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,re=ye(S);Ge(S)?a.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,re,ee,S.width,S.height):B?r.renderbufferStorageMultisample(r.RENDERBUFFER,re,ee,S.width,S.height):r.renderbufferStorage(r.RENDERBUFFER,ee,S.width,S.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,ve,r.RENDERBUFFER,I)}else{const Z=S.textures;for(let Q=0;Q<Z.length;Q++){const ee=Z[Q],ve=s.convert(ee.format,ee.colorSpace),re=s.convert(ee.type),se=b(ee.internalFormat,ve,re,ee.colorSpace),Ie=ye(S);B&&Ge(S)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,Ie,se,S.width,S.height):Ge(S)?a.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Ie,se,S.width,S.height):r.renderbufferStorage(r.RENDERBUFFER,se,S.width,S.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function ae(I,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,I),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(S.depthTexture).__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),K(S.depthTexture,0);const Z=n.get(S.depthTexture).__webglTexture,Q=ye(S);if(S.depthTexture.format===mi)Ge(S)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0,Q):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0);else if(S.depthTexture.format===Mi)Ge(S)?a.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0,Q):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function Oe(I){const S=n.get(I),B=I.isWebGLCubeRenderTarget===!0;if(I.depthTexture&&!S.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");ae(S.__webglFramebuffer,I)}else if(B){S.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)t.bindFramebuffer(r.FRAMEBUFFER,S.__webglFramebuffer[Z]),S.__webglDepthbuffer[Z]=r.createRenderbuffer(),de(S.__webglDepthbuffer[Z],I,!1)}else t.bindFramebuffer(r.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer=r.createRenderbuffer(),de(S.__webglDepthbuffer,I,!1);t.bindFramebuffer(r.FRAMEBUFFER,null)}function Re(I,S,B){const Z=n.get(I);S!==void 0&&te(Z.__webglFramebuffer,I,I.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),B!==void 0&&Oe(I)}function Ve(I){const S=I.texture,B=n.get(I),Z=n.get(S);I.addEventListener("dispose",E);const Q=I.textures,ee=I.isWebGLCubeRenderTarget===!0,ve=Q.length>1;if(ve||(Z.__webglTexture===void 0&&(Z.__webglTexture=r.createTexture()),Z.__version=S.version,o.memory.textures++),ee){B.__webglFramebuffer=[];for(let re=0;re<6;re++)if(S.mipmaps&&S.mipmaps.length>0){B.__webglFramebuffer[re]=[];for(let se=0;se<S.mipmaps.length;se++)B.__webglFramebuffer[re][se]=r.createFramebuffer()}else B.__webglFramebuffer[re]=r.createFramebuffer()}else{if(S.mipmaps&&S.mipmaps.length>0){B.__webglFramebuffer=[];for(let re=0;re<S.mipmaps.length;re++)B.__webglFramebuffer[re]=r.createFramebuffer()}else B.__webglFramebuffer=r.createFramebuffer();if(ve)for(let re=0,se=Q.length;re<se;re++){const Ie=n.get(Q[re]);Ie.__webglTexture===void 0&&(Ie.__webglTexture=r.createTexture(),o.memory.textures++)}if(I.samples>0&&Ge(I)===!1){B.__webglMultisampledFramebuffer=r.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let re=0;re<Q.length;re++){const se=Q[re];B.__webglColorRenderbuffer[re]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,B.__webglColorRenderbuffer[re]);const Ie=s.convert(se.format,se.colorSpace),ne=s.convert(se.type),me=b(se.internalFormat,Ie,ne,se.colorSpace,I.isXRRenderTarget===!0),ze=ye(I);r.renderbufferStorageMultisample(r.RENDERBUFFER,ze,me,I.width,I.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+re,r.RENDERBUFFER,B.__webglColorRenderbuffer[re])}r.bindRenderbuffer(r.RENDERBUFFER,null),I.depthBuffer&&(B.__webglDepthRenderbuffer=r.createRenderbuffer(),de(B.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(ee){t.bindTexture(r.TEXTURE_CUBE_MAP,Z.__webglTexture),pe(r.TEXTURE_CUBE_MAP,S);for(let re=0;re<6;re++)if(S.mipmaps&&S.mipmaps.length>0)for(let se=0;se<S.mipmaps.length;se++)te(B.__webglFramebuffer[re][se],I,S,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+re,se);else te(B.__webglFramebuffer[re],I,S,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+re,0);p(S)&&m(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ve){for(let re=0,se=Q.length;re<se;re++){const Ie=Q[re],ne=n.get(Ie);t.bindTexture(r.TEXTURE_2D,ne.__webglTexture),pe(r.TEXTURE_2D,Ie),te(B.__webglFramebuffer,I,Ie,r.COLOR_ATTACHMENT0+re,r.TEXTURE_2D,0),p(Ie)&&m(r.TEXTURE_2D)}t.unbindTexture()}else{let re=r.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(re=I.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(re,Z.__webglTexture),pe(re,S),S.mipmaps&&S.mipmaps.length>0)for(let se=0;se<S.mipmaps.length;se++)te(B.__webglFramebuffer[se],I,S,r.COLOR_ATTACHMENT0,re,se);else te(B.__webglFramebuffer,I,S,r.COLOR_ATTACHMENT0,re,0);p(S)&&m(re),t.unbindTexture()}I.depthBuffer&&Oe(I)}function N(I){const S=I.textures;for(let B=0,Z=S.length;B<Z;B++){const Q=S[B];if(p(Q)){const ee=I.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:r.TEXTURE_2D,ve=n.get(Q).__webglTexture;t.bindTexture(ee,ve),m(ee),t.unbindTexture()}}}const He=[],ke=[];function Je(I){if(I.samples>0){if(Ge(I)===!1){const S=I.textures,B=I.width,Z=I.height;let Q=r.COLOR_BUFFER_BIT;const ee=I.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ve=n.get(I),re=S.length>1;if(re)for(let se=0;se<S.length;se++)t.bindFramebuffer(r.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,ve.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,ve.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,ve.__webglFramebuffer);for(let se=0;se<S.length;se++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(Q|=r.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(Q|=r.STENCIL_BUFFER_BIT)),re){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,ve.__webglColorRenderbuffer[se]);const Ie=n.get(S[se]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Ie,0)}r.blitFramebuffer(0,0,B,Z,0,0,B,Z,Q,r.NEAREST),c===!0&&(He.length=0,ke.length=0,He.push(r.COLOR_ATTACHMENT0+se),I.depthBuffer&&I.resolveDepthBuffer===!1&&(He.push(ee),ke.push(ee),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,ke)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,He))}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),re)for(let se=0;se<S.length;se++){t.bindFramebuffer(r.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.RENDERBUFFER,ve.__webglColorRenderbuffer[se]);const Ie=n.get(S[se]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,ve.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.TEXTURE_2D,Ie,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,ve.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&c){const S=I.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[S])}}}function ye(I){return Math.min(i.maxSamples,I.samples)}function Ge(I){const S=n.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Fe(I){const S=o.render.frame;h.get(I)!==S&&(h.set(I,S),I.update())}function Pe(I,S){const B=I.colorSpace,Z=I.format,Q=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||B!==En&&B!==_n&&(qe.getTransfer(B)===et?(Z!==qt||Q!==Sn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),S}function it(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(l.width=I.naturalWidth||I.width,l.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(l.width=I.displayWidth,l.height=I.displayHeight):(l.width=I.width,l.height=I.height),l}this.allocateTextureUnit=G,this.resetTextureUnits=L,this.setTexture2D=K,this.setTexture2DArray=Y,this.setTexture3D=j,this.setTextureCube=$,this.rebindTextures=Re,this.setupRenderTarget=Ve,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=Je,this.setupDepthRenderbuffer=Oe,this.setupFrameBufferTexture=te,this.useMultisampledRTT=Ge}function fg(r,e){function t(n,i=_n){let s;const o=qe.getTransfer(i);if(n===Sn)return r.UNSIGNED_BYTE;if(n===Lc)return r.UNSIGNED_SHORT_4_4_4_4;if(n===Dc)return r.UNSIGNED_SHORT_5_5_5_1;if(n===qh)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===$h)return r.BYTE;if(n===jh)return r.SHORT;if(n===Bs)return r.UNSIGNED_SHORT;if(n===Ic)return r.INT;if(n===xi)return r.UNSIGNED_INT;if(n===xn)return r.FLOAT;if(n===Zs)return r.HALF_FLOAT;if(n===Yh)return r.ALPHA;if(n===Kh)return r.RGB;if(n===qt)return r.RGBA;if(n===Zh)return r.LUMINANCE;if(n===Jh)return r.LUMINANCE_ALPHA;if(n===mi)return r.DEPTH_COMPONENT;if(n===Mi)return r.DEPTH_STENCIL;if(n===Qh)return r.RED;if(n===Nc)return r.RED_INTEGER;if(n===eu)return r.RG;if(n===Uc)return r.RG_INTEGER;if(n===Oc)return r.RGBA_INTEGER;if(n===cr||n===lr||n===hr||n===ur)if(o===et)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===cr)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===lr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===hr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ur)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===cr)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===lr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===hr)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ur)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Wo||n===Xo||n===$o||n===jo)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Wo)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Xo)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===$o)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===jo)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===qo||n===Yo||n===Ko)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===qo||n===Yo)return o===et?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Ko)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Zo||n===Jo||n===Qo||n===ea||n===ta||n===na||n===ia||n===sa||n===ra||n===oa||n===aa||n===ca||n===la||n===ha)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Zo)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Jo)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Qo)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ea)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ta)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===na)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ia)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===sa)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ra)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===oa)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===aa)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ca)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===la)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ha)return o===et?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===dr||n===ua||n===da)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===dr)return o===et?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ua)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===da)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===tu||n===fa||n===pa||n===ma)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===dr)return s.COMPRESSED_RED_RGTC1_EXT;if(n===fa)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===pa)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ma)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===yi?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:t}}class pg extends Ot{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class pi extends yt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const mg={type:"move"};class zr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new pi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new pi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new pi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,s=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(const v of e.hand.values()){const p=t.getJointPose(v,n),m=this._getHandJoint(l,v);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;l.inputState.pinching&&d>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(mg)))}return a!==null&&(a.visible=i!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new pi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const gg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,vg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class _g{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const i=new Pt,s=e.properties.get(i);s.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new bn({vertexShader:gg,fragmentShader:vg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new At(new Qs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}}class xg extends Gn{constructor(e,t){super();const n=this;let i=null,s=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,g=null;const v=new _g,p=t.getContextAttributes();let m=null,b=null;const M=[],T=[],R=new Me;let E=null;const A=new Ot;A.layers.enable(1),A.viewport=new nt;const P=new Ot;P.layers.enable(2),P.viewport=new nt;const x=[A,P],y=new pg;y.layers.enable(1),y.layers.enable(2);let L=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let te=M[q];return te===void 0&&(te=new zr,M[q]=te),te.getTargetRaySpace()},this.getControllerGrip=function(q){let te=M[q];return te===void 0&&(te=new zr,M[q]=te),te.getGripSpace()},this.getHand=function(q){let te=M[q];return te===void 0&&(te=new zr,M[q]=te),te.getHandSpace()};function H(q){const te=T.indexOf(q.inputSource);if(te===-1)return;const de=M[te];de!==void 0&&(de.update(q.inputSource,q.frame,l||o),de.dispatchEvent({type:q.type,data:q.inputSource}))}function K(){i.removeEventListener("select",H),i.removeEventListener("selectstart",H),i.removeEventListener("selectend",H),i.removeEventListener("squeeze",H),i.removeEventListener("squeezestart",H),i.removeEventListener("squeezeend",H),i.removeEventListener("end",K),i.removeEventListener("inputsourceschange",Y);for(let q=0;q<M.length;q++){const te=T[q];te!==null&&(T[q]=null,M[q].disconnect(te))}L=null,G=null,v.reset(),e.setRenderTarget(m),f=null,d=null,u=null,i=null,b=null,We.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){s=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(m=e.getRenderTarget(),i.addEventListener("select",H),i.addEventListener("selectstart",H),i.addEventListener("selectend",H),i.addEventListener("squeeze",H),i.addEventListener("squeezestart",H),i.addEventListener("squeezeend",H),i.addEventListener("end",K),i.addEventListener("inputsourceschange",Y),p.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(R),i.renderState.layers===void 0){const te={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(i,t,te),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new Vn(f.framebufferWidth,f.framebufferHeight,{format:qt,type:Sn,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil})}else{let te=null,de=null,ae=null;p.depth&&(ae=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,te=p.stencil?Mi:mi,de=p.stencil?yi:xi);const Oe={colorFormat:t.RGBA8,depthFormat:ae,scaleFactor:s};u=new XRWebGLBinding(i,t),d=u.createProjectionLayer(Oe),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new Vn(d.textureWidth,d.textureHeight,{format:qt,type:Sn,depthTexture:new Zc(d.textureWidth,d.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,te),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await i.requestReferenceSpace(a),We.setContext(i),We.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode};function Y(q){for(let te=0;te<q.removed.length;te++){const de=q.removed[te],ae=T.indexOf(de);ae>=0&&(T[ae]=null,M[ae].disconnect(de))}for(let te=0;te<q.added.length;te++){const de=q.added[te];let ae=T.indexOf(de);if(ae===-1){for(let Re=0;Re<M.length;Re++)if(Re>=T.length){T.push(de),ae=Re;break}else if(T[Re]===null){T[Re]=de,ae=Re;break}if(ae===-1)break}const Oe=M[ae];Oe&&Oe.connect(de)}}const j=new D,$=new D;function X(q,te,de){j.setFromMatrixPosition(te.matrixWorld),$.setFromMatrixPosition(de.matrixWorld);const ae=j.distanceTo($),Oe=te.projectionMatrix.elements,Re=de.projectionMatrix.elements,Ve=Oe[14]/(Oe[10]-1),N=Oe[14]/(Oe[10]+1),He=(Oe[9]+1)/Oe[5],ke=(Oe[9]-1)/Oe[5],Je=(Oe[8]-1)/Oe[0],ye=(Re[8]+1)/Re[0],Ge=Ve*Je,Fe=Ve*ye,Pe=ae/(-Je+ye),it=Pe*-Je;te.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(it),q.translateZ(Pe),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert();const I=Ve+Pe,S=N+Pe,B=Ge-it,Z=Fe+(ae-it),Q=He*N/S*I,ee=ke*N/S*I;q.projectionMatrix.makePerspective(B,Z,Q,ee,I,S),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}function le(q,te){te===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(te.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;v.texture!==null&&(q.near=v.depthNear,q.far=v.depthFar),y.near=P.near=A.near=q.near,y.far=P.far=A.far=q.far,(L!==y.near||G!==y.far)&&(i.updateRenderState({depthNear:y.near,depthFar:y.far}),L=y.near,G=y.far,A.near=L,A.far=G,P.near=L,P.far=G,A.updateProjectionMatrix(),P.updateProjectionMatrix(),q.updateProjectionMatrix());const te=q.parent,de=y.cameras;le(y,te);for(let ae=0;ae<de.length;ae++)le(de[ae],te);de.length===2?X(y,A,P):y.projectionMatrix.copy(A.projectionMatrix),ue(q,y,te)};function ue(q,te,de){de===null?q.matrix.copy(te.matrixWorld):(q.matrix.copy(de.matrixWorld),q.matrix.invert(),q.matrix.multiply(te.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(te.projectionMatrix),q.projectionMatrixInverse.copy(te.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=no*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(q){c=q,d!==null&&(d.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(y)};let pe=null;function Be(q,te){if(h=te.getViewerPose(l||o),g=te,h!==null){const de=h.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let ae=!1;de.length!==y.cameras.length&&(y.cameras.length=0,ae=!0);for(let Re=0;Re<de.length;Re++){const Ve=de[Re];let N=null;if(f!==null)N=f.getViewport(Ve);else{const ke=u.getViewSubImage(d,Ve);N=ke.viewport,Re===0&&(e.setRenderTargetTextures(b,ke.colorTexture,d.ignoreDepthValues?void 0:ke.depthStencilTexture),e.setRenderTarget(b))}let He=x[Re];He===void 0&&(He=new Ot,He.layers.enable(Re),He.viewport=new nt,x[Re]=He),He.matrix.fromArray(Ve.transform.matrix),He.matrix.decompose(He.position,He.quaternion,He.scale),He.projectionMatrix.fromArray(Ve.projectionMatrix),He.projectionMatrixInverse.copy(He.projectionMatrix).invert(),He.viewport.set(N.x,N.y,N.width,N.height),Re===0&&(y.matrix.copy(He.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),ae===!0&&y.cameras.push(He)}const Oe=i.enabledFeatures;if(Oe&&Oe.includes("depth-sensing")){const Re=u.getDepthInformation(de[0]);Re&&Re.isValid&&Re.texture&&v.init(e,Re,i.renderState)}}for(let de=0;de<M.length;de++){const ae=T[de],Oe=M[de];ae!==null&&Oe!==void 0&&Oe.update(ae,te,l||o)}pe&&pe(q,te),te.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:te}),g=null}const We=new Yc;We.setAnimationLoop(Be),this.setAnimationLoop=function(q){pe=q},this.dispose=function(){}}}const Dn=new Kt,yg=new Qe;function Mg(r,e){function t(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,$c(r)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function i(p,m,b,M,T){m.isMeshBasicMaterial||m.isMeshLambertMaterial?s(p,m):m.isMeshToonMaterial?(s(p,m),u(p,m)):m.isMeshPhongMaterial?(s(p,m),h(p,m)):m.isMeshStandardMaterial?(s(p,m),d(p,m),m.isMeshPhysicalMaterial&&f(p,m,T)):m.isMeshMatcapMaterial?(s(p,m),g(p,m)):m.isMeshDepthMaterial?s(p,m):m.isMeshDistanceMaterial?(s(p,m),v(p,m)):m.isMeshNormalMaterial?s(p,m):m.isLineBasicMaterial?(o(p,m),m.isLineDashedMaterial&&a(p,m)):m.isPointsMaterial?c(p,m,b,M):m.isSpriteMaterial?l(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function s(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,t(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===Ct&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,t(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===Ct&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,t(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,t(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);const b=e.get(m),M=b.envMap,T=b.envMapRotation;M&&(p.envMap.value=M,Dn.copy(T),Dn.x*=-1,Dn.y*=-1,Dn.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(Dn.y*=-1,Dn.z*=-1),p.envMapRotation.value.setFromMatrix4(yg.makeRotationFromEuler(Dn)),p.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,p.aoMapTransform))}function o(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform))}function a(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function c(p,m,b,M){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*b,p.scale.value=M*.5,m.map&&(p.map.value=m.map,t(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function l(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function u(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function d(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,b){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ct&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=b.texture,p.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function v(p,m){const b=e.get(m).light;p.referencePosition.value.setFromMatrixPosition(b.matrixWorld),p.nearDistance.value=b.shadow.camera.near,p.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Sg(r,e,t,n){let i={},s={},o=[];const a=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function c(b,M){const T=M.program;n.uniformBlockBinding(b,T)}function l(b,M){let T=i[b.id];T===void 0&&(g(b),T=h(b),i[b.id]=T,b.addEventListener("dispose",p));const R=M.program;n.updateUBOMapping(b,R);const E=e.render.frame;s[b.id]!==E&&(d(b),s[b.id]=E)}function h(b){const M=u();b.__bindingPointIndex=M;const T=r.createBuffer(),R=b.__size,E=b.usage;return r.bindBuffer(r.UNIFORM_BUFFER,T),r.bufferData(r.UNIFORM_BUFFER,R,E),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,M,T),T}function u(){for(let b=0;b<a;b++)if(o.indexOf(b)===-1)return o.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){const M=i[b.id],T=b.uniforms,R=b.__cache;r.bindBuffer(r.UNIFORM_BUFFER,M);for(let E=0,A=T.length;E<A;E++){const P=Array.isArray(T[E])?T[E]:[T[E]];for(let x=0,y=P.length;x<y;x++){const L=P[x];if(f(L,E,x,R)===!0){const G=L.__offset,H=Array.isArray(L.value)?L.value:[L.value];let K=0;for(let Y=0;Y<H.length;Y++){const j=H[Y],$=v(j);typeof j=="number"||typeof j=="boolean"?(L.__data[0]=j,r.bufferSubData(r.UNIFORM_BUFFER,G+K,L.__data)):j.isMatrix3?(L.__data[0]=j.elements[0],L.__data[1]=j.elements[1],L.__data[2]=j.elements[2],L.__data[3]=0,L.__data[4]=j.elements[3],L.__data[5]=j.elements[4],L.__data[6]=j.elements[5],L.__data[7]=0,L.__data[8]=j.elements[6],L.__data[9]=j.elements[7],L.__data[10]=j.elements[8],L.__data[11]=0):(j.toArray(L.__data,K),K+=$.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,G,L.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)}function f(b,M,T,R){const E=b.value,A=M+"_"+T;if(R[A]===void 0)return typeof E=="number"||typeof E=="boolean"?R[A]=E:R[A]=E.clone(),!0;{const P=R[A];if(typeof E=="number"||typeof E=="boolean"){if(P!==E)return R[A]=E,!0}else if(P.equals(E)===!1)return P.copy(E),!0}return!1}function g(b){const M=b.uniforms;let T=0;const R=16;for(let A=0,P=M.length;A<P;A++){const x=Array.isArray(M[A])?M[A]:[M[A]];for(let y=0,L=x.length;y<L;y++){const G=x[y],H=Array.isArray(G.value)?G.value:[G.value];for(let K=0,Y=H.length;K<Y;K++){const j=H[K],$=v(j),X=T%R;X!==0&&R-X<$.boundary&&(T+=R-X),G.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),G.__offset=T,T+=$.storage}}}const E=T%R;return E>0&&(T+=R-E),b.__size=T,b.__cache={},this}function v(b){const M={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(M.boundary=4,M.storage=4):b.isVector2?(M.boundary=8,M.storage=8):b.isVector3||b.isColor?(M.boundary=16,M.storage=12):b.isVector4?(M.boundary=16,M.storage=16):b.isMatrix3?(M.boundary=48,M.storage=48):b.isMatrix4?(M.boundary=64,M.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),M}function p(b){const M=b.target;M.removeEventListener("dispose",p);const T=o.indexOf(M.__bindingPointIndex);o.splice(T,1),r.deleteBuffer(i[M.id]),delete i[M.id],delete s[M.id]}function m(){for(const b in i)r.deleteBuffer(i[b]);o=[],i={},s={}}return{bind:c,update:l,dispose:m}}class bg{constructor(e={}){const{canvas:t=pu(),context:n=null,depth:i=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;const f=new Uint32Array(4),g=new Int32Array(4);let v=null,p=null;const m=[],b=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=$t,this.toneMapping=Mn,this.toneMappingExposure=1;const M=this;let T=!1,R=0,E=0,A=null,P=-1,x=null;const y=new nt,L=new nt;let G=null;const H=new Ee(0);let K=0,Y=t.width,j=t.height,$=1,X=null,le=null;const ue=new nt(0,0,Y,j),pe=new nt(0,0,Y,j);let Be=!1;const We=new Eo;let q=!1,te=!1;const de=new Qe,ae=new D,Oe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Re=!1;function Ve(){return A===null?$:1}let N=n;function He(w,U){return t.getContext(w,U)}try{const w={alpha:!0,depth:i,stencil:s,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Mo}`),t.addEventListener("webglcontextlost",V,!1),t.addEventListener("webglcontextrestored",F,!1),t.addEventListener("webglcontextcreationerror",W,!1),N===null){const U="webgl2";if(N=He(U,w),N===null)throw He(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let ke,Je,ye,Ge,Fe,Pe,it,I,S,B,Z,Q,ee,ve,re,se,Ie,ne,me,ze,we,ce,Le,De;function st(){ke=new Ip(N),ke.init(),ce=new fg(N,ke),Je=new wp(N,ke,e,ce),ye=new ug(N),Ge=new Np(N),Fe=new Zm,Pe=new dg(N,ke,ye,Fe,Je,ce,Ge),it=new Ap(M),I=new Pp(M),S=new Bu(N),Le=new bp(N,S),B=new Lp(N,S,Ge,Le),Z=new Op(N,B,S,Ge),me=new Up(N,Je,Pe),se=new Tp(Fe),Q=new Km(M,it,I,ke,Je,Le,se),ee=new Mg(M,Fe),ve=new Qm,re=new rg(ke),ne=new Sp(M,it,I,ye,Z,d,c),Ie=new hg(M,Z,Je),De=new Sg(N,Ge,Je,ye),ze=new Ep(N,ke,Ge),we=new Dp(N,ke,Ge),Ge.programs=Q.programs,M.capabilities=Je,M.extensions=ke,M.properties=Fe,M.renderLists=ve,M.shadowMap=Ie,M.state=ye,M.info=Ge}st();const _=new xg(M,N);this.xr=_,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){const w=ke.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=ke.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(w){w!==void 0&&($=w,this.setSize(Y,j,!1))},this.getSize=function(w){return w.set(Y,j)},this.setSize=function(w,U,z=!0){if(_.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Y=w,j=U,t.width=Math.floor(w*$),t.height=Math.floor(U*$),z===!0&&(t.style.width=w+"px",t.style.height=U+"px"),this.setViewport(0,0,w,U)},this.getDrawingBufferSize=function(w){return w.set(Y*$,j*$).floor()},this.setDrawingBufferSize=function(w,U,z){Y=w,j=U,$=z,t.width=Math.floor(w*z),t.height=Math.floor(U*z),this.setViewport(0,0,w,U)},this.getCurrentViewport=function(w){return w.copy(y)},this.getViewport=function(w){return w.copy(ue)},this.setViewport=function(w,U,z,k){w.isVector4?ue.set(w.x,w.y,w.z,w.w):ue.set(w,U,z,k),ye.viewport(y.copy(ue).multiplyScalar($).round())},this.getScissor=function(w){return w.copy(pe)},this.setScissor=function(w,U,z,k){w.isVector4?pe.set(w.x,w.y,w.z,w.w):pe.set(w,U,z,k),ye.scissor(L.copy(pe).multiplyScalar($).round())},this.getScissorTest=function(){return Be},this.setScissorTest=function(w){ye.setScissorTest(Be=w)},this.setOpaqueSort=function(w){X=w},this.setTransparentSort=function(w){le=w},this.getClearColor=function(w){return w.copy(ne.getClearColor())},this.setClearColor=function(){ne.setClearColor.apply(ne,arguments)},this.getClearAlpha=function(){return ne.getClearAlpha()},this.setClearAlpha=function(){ne.setClearAlpha.apply(ne,arguments)},this.clear=function(w=!0,U=!0,z=!0){let k=0;if(w){let O=!1;if(A!==null){const ie=A.texture.format;O=ie===Oc||ie===Uc||ie===Nc}if(O){const ie=A.texture.type,he=ie===Sn||ie===xi||ie===Bs||ie===yi||ie===Lc||ie===Dc,fe=ne.getClearColor(),ge=ne.getClearAlpha(),Te=fe.r,Ae=fe.g,Se=fe.b;he?(f[0]=Te,f[1]=Ae,f[2]=Se,f[3]=ge,N.clearBufferuiv(N.COLOR,0,f)):(g[0]=Te,g[1]=Ae,g[2]=Se,g[3]=ge,N.clearBufferiv(N.COLOR,0,g))}else k|=N.COLOR_BUFFER_BIT}U&&(k|=N.DEPTH_BUFFER_BIT),z&&(k|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",V,!1),t.removeEventListener("webglcontextrestored",F,!1),t.removeEventListener("webglcontextcreationerror",W,!1),ve.dispose(),re.dispose(),Fe.dispose(),it.dispose(),I.dispose(),Z.dispose(),Le.dispose(),De.dispose(),Q.dispose(),_.dispose(),_.removeEventListener("sessionstart",ht),_.removeEventListener("sessionend",ut),It.stop()};function V(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function F(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;const w=Ge.autoReset,U=Ie.enabled,z=Ie.autoUpdate,k=Ie.needsUpdate,O=Ie.type;st(),Ge.autoReset=w,Ie.enabled=U,Ie.autoUpdate=z,Ie.needsUpdate=k,Ie.type=O}function W(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function J(w){const U=w.target;U.removeEventListener("dispose",J),_e(U)}function _e(w){Ce(w),Fe.remove(w)}function Ce(w){const U=Fe.get(w).programs;U!==void 0&&(U.forEach(function(z){Q.releaseProgram(z)}),w.isShaderMaterial&&Q.releaseShaderCache(w))}this.renderBufferDirect=function(w,U,z,k,O,ie){U===null&&(U=Oe);const he=O.isMesh&&O.matrixWorld.determinant()<0,fe=fl(w,U,z,k,O);ye.setMaterial(k,he);let ge=z.index,Te=1;if(k.wireframe===!0){if(ge=B.getWireframeAttribute(z),ge===void 0)return;Te=2}const Ae=z.drawRange,Se=z.attributes.position;let $e=Ae.start*Te,ot=(Ae.start+Ae.count)*Te;ie!==null&&($e=Math.max($e,ie.start*Te),ot=Math.min(ot,(ie.start+ie.count)*Te)),ge!==null?($e=Math.max($e,0),ot=Math.min(ot,ge.count)):Se!=null&&($e=Math.max($e,0),ot=Math.min(ot,Se.count));const at=ot-$e;if(at<0||at===1/0)return;Le.setup(O,k,fe,z,ge);let Dt,je=ze;if(ge!==null&&(Dt=S.get(ge),je=we,je.setIndex(Dt)),O.isMesh)k.wireframe===!0?(ye.setLineWidth(k.wireframeLinewidth*Ve()),je.setMode(N.LINES)):je.setMode(N.TRIANGLES);else if(O.isLine){let xe=k.linewidth;xe===void 0&&(xe=1),ye.setLineWidth(xe*Ve()),O.isLineSegments?je.setMode(N.LINES):O.isLineLoop?je.setMode(N.LINE_LOOP):je.setMode(N.LINE_STRIP)}else O.isPoints?je.setMode(N.POINTS):O.isSprite&&je.setMode(N.TRIANGLES);if(O.isBatchedMesh)O._multiDrawInstances!==null?je.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances):je.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else if(O.isInstancedMesh)je.renderInstances($e,at,O.count);else if(z.isInstancedBufferGeometry){const xe=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,Et=Math.min(z.instanceCount,xe);je.renderInstances($e,at,Et)}else je.render($e,at)};function rt(w,U,z){w.transparent===!0&&w.side===rn&&w.forceSinglePass===!1?(w.side=Ct,w.needsUpdate=!0,qi(w,U,z),w.side=an,w.needsUpdate=!0,qi(w,U,z),w.side=rn):qi(w,U,z)}this.compile=function(w,U,z=null){z===null&&(z=w),p=re.get(z),p.init(U),b.push(p),z.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),w!==z&&w.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();const k=new Set;return w.traverse(function(O){const ie=O.material;if(ie)if(Array.isArray(ie))for(let he=0;he<ie.length;he++){const fe=ie[he];rt(fe,z,O),k.add(fe)}else rt(ie,z,O),k.add(ie)}),b.pop(),p=null,k},this.compileAsync=function(w,U,z=null){const k=this.compile(w,U,z);return new Promise(O=>{function ie(){if(k.forEach(function(he){Fe.get(he).currentProgram.isReady()&&k.delete(he)}),k.size===0){O(w);return}setTimeout(ie,10)}ke.get("KHR_parallel_shader_compile")!==null?ie():setTimeout(ie,10)})};let lt=null;function Xe(w){lt&&lt(w)}function ht(){It.stop()}function ut(){It.start()}const It=new Yc;It.setAnimationLoop(Xe),typeof self<"u"&&It.setContext(self),this.setAnimationLoop=function(w){lt=w,_.setAnimationLoop(w),w===null?It.stop():It.start()},_.addEventListener("sessionstart",ht),_.addEventListener("sessionend",ut),this.render=function(w,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),_.enabled===!0&&_.isPresenting===!0&&(_.cameraAutoUpdate===!0&&_.updateCamera(U),U=_.getCamera()),w.isScene===!0&&w.onBeforeRender(M,w,U,A),p=re.get(w,b.length),p.init(U),b.push(p),de.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),We.setFromProjectionMatrix(de),te=this.localClippingEnabled,q=se.init(this.clippingPlanes,te),v=ve.get(w,m.length),v.init(),m.push(v),_.enabled===!0&&_.isPresenting===!0){const ie=M.xr.getDepthSensingMesh();ie!==null&&Lt(ie,U,-1/0,M.sortObjects)}Lt(w,U,0,M.sortObjects),v.finish(),M.sortObjects===!0&&v.sort(X,le),Re=_.enabled===!1||_.isPresenting===!1||_.hasDepthSensing()===!1,Re&&ne.addToRenderList(v,w),this.info.render.frame++,q===!0&&se.beginShadows();const z=p.state.shadowsArray;Ie.render(z,w,U),q===!0&&se.endShadows(),this.info.autoReset===!0&&this.info.reset();const k=v.opaque,O=v.transmissive;if(p.setupLights(),U.isArrayCamera){const ie=U.cameras;if(O.length>0)for(let he=0,fe=ie.length;he<fe;he++){const ge=ie[he];wn(k,O,w,ge)}Re&&ne.render(w);for(let he=0,fe=ie.length;he<fe;he++){const ge=ie[he];cn(v,w,ge,ge.viewport)}}else O.length>0&&wn(k,O,w,U),Re&&ne.render(w),cn(v,w,U);A!==null&&(Pe.updateMultisampleRenderTarget(A),Pe.updateRenderTargetMipmap(A)),w.isScene===!0&&w.onAfterRender(M,w,U),Le.resetDefaultState(),P=-1,x=null,b.pop(),b.length>0?(p=b[b.length-1],q===!0&&se.setGlobalState(M.clippingPlanes,p.state.camera)):p=null,m.pop(),m.length>0?v=m[m.length-1]:v=null};function Lt(w,U,z,k){if(w.visible===!1)return;if(w.layers.test(U.layers)){if(w.isGroup)z=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(U);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||We.intersectsSprite(w)){k&&ae.setFromMatrixPosition(w.matrixWorld).applyMatrix4(de);const he=Z.update(w),fe=w.material;fe.visible&&v.push(w,he,fe,z,ae.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||We.intersectsObject(w))){const he=Z.update(w),fe=w.material;if(k&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),ae.copy(w.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),ae.copy(he.boundingSphere.center)),ae.applyMatrix4(w.matrixWorld).applyMatrix4(de)),Array.isArray(fe)){const ge=he.groups;for(let Te=0,Ae=ge.length;Te<Ae;Te++){const Se=ge[Te],$e=fe[Se.materialIndex];$e&&$e.visible&&v.push(w,he,$e,z,ae.z,Se)}}else fe.visible&&v.push(w,he,fe,z,ae.z,null)}}const ie=w.children;for(let he=0,fe=ie.length;he<fe;he++)Lt(ie[he],U,z,k)}function cn(w,U,z,k){const O=w.opaque,ie=w.transmissive,he=w.transparent;p.setupLightsView(z),q===!0&&se.setGlobalState(M.clippingPlanes,z),k&&ye.viewport(y.copy(k)),O.length>0&&Tn(O,U,z),ie.length>0&&Tn(ie,U,z),he.length>0&&Tn(he,U,z),ye.buffers.depth.setTest(!0),ye.buffers.depth.setMask(!0),ye.buffers.color.setMask(!0),ye.setPolygonOffset(!1)}function wn(w,U,z,k){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[k.id]===void 0&&(p.state.transmissionRenderTarget[k.id]=new Vn(1,1,{generateMipmaps:!0,type:ke.has("EXT_color_buffer_half_float")||ke.has("EXT_color_buffer_float")?Zs:Sn,minFilter:kn,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:qe.workingColorSpace}));const ie=p.state.transmissionRenderTarget[k.id],he=k.viewport||y;ie.setSize(he.z,he.w);const fe=M.getRenderTarget();M.setRenderTarget(ie),M.getClearColor(H),K=M.getClearAlpha(),K<1&&M.setClearColor(16777215,.5),Re?ne.render(z):M.clear();const ge=M.toneMapping;M.toneMapping=Mn;const Te=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),p.setupLightsView(k),q===!0&&se.setGlobalState(M.clippingPlanes,k),Tn(w,z,k),Pe.updateMultisampleRenderTarget(ie),Pe.updateRenderTargetMipmap(ie),ke.has("WEBGL_multisampled_render_to_texture")===!1){let Ae=!1;for(let Se=0,$e=U.length;Se<$e;Se++){const ot=U[Se],at=ot.object,Dt=ot.geometry,je=ot.material,xe=ot.group;if(je.side===rn&&at.layers.test(k.layers)){const Et=je.side;je.side=Ct,je.needsUpdate=!0,Lo(at,z,k,Dt,je,xe),je.side=Et,je.needsUpdate=!0,Ae=!0}}Ae===!0&&(Pe.updateMultisampleRenderTarget(ie),Pe.updateRenderTargetMipmap(ie))}M.setRenderTarget(fe),M.setClearColor(H,K),Te!==void 0&&(k.viewport=Te),M.toneMapping=ge}function Tn(w,U,z){const k=U.isScene===!0?U.overrideMaterial:null;for(let O=0,ie=w.length;O<ie;O++){const he=w[O],fe=he.object,ge=he.geometry,Te=k===null?he.material:k,Ae=he.group;fe.layers.test(z.layers)&&Lo(fe,U,z,ge,Te,Ae)}}function Lo(w,U,z,k,O,ie){w.onBeforeRender(M,U,z,k,O,ie),w.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),O.onBeforeRender(M,U,z,k,w,ie),O.transparent===!0&&O.side===rn&&O.forceSinglePass===!1?(O.side=Ct,O.needsUpdate=!0,M.renderBufferDirect(z,U,k,O,w,ie),O.side=an,O.needsUpdate=!0,M.renderBufferDirect(z,U,k,O,w,ie),O.side=rn):M.renderBufferDirect(z,U,k,O,w,ie),w.onAfterRender(M,U,z,k,O,ie)}function qi(w,U,z){U.isScene!==!0&&(U=Oe);const k=Fe.get(w),O=p.state.lights,ie=p.state.shadowsArray,he=O.state.version,fe=Q.getParameters(w,O.state,ie,U,z),ge=Q.getProgramCacheKey(fe);let Te=k.programs;k.environment=w.isMeshStandardMaterial?U.environment:null,k.fog=U.fog,k.envMap=(w.isMeshStandardMaterial?I:it).get(w.envMap||k.environment),k.envMapRotation=k.environment!==null&&w.envMap===null?U.environmentRotation:w.envMapRotation,Te===void 0&&(w.addEventListener("dispose",J),Te=new Map,k.programs=Te);let Ae=Te.get(ge);if(Ae!==void 0){if(k.currentProgram===Ae&&k.lightsStateVersion===he)return No(w,fe),Ae}else fe.uniforms=Q.getUniforms(w),w.onBuild(z,fe,M),w.onBeforeCompile(fe,M),Ae=Q.acquireProgram(fe,ge),Te.set(ge,Ae),k.uniforms=fe.uniforms;const Se=k.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Se.clippingPlanes=se.uniform),No(w,fe),k.needsLights=ml(w),k.lightsStateVersion=he,k.needsLights&&(Se.ambientLightColor.value=O.state.ambient,Se.lightProbe.value=O.state.probe,Se.directionalLights.value=O.state.directional,Se.directionalLightShadows.value=O.state.directionalShadow,Se.spotLights.value=O.state.spot,Se.spotLightShadows.value=O.state.spotShadow,Se.rectAreaLights.value=O.state.rectArea,Se.ltc_1.value=O.state.rectAreaLTC1,Se.ltc_2.value=O.state.rectAreaLTC2,Se.pointLights.value=O.state.point,Se.pointLightShadows.value=O.state.pointShadow,Se.hemisphereLights.value=O.state.hemi,Se.directionalShadowMap.value=O.state.directionalShadowMap,Se.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Se.spotShadowMap.value=O.state.spotShadowMap,Se.spotLightMatrix.value=O.state.spotLightMatrix,Se.spotLightMap.value=O.state.spotLightMap,Se.pointShadowMap.value=O.state.pointShadowMap,Se.pointShadowMatrix.value=O.state.pointShadowMatrix),k.currentProgram=Ae,k.uniformsList=null,Ae}function Do(w){if(w.uniformsList===null){const U=w.currentProgram.getUniforms();w.uniformsList=Ls.seqWithValue(U.seq,w.uniforms)}return w.uniformsList}function No(w,U){const z=Fe.get(w);z.outputColorSpace=U.outputColorSpace,z.batching=U.batching,z.batchingColor=U.batchingColor,z.instancing=U.instancing,z.instancingColor=U.instancingColor,z.instancingMorph=U.instancingMorph,z.skinning=U.skinning,z.morphTargets=U.morphTargets,z.morphNormals=U.morphNormals,z.morphColors=U.morphColors,z.morphTargetsCount=U.morphTargetsCount,z.numClippingPlanes=U.numClippingPlanes,z.numIntersection=U.numClipIntersection,z.vertexAlphas=U.vertexAlphas,z.vertexTangents=U.vertexTangents,z.toneMapping=U.toneMapping}function fl(w,U,z,k,O){U.isScene!==!0&&(U=Oe),Pe.resetTextureUnits();const ie=U.fog,he=k.isMeshStandardMaterial?U.environment:null,fe=A===null?M.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:En,ge=(k.isMeshStandardMaterial?I:it).get(k.envMap||he),Te=k.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Ae=!!z.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Se=!!z.morphAttributes.position,$e=!!z.morphAttributes.normal,ot=!!z.morphAttributes.color;let at=Mn;k.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(at=M.toneMapping);const Dt=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,je=Dt!==void 0?Dt.length:0,xe=Fe.get(k),Et=p.state.lights;if(q===!0&&(te===!0||w!==x)){const Ft=w===x&&k.id===P;se.setState(k,w,Ft)}let Ke=!1;k.version===xe.__version?(xe.needsLights&&xe.lightsStateVersion!==Et.state.version||xe.outputColorSpace!==fe||O.isBatchedMesh&&xe.batching===!1||!O.isBatchedMesh&&xe.batching===!0||O.isBatchedMesh&&xe.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&xe.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&xe.instancing===!1||!O.isInstancedMesh&&xe.instancing===!0||O.isSkinnedMesh&&xe.skinning===!1||!O.isSkinnedMesh&&xe.skinning===!0||O.isInstancedMesh&&xe.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&xe.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&xe.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&xe.instancingMorph===!1&&O.morphTexture!==null||xe.envMap!==ge||k.fog===!0&&xe.fog!==ie||xe.numClippingPlanes!==void 0&&(xe.numClippingPlanes!==se.numPlanes||xe.numIntersection!==se.numIntersection)||xe.vertexAlphas!==Te||xe.vertexTangents!==Ae||xe.morphTargets!==Se||xe.morphNormals!==$e||xe.morphColors!==ot||xe.toneMapping!==at||xe.morphTargetsCount!==je)&&(Ke=!0):(Ke=!0,xe.__version=k.version);let Zt=xe.currentProgram;Ke===!0&&(Zt=qi(k,U,O));let Yi=!1,An=!1,ir=!1;const gt=Zt.getUniforms(),ln=xe.uniforms;if(ye.useProgram(Zt.program)&&(Yi=!0,An=!0,ir=!0),k.id!==P&&(P=k.id,An=!0),Yi||x!==w){gt.setValue(N,"projectionMatrix",w.projectionMatrix),gt.setValue(N,"viewMatrix",w.matrixWorldInverse);const Ft=gt.map.cameraPosition;Ft!==void 0&&Ft.setValue(N,ae.setFromMatrixPosition(w.matrixWorld)),Je.logarithmicDepthBuffer&&gt.setValue(N,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&gt.setValue(N,"isOrthographic",w.isOrthographicCamera===!0),x!==w&&(x=w,An=!0,ir=!0)}if(O.isSkinnedMesh){gt.setOptional(N,O,"bindMatrix"),gt.setOptional(N,O,"bindMatrixInverse");const Ft=O.skeleton;Ft&&(Ft.boneTexture===null&&Ft.computeBoneTexture(),gt.setValue(N,"boneTexture",Ft.boneTexture,Pe))}O.isBatchedMesh&&(gt.setOptional(N,O,"batchingTexture"),gt.setValue(N,"batchingTexture",O._matricesTexture,Pe),gt.setOptional(N,O,"batchingColorTexture"),O._colorsTexture!==null&&gt.setValue(N,"batchingColorTexture",O._colorsTexture,Pe));const sr=z.morphAttributes;if((sr.position!==void 0||sr.normal!==void 0||sr.color!==void 0)&&me.update(O,z,Zt),(An||xe.receiveShadow!==O.receiveShadow)&&(xe.receiveShadow=O.receiveShadow,gt.setValue(N,"receiveShadow",O.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(ln.envMap.value=ge,ln.flipEnvMap.value=ge.isCubeTexture&&ge.isRenderTargetTexture===!1?-1:1),k.isMeshStandardMaterial&&k.envMap===null&&U.environment!==null&&(ln.envMapIntensity.value=U.environmentIntensity),An&&(gt.setValue(N,"toneMappingExposure",M.toneMappingExposure),xe.needsLights&&pl(ln,ir),ie&&k.fog===!0&&ee.refreshFogUniforms(ln,ie),ee.refreshMaterialUniforms(ln,k,$,j,p.state.transmissionRenderTarget[w.id]),Ls.upload(N,Do(xe),ln,Pe)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Ls.upload(N,Do(xe),ln,Pe),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&gt.setValue(N,"center",O.center),gt.setValue(N,"modelViewMatrix",O.modelViewMatrix),gt.setValue(N,"normalMatrix",O.normalMatrix),gt.setValue(N,"modelMatrix",O.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const Ft=k.uniformsGroups;for(let rr=0,gl=Ft.length;rr<gl;rr++){const Uo=Ft[rr];De.update(Uo,Zt),De.bind(Uo,Zt)}}return Zt}function pl(w,U){w.ambientLightColor.needsUpdate=U,w.lightProbe.needsUpdate=U,w.directionalLights.needsUpdate=U,w.directionalLightShadows.needsUpdate=U,w.pointLights.needsUpdate=U,w.pointLightShadows.needsUpdate=U,w.spotLights.needsUpdate=U,w.spotLightShadows.needsUpdate=U,w.rectAreaLights.needsUpdate=U,w.hemisphereLights.needsUpdate=U}function ml(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(w,U,z){Fe.get(w.texture).__webglTexture=U,Fe.get(w.depthTexture).__webglTexture=z;const k=Fe.get(w);k.__hasExternalTextures=!0,k.__autoAllocateDepthBuffer=z===void 0,k.__autoAllocateDepthBuffer||ke.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,U){const z=Fe.get(w);z.__webglFramebuffer=U,z.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(w,U=0,z=0){A=w,R=U,E=z;let k=!0,O=null,ie=!1,he=!1;if(w){const ge=Fe.get(w);ge.__useDefaultFramebuffer!==void 0?(ye.bindFramebuffer(N.FRAMEBUFFER,null),k=!1):ge.__webglFramebuffer===void 0?Pe.setupRenderTarget(w):ge.__hasExternalTextures&&Pe.rebindTextures(w,Fe.get(w.texture).__webglTexture,Fe.get(w.depthTexture).__webglTexture);const Te=w.texture;(Te.isData3DTexture||Te.isDataArrayTexture||Te.isCompressedArrayTexture)&&(he=!0);const Ae=Fe.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ae[U])?O=Ae[U][z]:O=Ae[U],ie=!0):w.samples>0&&Pe.useMultisampledRTT(w)===!1?O=Fe.get(w).__webglMultisampledFramebuffer:Array.isArray(Ae)?O=Ae[z]:O=Ae,y.copy(w.viewport),L.copy(w.scissor),G=w.scissorTest}else y.copy(ue).multiplyScalar($).floor(),L.copy(pe).multiplyScalar($).floor(),G=Be;if(ye.bindFramebuffer(N.FRAMEBUFFER,O)&&k&&ye.drawBuffers(w,O),ye.viewport(y),ye.scissor(L),ye.setScissorTest(G),ie){const ge=Fe.get(w.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+U,ge.__webglTexture,z)}else if(he){const ge=Fe.get(w.texture),Te=U||0;N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,ge.__webglTexture,z||0,Te)}P=-1},this.readRenderTargetPixels=function(w,U,z,k,O,ie,he){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let fe=Fe.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&he!==void 0&&(fe=fe[he]),fe){ye.bindFramebuffer(N.FRAMEBUFFER,fe);try{const ge=w.texture,Te=ge.format,Ae=ge.type;if(!Je.textureFormatReadable(Te)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Je.textureTypeReadable(Ae)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=w.width-k&&z>=0&&z<=w.height-O&&N.readPixels(U,z,k,O,ce.convert(Te),ce.convert(Ae),ie)}finally{const ge=A!==null?Fe.get(A).__webglFramebuffer:null;ye.bindFramebuffer(N.FRAMEBUFFER,ge)}}},this.readRenderTargetPixelsAsync=async function(w,U,z,k,O,ie,he){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let fe=Fe.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&he!==void 0&&(fe=fe[he]),fe){ye.bindFramebuffer(N.FRAMEBUFFER,fe);try{const ge=w.texture,Te=ge.format,Ae=ge.type;if(!Je.textureFormatReadable(Te))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Je.textureTypeReadable(Ae))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=w.width-k&&z>=0&&z<=w.height-O){const Se=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,Se),N.bufferData(N.PIXEL_PACK_BUFFER,ie.byteLength,N.STREAM_READ),N.readPixels(U,z,k,O,ce.convert(Te),ce.convert(Ae),0),N.flush();const $e=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);await mu(N,$e,4);try{N.bindBuffer(N.PIXEL_PACK_BUFFER,Se),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,ie)}finally{N.deleteBuffer(Se),N.deleteSync($e)}return ie}}finally{const ge=A!==null?Fe.get(A).__webglFramebuffer:null;ye.bindFramebuffer(N.FRAMEBUFFER,ge)}}},this.copyFramebufferToTexture=function(w,U=null,z=0){w.isTexture!==!0&&(console.warn("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,w=arguments[1]);const k=Math.pow(2,-z),O=Math.floor(w.image.width*k),ie=Math.floor(w.image.height*k),he=U!==null?U.x:0,fe=U!==null?U.y:0;Pe.setTexture2D(w,0),N.copyTexSubImage2D(N.TEXTURE_2D,z,0,0,he,fe,O,ie),ye.unbindTexture()},this.copyTextureToTexture=function(w,U,z=null,k=null,O=0){w.isTexture!==!0&&(console.warn("WebGLRenderer: copyTextureToTexture function signature has changed."),k=arguments[0]||null,w=arguments[1],U=arguments[2],O=arguments[3]||0,z=null);let ie,he,fe,ge,Te,Ae;z!==null?(ie=z.max.x-z.min.x,he=z.max.y-z.min.y,fe=z.min.x,ge=z.min.y):(ie=w.image.width,he=w.image.height,fe=0,ge=0),k!==null?(Te=k.x,Ae=k.y):(Te=0,Ae=0);const Se=ce.convert(U.format),$e=ce.convert(U.type);Pe.setTexture2D(U,0),N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,U.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,U.unpackAlignment);const ot=N.getParameter(N.UNPACK_ROW_LENGTH),at=N.getParameter(N.UNPACK_IMAGE_HEIGHT),Dt=N.getParameter(N.UNPACK_SKIP_PIXELS),je=N.getParameter(N.UNPACK_SKIP_ROWS),xe=N.getParameter(N.UNPACK_SKIP_IMAGES),Et=w.isCompressedTexture?w.mipmaps[O]:w.image;N.pixelStorei(N.UNPACK_ROW_LENGTH,Et.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Et.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,fe),N.pixelStorei(N.UNPACK_SKIP_ROWS,ge),w.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,O,Te,Ae,ie,he,Se,$e,Et.data):w.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,O,Te,Ae,Et.width,Et.height,Se,Et.data):N.texSubImage2D(N.TEXTURE_2D,O,Te,Ae,Se,$e,Et),N.pixelStorei(N.UNPACK_ROW_LENGTH,ot),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,at),N.pixelStorei(N.UNPACK_SKIP_PIXELS,Dt),N.pixelStorei(N.UNPACK_SKIP_ROWS,je),N.pixelStorei(N.UNPACK_SKIP_IMAGES,xe),O===0&&U.generateMipmaps&&N.generateMipmap(N.TEXTURE_2D),ye.unbindTexture()},this.copyTextureToTexture3D=function(w,U,z=null,k=null,O=0){w.isTexture!==!0&&(console.warn("WebGLRenderer: copyTextureToTexture3D function signature has changed."),z=arguments[0]||null,k=arguments[1]||null,w=arguments[2],U=arguments[3],O=arguments[4]||0);let ie,he,fe,ge,Te,Ae,Se,$e,ot;const at=w.isCompressedTexture?w.mipmaps[O]:w.image;z!==null?(ie=z.max.x-z.min.x,he=z.max.y-z.min.y,fe=z.max.z-z.min.z,ge=z.min.x,Te=z.min.y,Ae=z.min.z):(ie=at.width,he=at.height,fe=at.depth,ge=0,Te=0,Ae=0),k!==null?(Se=k.x,$e=k.y,ot=k.z):(Se=0,$e=0,ot=0);const Dt=ce.convert(U.format),je=ce.convert(U.type);let xe;if(U.isData3DTexture)Pe.setTexture3D(U,0),xe=N.TEXTURE_3D;else if(U.isDataArrayTexture||U.isCompressedArrayTexture)Pe.setTexture2DArray(U,0),xe=N.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,U.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,U.unpackAlignment);const Et=N.getParameter(N.UNPACK_ROW_LENGTH),Ke=N.getParameter(N.UNPACK_IMAGE_HEIGHT),Zt=N.getParameter(N.UNPACK_SKIP_PIXELS),Yi=N.getParameter(N.UNPACK_SKIP_ROWS),An=N.getParameter(N.UNPACK_SKIP_IMAGES);N.pixelStorei(N.UNPACK_ROW_LENGTH,at.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,at.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,ge),N.pixelStorei(N.UNPACK_SKIP_ROWS,Te),N.pixelStorei(N.UNPACK_SKIP_IMAGES,Ae),w.isDataTexture||w.isData3DTexture?N.texSubImage3D(xe,O,Se,$e,ot,ie,he,fe,Dt,je,at.data):U.isCompressedArrayTexture?N.compressedTexSubImage3D(xe,O,Se,$e,ot,ie,he,fe,Dt,at.data):N.texSubImage3D(xe,O,Se,$e,ot,ie,he,fe,Dt,je,at),N.pixelStorei(N.UNPACK_ROW_LENGTH,Et),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Ke),N.pixelStorei(N.UNPACK_SKIP_PIXELS,Zt),N.pixelStorei(N.UNPACK_SKIP_ROWS,Yi),N.pixelStorei(N.UNPACK_SKIP_IMAGES,An),O===0&&U.generateMipmaps&&N.generateMipmap(xe),ye.unbindTexture()},this.initRenderTarget=function(w){Fe.get(w).__webglFramebuffer===void 0&&Pe.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Pe.setTextureCube(w,0):w.isData3DTexture?Pe.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Pe.setTexture2DArray(w,0):Pe.setTexture2D(w,0),ye.unbindTexture()},this.resetState=function(){R=0,E=0,A=null,ye.reset(),Le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return on}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===So?"display-p3":"srgb",t.unpackColorSpace=qe.workingColorSpace===Js?"display-p3":"srgb"}}class Eg extends yt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Kt,this.environmentIntensity=1,this.environmentRotation=new Kt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class di extends Wn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ee(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const js=new D,qs=new D,oc=new Qe,Pi=new $i,xs=new Xi,kr=new D,ac=new D;class il extends yt{constructor(e=new ct,t=new di){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)js.fromBufferAttribute(t,i-1),qs.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=js.distanceTo(qs);e.setAttribute("lineDistance",new Ze(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xs.copy(n.boundingSphere),xs.applyMatrix4(i),xs.radius+=s,e.ray.intersectsSphere(xs)===!1)return;oc.copy(i).invert(),Pi.copy(e.ray).applyMatrix4(oc);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let v=f,p=g-1;v<p;v+=l){const m=h.getX(v),b=h.getX(v+1),M=ys(this,e,Pi,c,m,b);M&&t.push(M)}if(this.isLineLoop){const v=h.getX(g-1),p=h.getX(f),m=ys(this,e,Pi,c,v,p);m&&t.push(m)}}else{const f=Math.max(0,o.start),g=Math.min(d.count,o.start+o.count);for(let v=f,p=g-1;v<p;v+=l){const m=ys(this,e,Pi,c,v,v+1);m&&t.push(m)}if(this.isLineLoop){const v=ys(this,e,Pi,c,g-1,f);v&&t.push(v)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function ys(r,e,t,n,i,s){const o=r.geometry.attributes.position;if(js.fromBufferAttribute(o,i),qs.fromBufferAttribute(o,s),t.distanceSqToSegment(js,qs,kr,ac)>n)return;kr.applyMatrix4(r.matrixWorld);const c=e.ray.origin.distanceTo(kr);if(!(c<e.near||c>e.far))return{distance:c,point:ac.clone().applyMatrix4(r.matrixWorld),index:i,face:null,faceIndex:null,object:r}}const cc=new D,lc=new D;class Ms extends il{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)cc.fromBufferAttribute(t,i),lc.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+cc.distanceTo(lc);e.setAttribute("lineDistance",new Ze(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class so extends Wn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ee(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}const hc=new Qe,ro=new $i,Ss=new Xi,bs=new D;class uc extends yt{constructor(e=new ct,t=new so){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,s=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ss.copy(n.boundingSphere),Ss.applyMatrix4(i),Ss.radius+=s,e.ray.intersectsSphere(Ss)===!1)return;hc.copy(i).invert(),ro.copy(e.ray).applyMatrix4(hc);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){const d=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let g=d,v=f;g<v;g++){const p=l.getX(g);bs.fromBufferAttribute(u,p),dc(bs,p,c,i,e,t,this)}}else{const d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let g=d,v=f;g<v;g++)bs.fromBufferAttribute(u,g),dc(bs,g,c,i,e,t,this)}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=i.length;s<o;s++){const a=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function dc(r,e,t,n,i,s,o){const a=ro.distanceSqToPoint(r);if(a<t){const c=new D;ro.closestPointToPoint(r,c),c.applyMatrix4(n);const l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;s.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,object:o})}}class wg{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,i=this.getPoint(0),s=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const n=this.getLengths();let i=0;const s=n.length;let o;t?o=t:o=e*n[s-1];let a=0,c=s-1,l;for(;a<=c;)if(i=Math.floor(a+(c-a)/2),l=n[i]-o,l<0)a=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===o)return i/(s-1);const h=n[i],d=n[i+1]-h,f=(o-h)/d;return(i+f)/(s-1)}getTangent(e,t){let i=e-1e-4,s=e+1e-4;i<0&&(i=0),s>1&&(s=1);const o=this.getPoint(i),a=this.getPoint(s),c=t||(o.isVector2?new Me:new D);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){const n=new D,i=[],s=[],o=[],a=new D,c=new Qe;for(let f=0;f<=e;f++){const g=f/e;i[f]=this.getTangentAt(g,new D)}s[0]=new D,o[0]=new D;let l=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],a),o[0].crossVectors(i[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(xt(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(c.makeRotationAxis(a,g))}o[f].crossVectors(i[f],s[f])}if(t===!0){let f=Math.acos(xt(s[0].dot(s[e]),-1,1));f/=e,i[0].dot(a.crossVectors(s[0],s[e]))>0&&(f=-f);for(let g=1;g<=e;g++)s[g].applyMatrix4(c.makeRotationAxis(i[g],f*g)),o[g].crossVectors(i[g],s[g])}return{tangents:i,normals:s,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}function To(){let r=0,e=0,t=0,n=0;function i(s,o,a,c){r=s,e=a,t=-3*s+3*o-2*a-c,n=2*s-2*o+a+c}return{initCatmullRom:function(s,o,a,c,l){i(o,a,l*(a-s),l*(c-o))},initNonuniformCatmullRom:function(s,o,a,c,l,h,u){let d=(o-s)/l-(a-s)/(l+h)+(a-o)/h,f=(a-o)/h-(c-o)/(h+u)+(c-a)/u;d*=h,f*=h,i(o,a,d,f)},calc:function(s){const o=s*s,a=o*s;return r+e*s+t*o+n*a}}}const Es=new D,Br=new To,Vr=new To,Hr=new To;class Tg extends wg{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new D){const n=t,i=this.points,s=i.length,o=(s-(this.closed?0:1))*e;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/s)+1)*s:c===0&&a===s-1&&(a=s-2,c=1);let l,h;this.closed||a>0?l=i[(a-1)%s]:(Es.subVectors(i[0],i[1]).add(i[0]),l=Es);const u=i[a%s],d=i[(a+1)%s];if(this.closed||a+2<s?h=i[(a+2)%s]:(Es.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=Es),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),p<1e-4&&(p=v),Br.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,g,v,p),Vr.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,g,v,p),Hr.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,g,v,p)}else this.curveType==="catmullrom"&&(Br.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),Vr.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),Hr.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(Br.calc(c),Vr.calc(c),Hr.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new D().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}class ji extends ct{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};const s=[],o=[];a(i),l(n),h(),this.setAttribute("position",new Ze(s,3)),this.setAttribute("normal",new Ze(s.slice(),3)),this.setAttribute("uv",new Ze(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(b){const M=new D,T=new D,R=new D;for(let E=0;E<t.length;E+=3)f(t[E+0],M),f(t[E+1],T),f(t[E+2],R),c(M,T,R,b)}function c(b,M,T,R){const E=R+1,A=[];for(let P=0;P<=E;P++){A[P]=[];const x=b.clone().lerp(T,P/E),y=M.clone().lerp(T,P/E),L=E-P;for(let G=0;G<=L;G++)G===0&&P===E?A[P][G]=x:A[P][G]=x.clone().lerp(y,G/L)}for(let P=0;P<E;P++)for(let x=0;x<2*(E-P)-1;x++){const y=Math.floor(x/2);x%2===0?(d(A[P][y+1]),d(A[P+1][y]),d(A[P][y])):(d(A[P][y+1]),d(A[P+1][y+1]),d(A[P+1][y]))}}function l(b){const M=new D;for(let T=0;T<s.length;T+=3)M.x=s[T+0],M.y=s[T+1],M.z=s[T+2],M.normalize().multiplyScalar(b),s[T+0]=M.x,s[T+1]=M.y,s[T+2]=M.z}function h(){const b=new D;for(let M=0;M<s.length;M+=3){b.x=s[M+0],b.y=s[M+1],b.z=s[M+2];const T=p(b)/2/Math.PI+.5,R=m(b)/Math.PI+.5;o.push(T,1-R)}g(),u()}function u(){for(let b=0;b<o.length;b+=6){const M=o[b+0],T=o[b+2],R=o[b+4],E=Math.max(M,T,R),A=Math.min(M,T,R);E>.9&&A<.1&&(M<.2&&(o[b+0]+=1),T<.2&&(o[b+2]+=1),R<.2&&(o[b+4]+=1))}}function d(b){s.push(b.x,b.y,b.z)}function f(b,M){const T=b*3;M.x=e[T+0],M.y=e[T+1],M.z=e[T+2]}function g(){const b=new D,M=new D,T=new D,R=new D,E=new Me,A=new Me,P=new Me;for(let x=0,y=0;x<s.length;x+=9,y+=6){b.set(s[x+0],s[x+1],s[x+2]),M.set(s[x+3],s[x+4],s[x+5]),T.set(s[x+6],s[x+7],s[x+8]),E.set(o[y+0],o[y+1]),A.set(o[y+2],o[y+3]),P.set(o[y+4],o[y+5]),R.copy(b).add(M).add(T).divideScalar(3);const L=p(R);v(E,y+0,b,L),v(A,y+2,M,L),v(P,y+4,T,L)}}function v(b,M,T,R){R<0&&b.x===1&&(o[M]=b.x-1),T.x===0&&T.z===0&&(o[M]=R/2/Math.PI+.5)}function p(b){return Math.atan2(b.z,-b.x)}function m(b){return Math.atan2(-b.y,Math.sqrt(b.x*b.x+b.z*b.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ji(e.vertices,e.indices,e.radius,e.details)}}const ws=new D,Ts=new D,Gr=new D,As=new Wt;class Ag extends ct{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){const i=Math.pow(10,4),s=Math.cos(ki*t),o=e.getIndex(),a=e.getAttribute("position"),c=o?o.count:a.count,l=[0,0,0],h=["a","b","c"],u=new Array(3),d={},f=[];for(let g=0;g<c;g+=3){o?(l[0]=o.getX(g),l[1]=o.getX(g+1),l[2]=o.getX(g+2)):(l[0]=g,l[1]=g+1,l[2]=g+2);const{a:v,b:p,c:m}=As;if(v.fromBufferAttribute(a,l[0]),p.fromBufferAttribute(a,l[1]),m.fromBufferAttribute(a,l[2]),As.getNormal(Gr),u[0]=`${Math.round(v.x*i)},${Math.round(v.y*i)},${Math.round(v.z*i)}`,u[1]=`${Math.round(p.x*i)},${Math.round(p.y*i)},${Math.round(p.z*i)}`,u[2]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let b=0;b<3;b++){const M=(b+1)%3,T=u[b],R=u[M],E=As[h[b]],A=As[h[M]],P=`${T}_${R}`,x=`${R}_${T}`;x in d&&d[x]?(Gr.dot(d[x].normal)<=s&&(f.push(E.x,E.y,E.z),f.push(A.x,A.y,A.z)),d[x]=null):P in d||(d[P]={index0:l[b],index1:l[M],normal:Gr.clone()})}}for(const g in d)if(d[g]){const{index0:v,index1:p}=d[g];ws.fromBufferAttribute(a,v),Ts.fromBufferAttribute(a,p),f.push(ws.x,ws.y,ws.z),f.push(Ts.x,Ts.y,Ts.z)}this.setAttribute("position",new Ze(f,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}class Ao extends ji{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,s,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ao(e.radius,e.detail)}}class Co extends ji{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Co(e.radius,e.detail)}}class Bi extends ct{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(o+a,Math.PI);let l=0;const h=[],u=new D,d=new D,f=[],g=[],v=[],p=[];for(let m=0;m<=n;m++){const b=[],M=m/n;let T=0;m===0&&o===0?T=.5/t:m===n&&c===Math.PI&&(T=-.5/t);for(let R=0;R<=t;R++){const E=R/t;u.x=-e*Math.cos(i+E*s)*Math.sin(o+M*a),u.y=e*Math.cos(o+M*a),u.z=e*Math.sin(i+E*s)*Math.sin(o+M*a),g.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),p.push(E+T,1-M),b.push(l++)}h.push(b)}for(let m=0;m<n;m++)for(let b=0;b<t;b++){const M=h[m][b+1],T=h[m][b],R=h[m+1][b],E=h[m+1][b+1];(m!==0||o>0)&&f.push(M,T,E),(m!==n-1||c<Math.PI)&&f.push(T,R,E)}this.setIndex(f),this.setAttribute("position",new Ze(g,3)),this.setAttribute("normal",new Ze(v,3)),this.setAttribute("uv",new Ze(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Bi(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Ro extends ji{constructor(e=1,t=0){const n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],i=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,i,e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Ro(e.radius,e.detail)}}class Po extends ct{constructor(e=1,t=.4,n=12,i=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:s},n=Math.floor(n),i=Math.floor(i);const o=[],a=[],c=[],l=[],h=new D,u=new D,d=new D;for(let f=0;f<=n;f++)for(let g=0;g<=i;g++){const v=g/i*s,p=f/n*Math.PI*2;u.x=(e+t*Math.cos(p))*Math.cos(v),u.y=(e+t*Math.cos(p))*Math.sin(v),u.z=t*Math.sin(p),a.push(u.x,u.y,u.z),h.x=e*Math.cos(v),h.y=e*Math.sin(v),d.subVectors(u,h).normalize(),c.push(d.x,d.y,d.z),l.push(g/i),l.push(f/n)}for(let f=1;f<=n;f++)for(let g=1;g<=i;g++){const v=(i+1)*f+g-1,p=(i+1)*(f-1)+g-1,m=(i+1)*(f-1)+g,b=(i+1)*f+g;o.push(v,p,b),o.push(p,m,b)}this.setIndex(o),this.setAttribute("position",new Ze(a,3)),this.setAttribute("normal",new Ze(c,3)),this.setAttribute("uv",new Ze(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Po(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class oo extends Wn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ee(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ee(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fc,this.normalScale=new Me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class fc extends oo{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Me(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return xt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ee(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ee(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ee(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Io extends yt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ee(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}}const Wr=new Qe,pc=new D,mc=new D;class sl{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Me(512,512),this.map=null,this.mapPass=null,this.matrix=new Qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Eo,this._frameExtents=new Me(1,1),this._viewportCount=1,this._viewports=[new nt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;pc.setFromMatrixPosition(e.matrixWorld),t.position.copy(pc),mc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(mc),t.updateMatrixWorld(),Wr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Wr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Wr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const gc=new Qe,Ii=new D,Xr=new D;class Cg extends sl{constructor(){super(new Ot(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Me(4,2),this._viewportCount=6,this._viewports=[new nt(2,1,1,1),new nt(0,1,1,1),new nt(3,1,1,1),new nt(1,1,1,1),new nt(3,0,1,1),new nt(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Ii.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ii),Xr.copy(n.position),Xr.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Xr),n.updateMatrixWorld(),i.makeTranslation(-Ii.x,-Ii.y,-Ii.z),gc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(gc)}}class Rg extends Io{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Cg}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class Pg extends sl{constructor(){super(new Kc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class vc extends Io{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(yt.DEFAULT_UP),this.updateMatrix(),this.target=new yt,this.shadow=new Pg}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Ig extends Io{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}const _c=new Qe;class Lg{constructor(e,t,n=0,i=1/0){this.ray=new $i(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new bo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return _c.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(_c),this}intersectObject(e,t=!0,n=[]){return ao(e,this,n,t),n.sort(xc),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)ao(e[i],this,n,t);return n.sort(xc),n}}function xc(r,e){return r.distance-e.distance}function ao(r,e,t,n){let i=!0;if(r.layers.test(e.layers)&&r.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){const s=r.children;for(let o=0,a=s.length;o<a;o++)ao(s[o],e,t,!0)}}class yc{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(xt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Mo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Mo);const Mc={type:"change"},$r={type:"start"},Sc={type:"end"},Cs=new $i,bc=new vn,Dg=Math.cos(70*fu.DEG2RAD);class Ng extends Gn{constructor(e,t){super(),this.object=e,this.domElement=t,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:$n.ROTATE,MIDDLE:$n.DOLLY,RIGHT:$n.PAN},this.touches={ONE:jn.ROTATE,TWO:jn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return a.phi},this.getAzimuthalAngle=function(){return a.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(_){_.addEventListener("keydown",se),this._domElementKeyEvents=_},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",se),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(Mc),n.update(),s=i.NONE},this.update=function(){const _=new D,V=new Hn().setFromUnitVectors(e.up,new D(0,1,0)),F=V.clone().invert(),W=new D,J=new Hn,_e=new D,Ce=2*Math.PI;return function(lt=null){const Xe=n.object.position;_.copy(Xe).sub(n.target),_.applyQuaternion(V),a.setFromVector3(_),n.autoRotate&&s===i.NONE&&G(y(lt)),n.enableDamping?(a.theta+=c.theta*n.dampingFactor,a.phi+=c.phi*n.dampingFactor):(a.theta+=c.theta,a.phi+=c.phi);let ht=n.minAzimuthAngle,ut=n.maxAzimuthAngle;isFinite(ht)&&isFinite(ut)&&(ht<-Math.PI?ht+=Ce:ht>Math.PI&&(ht-=Ce),ut<-Math.PI?ut+=Ce:ut>Math.PI&&(ut-=Ce),ht<=ut?a.theta=Math.max(ht,Math.min(ut,a.theta)):a.theta=a.theta>(ht+ut)/2?Math.max(ht,a.theta):Math.min(ut,a.theta)),a.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,a.phi)),a.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor);let It=!1;if(n.zoomToCursor&&E||n.object.isOrthographicCamera)a.radius=ue(a.radius);else{const Lt=a.radius;a.radius=ue(a.radius*l),It=Lt!=a.radius}if(_.setFromSpherical(a),_.applyQuaternion(F),Xe.copy(n.target).add(_),n.object.lookAt(n.target),n.enableDamping===!0?(c.theta*=1-n.dampingFactor,c.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(c.set(0,0,0),h.set(0,0,0)),n.zoomToCursor&&E){let Lt=null;if(n.object.isPerspectiveCamera){const cn=_.length();Lt=ue(cn*l);const wn=cn-Lt;n.object.position.addScaledVector(T,wn),n.object.updateMatrixWorld(),It=!!wn}else if(n.object.isOrthographicCamera){const cn=new D(R.x,R.y,0);cn.unproject(n.object);const wn=n.object.zoom;n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),n.object.updateProjectionMatrix(),It=wn!==n.object.zoom;const Tn=new D(R.x,R.y,0);Tn.unproject(n.object),n.object.position.sub(Tn).add(cn),n.object.updateMatrixWorld(),Lt=_.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;Lt!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(Lt).add(n.object.position):(Cs.origin.copy(n.object.position),Cs.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(Cs.direction))<Dg?e.lookAt(n.target):(bc.setFromNormalAndCoplanarPoint(n.object.up,n.target),Cs.intersectPlane(bc,n.target))))}else if(n.object.isOrthographicCamera){const Lt=n.object.zoom;n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),Lt!==n.object.zoom&&(n.object.updateProjectionMatrix(),It=!0)}return l=1,E=!1,It||W.distanceToSquared(n.object.position)>o||8*(1-J.dot(n.object.quaternion))>o||_e.distanceToSquared(n.target)>o?(n.dispatchEvent(Mc),W.copy(n.object.position),J.copy(n.object.quaternion),_e.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",me),n.domElement.removeEventListener("pointerdown",it),n.domElement.removeEventListener("pointercancel",S),n.domElement.removeEventListener("wheel",Q),n.domElement.removeEventListener("pointermove",I),n.domElement.removeEventListener("pointerup",S),n.domElement.getRootNode().removeEventListener("keydown",ve,{capture:!0}),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",se),n._domElementKeyEvents=null)};const n=this,i={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let s=i.NONE;const o=1e-6,a=new yc,c=new yc;let l=1;const h=new D,u=new Me,d=new Me,f=new Me,g=new Me,v=new Me,p=new Me,m=new Me,b=new Me,M=new Me,T=new D,R=new Me;let E=!1;const A=[],P={};let x=!1;function y(_){return _!==null?2*Math.PI/60*n.autoRotateSpeed*_:2*Math.PI/60/60*n.autoRotateSpeed}function L(_){const V=Math.abs(_*.01);return Math.pow(.95,n.zoomSpeed*V)}function G(_){c.theta-=_}function H(_){c.phi-=_}const K=function(){const _=new D;return function(F,W){_.setFromMatrixColumn(W,0),_.multiplyScalar(-F),h.add(_)}}(),Y=function(){const _=new D;return function(F,W){n.screenSpacePanning===!0?_.setFromMatrixColumn(W,1):(_.setFromMatrixColumn(W,0),_.crossVectors(n.object.up,_)),_.multiplyScalar(F),h.add(_)}}(),j=function(){const _=new D;return function(F,W){const J=n.domElement;if(n.object.isPerspectiveCamera){const _e=n.object.position;_.copy(_e).sub(n.target);let Ce=_.length();Ce*=Math.tan(n.object.fov/2*Math.PI/180),K(2*F*Ce/J.clientHeight,n.object.matrix),Y(2*W*Ce/J.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(K(F*(n.object.right-n.object.left)/n.object.zoom/J.clientWidth,n.object.matrix),Y(W*(n.object.top-n.object.bottom)/n.object.zoom/J.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function $(_){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l/=_:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function X(_){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l*=_:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function le(_,V){if(!n.zoomToCursor)return;E=!0;const F=n.domElement.getBoundingClientRect(),W=_-F.left,J=V-F.top,_e=F.width,Ce=F.height;R.x=W/_e*2-1,R.y=-(J/Ce)*2+1,T.set(R.x,R.y,1).unproject(n.object).sub(n.object.position).normalize()}function ue(_){return Math.max(n.minDistance,Math.min(n.maxDistance,_))}function pe(_){u.set(_.clientX,_.clientY)}function Be(_){le(_.clientX,_.clientX),m.set(_.clientX,_.clientY)}function We(_){g.set(_.clientX,_.clientY)}function q(_){d.set(_.clientX,_.clientY),f.subVectors(d,u).multiplyScalar(n.rotateSpeed);const V=n.domElement;G(2*Math.PI*f.x/V.clientHeight),H(2*Math.PI*f.y/V.clientHeight),u.copy(d),n.update()}function te(_){b.set(_.clientX,_.clientY),M.subVectors(b,m),M.y>0?$(L(M.y)):M.y<0&&X(L(M.y)),m.copy(b),n.update()}function de(_){v.set(_.clientX,_.clientY),p.subVectors(v,g).multiplyScalar(n.panSpeed),j(p.x,p.y),g.copy(v),n.update()}function ae(_){le(_.clientX,_.clientY),_.deltaY<0?X(L(_.deltaY)):_.deltaY>0&&$(L(_.deltaY)),n.update()}function Oe(_){let V=!1;switch(_.code){case n.keys.UP:_.ctrlKey||_.metaKey||_.shiftKey?H(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(0,n.keyPanSpeed),V=!0;break;case n.keys.BOTTOM:_.ctrlKey||_.metaKey||_.shiftKey?H(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(0,-n.keyPanSpeed),V=!0;break;case n.keys.LEFT:_.ctrlKey||_.metaKey||_.shiftKey?G(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(n.keyPanSpeed,0),V=!0;break;case n.keys.RIGHT:_.ctrlKey||_.metaKey||_.shiftKey?G(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(-n.keyPanSpeed,0),V=!0;break}V&&(_.preventDefault(),n.update())}function Re(_){if(A.length===1)u.set(_.pageX,_.pageY);else{const V=De(_),F=.5*(_.pageX+V.x),W=.5*(_.pageY+V.y);u.set(F,W)}}function Ve(_){if(A.length===1)g.set(_.pageX,_.pageY);else{const V=De(_),F=.5*(_.pageX+V.x),W=.5*(_.pageY+V.y);g.set(F,W)}}function N(_){const V=De(_),F=_.pageX-V.x,W=_.pageY-V.y,J=Math.sqrt(F*F+W*W);m.set(0,J)}function He(_){n.enableZoom&&N(_),n.enablePan&&Ve(_)}function ke(_){n.enableZoom&&N(_),n.enableRotate&&Re(_)}function Je(_){if(A.length==1)d.set(_.pageX,_.pageY);else{const F=De(_),W=.5*(_.pageX+F.x),J=.5*(_.pageY+F.y);d.set(W,J)}f.subVectors(d,u).multiplyScalar(n.rotateSpeed);const V=n.domElement;G(2*Math.PI*f.x/V.clientHeight),H(2*Math.PI*f.y/V.clientHeight),u.copy(d)}function ye(_){if(A.length===1)v.set(_.pageX,_.pageY);else{const V=De(_),F=.5*(_.pageX+V.x),W=.5*(_.pageY+V.y);v.set(F,W)}p.subVectors(v,g).multiplyScalar(n.panSpeed),j(p.x,p.y),g.copy(v)}function Ge(_){const V=De(_),F=_.pageX-V.x,W=_.pageY-V.y,J=Math.sqrt(F*F+W*W);b.set(0,J),M.set(0,Math.pow(b.y/m.y,n.zoomSpeed)),$(M.y),m.copy(b);const _e=(_.pageX+V.x)*.5,Ce=(_.pageY+V.y)*.5;le(_e,Ce)}function Fe(_){n.enableZoom&&Ge(_),n.enablePan&&ye(_)}function Pe(_){n.enableZoom&&Ge(_),n.enableRotate&&Je(_)}function it(_){n.enabled!==!1&&(A.length===0&&(n.domElement.setPointerCapture(_.pointerId),n.domElement.addEventListener("pointermove",I),n.domElement.addEventListener("pointerup",S)),!ce(_)&&(ze(_),_.pointerType==="touch"?Ie(_):B(_)))}function I(_){n.enabled!==!1&&(_.pointerType==="touch"?ne(_):Z(_))}function S(_){switch(we(_),A.length){case 0:n.domElement.releasePointerCapture(_.pointerId),n.domElement.removeEventListener("pointermove",I),n.domElement.removeEventListener("pointerup",S),n.dispatchEvent(Sc),s=i.NONE;break;case 1:const V=A[0],F=P[V];Ie({pointerId:V,pageX:F.x,pageY:F.y});break}}function B(_){let V;switch(_.button){case 0:V=n.mouseButtons.LEFT;break;case 1:V=n.mouseButtons.MIDDLE;break;case 2:V=n.mouseButtons.RIGHT;break;default:V=-1}switch(V){case $n.DOLLY:if(n.enableZoom===!1)return;Be(_),s=i.DOLLY;break;case $n.ROTATE:if(_.ctrlKey||_.metaKey||_.shiftKey){if(n.enablePan===!1)return;We(_),s=i.PAN}else{if(n.enableRotate===!1)return;pe(_),s=i.ROTATE}break;case $n.PAN:if(_.ctrlKey||_.metaKey||_.shiftKey){if(n.enableRotate===!1)return;pe(_),s=i.ROTATE}else{if(n.enablePan===!1)return;We(_),s=i.PAN}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent($r)}function Z(_){switch(s){case i.ROTATE:if(n.enableRotate===!1)return;q(_);break;case i.DOLLY:if(n.enableZoom===!1)return;te(_);break;case i.PAN:if(n.enablePan===!1)return;de(_);break}}function Q(_){n.enabled===!1||n.enableZoom===!1||s!==i.NONE||(_.preventDefault(),n.dispatchEvent($r),ae(ee(_)),n.dispatchEvent(Sc))}function ee(_){const V=_.deltaMode,F={clientX:_.clientX,clientY:_.clientY,deltaY:_.deltaY};switch(V){case 1:F.deltaY*=16;break;case 2:F.deltaY*=100;break}return _.ctrlKey&&!x&&(F.deltaY*=10),F}function ve(_){_.key==="Control"&&(x=!0,n.domElement.getRootNode().addEventListener("keyup",re,{passive:!0,capture:!0}))}function re(_){_.key==="Control"&&(x=!1,n.domElement.getRootNode().removeEventListener("keyup",re,{passive:!0,capture:!0}))}function se(_){n.enabled===!1||n.enablePan===!1||Oe(_)}function Ie(_){switch(Le(_),A.length){case 1:switch(n.touches.ONE){case jn.ROTATE:if(n.enableRotate===!1)return;Re(_),s=i.TOUCH_ROTATE;break;case jn.PAN:if(n.enablePan===!1)return;Ve(_),s=i.TOUCH_PAN;break;default:s=i.NONE}break;case 2:switch(n.touches.TWO){case jn.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;He(_),s=i.TOUCH_DOLLY_PAN;break;case jn.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;ke(_),s=i.TOUCH_DOLLY_ROTATE;break;default:s=i.NONE}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent($r)}function ne(_){switch(Le(_),s){case i.TOUCH_ROTATE:if(n.enableRotate===!1)return;Je(_),n.update();break;case i.TOUCH_PAN:if(n.enablePan===!1)return;ye(_),n.update();break;case i.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;Fe(_),n.update();break;case i.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;Pe(_),n.update();break;default:s=i.NONE}}function me(_){n.enabled!==!1&&_.preventDefault()}function ze(_){A.push(_.pointerId)}function we(_){delete P[_.pointerId];for(let V=0;V<A.length;V++)if(A[V]==_.pointerId){A.splice(V,1);return}}function ce(_){for(let V=0;V<A.length;V++)if(A[V]==_.pointerId)return!0;return!1}function Le(_){let V=P[_.pointerId];V===void 0&&(V=new Me,P[_.pointerId]=V),V.set(_.pageX,_.pageY)}function De(_){const V=_.pointerId===A[0]?A[1]:A[0];return P[V]}n.domElement.addEventListener("contextmenu",me),n.domElement.addEventListener("pointerdown",it),n.domElement.addEventListener("pointercancel",S),n.domElement.addEventListener("wheel",Q,{passive:!1}),n.domElement.getRootNode().addEventListener("keydown",ve,{passive:!0,capture:!0}),this.update()}}const _t=12,Ug=400,Rs=[.53,.08,.83,.33,.62,.15];class Og{constructor(e,t,n){C(this,"container");C(this,"scene",new Eg);C(this,"camera");C(this,"renderer");C(this,"controls");C(this,"animationId",null);C(this,"time",0);C(this,"lastTime",performance.now());C(this,"nodeGroup",new pi);C(this,"nodeMeshes",new Map);C(this,"nodeData",new Map);C(this,"linkLines");C(this,"walkedLines");C(this,"orb");C(this,"orbHalo");C(this,"orbLight");C(this,"orbTarget",new D);C(this,"trail");C(this,"trailPoints",[]);C(this,"asleep",!1);C(this,"legend");C(this,"legendKey","");C(this,"distress",0);C(this,"eventGroup",new pi);C(this,"simple",!1);C(this,"pointCloud",new uc(new ct,new so({size:3,sizeAttenuation:!1,vertexColors:!0,transparent:!0,opacity:.95,depthWrite:!1})));C(this,"pointIds",[]);C(this,"lastFrame",null);C(this,"lastEvents",[]);C(this,"eventKey","");C(this,"showEvents",!1);C(this,"lastGroups",[]);this.container=e,this.camera=new Ot(50,t/n,.1,500),this.camera.position.set(30,22,34),this.renderer=new bg({antialias:!0,alpha:!0,preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setSize(t,n),this.renderer.domElement.style.display="block",e.appendChild(this.renderer.domElement),this.scene.background=new Ee(395800),this.controls=new Ng(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.06,this.controls.autoRotate=!0,this.controls.autoRotateSpeed=.35,this.controls.minDistance=8,this.controls.maxDistance=120,this.scene.add(new Ig(6320288,.7));const i=new vc(16777215,1.1);i.position.set(20,30,15),this.scene.add(i);const s=new vc(6809849,.6);s.position.set(-25,-10,-20),this.scene.add(s),this.legend=document.createElement("div"),this.legend.style.cssText=`position: absolute; left: 12px; bottom: 10px; z-index: 2; pointer-events: none;
      font-size: 0.7rem; line-height: 1.5; color: #a9b7cf; background: rgba(6, 10, 24, 0.6);
      padding: 6px 10px; border-radius: 6px; max-width: 46%; max-height: 60%; overflow: hidden;`,e.appendChild(this.legend),this.legend.style.display="block",this.buildCrystal(),this.scene.add(this.nodeGroup);const o=new di({vertexColors:!0,transparent:!0,opacity:.35,depthWrite:!1});this.linkLines=new Ms(new ct,o),this.scene.add(this.linkLines);const a=new di({vertexColors:!0,transparent:!0,opacity:.9,depthWrite:!1});this.walkedLines=new Ms(new ct,a),this.scene.add(this.walkedLines),this.orb=new At(new Bi(.7,32,32),new oo({color:10483711,emissive:3073776,emissiveIntensity:1.2,roughness:.2})),this.orbHalo=new At(new Bi(1.4,24,24),new $s({color:6809849,transparent:!0,opacity:.18,depthWrite:!1,blending:zs})),this.orb.add(this.orbHalo),this.orbLight=new Rg(6809849,2.5,18),this.orb.add(this.orbLight),this.orb.visible=!1,this.scene.add(this.orb),this.trail=new il(new ct,new di({vertexColors:!0,transparent:!0,opacity:.95,depthWrite:!1})),this.scene.add(this.trail),this.eventGroup.visible=!1,this.scene.add(this.eventGroup),this.pointCloud.visible=!1,this.scene.add(this.pointCloud),this.start()}buildCrystal(){const e=new bi(_t*2,_t*2,_t*2),t=new At(e,new fc({color:10475775,metalness:0,roughness:.05,transmission:.6,thickness:2,transparent:!0,opacity:.08,side:Ct,depthWrite:!1}));this.scene.add(t);const n=new At(e,new fc({color:12577023,roughness:.02,transparent:!0,opacity:.05,side:an,depthWrite:!1,clearcoat:1}));this.scene.add(n);const i=new Ms(new Ag(e),new di({color:9431551,transparent:!0,opacity:.55}));this.scene.add(i);const s=[];for(const a of[-_t/2,0,_t/2])s.push(-_t,a,-_t,_t,a,-_t,-_t,-_t,a,-_t,_t,a,a,-_t,-_t,a,_t,-_t);const o=new ct;o.setAttribute("position",new Ze(s,3)),this.scene.add(new Ms(o,new di({color:3824266,transparent:!0,opacity:.25})))}toWorld(e){const t=n=>Math.max(-1,Math.min(1,Number.isFinite(n)?n:0))*(_t-.8);return new D(t(e.x),t(e.y),t(e.z))}nodeColor(e){const t=Rs[e.group%Rs.length];return e.current?new Ee().setHSL(t,1,.75):e.visited?new Ee().setHSL(t,.85,.6):e.known?new Ee().setHSL(t,.45,.4):new Ee().setHSL(t,.15,.25)}update(e){this.lastFrame=e,this.asleep=e.asleep,this.distress=e.distress,this.renderLegend(e.groups);const t=new Set;for(const h of e.nodes){t.add(h.passageId),this.nodeData.set(h.passageId,h);let u=this.nodeMeshes.get(h.passageId);if(!u){const g=h.level==="paragraph"?.42:.26;u=new At(new Co(g,0),new oo({roughness:.3,metalness:.1,transparent:!0})),u.userData.passageId=h.passageId,this.nodeGroup.add(u),this.nodeMeshes.set(h.passageId,u)}u.position.copy(this.toWorld(h.unit));const d=u.material,f=this.nodeColor(h);d.color.copy(f),d.emissive.copy(f).multiplyScalar(h.current?.9:h.visited?.45:h.known?.12:.03),d.opacity=h.visited?1:h.known?.55:.22,u.scale.setScalar(h.current?1.8:h.known||h.visited?1:.6)}for(const[h,u]of this.nodeMeshes)t.has(h)||(this.nodeGroup.remove(u),u.geometry.dispose(),u.material.dispose(),this.nodeMeshes.delete(h),this.nodeData.delete(h));const n=[],i=[],s=[],o=[],a=new Ee(16761933),c=new Ee(6258606),l=new Ee(6809849);for(const h of e.links){const u=this.nodeMeshes.get(h.a),d=this.nodeMeshes.get(h.b);if(!u||!d)continue;const f=h.kind==="reference"?a:h.walked?l:c,g=h.walked?s:n,v=h.walked?o:i;g.push(u.position.x,u.position.y,u.position.z,d.position.x,d.position.y,d.position.z),v.push(f.r,f.g,f.b,f.r,f.g,f.b)}if(this.setLines(this.linkLines,n,i),this.setLines(this.walkedLines,s,o),this.simple&&this.updatePoints(e),e.events&&this.updateEvents(e.events),e.reader){const h=this.toWorld(e.reader);this.orbTarget.copy(h),this.orb.visible||(this.orb.position.copy(h),this.orb.visible=!0);const u=this.trailPoints[this.trailPoints.length-1];(!u||u.distanceToSquared(h)>1e-4)&&(this.trailPoints.push(h.clone()),this.trailPoints.length>Ug&&this.trailPoints.shift(),this.updateTrail())}}updatePoints(e){const t=[],n=[];this.pointIds=[];for(const s of e.nodes){const o=this.toWorld(s.unit),a=this.nodeColor(s).multiplyScalar(s.current?1.4:s.visited?1:s.known?.6:.28);t.push(o.x,o.y,o.z),n.push(a.r,a.g,a.b),this.pointIds.push(s.passageId)}const i=new ct;i.setAttribute("position",new Ze(t,3)),i.setAttribute("color",new Ze(n,3)),this.pointCloud.geometry.dispose(),this.pointCloud.geometry=i}setSimple(e){this.simple=e,this.nodeGroup.visible=!e,this.pointCloud.visible=e,this.orbHalo.visible=!e,this.orbLight.visible=!e,this.orb.scale.setScalar(e?.4:1),this.lastFrame&&this.update(this.lastFrame),this.eventKey="",this.updateEvents(this.lastEvents)}isSimple(){return this.simple}updateEvents(e){this.lastEvents=e;const t=e.filter(i=>i.type==="return"||i.type==="pause"||i.type==="turn"||i.type==="threshold").slice(-150),n=t.length?`${t.length}:${t[t.length-1].id}`:"0";if(n!==this.eventKey){this.eventKey=n;for(const i of[...this.eventGroup.children]){const s=i;this.eventGroup.remove(s),s.geometry.dispose(),s.material.dispose()}if(this.simple){const i=[],s=[],o=c=>c.type==="return"?c.kind==="meaningful"?12616956:9082024:c.type==="pause"?c.kind==="inner-moving"?4906624:6333946:c.type==="turn"?16486972:16777215;t.forEach(c=>{const l=this.toWorld(c.unit),h=new Ee(o(c));i.push(l.x,l.y+.35,l.z),s.push(h.r,h.g,h.b)});const a=new ct;a.setAttribute("position",new Ze(i,3)),a.setAttribute("color",new Ze(s,3)),this.eventGroup.add(new uc(a,new so({size:4,sizeAttenuation:!1,vertexColors:!0,depthWrite:!1})));return}t.forEach((i,s)=>{const a=.15+.75*(1-(t.length>1?1-s/(t.length-1):0));let c,l,h=!1,u=!0;i.type==="return"?(c=new Po(1,.09,8,32),l=i.kind==="meaningful"?12616956:9082024):i.type==="pause"?(c=new Bi(1.25,16,12),l=i.kind==="inner-moving"?4906624:6333946):i.type==="turn"?(c=new Ro(.35,0),l=16486972,u=!1):(c=new Ao(i.kind==="new region"?1.1:1.6,0),l=i.kind==="new pattern"?16707722:16777215,h=!0);const d=new $s({color:l,wireframe:h,transparent:!0,depthWrite:!1,opacity:(i.type==="pause"?.22:.85)*a,blending:u?zs:Bn}),f=new At(c,d);f.position.copy(this.toWorld(i.unit)),f.userData.spin=i.type==="return"?.6:i.type==="turn"?2:.3,this.eventGroup.add(f)})}}setShowEvents(e){this.showEvents=e,this.eventGroup.visible=e,this.renderLegend(this.lastGroups)}renderLegend(e){this.lastGroups=e;const t=e.join("|")+(this.asleep?"|z":"")+(this.showEvents?"|e":"");if(t===this.legendKey)return;this.legendKey=t;const n=s=>`<span style="display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px;background:${s}"></span>`,i=e.map((s,o)=>{const a=new Ee().setHSL(Rs[o%Rs.length],.85,.6),c=s.includes(" – ")?s.slice(s.lastIndexOf(" – ")+3):s,h=(c.length>34?c.slice(0,33)+"…":c).replace(/&/g,"&amp;").replace(/</g,"&lt;");return`<div>${n("#"+a.getHexString())}${h}</div>`}).join("");this.legend.innerHTML=i+`<div style="margin-top:4px">${n("#ffc44d")}kapcsolat dokumentumok között · ${n("#67e8f9")}bejárt út</div><div style="color:#7f8ba3">fényes: meglátogatott · halvány: a térképén · por: még ismeretlen</div>`+(this.showEvents?`<div style="margin-top:4px">${n("#c084fc")}visszatérés (más lett) · ${n("#8a94a8")}visszatérés (ugyanaz)</div><div>${n("#4ade80")}megállás, belül mozog · ${n("#60a5fa")}megállás, csend · ${n("#fb923c")}fordulat · ${n("#ffffff")}küszöb</div>`:"")+(this.asleep?'<div style="color:#8fa2ff;margin-top:4px">alszik…</div>':"")}setLines(e,t,n){const i=new ct;i.setAttribute("position",new Ze(t,3)),i.setAttribute("color",new Ze(n,3)),e.geometry.dispose(),e.geometry=i}updateTrail(){const e=this.trailPoints;if(e.length<2)return;const t=new Tg(e,!1,"centripetal"),n=Math.min(e.length*8,2400),i=t.getPoints(n),s=[],o=[],a=new Ee(16774056),c=new Ee(3877486);i.forEach((h,u)=>{s.push(h.x,h.y,h.z);const d=c.clone().lerp(a,Math.pow(u/i.length,1.6));o.push(d.r,d.g,d.b)});const l=new ct;l.setAttribute("position",new Ze(s,3)),l.setAttribute("color",new Ze(o,3)),this.trail.geometry.dispose(),this.trail.geometry=l}start(){if(this.animationId!==null)return;this.lastTime=performance.now();const e=()=>{this.animationId=requestAnimationFrame(e),this.frame()};e()}stop(){this.animationId!==null&&cancelAnimationFrame(this.animationId),this.animationId=null}setActive(e){this.renderer.domElement.style.display=e?"block":"none",this.legend.style.display=e?"block":"none",e?this.start():this.stop()}frame(){const e=performance.now(),t=Math.min(.1,(e-this.lastTime)/1e3);this.lastTime=e,this.time+=t,this.orb.position.lerp(this.orbTarget,Math.min(1,t*3));const n=this.orb.material,i=this.orbHalo.material;if(this.asleep){n.emissive.setHex(2767514),i.color.setHex(4219135);const s=.6+.4*Math.sin(this.time*.8);n.emissiveIntensity=.4*s,this.orbLight.intensity=.8*s,this.orbHalo.scale.setScalar(1+.15*s)}else{const s=Math.min(1,this.distress/.4);n.emissive.setHSL(.5-.45*s,.9,.5),i.color.setHSL(.5-.45*s,.9,.6);const o=1+(.08+.2*s)*Math.sin(this.time*(2+6*s));n.emissiveIntensity=1.1*o,this.orbLight.intensity=2.5*o,this.orbHalo.scale.setScalar(o)}if(this.showEvents)for(const s of this.eventGroup.children)s.rotation.x+=t*(s.userData.spin??0),s.rotation.y+=t*(s.userData.spin??0)*.7;for(const[s,o]of this.nodeMeshes){const a=this.nodeData.get(s);a!=null&&a.current?o.rotation.y+=t*1.2:a!=null&&a.visited&&(o.rotation.y+=t*.25)}this.controls.update(),this.renderer.render(this.scene,this.camera)}pickPassageId(e,t){const n=this.renderer.domElement.getBoundingClientRect();if(n.width<=0||n.height<=0)return null;const i=new Me((e-n.left)/n.width*2-1,-((t-n.top)/n.height)*2+1),s=new Lg;if(s.setFromCamera(i,this.camera),this.simple){s.params.Points={threshold:.4};const c=s.intersectObject(this.pointCloud,!1)[0];return(c==null?void 0:c.index)!==void 0?this.pointIds[c.index]??null:null}const o=s.intersectObjects(Array.from(this.nodeMeshes.values()),!1)[0],a=o==null?void 0:o.object.userData.passageId;return typeof a=="string"?a:null}setAngle(e){e==="outside"&&this.camera.position.set(30,22,34),e==="front"&&this.camera.position.set(0,0,44),e==="top"&&this.camera.position.set(0,46,.01),this.controls.target.set(0,0,0)}setAutoRotate(e){this.controls.autoRotate=e}resize(e,t){this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t)}getCanvas(){return this.renderer.domElement}dispose(){this.stop(),this.renderer.dispose(),this.container.removeChild(this.renderer.domElement)}}class Fg{constructor(e){C(this,"config");C(this,"landscapeViz",null);C(this,"crystalViz",null);C(this,"activeView","crystal");C(this,"rotating",!0);C(this,"showEvents",!1);C(this,"graphicsOn",!0);C(this,"root");C(this,"landscapeContainer");C(this,"stateContainer");C(this,"timelineContainer");C(this,"timelineEvents",[]);C(this,"maxTimelineEvents",100);this.config=e,this.root=this.createRoot(),this.landscapeContainer=this.root.querySelector("#landscape-panel"),this.stateContainer=this.root.querySelector("#state-panel"),this.timelineContainer=this.root.querySelector("#timeline-panel"),e.container.appendChild(this.root),this.initLandscape(),this.bindEvents()}createRoot(){const e=document.createElement("div");return e.className="mapel-root",e.style.cssText=`
      display: grid;
      grid-template-columns: minmax(0, 1fr) 320px;
      grid-template-rows: minmax(0, 1fr) 220px;
      height: 100%;
      width: 100%;
      gap: 8px;
      padding: 8px;
      box-sizing: border-box;
      background: #0b1020;
      color: #e7edf8;
      font-family: system-ui, -apple-system, sans-serif;
    `,e.innerHTML=`
      <div id="landscape-panel" style="
        grid-column: 1;
        grid-row: 1;
        border: 1px solid #2c3c5a;
        border-radius: 12px;
        overflow: hidden;
        background: #091426;
        position: relative;
        min-height: 0;
      ">
        <div id="landscape-caption" style="
          position: absolute; left: 12px; top: 10px; z-index: 2;
          font-size: 0.7rem; letter-spacing: 0.12em; text-transform: uppercase;
          color: #a9b7cf; pointer-events: none;
        ">Kontextuskristály · élő nézet</div>
        <canvas id="path-strip" width="520" height="120" title="Szöveghely az olvasási idő függvényében" style="
          position: absolute; right: 12px; bottom: 10px; z-index: 2; width: 260px; height: 60px;
          background: rgba(6, 10, 24, 0.7); border: 1px solid #2c3c5a; border-radius: 6px;
        "></canvas>
        <div id="landscape-views" style="
          position: absolute; right: 12px; top: 8px; z-index: 2; display: flex; gap: 6px;
        ">
          <button data-view="crystal" class="view-btn">Kristály</button>
          <button data-view="rotate" class="view-btn">Forgás</button>
          <button data-view="events" class="view-btn">Események</button>
          <button data-view="points" class="view-btn" title="Minden hely egy pont, Olvasó egy kis gömb">Pontok</button>
          <span style="width: 10px;"></span>
          <button data-view="nographics" class="view-btn" title="Nincs rajzolás: Olvasó a háttérben olvas, gyorsabban">Grafika ki</button>
        </div>
        <div id="graphics-off" style="
          display: none; position: absolute; inset: 0; z-index: 1; align-items: center; justify-content: center;
          flex-direction: column; gap: 8px; color: #a9b7cf; font-size: 0.85rem; background: #091426;
        ">
          <div style="font-size: 1rem; color: #67e8f9;">Grafika kikapcsolva</div>
          <div>Olvasó a háttérben olvas. Az Életút és a Megértés panel tovább frissül.</div>
          <div id="graphics-off-steps" style="font-family: monospace;"></div>
        </div>
      </div>
      <div id="state-panel" style="
        grid-column: 2;
        grid-row: 1 / 3;
        border: 1px solid #2c3c5a;
        border-radius: 12px;
        padding: 16px;
        overflow-y: auto;
        background: #111a2e;
        min-height: 0;
      ">
        <h2 style="margin: 0 0 16px; color: #67e8f9; font-size: 1.1rem;">Olvasó Állapot</h2>
        <div id="state-content"></div>
      </div>
      <div id="timeline-panel" style="
        grid-column: 1;
        grid-row: 2;
        border: 1px solid #2c3c5a;
        border-radius: 12px;
        padding: 12px 16px;
        overflow-y: auto;
        background: #111a2e;
        min-height: 0;
      ">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <h2 style="margin: 0; color: #67e8f9; font-size: 1.1rem;">Idővonal</h2>
          <button id="clear-timeline" style="
            background: #2c3c5a; border: none; color: #a9b7cf; padding: 4px 12px;
            border-radius: 4px; cursor: pointer; font-size: 0.8rem;
          ">Törlés</button>
        </div>
        <div id="timeline-content"></div>
      </div>
    `,e}initLandscape(){this.crystalViz=new Og(this.landscapeContainer,this.landscapeContainer.clientWidth||800,this.landscapeContainer.clientHeight||500),this.setActiveView("crystal"),typeof ResizeObserver<"u"&&new ResizeObserver(()=>{var i,s;const t=this.landscapeContainer.clientWidth,n=this.landscapeContainer.clientHeight;t>0&&n>0&&((i=this.landscapeViz)==null||i.resize(t,n),(s=this.crystalViz)==null||s.resize(t,n))}).observe(this.landscapeContainer)}updateStatePanel(e){var u;const t=this.stateContainer.querySelector("#state-content"),{snapshot:n,currentObservation:i,currentPassage:s,readerPosition:o,projection:a,notice:c,body:l}=e;let h="";if(c&&(h+=`
        <div style="margin-bottom: 16px; padding: 10px 12px; background: rgba(251, 191, 36, 0.10); border: 1px solid rgba(251, 191, 36, 0.45); border-radius: 8px; font-size: 0.78rem; color: #fde68a;">
          <div style="display: flex; justify-content: space-between; gap: 10px; align-items: center;">
            <span>${this.escapeHtml(c.text)}</span>
            <button id="resume-live" style="background: #2c3c5a; border: none; color: #e7edf8; padding: 3px 10px; border-radius: 4px; cursor: pointer; font-size: 0.72rem; white-space: nowrap;">Élő nézet</button>
          </div>
        </div>
      `),s&&(h+=`
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Jelenlegi szöveghely</div>
          <div style="font-family: monospace; font-size: 0.85rem; color: #fff; height: 140px; overflow-y: auto; line-height: 1.5;">${this.escapeHtml(s.text||String(s))}</div>
          <div style="margin-top: 8px; font-size: 0.75rem; color: #a9b7cf;">
            ${"documentTitle"in s&&s.documentTitle?`Dokumentum: ${this.escapeHtml(s.documentTitle)}`:""}
            ${s.passageId?` | ID: ${s.passageId.slice(0,12)}`:""}
            ${"span"in s&&s.span?` | span: ${s.span[0]}–${s.span[1]}`:""}
          </div>
        </div>
      `),o&&(h+=`
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Vetített koordináta</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; font-family: monospace; font-size: 0.75rem; text-align: center;">
            <div style="padding: 4px 6px; background: rgba(103, 232, 249, 0.12); border-radius: 4px;">X ${o.x.toFixed(2)}</div>
            <div style="padding: 4px 6px; background: rgba(52, 211, 153, 0.12); border-radius: 4px;">Z ${o.z.toFixed(2)}</div>
            <div style="padding: 4px 6px; background: rgba(251, 191, 36, 0.12); border-radius: 4px;">H ${o.y.toFixed(2)}</div>
          </div>
          ${a?`
            <div style="margin-top: 8px; font-size: 0.7rem; color: #a9b7cf;">
              Vetítés: X = ${a.x}, Z = ${a.z}, magasság = ${a.height}, szín = ${a.value}, hue = ${a.hue}, elhomítás = ${a.saturation}
            </div>
          `:""}
        </div>
      `),h+=`
      <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
        <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Belső állapotvektor (anonimizált)</div>
        <div style="font-size: 0.68rem; color: #7f8ea8; margin-bottom: 6px;">első 16 / ${n.stateVector.length} dimenzió</div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; font-family: monospace; font-size: 0.7rem;">
          ${n.stateVector.slice(0,16).map(d=>`
            <div style="padding: 2px 6px; background: ${d>0?"rgba(103, 232, 249, 0.2)":"rgba(255, 107, 107, 0.2)"}; border-radius: 4px; text-align: center;">
              ${d.toFixed(3)}
            </div>
          `).join("")}
        </div>
      </div>
    `,h+=`
      <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
        <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Metrikák</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 0.85rem;">
          <div><span style="color: #a9b7cf;">Bizonytalanság:</span> <strong>${(n.uncertainty*100).toFixed(1)}%</strong></div>
          <div><span style="color: #a9b7cf;">Nyomás:</span> <strong>${(n.pressure*100).toFixed(1)}%</strong></div>
          <div><span style="color: #a9b7cf;">Érzékelések:</span> <strong>${n.observationCount}</strong></div>
          <div><span style="color: #a9b7cf;">Cselekvések:</span> <strong>${n.actionCount}</strong></div>
          <div><span style="color: #a9b7cf;">Látogatott helyek:</span> <strong>${n.visitedPassages.length}</strong></div>
          <div><span style="color: #a9b7cf;">Memória erősség:</span> <strong>${(((u=n.memoryStats.strongestMemory)==null?void 0:u.strength)||0).toFixed(2)}</strong></div>
        </div>
      </div>
    `,l){const d=["Töltés","Nyugalom","Kapcsolat","Erőfeszítés"],f=[.5,.7,.45,.15],g={rest:"pihen",continue:"tovább",structural_neighbor:"szomszéd",reference_link:"kapcsolódás",return:"vissza",explore:"felfedez"};h+=`
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px;">Test (csak megfigyelő látja)</div>
          <div style="font-size: 0.72rem; color: #7f8ba3; margin-bottom: 8px;">${l.mode==="asleep"?"alszik":"ébren"} · ${l.patterns} minta · ${l.sleeps} alvás · utolsó: ${g[l.lastAct]??l.lastAct}</div>
          ${l.hidden.map((v,p)=>`
            <div style="display: grid; grid-template-columns: 90px 1fr 40px; gap: 6px; align-items: center; font-size: 0.75rem; margin-bottom: 4px;">
              <span style="color: #a9b7cf;">${d[p]}</span>
              <div style="position: relative; height: 8px; background: #1a2740; border-radius: 4px;">
                <div style="position: absolute; left: 0; top: 0; bottom: 0; width: ${(v*100).toFixed(1)}%; background: #67e8f9; border-radius: 4px;"></div>
                <div style="position: absolute; left: ${(f[p]*100).toFixed(1)}%; top: -2px; bottom: -2px; width: 2px; background: #fbbf24;"></div>
              </div>
              <span style="text-align: right;">${v.toFixed(2)}</span>
            </div>`).join("")}
          <div style="font-size: 0.75rem; margin-top: 6px;"><span style="color: #a9b7cf;">Rossz érzés:</span> <strong>${l.distress.toFixed(3)}</strong>
            &nbsp; <span style="color: #a9b7cf;">Jutalom:</span> <strong>${l.lastReward===null?"–":l.lastReward.toFixed(2)}</strong></div>
          <div style="font-size: 0.7rem; color: #7f8ba3; margin-top: 4px;">${Object.entries(l.actCounts).map(([v,p])=>`${g[v]??v} ${p}`).join(" · ")}</div>
        </div>
      `}i&&(h+=`
        <div style="padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Érzékelő csatornák (${i.anonymousChannels.length})</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 0.75rem;">
            ${i.anonymousChannels.map(d=>`
              <div style="padding: 6px; background: rgba(103, 232, 249, 0.1); border-radius: 4px; border: 1px solid rgba(103, 232, 249, 0.2);">
                <div style="color: #67e8f9; font-weight: 500;">${d.anonChannelId}</div>
                <div style="color: #a9b7cf;">Dim: ${d.dimensionCount}</div>
              </div>
            `).join("")}
          </div>
        </div>
      `),t.innerHTML=h}addTimelineEvent(e){this.timelineEvents.unshift(e),this.timelineEvents.length>this.maxTimelineEvents&&this.timelineEvents.pop(),this.graphicsOn&&this.renderTimeline()}renderTimeline(){const e=this.timelineContainer.querySelector("#timeline-content");e.innerHTML=this.timelineEvents.map((t,n)=>`
      <div class="timeline-event" data-index="${n}" style="
        padding: 8px 12px;
        margin-bottom: 4px;
        background: ${n===0?"rgba(103, 232, 249, 0.15)":"rgba(255, 255, 255, 0.02)"};
        border-radius: 6px;
        border-left: 3px solid ${this.getEventColor(t.type)};
        cursor: pointer;
        transition: all 0.2s;
      ">
        <div style="display: flex; justify-content: space-between; font-size: 0.75rem;">
          <span style="color: #67e8f9; font-weight: 500;">${this.escapeHtml(t.label)}</span>
          <span style="color: #a9b7cf;">${new Date(t.timestamp).toLocaleTimeString()}</span>
        </div>
        <div style="font-size: 0.7rem; color: #a9b7cf; margin-top: 4px;">
          ${Object.entries(t.details).map(([i,s])=>`${this.escapeHtml(i)}: ${this.escapeHtml(typeof s=="object"?JSON.stringify(s):String(s))}`).join(" | ")}
        </div>
      </div>
    `).join("")}getEventColor(e){switch(e){case"perception":return"#67e8f9";case"action":return"#fbbf24";case"outcome":return"#34d399";case"speech":return"#f472b6";case"discrimination":return"#a78bfa";default:return"#a9b7cf"}}clearTimeline(){this.timelineEvents=[],this.renderTimeline()}setActiveView(e){var n,i;this.activeView=e,(n=this.crystalViz)==null||n.setActive(e==="crystal"),(i=this.landscapeViz)==null||i.setActive(e==="landscape");const t=this.root.querySelector("#landscape-caption");t&&(t.textContent=e==="crystal"?"Kontextuskristály · élő nézet":"Kontextustáj · élő nézet"),this.root.querySelectorAll(".view-btn").forEach(s=>{const o=s.dataset.view===e;s.style.borderColor=o?"#67e8f9":"#2c3c5a",s.style.color=o?"#e7edf8":"#a9b7cf"})}getActiveView(){return this.activeView}setGraphics(e){var i;this.graphicsOn=e,(i=this.crystalViz)==null||i.setActive(e&&this.activeView==="crystal");const t=this.root.querySelector("#graphics-off");t&&(t.style.display=e?"none":"flex");const n=this.root.querySelector("#path-strip");n&&(n.style.display=e?"block":"none"),e&&this.renderTimeline()}isGraphicsOn(){return this.graphicsOn}showBackgroundProgress(e){const t=this.root.querySelector("#graphics-off-steps");t&&(t.textContent=e)}getCrystalViz(){return this.crystalViz}updateCrystal(e){var t;(t=this.crystalViz)==null||t.update(e)}updatePathStrip(e){const t=this.root.querySelector("#path-strip"),n=t==null?void 0:t.getContext("2d");if(!t||!n)return;const i=t.width,s=t.height,o=8,a=s-14;n.clearRect(0,0,i,s);const c=e.points.length;if(c<2)return;const l=Math.max(1,e.points[c-1].t),h=g=>o+(i-2*o)*(g/l),u=g=>o+(a-2*o)*(1-g/Math.max(1,e.total-1)),d=[.53,.08,.83,.33,.62,.15],f=(g,v)=>`hsl(${Math.round(d[g%d.length]*360)}, 85%, ${v}%)`;n.fillStyle="rgba(64, 96, 255, 0.25)";for(const g of e.points)g.slept&&n.fillRect(h(g.t)-2,o,4,a-o);n.lineWidth=2;for(let g=1;g<c;g++){const v=e.points[g-1],p=e.points[g];n.strokeStyle=f(p.doc,60),n.globalAlpha=p.doc===v.doc?.9:.35,n.beginPath(),n.moveTo(h(v.t),u(v.pos)),n.lineTo(h(p.t),u(p.pos)),n.stroke()}n.globalAlpha=1;for(const g of e.marks)n.fillStyle=g.type==="return"?"#c084fc":"#ffffff",n.fillRect(h(g.t)-1,a+(g.type==="return"?2:7),2,4)}getLandscapeViz(){return this.landscapeViz}updateLandscape(e){if(!this.landscapeViz)return;const t=new D(e.readerPosition.x,e.readerPosition.y,e.readerPosition.z),n=e.readerVelocity?new D(e.readerVelocity.x,e.readerVelocity.y,e.readerVelocity.z):void 0;this.landscapeViz.updateReaderPosition(t,n);for(const i of e.textObjects){const s=new D(i.position.x,i.position.y,i.position.z);this.landscapeViz.getTextObject(i.passageId)||this.landscapeViz.addTextObject(i.passageId,s,{}),this.landscapeViz.updateTextObject(i.passageId,{visited:i.visited,current:i.current,position:s})}}bindEvents(){var e,t,n,i;(e=this.root.querySelector("#clear-timeline"))==null||e.addEventListener("click",()=>this.clearTimeline()),this.stateContainer.addEventListener("click",s=>{var o,a;s.target.id==="resume-live"&&((a=(o=this.config).onResumeLive)==null||a.call(o))}),(t=this.landscapeViz)==null||t.getCanvas().addEventListener("click",s=>{var a,c,l;const o=(a=this.landscapeViz)==null?void 0:a.pickPassageId(s.clientX,s.clientY);o&&((l=(c=this.config).onPassageSelect)==null||l.call(c,o))}),(n=this.crystalViz)==null||n.getCanvas().addEventListener("click",s=>{var a,c,l;const o=(a=this.crystalViz)==null?void 0:a.pickPassageId(s.clientX,s.clientY);o&&((l=(c=this.config).onPassageSelect)==null||l.call(c,o))}),(i=this.timelineContainer.querySelector("#timeline-content"))==null||i.addEventListener("click",s=>{var l,h;const o=s.target.closest(".timeline-event");if(!o)return;const a=Number(o.dataset.index),c=this.timelineEvents[a];c&&((h=(l=this.config).onTimelineSelect)==null||h.call(l,c))}),this.root.querySelectorAll(".view-btn").forEach(s=>{s.style.cssText=`
        background: rgba(44, 60, 90, 0.8); border: 1px solid #2c3c5a; color: #a9b7cf;
        padding: 3px 10px; border-radius: 4px; cursor: pointer; font-size: 0.72rem;
      `,s.addEventListener("click",()=>{var a,c,l,h,u;const o=s.dataset.view;if(o==="crystal")this.setActiveView("crystal"),(a=this.crystalViz)==null||a.setAngle("outside");else if(o==="events")this.showEvents=!this.showEvents,(c=this.crystalViz)==null||c.setShowEvents(this.showEvents),s.style.color=this.showEvents?"#fbbf24":"#a9b7cf";else if(o==="rotate")this.rotating=!this.rotating,(l=this.crystalViz)==null||l.setAutoRotate(this.rotating),s.style.color=this.rotating?"#a9b7cf":"#fbbf24";else if(o==="points"){const d=!((h=this.crystalViz)!=null&&h.isSimple());(u=this.crystalViz)==null||u.setSimple(d),s.style.color=d?"#fbbf24":"#a9b7cf"}else o==="nographics"&&(this.setGraphics(!this.graphicsOn),s.textContent=this.graphicsOn?"Grafika ki":"Grafika be",s.style.color=this.graphicsOn?"#a9b7cf":"#fbbf24")})}),this.setActiveView(this.activeView)}escapeHtml(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;")}resize(e,t){var n;(n=this.landscapeViz)==null||n.resize(e,t)}dispose(){var e;(e=this.landscapeViz)==null||e.dispose(),this.root.remove()}}function zg(r){return new Fg(r)}const co=r=>Number.isFinite(r)?r:0,rl=(r,e,t)=>Number.isFinite(t)?Math.max(-4,Math.min(4,(co(r??0)-e)/t)):0;function kg(r,e=3,t=60){if(r.length<2)return null;const n=Math.max(...r.map(h=>h.length)),i=new Array(n).fill(0);for(const h of r)for(let u=0;u<n;u++)i[u]+=co(h[u]??0)/r.length;const s=new Array(n).fill(0);for(const h of r)for(let u=0;u<n;u++)s[u]+=(co(h[u]??0)-i[u])**2/r.length;for(let h=0;h<n;h++){const u=Math.sqrt(s[h]);s[h]=u>1e-9*(Math.abs(i[h])+1)?u:1/0}const o=r.map(h=>Array.from({length:n},(u,d)=>rl(h[d],i[d],s[d]))),a=[];for(let h=0;h<e;h++){let u=Array.from({length:n},(d,f)=>Math.sin(1+f*(h+1.37)));for(let d=0;d<t;d++){const f=new Array(n).fill(0);for(const v of o){let p=0;for(let m=0;m<n;m++)p+=v[m]*u[m];for(let m=0;m<n;m++)f[m]+=p*v[m]}for(const v of a){let p=0;for(let m=0;m<n;m++)p+=f[m]*v[m];for(let m=0;m<n;m++)f[m]-=p*v[m]}const g=Math.sqrt(f.reduce((v,p)=>v+p*p,0))||1;u=f.map(v=>v/g)}a.push(u)}const c={mean:i,scale:s,axes:a,extent:new Array(e).fill(1)},l=r.map(h=>lo(c,h,!1));return c.extent=a.map((h,u)=>Math.max(1e-9,...l.map(d=>Math.abs(d[u])))),c}function lo(r,e,t=!0){return r.axes.map((n,i)=>{let s=0;for(let o=0;o<n.length;o++)s+=n[o]*rl(e[o],r.mean[o],r.scale[o]);return t?Math.max(-1,Math.min(1,s/r.extent[i])):s})}const Nn={PAUSE_MIN:3,TURN_DEG:100,SPEED_WINDOW:6,SPEED_RATIO:2,DETOUR_MAX:12,RECONNECT_GAP:15},Ps=(r,e)=>{let t=0;for(let n=0;n<Math.min(r.length,e.length);n++)t+=(r[n]-e[n])**2;return Math.sqrt(t)},Bg=(r,e)=>r.map((t,n)=>t-(e[n]??0)),Li=r=>Math.sqrt(r.reduce((e,t)=>e+t*t,0)),Vi=r=>r.length?r.reduce((e,t)=>e+t,0)/r.length:0,Tt=(r,e=3)=>Math.round(r*10**e)/10**e;class Vg{constructor(){C(this,"states",[])}record(e){const t={...e,id:this.states.length};return this.states.push(t),t}markSleep(){const e=this.states[this.states.length-1];e&&(e.slept=!0)}getStates(){return this.states}clear(){this.states=[]}build(){return Hg(this.states)}}function Hg(r){var M,T;const e=[],t=[],n=R=>e.push(R),i=new Map,s=new Set,o=new Set,a=new Map;for(let R=0;R<r.length;R++){const E=r[R],A=R>0?r[R-1]:null;if(A&&E.passageId!==A.passageId){const x=[A.passageId,E.passageId].sort().join("|");a.set(x,(a.get(x)??0)+1);const y=i.get(E.passageId);if(y){const L=y.reading!==E.reading;n({type:"return",t:E.readingTime,stateId:E.id,sourceStateId:y.id,intensity:Tt(Ps(y.felt,E.felt)),meta:{kind:L?"meaningful":"mechanical",gap:E.readingTime-y.readingTime,immediate:E.readingTime-y.readingTime<=2}}),t.push({type:"return",source:y.id,target:E.id,meta:{meaningful:L}}),E.readingTime-y.readingTime>=Nn.RECONNECT_GAP&&t.push({type:"reconnect",source:y.id,target:E.id,meta:{gap:E.readingTime-y.readingTime}})}A.documentIndex!==E.documentIndex&&t.push({type:"cross-document",source:A.passageId,target:E.passageId,meta:{from:A.documentIndex,to:E.documentIndex}})}s.has(E.documentIndex)||(s.size>0&&n({type:"threshold",t:E.readingTime,stateId:E.id,sourceStateId:null,intensity:1,meta:{space:"text",kind:"new document"}}),s.add(E.documentIndex));const P=E.coords.map(x=>x>=0?"+":"-").join("");o.has(P)||(o.size>0&&n({type:"threshold",t:E.readingTime,stateId:E.id,sourceStateId:null,intensity:.5,meta:{space:"text",kind:"new region",region:P}}),o.add(P)),E.newPattern&&R>0&&n({type:"threshold",t:E.readingTime,stateId:E.id,sourceStateId:null,intensity:1,meta:{space:"inner",kind:"new pattern",reading:E.reading}}),i.set(E.passageId,E)}for(const[R,E]of a){const[A,P]=R.split("|");t.push({type:"walk",source:A,target:P,meta:{count:E}})}let c=-1;const l=R=>{const E=R-c+1;if(c>=0&&E>=Nn.PAUSE_MIN){const A=r.slice(c,R+1);let P=0,x=0;for(let y=1;y<A.length;y++)A[y].reading!==A[y-1].reading&&P++,x+=Ps(A[y].felt,A[y-1].felt);n({type:"pause",t:r[R].readingTime,stateId:r[R].id,sourceStateId:r[c].id,intensity:E,meta:{kind:P>0?"inner-moving":"still",readingChanges:P,innerPath:Tt(x),slept:A.some(y=>y.slept)}})}c=-1};for(let R=0;R<r.length;R++)!r[R].moved&&R>0?c<0&&(c=R):c>=0&&l(R-1);c>=0&&l(r.length-1);const h=r.filter((R,E)=>E>0&&R.moved),u=[];let d=null,f=((M=r[0])==null?void 0:M.coords)??null;for(const R of h){if(!f){f=R.coords;continue}const E=Bg(R.coords,f);if(Li(E)>1e-6&&d&&Li(d)>1e-6){const A=E.reduce((x,y,L)=>x+y*d[L],0)/(Li(E)*Li(d)),P=Math.acos(Math.max(-1,Math.min(1,A)))*180/Math.PI;if(u.push(P),P>Nn.TURN_DEG){const x=E.map((L,G)=>Math.sign(L)!==Math.sign(d[G])?Math.abs(L):0),y=x.indexOf(Math.max(...x));n({type:"turn",t:R.readingTime,stateId:R.id,sourceStateId:null,intensity:Tt(P/180),meta:{angle:Tt(P,1),axis:y}})}}Li(E)>1e-6&&(d=E),f=R.coords}const g=r.map((R,E)=>E?Ps(R.coords,r[E-1].coords):0),v=r.map((R,E)=>E?Ps(R.felt,r[E-1].felt):0),p=Nn.SPEED_WINDOW;for(const[R,E]of[["text",g],["inner",v]]){let A=0;for(let P=2*p;P<E.length;P++){if(A>0){A--;continue}const x=Vi(E.slice(P-2*p,P-p))+1e-6,y=Vi(E.slice(P-p,P));if(y/x>=Nn.SPEED_RATIO||x/(y+1e-6)>=Nn.SPEED_RATIO){const L=y>x;n({type:L?"acceleration":"slowing",t:r[P-1].readingTime,stateId:r[P-1].id,sourceStateId:r[P-p].id,intensity:Tt(L?y/x:x/(y+1e-6)),meta:{space:R}}),A=p}}}{let R=((T=r[0])==null?void 0:T.documentIndex)??0,E=null,A=0;for(const P of h)E===null?P.documentIndex!==R&&(E=P,A=1):(A++,P.documentIndex===R?(n({type:"detour",t:P.readingTime,stateId:P.id,sourceStateId:E.id,intensity:A,meta:{via:E.documentIndex}}),E=null):A>Nn.DETOUR_MAX&&(R=P.documentIndex,E=null))}e.sort((R,E)=>R.t-E.t||R.type.localeCompare(E.type));const m=e.map((R,E)=>({...R,id:E,prevEventId:E>0?E-1:null,nextEventId:E<e.length-1?E+1:null})),b=t.map((R,E)=>({...R,id:E}));return{states:r,events:m,relations:b,signature:Gg(r,m,b,u,g,v)}}function Gg(r,e,t,n,i,s){var A,P;const o=Math.max(1,r.length),a=x=>Tt(100*x/o,2),c=["return","pause","turn","acceleration","slowing","detour","threshold"],l={};for(const x of c)l[x]=a(e.filter(y=>y.type===x).length);const h=e.filter(x=>x.type==="return"),u=e.filter(x=>x.type==="pause"),d=t.filter(x=>x.type==="walk"),f=new Set(r.map(x=>x.passageId)),g=new Map;for(const x of f)g.set(x,new Set);for(const x of d)(A=g.get(String(x.source)))==null||A.add(String(x.target)),(P=g.get(String(x.target)))==null||P.add(String(x.source));let v=0;const p=new Set;for(const x of f){if(p.has(x))continue;v++;const y=[x];for(;y.length;){const L=y.pop();if(!p.has(L)){p.add(L);for(const G of g.get(L)??[])p.has(G)||y.push(G)}}}const m=d.length-f.size+v,b=Array.from(g.values()).filter(x=>x.size>=3).length,M=e.filter(x=>!(x.type==="threshold"&&x.meta.kind==="new region")).map(x=>x.type),T=new Map;for(let x=2;x<M.length;x++){const y=`${M[x-2]}>${M[x-1]}>${M[x]}`;T.set(y,(T.get(y)??0)+1)}const R=Array.from(T.entries()).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).slice(0,5).map(([x,y])=>({chain:x,count:y})),E=r.filter(x=>x.moved).length;return{steps:r.length,places:f.size,documents:new Set(r.map(x=>x.documentIndex)).size,moveShare:Tt(E/o),rates:l,meaningfulReturnShare:h.length?Tt(h.filter(x=>x.meta.kind==="meaningful").length/h.length):0,innerMovingPauseShare:u.length?Tt(u.filter(x=>x.meta.kind==="inner-moving").length/u.length):0,meanTurnAngle:Tt(Vi(n),1),textSpeed:Tt(Vi(i.slice(1))),innerSpeed:Tt(Vi(s.slice(1))),loopsPerPlace:Tt(m/Math.max(1,f.size)),branchingShare:Tt(b/Math.max(1,f.size)),reconnectionsPer100:a(t.filter(x=>x.type==="reconnect").length),crossDocumentShare:Tt(t.filter(x=>x.type==="cross-document").length/Math.max(1,E)),topChains:R}}const ho={SHOWN_PATTERNS:3,PLACES_PER_PATTERN:2,SNIPPET:90};function Wg(r,e=ho.SNIPPET){const t=r.replace(/\s+/g," ").trim();if(t.length<=e)return t;const n=t.slice(0,e);return n.slice(0,Math.max(n.lastIndexOf(" "),e-15))+"…"}function Xg(r,e,t,n,i,s){const o=new Map,a=new Map,c=new Map;r.forEach((f,g)=>{o.set(f.passageId,(o.get(f.passageId)??0)+1),c.set(f.documentIndex,(c.get(f.documentIndex)??0)+1),f.moved&&g>0&&(o.get(f.passageId)??0)>1&&a.set(f.passageId,(a.get(f.passageId)??0)+1)});let l=null;for(const[f,g]of a)if(!l||g>l.returns){const v=t(f);v&&(l={...v,visits:o.get(f)??0,returns:g})}let h=null;for(const[f,g]of c)(!h||g/r.length>h.share)&&(h={documentTitle:i[f]??"?",share:g/r.length});let u=null,d=1/0;for(const[f,g]of n){if(g<5)continue;const v=c.get(f)??0,p=v/g;p<d&&i[f]!==(h==null?void 0:h.documentTitle)&&(d=p,u={documentTitle:i[f]??"?",known:g,visits:v})}return{steps:r.length,places:o.size,sleeps:s,documentsVisited:c.size,favourite:l,dwellsIn:h,avoids:u,changedReturnShare:e.meaningfulReturnShare}}function $g(r,e,t){const n=r.slice(-2e3).filter(o=>o.reading>=0),i=new Map;for(const o of n){let a=i.get(o.reading);a||i.set(o.reading,a=[]),a.push(o)}const s=Array.from(i.entries()).sort((o,a)=>a[1].length-o[1].length).slice(0,ho.SHOWN_PATTERNS).map(([o,a])=>{var f;const c=new Map,l=new Map,h=new Set;for(const g of a)c.set(g.passageId,(c.get(g.passageId)??0)+1),l.set(g.act,(l.get(g.act)??0)+1),h.add(g.documentIndex);const u=Array.from(c.entries()).sort((g,v)=>v[1]-g[1]).slice(0,ho.PLACES_PER_PATTERN).flatMap(([g,v])=>{const p=e(g);return p?[{...p,count:v}]:[]}),d=((f=Array.from(l.entries()).sort((g,v)=>v[1]-g[1])[0])==null?void 0:f[0])??"rest";return{pattern:o,share:a.length/Math.max(1,n.length),places:u,usualAct:d,documents:h.size}});return{...t,strongest:s}}const jg=[0,1,2,3,4,5],uo={center:0,halfRange:1,min:-1,max:1};function ol(r,e){const t=e.find(n=>r>=n.start&&r<n.end);return(t==null?void 0:t.channelId)??"unassigned"}function qg(r,e=[]){if(r.length===0)return[];const t=r.reduce((o,a)=>Math.max(o,a.length),0);if(t===0)return[];const n=new Array(t).fill(0);for(const o of r)for(let a=0;a<t;a++)n[a]+=o[a]??0;for(let o=0;o<t;o++)n[o]/=r.length;const i=new Array(t).fill(0);for(const o of r)for(let a=0;a<t;a++){const c=(o[a]??0)-n[a];i[a]+=c*c}const s=[];for(let o=0;o<t;o++){const a=i[o]/r.length;s.push({index:o,variance:a,standardDeviation:Math.sqrt(a),channelId:ol(o,e),score:a})}return s.sort((o,a)=>a.score-o.score||o.index-a.index)}function Yg(r,e,t){if(r.length<3)return 0;let n=0,i=0;for(const c of r)n+=c[e]??0,i+=c[t]??0;n/=r.length,i/=r.length;let s=0,o=0,a=0;for(const c of r){const l=(c[e]??0)-n,h=(c[t]??0)-i;s+=l*h,o+=l*l,a+=h*h}return o<=1e-12||a<=1e-12?0:s/Math.sqrt(o*a)}function Kg(r,e=[],t=6){const n=qg(r,e);if(n.length===0)return[];const i=[],s=[...n];for(;i.length<t&&s.length>0;){let o=0,a=-1/0;for(let c=0;c<s.length;c++){const l=s[c];let h=0;for(const d of i)h=Math.max(h,Math.abs(Yg(r,l.index,d.index)));const u=l.score*Math.pow(1-h,2);u>a&&(a=u,o=c)}i.push(s[o]),s.splice(o,1)}return i}function Zg(r,e){if(r.length===0)return{...uo};let t=1/0,n=-1/0;for(const o of r){const a=o[e]??0;a<t&&(t=a),a>n&&(n=a)}if(!Number.isFinite(t)||!Number.isFinite(n))return{...uo};const i=(t+n)/2,s=Math.max((n-t)/2,1e-6);return{center:i,halfRange:s,min:t,max:n}}function ui(r,e){return`d${r} (${ol(r,e)})`}function jr(r,e=[],t={}){const n=Kg(r,e,6),i=[];for(const o of n)i.push(o.index);for(const o of jg){if(i.length>=6)break;i.includes(o)||i.push(o)}const s={};for(const o of i)s[o]=Zg(r,o);return{x:i[0],z:i[1],height:i[2],value:i[3],hue:i[4],saturation:i[5],scale:t.scale??14,heightScale:t.heightScale??12,scores:n,ranges:s,labels:{x:ui(i[0],e),z:ui(i[1],e),height:ui(i[2],e),value:ui(i[3],e),hue:ui(i[4],e),saturation:ui(i[5],e)}}}function Ui(r,e,t){const n=r.ranges[e]??uo,i=(t-n.center)/n.halfRange;return Math.max(-1,Math.min(1,i))}function Ec(r,e,t){return(Ui(r,e,t)+1)/2}const wc={structure:{depth:0,orderIndex:0,totalSiblings:0,hasParent:!1,hasChildren:!1,childCount:0,positionInDocument:0,isSectionStart:!1,isSectionEnd:!1,sectionLevel:0},surface:{charLength:10,tokenCount:50,wordCount:30,sentenceCount:5,avgSentenceLength:5,avgWordLength:4,tokenRhythmEntropy:.1,punctuationDensity:.05,hasQuestionMark:0,hasExclamationMark:0,hasEllipsis:0,hasQuotes:0,wordRepetitionRate:.01,charRepetitionRate:.005,uppercaseRatio:.1,titleCaseWords:2,allCapsWords:0},lexical:{uniqueWordCount:100,typeTokenRatio:.5,hapaxLegomenaRatio:.1,charBigramEntropy:.1,charTrigramEntropy:.08,wordBigramEntropy:.1,brunetsIndex:50,honoresStatistic:10,nounLikeCount:30,verbLikeCount:25,adjectiveLikeCount:20,functionWordRatio:.3,technicalTermDensity:.05,numberDensity:.01,dateLikePatterns:2,urlLikePatterns:0,localCooccurrenceEntropy:.05},temporal:{documentAge:0,versionNumber:0,sequenceIndex:0,relativePosition:0,changeMagnitude:0,precedesEventCount:0,followsEventCount:0,isEventBoundary:0,temporalExpressionCount:0,hasExplicitDate:0,hasRelativeTime:0,hasDuration:0,tenseDistribution:{past:0,present:0,future:0,visitCount:0,timeSinceLastVisit:0},visitCount:0,timeSinceLastVisit:0},relations:{explicitRelationCount:0,outgoingRelations:[],incomingRelations:[],hasExplicitReference:0,referenceCount:0,entityMentionCount:0,uniqueEntities:[],localClusteringCoefficient:0,avgConfidence:0,minConfidence:0,maxConfidence:0},provenance:{isOriginal:0,editingMarkers:0,revisionNumber:0,speakerConfidence:0,hasPeerReview:0,citationCount:0,sourceReputation:0}},Jg={center:0,halfRange:1},Xt=class Xt{constructor(e={}){C(this,"config");C(this,"textWorld");C(this,"textProcessors");C(this,"channelRegistry");C(this,"collector");C(this,"profileStore");C(this,"worldMap");C(this,"reader");C(this,"body",null);C(this,"lastSleep",null);C(this,"walked",new Set);C(this,"sleptAt",0);C(this,"passageVectors",new Map);C(this,"crystalBasis",null);C(this,"path",new Vg);C(this,"pathViewCache",null);C(this,"pathViewCacheAt",0);C(this,"textOrder",new Map);C(this,"sleepCount",0);C(this,"projection",null);C(this,"handExecutor");C(this,"resolver");C(this,"retriever");C(this,"renderer");C(this,"mouth",null);C(this,"speaker",null);C(this,"guardEvaluator");C(this,"accessControl");C(this,"traceRecorder",null);C(this,"metricsComputer",null);C(this,"leakageDetector",null);C(this,"reportGenerator",null);C(this,"panelController",null);C(this,"sessionId",null);C(this,"isRunning",!1);C(this,"stepCount",0);C(this,"stepInFlight",null);C(this,"surfaceSamples",[]);C(this,"surfaceSignature","");C(this,"pickState",625341585);this.config={reader:{},seed:Date.now(),enableVisualization:!0,enableSpeech:!1,enableObserver:!0,enableBody:!0,bodyPolicy:"wanting",...e},this.textWorld=new xl({linkDocuments:!0}),this.textProcessors=new Pl,this.channelRegistry=new Il,Ll(this.channelRegistry),this.collector=new Dl(this.config.seed),this.profileStore=new Nl,this.worldMap=new go(96,.01),this.reader=new vo({...this.config.reader,seed:this.config.seed}),this.config.enableBody&&(this.body=new Vl(this.config.seed,this.config.bodyPolicy)),this.reader.setTextWorld(this.textWorld),this.reader.setTextProcessors(this.textProcessors),this.reader.setChannelRegistry(this.channelRegistry),this.reader.setCollector(this.collector),this.reader.setProfileStore(this.profileStore),this.reader.setWorldMap(this.worldMap);const t=[],n=this.channelRegistry.getEnabledChannels();for(const a of n){const c=this.channelRegistry.extractVector(wc,a.sensorFamilies);t.push(c)}const i=n.map(a=>({channelId:a.channelId,start:0,end:0})),s=jr(t,i);this.projection=s,this.channelRegistry.freezeNormalization(),this.worldMap.setProjection(s);const o=this.textWorld.getAllPassages().filter(a=>a.level==="paragraph");if(o.length>0){const a=this.perceive(o[0].passageId);a&&this.ensureSurfaceSamples(a.combinedVector)}this.handExecutor=new Gl(this.textWorld),this.config.enableBody&&this.handExecutor.removeGuard("guard_session_limit"),this.resolver=new Wl(this.textWorld),this.retriever=new Xl(this.textWorld),this.renderer=new Bo,this.renderer.setLLMGenerator(new $l),this.guardEvaluator=Jl(this.textWorld),this.accessControl=Ql(),this.config.enableObserver&&(this.traceRecorder=th({seed:this.config.seed},this.config.seed),this.metricsComputer=ih(this.traceRecorder),this.leakageDetector=rh(this.traceRecorder,this.collector),this.reportGenerator=ah(this.traceRecorder,this.metricsComputer,this.leakageDetector)),this.config.enableSpeech&&(this.mouth=ql(this.reader.getStateManager()),this.mouth.setLLM(new Yl),this.speaker=Kl(this.mouth,this.reader.getStateManager())),this.config.enableVisualization&&this.config.visualizationContainer&&(this.panelController=zg({container:this.config.visualizationContainer,onPassageSelect:a=>this.handlePassageSelect(a),onActionSelect:a=>this.handleActionSelect(a),onTimelineSelect:a=>this.handleTimelineSelect(a),onResumeLive:()=>this.updateVisualization()}))}addDocument(e,t,n={}){this.textWorld.addDocument(e,t,n)}loadDocuments(e){for(const t of e)this.addDocument(t.title,t.content,t.metadata||{})}ensureSurfaceSamples(e){var l;if(!this.projection)return;const t=Ui(this.projection,this.projection.x,e[this.projection.x]),n=Ui(this.projection,this.projection.z,e[this.projection.z]),i=Ui(this.projection,this.projection.height,e[this.projection.height]),s=Ui(this.projection,this.projection.value,e[this.projection.value]),o=Ec(this.projection,this.projection.hue,e[this.projection.hue]),a=Ec(this.projection,this.projection.saturation,e[this.projection.saturation]);this.surfaceSamples=[{x:t,z:n,height:i,value:s,hue:o,saturation:a}];const c=(l=this.panelController)==null?void 0:l.getLandscapeViz();c&&c.setSurfaceSamples(this.surfaceSamples)}startSession(){if(this.sessionId=`session_${Ye().slice(0,8)}`,this.stepCount=0,this.isRunning=!0,this.traceRecorder){const t=this.traceRecorder.startSession(this.reader.getStateManager().getState().readerId,{seed:this.config.seed,enableSpeech:this.config.enableSpeech,enableVisualization:this.config.enableVisualization});t&&(this.sessionId=t)}this.calibrateSenses();const e=this.textWorld.getAllPassages().filter(t=>t.level==="paragraph");return this.path.clear(),this.pathViewCache=null,this.walked.clear(),e.length>0&&(this.perceive(e[0].passageId),this.body&&this.recordPathPoint(this.body,"start",this.body.snapshot().patternsBorn)),this.sessionId}calibrateSenses(){const t=this.textWorld.getAllPassages().map(a=>this.textWorld.observe(a.passageId)).filter(a=>!!a).map(a=>({o:a,bundle:this.textProcessors.process(a)}));if(!t.length)return;this.channelRegistry.calibrateNormalization(t.map(a=>a.bundle));const n=t.map(({o:a,bundle:c})=>this.collector.anonymize(this.channelRegistry.processBundle(c),{passageText:a.passage.text,documentTitle:a.documentContext.documentTitle,positionInDocument:a.documentContext.positionInDocument}).combinedVector),i=this.collector.anonymize(this.channelRegistry.processBundle(t[0].bundle),{passageText:"",documentTitle:"",positionInDocument:0});let s=0;const o=i.anonymousChannels.map(a=>{const c={channelId:a.anonChannelId,start:s,end:s+a.dimensionCount};return s+=a.dimensionCount,c});this.passageVectors=new Map(t.map(({o:a},c)=>[a.passage.passageId,n[c]])),this.crystalBasis=kg(n,3),this.textOrder=new Map;for(const a of this.textWorld.getAllDocuments()){const c=this.textWorld.getPassagesByDocument(a.documentId).sort((l,h)=>l.span[0]-h.span[0]||(l.level==="paragraph"?-1:1));for(const l of c)this.textOrder.set(l.passageId,this.textOrder.size)}this.projection=jr(n,o),this.worldMap.setProjection(this.projection),this.ensureSurfaceSamples(n[0])}endSession(){this.isRunning=!1,this.traceRecorder&&this.traceRecorder.endSession(),this.speaker&&this.speaker.endConversation(),this.panelController&&this.updateVisualization()}perceive(e){const t=this.reader.perceive(e);if(t&&this.traceRecorder&&this.traceRecorder.recordPerception(e,t.combinedVector,this.reader.getStateManager().getUncertainty(),{passageId:e}),this.panelController&&t){const n=this.textWorld.getPassage(e);this.panelController.addTimelineEvent({timestamp:Date.now(),type:"perception",label:`Érzékelés: ${n?n.text.slice(0,40):e.slice(0,12)}`,details:{channels:t.anonymousChannels.length,dimensions:t.combinedVector.length,uncertainty:this.reader.getStateManager().getUncertainty().toFixed(3)},passageId:e,replay:this.makeReplay(e)})}return this.panelController&&t&&this.updateVisualization(),t}async step(){if(this.stepInFlight)return this.stepInFlight;const e=this.performStep().finally(()=>{this.stepInFlight=null});return this.stepInFlight=e,e}async performStep(){var u,d,f,g;if(!this.isRunning)return null;const e=this.reader.getCurrentPassageId(),t=this.body?this.chooseWithBody(this.body):this.reader.chooseAction();if(!t)return null;this.traceRecorder&&this.traceRecorder.recordActionChoice(t.choiceId,t.allOptions.length,t.allOptions.findIndex(v=>v.actionId===t.selectedActionId),t.scores,t.entropy),this.panelController&&this.panelController.addTimelineEvent({timestamp:Date.now(),type:"action",label:`Választás: ${t.selectedOption.label}`,details:{actionType:t.selectedOption.type,confidence:t.confidence.toFixed(3),entropy:t.entropy.toFixed(3)},replay:this.makeReplay()});const n={textWorld:this.textWorld,currentPassageId:this.reader.getCurrentPassageId(),visitedPassages:new Set(this.reader.getVisitedPassages()),sessionDuration:Date.now()-(((d=(u=this.traceRecorder)==null?void 0:u.getCurrentSession())==null?void 0:d.startTime)||Date.now()),actionCount:this.stepCount},i=this.handExecutor.execute(t,n);this.traceRecorder&&this.traceRecorder.recordActionExecution(i.requestId,i.status,i.resolvedAnchorId);const s=this.resolver.resolve({requestId:i.requestId,actionId:i.selectedActionId,actionType:t.selectedOption.type,targetAnchorId:i.resolvedAnchorId,readerContext:{currentPassageId:this.reader.getCurrentPassageId(),visitedPassages:this.reader.getVisitedPassages(),pressure:t.pressure,uncertainty:t.uncertainty},timestamp:Date.now()}),o=i.resolvedAnchorId?this.retriever.fetchWithProvenance(i.resolvedAnchorId,{requestId:i.requestId,actionType:t.selectedOption.type,readerState:t.stateVector}):{retrievalId:`ret_${Date.now()}`,status:"not_found",passage:null,errorMessage:"No anchor resolved",provenance:{requestId:i.requestId,reason:"no_anchor"}},a=await this.renderer.render({requestId:`render_${Date.now()}`,passage:o.passage,mode:"verbatim",options:{includeMetadata:!0,includeProvenance:!0},timestamp:Date.now()}),c=i.status==="resolved",l={choiceId:t.choiceId,timestamp:Date.now(),status:i.status,resolvedPassageId:i.resolvedAnchorId,sourceText:((f=o.passage)==null?void 0:f.text)||null,provenance:{handResponse:i,resolution:s,retrieval:o,render:a},technicalSuccess:c,readerSatisfaction:0,newObservation:null};if(this.reader.recordActionOutcome(l),c&&i.resolvedAnchorId&&t.selectedOption.type!=="stop"&&t.selectedOption.type!=="wait"){const v=this.perceive(i.resolvedAnchorId);v&&(l.newObservation=v)}t.selectedOption.type==="stop"&&(this.isRunning=!1);const h=this.reader.getCurrentPassageId();if(e&&h&&e!==h){this.walked.add([e,h].sort().join("|"));const v=this.worldMap.getNodeByPassage(e),p=this.worldMap.getNodeByPassage(h);v&&p&&this.worldMap.recordTraversal(v.nodeId,p.nodeId)}return this.body&&this.feedBody(this.body,t,c),this.traceRecorder&&this.traceRecorder.recordOutcome(t.choiceId,c,0),this.panelController&&this.panelController.addTimelineEvent({timestamp:Date.now(),type:"outcome",label:`Kimenet: ${i.status}`,details:{resolved:i.resolvedAnchorId,success:c,textLength:((g=o.passage)==null?void 0:g.text.length)||0},replay:this.makeReplay(i.resolvedAnchorId||void 0)}),this.stepCount++,this.panelController&&this.updateVisualization(),{choice:t,outcome:l,handResponse:i,resolution:s,retrieval:o,render:a}}async runUntilStopped(e=120){let t=0;for(;this.isRunning;){const n=this.sleepCount;if(!await this.step()&&!this.body)break;if(this.panelController&&!this.panelController.isGraphicsOn()){++t>=25&&(t=0,await new Promise(o=>setTimeout(o,0)));continue}const s=this.sleepCount>n&&e>0?Xt.NIGHT_MS:e;s>0&&(await new Promise(o=>setTimeout(o,s)),this.sleepCount>n&&this.updateVisualization())}}chooseWithBody(e){const t=this.reader.getActionSelector(),n=this.reader.getCurrentObservation(),i=this.reader.getCurrentPassageId();if(!t||!n||!i)return null;const s=new Set(this.reader.getVisitedPassages()),o=t.generateOptions(n,i,s),a=zi.map(p=>p==="rest"?o.filter(m=>m.type==="wait"):o.filter(m=>m.type===p));a[0].length||a[0].push({actionId:`act_wait_${Ye().slice(0,6)}`,type:"wait",targetPassageId:null,label:"Rest",features:[],metadata:{relationType:"wait",confidence:1,distance:0,isVisited:!1}});const c=e.choose(a.map(p=>p.length>0)),l=a[c],h=l.filter(p=>!p.metadata.isVisited),u=h.length?h:l,d=u[Math.floor(this.bodyPick()*u.length)],f={...d,label:c===0?"Pihenés":d.label},g=o.map(p=>p.actionId===d.actionId?1:0),v=this.reader.getSnapshot();return{choiceId:`choice_${Ye().slice(0,8)}`,timestamp:Date.now(),selectedActionId:d.actionId,selectedOption:f,allOptions:o.some(p=>p.actionId===d.actionId)?o:[...o,d],scores:g,normalizedScores:Is(g),entropy:0,confidence:1,stateVector:[...v.stateVector],pressure:v.pressure,uncertainty:v.uncertainty}}bodyPick(){return this.pickState=Math.imul(this.pickState^this.pickState>>>15,739982445)+1831565813>>>0,this.pickState/4294967296}connectedness(e){if(!e)return 0;const t=this.worldMap.getNodeByPassage(e);if(!t)return 0;const n=new Set(this.reader.getVisitedPassages()),i=this.worldMap.getAllEdges(t.nodeId);if(!i.length)return 0;let s=0;for(const o of i){const a=this.worldMap.getNode(o.sourceId===t.nodeId?o.targetId:o.sourceId);a&&n.has(a.passageId)&&s++}return s/i.length}recordPathPoint(e,t,n){const i=this.reader.getCurrentPassageId();if(!i)return;const s=e.snapshot(),o=this.path.getStates(),a=o[o.length-1],c=this.textWorld.getPassage(i),l=this.passageVectors.get(i);this.path.record({readingTime:o.length,passageId:i,documentIndex:Math.max(0,this.textWorld.getAllDocuments().findIndex(h=>h.documentId===(c==null?void 0:c.documentId))),textPosition:this.textOrder.get(i)??-1,coords:this.crystalBasis&&l?lo(this.crystalBasis,l):[0,0,0],reading:s.reading,newPattern:s.patternsBorn>n,felt:s.feltChannels,act:t==="wait"?"rest":t,moved:a?a.passageId!==i:!1,slept:!1,hidden:s.hidden,distress:s.distress,reward:s.lastReward})}getPathModel(){return this.path.build()}getPathExport(){const e=this.path.build(),t=new Map,n=new Map;for(const o of e.states)t.set(o.passageId,(t.get(o.passageId)??0)+1),n.set(o.passageId,o.documentIndex);const i=this.textWorld.getAllDocuments().map(o=>o.title),s=Array.from(t.entries()).sort((o,a)=>a[1]-o[1]).flatMap(([o,a])=>{const c=this.textWorld.getPassage(o);if(!c)return[];const l=n.get(o)??-1;return[{passageId:o,documentIndex:l,documentTitle:i[l]??"",level:c.level,visits:a,text:c.text}]});return{...e,places:s}}placeInfo(e){var s;const t=this.textWorld.getPassage(e);if(!t)return null;const n=this.textWorld.getAllDocuments(),i=n.findIndex(o=>o.documentId===t.documentId);return{passageId:e,documentIndex:i,documentTitle:((s=n[i])==null?void 0:s.title)??"",snippet:Wg(t.text)}}getLifeView(){const e=this.getPathModelForView(),t=this.getBodySnapshot();if(!e||!t)return null;const n=this.textWorld.getAllDocuments(),i=new Map(n.map((a,c)=>[a.documentId,c])),s=new Map;for(const a of this.worldMap.getMap().nodes.values()){const c=this.textWorld.getPassage(a.passageId),l=c?i.get(c.documentId):void 0;l!==void 0&&s.set(l,(s.get(l)??0)+1)}const o=a=>this.placeInfo(a);return{story:Xg(e.states,e.signature,o,s,n.map(a=>a.title),t.sleeps),understanding:$g(e.states,o,{patternsNow:t.patterns,patternsBorn:t.patternsBorn,merged:t.patternsMerged,forgotten:t.patternsForgotten})}}feedBody(e,t,n){const i=t.selectedOption.type,s=i==="wait"?0:Math.max(0,zi.indexOf(i)),o=this.reader.getCurrentObservation();if(!o)return;const a=s>0&&n,c=s===0?0:i==="explore"||i==="return"?1:.5,l=e.sense(o.combinedVector,a?1:0,c),h={connected:this.connectedness(this.reader.getCurrentPassageId()),failed:s>0&&!n},u=e.snapshot().patternsBorn;if(e.live(s,l,h),this.recordPathPoint(e,t.selectedOption.type,u),e.shouldSleep()){const d=e.sleep(l);this.path.markSleep(),this.lastSleep=d,this.sleptAt=Date.now(),this.sleepCount++,this.panelController&&this.panelController.addTimelineEvent({timestamp:Date.now(),type:"outcome",label:"Alvás és ébredés",details:{ticks:(d==null?void 0:d.ticks)??be.SLEEP_TICKS,patterns:e.snapshot().patterns,dreamt:d?new Set(d.dreamt).size:0,told:d?new Set(d.report).size:0},replay:this.makeReplay()})}}getBodySnapshot(){return this.body?this.body.snapshot():null}getLastSleep(){return this.lastSleep}updateVisualization(){if(!this.panelController)return;if(!this.panelController.isGraphicsOn()){this.panelController.showBackgroundProgress(`${this.stepCount.toLocaleString("hu-HU")} lépés · ${this.sleepCount} alvás`);return}const e=this.reader.getSnapshot(),t=this.reader.getCurrentObservation(),n=this.reader.getCurrentPassageId(),i=n?this.textWorld.getPassage(n)??null:null,s=n?this.worldMap.getNodeByPassage(n):null,o=s?this.projectPosition(s.position):{x:0,y:0,z:0};if(!this.projection){const h=[],u=this.channelRegistry.getEnabledChannels();for(const g of u){const v=this.channelRegistry.extractVector(wc,g.sensorFamilies);h.push(v)}const d=u.map(g=>({channelId:g.channelId,start:0,end:0})),f=jr(h,d);this.projection=f,this.channelRegistry.freezeNormalization(),this.worldMap.setProjection(f)}const a=this.projection?{x:this.projection.labels.x,z:this.projection.labels.z,height:this.projection.labels.height,value:this.projection.labels.value,hue:this.projection.labels.hue,saturation:this.projection.labels.saturation,scale:this.projection.scale,heightScale:this.projection.heightScale}:void 0;if(this.panelController.updateStatePanel({snapshot:e,currentObservation:t,currentPassage:i,readerPosition:o,projection:a,body:this.getBodySnapshot()}),this.panelController.getLandscapeViz()){const h=new Set(this.reader.getVisitedPassages()),u=this.worldMap.getMap().nodes.size>0?Array.from(this.worldMap.getMap().nodes.values()).map(d=>({passageId:d.passageId,position:this.projectPosition(d.position),visited:h.has(d.passageId),current:d.passageId===n})):[];this.panelController.updateLandscape({readerPosition:o,textObjects:u})}const c=this.buildCrystalFrame(n),l=this.getPathModelForView();if(l){const h=new Map(l.states.map(u=>[u.id,u]));c.events=l.events.flatMap(u=>{const d=h.get(u.stateId);if(!d||d.coords.length<3)return[];const f=typeof u.meta.kind=="string"?u.meta.kind:void 0;return[{id:u.id,type:u.type,kind:f,unit:{x:d.coords[0],y:d.coords[1],z:d.coords[2]},age:0}]}),this.panelController.updatePathStrip({points:l.states.map(u=>({t:u.readingTime,pos:u.textPosition,doc:u.documentIndex,moved:u.moved,slept:u.slept})),total:this.textOrder.size,marks:l.events.filter(u=>u.type==="return"&&u.meta.kind==="meaningful"||u.type==="threshold"&&u.meta.space==="text").map(u=>({t:u.t,type:u.type}))})}this.panelController.updateCrystal(c)}getPathModelForView(){const e=this.path.getStates().length;if(e===0)return null;const t=e<200?1:e<1e3?5:20;return(!this.pathViewCache||e-this.pathViewCacheAt>=t||e<this.pathViewCacheAt)&&(this.pathViewCache=this.path.build(),this.pathViewCacheAt=e),this.pathViewCache}buildCrystalFrame(e){const t=this.crystalBasis,n=d=>{const f=this.passageVectors.get(d);if(!t||!f)return{x:0,y:0,z:0};const[g,v,p]=lo(t,f);return{x:g,y:v,z:p}},i=this.textWorld.getAllDocuments().map(d=>d.documentId),s=new Set(this.reader.getVisitedPassages()),o=this.worldMap.getMap(),a=new Set(Array.from(o.nodes.values()).map(d=>d.passageId));let c=Array.from(this.passageVectors.keys());if(c.length>Xt.CRYSTAL_FULL_MAX){const d=c.filter(v=>{var p;return((p=this.textWorld.getPassage(v))==null?void 0:p.level)==="paragraph"}),f=Math.max(1,Math.ceil(d.length/Xt.CRYSTAL_DUST)),g=new Set(d.filter((v,p)=>p%f===0));c=c.filter(v=>g.has(v)||a.has(v)||s.has(v)||v===e)}const l=c.map(d=>{const f=this.textWorld.getPassage(d);return{passageId:d,unit:n(d),visited:s.has(d),known:a.has(d),current:d===e,group:Math.max(0,i.indexOf((f==null?void 0:f.documentId)??"")),level:(f==null?void 0:f.level)??"paragraph"}}),h=[];for(const d of o.edges.values()){const f=o.nodes.get(d.sourceId),g=o.nodes.get(d.targetId);!f||!g||h.push({a:f.passageId,b:g.passageId,kind:d.relationTypes.includes("reference")?"reference":"structural",walked:this.walked.has([f.passageId,g.passageId].sort().join("|"))})}const u=this.getBodySnapshot();return{reader:e?n(e):null,nodes:l,links:h,asleep:(u==null?void 0:u.mode)==="asleep"||Date.now()-this.sleptAt<Xt.NIGHT_MS,distress:(u==null?void 0:u.distress)??0,groups:this.textWorld.getAllDocuments().map(d=>d.title)}}projectPosition(e){const t=this.projection;if(!t)return{x:0,y:0,z:0};const n=(o,a)=>{const c=t.ranges[o]??Jg,l=(a-c.center)/c.halfRange;return Math.max(-1,Math.min(1,l))},i=t.scale??14,s=t.heightScale??12;return{x:n(t.x,e[t.x]||0)*i,y:n(t.height,e[t.height]||0)*s+2,z:n(t.z,e[t.z]||0)*i}}makeReplay(e){var s;const t=this.reader.getSnapshot(),n=e||this.reader.getCurrentPassageId()||void 0,i=n?this.worldMap.getNodeByPassage(n):null;return{stateVector:[...t.stateVector],uncertainty:t.uncertainty,pressure:t.pressure,observationCount:t.observationCount,actionCount:t.actionCount,visitedCount:t.visitedPassages.length,memoryStrength:((s=t.memoryStats.strongestMemory)==null?void 0:s.strength)??0,position:i?this.projectPosition(i.position):{x:0,y:0,z:0},passageId:n}}replaySnapshot(e){const t=e.replay;if(!t)return null;const n=this.reader.getSnapshot();return{...n,stateVector:[...t.stateVector],uncertainty:t.uncertainty,confidence:1-t.uncertainty,pressure:t.pressure,observationCount:t.observationCount,actionCount:t.actionCount,currentPassageId:t.passageId??null,visitedPassages:n.visitedPassages.slice(0,t.visitedCount),memoryStats:{...n.memoryStats,strongestMemory:n.memoryStats.strongestMemory?{...n.memoryStats.strongestMemory,strength:t.memoryStrength}:null}}}handlePassageSelect(e){var s;const t=this.textWorld.getPassage(e);if(!t||!this.panelController)return;const n=this.worldMap.getNodeByPassage(e),i=n?this.projectPosition(n.position):this.reader.getCurrentPassageId()?this.projectPosition(((s=this.worldMap.getNodeByPassage(this.reader.getCurrentPassageId()))==null?void 0:s.position)??[0,0,0]):void 0;this.panelController.updateStatePanel({snapshot:this.reader.getSnapshot(),currentObservation:null,currentPassage:t,readerPosition:i,notice:{kind:"preview",text:"Kiválasztott szöveg előnézete – az Olvasó állapota nem változott."}})}handleTimelineSelect(e){if(!e.replay||!this.panelController)return;const t=this.replaySnapshot(e);if(!t)return;const n=e.replay.passageId?this.textWorld.getPassage(e.replay.passageId)??null:null;this.panelController.updateStatePanel({snapshot:t,currentObservation:null,currentPassage:n,readerPosition:e.replay.position,notice:{kind:"replay",text:`Visszajátszás: ${new Date(e.timestamp).toLocaleTimeString()} – az akkori szöveg, állapot és koordináta.`}})}handleActionSelect(e){}async speakTurn(){this.speaker&&await this.speaker.takeTurn()}async generateSessionReport(){if(!this.traceRecorder||!this.reportGenerator||!this.sessionId)return null;const e=await this.reportGenerator.generateSessionReport(this.sessionId);return this.reportGenerator.formatSessionReport(e)}async generateExperimentReport(e,t){if(!this.reportGenerator)return null;const n=await this.reportGenerator.generateExperimentReport(e,t,e);return this.reportGenerator.formatExperimentReport(n)}async runLeakageTests(){!this.leakageDetector||!this.sessionId||await this.leakageDetector.runFullLeakageSuite(this.sessionId)}getTextWorld(){return this.textWorld}getReader(){return this.reader}getHandExecutor(){return this.handExecutor}getResolver(){return this.resolver}getRetriever(){return this.retriever}getRenderer(){return this.renderer}getTraceRecorder(){return this.traceRecorder}getPanelController(){return this.panelController}isSessionActive(){return this.isRunning}getSessionId(){return this.sessionId}getStepCount(){return this.stepCount}dispose(){var e;this.endSession(),(e=this.panelController)==null||e.dispose(),this.renderer=new Bo}};C(Xt,"HEIGHT_OFFSET",22),C(Xt,"CRYSTAL_FULL_MAX",3e3),C(Xt,"CRYSTAL_DUST",1200),C(Xt,"NIGHT_MS",2500);let fo=Xt;function Qg(r={}){return new fo(r)}const e0=[{title:"Bevezetés a kognitív tudományba",content:`Az emberi gondolkodás tanulmányozása évtizedek óta a tudományok központi kérdése. A kognitív tudomány interdiszciplináris mezőként egyesíti a pszichológiát, a mesterséges intelligenciát, a nyelvészetet, a filozófiát és az idegtudományt.

A kognitív tudomány alapvető feltételezése, hogy az elme információfeldolgozó rendszer. A mintázatok felismerése, a szabályok megtanulása és az absztrakciók kialakítása mind ebben a keretben értelmezhetők.

Amodern kutatások három nagy irányt különülten el: a szimbolikus AI, a kapcsolatista modellek és az embodied cognition. Ezek nem zárják ki egymást, hanem kiegészítik egymást.`,metadata:{author:"Dr. Kovács László",year:2023,domain:"cognitive_science"}},{title:"Neurális hálózatok és mély tanulás",content:`A mesterséges neuronhálózatok biológiai neuronok egyszerűsített modelljei. A perceptrontól a modern transformer architektúrákig tart a fejlődés.

A backpropagation algoritmus lehetővé tette a sokrétegű hálózatok hatékony betanítását. Ez megalapozta a mély tanulás forradalmát.

A transformer architektúra (Vaswani et al., 2017) az attention mechanizmusra épít. Ez lehetővé teszi a párhuzamos feldolgozást és a távolsági függőségek modellezését.

A nagy nyelvi modellek (LLM-ek) milliárdskálájú paraméterekkel rendelkeznek. Ezek a modellek nemcsak szöveget generálnak, de a kontextusukból tanulnak.`,metadata:{author:"Prof. Nagy Andrea",year:2024,domain:"machine_learning"}},{title:"Embodied cognition és a test szerepe",content:`Az embodied cognition elmélet szerint a gondolkodás nem csupán az agyban történik, hanem a test és a környezet interakciójából emerges.

A fogalmi metaforák (Lakoff & Johnson) mutatják, hogy az absztrakt fogalmaink testbeli élményekre épülnek. Pl. "meleg ember", "nehéz döntés", "magas cél".

A kognitív robotika ezt az elvet alkalmazza: a robotok a fizikai interakció során tanulnak meg fogalmakat. A szenzorimotorikus tapasztalatok alapja a magasabb rendű gondolkodásnak.`,metadata:{author:"Dr. Szabó Péter",year:2022,domain:"embodied_cognition"}}];function t0(r){let e;try{e=new TextDecoder("utf-8",{fatal:!0}).decode(r)}catch{e=new TextDecoder("iso-8859-2").decode(r)}return e.replace(/^﻿/,"").replace(/\r\n?/g,`
`)}const n0=/^\*\*\* (.+?) \+\+\+\s*$/gm;function i0(r,e){const t=r.replace(/\.[^.]+$/,"").replace(/^[0-9a-f]{8}-/,"").replace(/_/g," ").trim()||"Szöveg",n=o=>o.replace(/^\*\*\* \d+ \+\+\+\s*$/gm,"").replace(/[ \t]+\n/g,`
`).replace(/\n{3,}/g,`

`).trim(),i=Array.from(e.matchAll(n0)).filter(o=>!/^\d+$/.test(o[1].trim()));if(i.length<2){const o=n(e);return o?[{title:t,content:o,metadata:{source:r}}]:[]}const s=[];return i.forEach((o,a)=>{const c=o[1].trim();if(/^TARTALOM$/i.test(c))return;const l=(o.index??0)+o[0].length,h=a+1<i.length?i[a+1].index??e.length:e.length,u=n(e.slice(l,h));u&&s.push({title:`${t} – ${c}`,content:u,metadata:{source:r,part:a}})}),s}const Tc=document.getElementById("session-status"),s0=document.getElementById("step-count"),r0=document.getElementById("current-passage"),al=document.getElementById("doc-list"),Di=document.getElementById("log-area"),o0=document.getElementById("visualization-container"),cl=document.getElementById("btn-load-sample"),ll=document.getElementById("btn-load-files"),Ds=document.getElementById("file-input"),po=document.getElementById("btn-start"),Hi=document.getElementById("btn-step"),Oi=document.getElementById("btn-auto"),hl=document.getElementById("btn-stop"),ul=document.getElementById("btn-report"),dl=document.getElementById("btn-export-path"),tt=Qg({seed:12345,enableVisualization:!0,enableSpeech:!1,enableObserver:!0,visualizationContainer:o0});window.__endolexis=tt;function ft(r,e=""){const t=document.createElement("div");t.className=`log-entry ${e}`,t.textContent=`[${new Date().toLocaleTimeString()}] ${r}`,Di.insertBefore(t,Di.firstChild),Di.children.length>100&&Di.removeChild(Di.lastChild)}const a0=document.getElementById("life-story"),c0=document.getElementById("life-understanding"),mo=r=>String(r).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),qr=r=>mo(r.includes(" – ")?r.slice(r.lastIndexOf(" – ")+3):r),l0={rest:"megpihen",continue:"továbbolvas",structural_neighbor:"a szomszédjába lép",reference_link:"átugrik egy kapcsolódó helyre",return:"visszatér",explore:"felfedez",start:"indul"};let Ac=0;function Yr(r){if(r===0)return"egyszer sem";const e=["","szer","szer","szor","szer","ször","szor","szer","szor","szer"],t=["","szer","szor","szor","szer","szer","szor","szer","szor","szer"];return r%10?`${r}-${e[r%10]}`:r%100?`${r}-${t[r%100/10]}`:r%1e3?`${r}-szor`:r%1e6?`${r}-szer`:`${r}-szor`}function h0(r=!1){if(!r&&Date.now()-Ac<2e3)return;Ac=Date.now();const e=tt.getLifeView();if(!e)return;const t=e.story;let n=`${t.steps.toLocaleString("hu-HU")} pillanat alatt ${t.places.toLocaleString("hu-HU")} helyen járt, ${t.documentsVisited} dokumentumban, és ${Yr(t.sleeps)} aludt.`;t.favourite&&(n+=` Kedvenc helye, ahová ${Yr(t.favourite.returns)} tért vissza: <q>${mo(t.favourite.snippet)}</q> <span class="muted">(${qr(t.favourite.documentTitle)})</span>.`),t.dwellsIn&&(n+=` Ideje ${Math.round(t.dwellsIn.share*100)}%-át itt tölti: ${qr(t.dwellsIn.documentTitle)}${/[.?!]$/.test(t.dwellsIn.documentTitle)?"":"."}`),t.avoids&&(n+=` Kerülni látszik ezt: ${qr(t.avoids.documentTitle)}; ${t.avoids.known} helyét ismeri, ${t.avoids.visits?`mégis csak ${Yr(t.avoids.visits)} járt ott`:"mégsem járt ott soha"}.`),t.steps>50&&(n+=` Visszatéréseinek ${Math.round(t.changedReturnShare*100)}%-ában már másként olvasta a helyet, mint előtte.`),a0.innerHTML=n;const i=e.understanding;let s=`<div>Most ${i.patternsNow} belső mintát különböztet meg <span class="muted">(eddig ${i.patternsBorn} született, ${i.merged} összeolvadt, ${i.forgotten} elfelejtődött)</span>. A legerősebbek az utóbbi időből:</div>`;for(const o of i.strongest){const a=o.places.map(c=>`<q>${mo(c.snippet)}</q>`).join(" és ");s+=`<div class="pattern"><b>${o.pattern}. minta</b> <span class="muted">${Math.round(o.share*100)}%, ${o.documents} dokumentumból</span><br>Ezek a helyek hívják elő: ${a||"–"}. Ilyenkor többnyire ${l0[o.usualAct]||o.usualAct}.</div>`}s+='<div class="muted">A minták Olvasó saját, szavak nélküli megkülönböztetései; a szövegrészletek csak a megfigyelőnek mutatják, mi tartozik egy-egy mintához.</div>',c0.innerHTML=s}function Ys(){const r=tt.getReader();s0.textContent=`Steps: ${tt.getStepCount()}`;const e=r.getCurrentPassageId();r0.textContent=e?e.slice(0,20):"N/A",tr(),h0()}function tr(){const r=tt.getTextWorld().getAllDocuments();al.innerHTML=r.map(e=>`
    <div class="doc-item" data-id="${e.documentId}">
      <div class="doc-title">${e.title}</div>
      <div class="doc-meta">${e.versions.size} version(s), ${tt.getTextWorld().getPassagesByDocument(e.documentId).length} passages</div>
    </div>
  `).join("")}function nr(r){Tc.textContent=r?"Running":"Stopped",Tc.className=`status-badge ${r?"running":"stopped"}`,po.disabled=r,Hi.disabled=!r,Oi.disabled=!r,hl.disabled=!r,ul.disabled=!tt.getSessionId(),dl.disabled=!tt.getSessionId(),cl.disabled=r,ll.disabled=r}cl.addEventListener("click",()=>{const r=e0;for(const e of r)tt.addDocument(e.title,e.content,e.metadata);ft("Sample documents loaded","perception"),tr()});ll.addEventListener("click",()=>Ds.click());Ds.addEventListener("change",async()=>{const r=Array.from(Ds.files||[]);Ds.value="";for(const t of r)try{const n=t0(new Uint8Array(await t.arrayBuffer())),i=i0(t.name,n);for(const s of i)tt.addDocument(s.title,s.content,s.metadata);ft(`Loaded ${t.name}: ${i.length} document(s), ${Math.round(n.length/1e3)}k characters`,"perception")}catch(n){ft(`Could not load ${t.name}: ${n instanceof Error?n.message:String(n)}`,"error")}const e=tt.getTextWorld().getAllPassages().length;ft(`World now has ${e} passages`,"perception"),tr()});po.addEventListener("click",()=>{if(tt.getTextWorld().getAllDocuments().length===0){ft("Load documents before starting a session","error");return}const r=tt.getTextWorld().getAllPassages().length;po.disabled=!0,r>3e3&&ft(`Calibrating senses on ${r} passages, this takes a few seconds per 10,000…`,"perception"),setTimeout(()=>{tt.startSession(),nr(tt.isSessionActive()),ft("Session started","perception"),Ys()},50)});Hi.addEventListener("click",async()=>{if(!Hi.disabled){Hi.disabled=!0;try{const r=await tt.step();r?(ft(`Step ${tt.getStepCount()}: ${r.choice.selectedOption.label} -> ${r.handResponse.status}`,"action"),r.retrieval.passage&&ft(`Retrieved: ${r.retrieval.passage.text.slice(0,80)}...`,"outcome")):ft("No action available","action")}catch(r){ft(`Step failed: ${r instanceof Error?r.message:String(r)}`,"error")}finally{nr(tt.isSessionActive()),Ys()}}});Oi.addEventListener("click",async()=>{Oi.textContent="Running...",Oi.disabled=!0,Hi.disabled=!0;const r=setInterval(Ys,500);try{await tt.runUntilStopped()}catch(e){ft(`Auto run failed: ${e instanceof Error?e.message:String(e)}`,"error")}finally{clearInterval(r),Oi.textContent="Auto Run",nr(tt.isSessionActive()),Ys()}});hl.addEventListener("click",()=>{tt.endSession(),nr(!1),ft("Session ended","outcome")});ul.addEventListener("click",async()=>{try{const r=await tt.generateSessionReport();r?(ft("=== SESSION REPORT ===","outcome"),ft(r,"outcome"),console.log(r)):ft("No session report available","error")}catch(r){ft(`Report failed: ${r instanceof Error?r.message:String(r)}`,"error")}});dl.addEventListener("click",()=>{const r=tt.getPathExport(),e=new Blob([JSON.stringify({sessionId:tt.getSessionId(),exportedAt:new Date().toISOString(),...r},null,1)],{type:"application/json"}),t=document.createElement("a");t.href=URL.createObjectURL(e),t.download=`olvaso-utvonal-${tt.getStepCount()}-lepes.json`,t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),1e3),ft(`Path exported: ${r.states.length} points, ${r.events.length} events`,"outcome")});al.addEventListener("click",r=>{const e=r.target.closest(".doc-item");if(e){document.querySelectorAll(".doc-item").forEach(n=>n.classList.remove("active")),e.classList.add("active");const t=e.dataset.id;ft(`Selected document: ${t}`,"perception")}});tr();ft("Endolexis engine initialized. Load sample docs to begin.");
//# sourceMappingURL=index-ClNs04GQ.js.map
