var il=Object.defineProperty;var sl=(r,e,t)=>e in r?il(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t;var T=(r,e,t)=>sl(r,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(i){if(i.ep)return;i.ep=!0;const s=t(i);fetch(i.href,s)}})();function pn(r,...e){let t=2166136261;const n=e.join("\0");for(let i=0;i<n.length;i++)t^=n.charCodeAt(i),t=Math.imul(t,16777619);return`${r}_${(t>>>0).toString(36)}`}class rl{constructor(e={}){T(this,"documents",new Map);T(this,"passages",new Map);T(this,"relations",new Map);T(this,"linkDocuments");T(this,"passageToRelations",new Map);this.linkDocuments=e.linkDocuments??!1}addDocument(e,t,n={}){const i=pn("doc",e,t),s=this.documents.get(i);if(s){const h=s.versions.get(s.currentVersionId);return h&&h.content===t?s:this.addVersion(i,t,n)}const a=pn("ver",i,t),o=Date.now(),c={versionId:a,documentId:i,timestamp:o,content:t,metadata:n},l={documentId:i,title:e,versions:new Map([[a,c]]),currentVersionId:a,metadata:n};return this.documents.set(i,l),this.segmentDocument(i,a,t),this.linkAcrossDocuments(i),l}addVersion(e,t,n={}){const i=this.documents.get(e);if(!i)throw new Error(`Document not found: ${e}`);const s=pn("ver",e,t,i.versions.size);if(i.versions.has(s))return i;const a={versionId:s,documentId:e,timestamp:Date.now(),content:t,metadata:n};return i.versions.set(s,a),i.currentVersionId=s,i.metadata={...i.metadata,...n},this.segmentDocument(e,s,t),this.linkAcrossDocuments(e),i}getDocument(e){return this.documents.get(e)}getCurrentVersion(e){const t=this.documents.get(e);if(t)return t.versions.get(t.currentVersionId)}segmentDocument(e,t,n){const i=n.split(`

`).filter(a=>a.trim().length>0);let s=0;i.forEach((a,o)=>{var g;const c=n.indexOf(a.trim(),s),l=c+a.length;s=l;const h=pn("psg",e,t,"paragraph",c,l),u={passageId:h,documentId:e,versionId:t,span:[c,l],text:a.trim(),level:"paragraph",childrenIds:[],metadata:{paragraphIndex:o}};this.passages.set(h,u);const d=a.trim().split(new RegExp("(?<=[.!?])\\s+")).filter(_=>_.trim().length>0);let f=c;if(d.forEach((_,m)=>{const p=n.indexOf(_.trim(),f),S=p+_.trim().length;f=S;const x=pn("psg",e,t,"sentence",p,S),w={passageId:x,documentId:e,versionId:t,span:[p,S],text:_.trim(),level:"sentence",parentId:h,childrenIds:[],metadata:{sentenceIndex:m}};if(this.passages.set(x,w),u.childrenIds.push(x),m>0){const I=u.childrenIds[m-1];this.addRelation({sourceId:I,targetId:x,type:"structural",confidence:1,source:"structural",metadata:{relationType:"next-sentence"}}),this.addRelation({sourceId:x,targetId:I,type:"structural",confidence:1,source:"structural",metadata:{relationType:"previous-sentence"}})}}),o>0){const _=(g=Array.from(this.passages.values()).find(m=>m.documentId===e&&m.versionId===t&&m.level==="paragraph"&&m.metadata.paragraphIndex===o-1))==null?void 0:g.passageId;_&&(this.addRelation({sourceId:_,targetId:h,type:"structural",confidence:1,source:"structural",metadata:{relationType:"next-paragraph"}}),this.addRelation({sourceId:h,targetId:_,type:"structural",confidence:1,source:"structural",metadata:{relationType:"previous-paragraph"}}))}})}linkAcrossDocuments(e){if(!this.linkDocuments)return;const t=s=>new Set((s.toLowerCase().match(/[\p{L}]{5,}/gu)||[]).map(a=>a.slice(0,5))),n=s=>{var o;const a=(o=this.documents.get(s))==null?void 0:o.currentVersionId;return Array.from(this.passages.values()).filter(c=>c.documentId===s&&c.versionId===a&&c.level==="paragraph")},i=n(e);for(const s of this.documents.keys())if(s!==e)for(const a of i){const o=t(a.text),c=n(s).map(l=>{const h=t(l.text);let u=0;for(const d of o)h.has(d)&&u++;return{b:l,shared:u,jaccard:u/Math.max(1,o.size+h.size-u)}}).filter(l=>l.shared>=2).sort((l,h)=>h.jaccard-l.jaccard).slice(0,3);for(const l of c)for(const[h,u]of[[a,l.b],[l.b,a]])this.addRelation({sourceId:h.passageId,targetId:u.passageId,type:"reference",confidence:Math.min(1,.4+l.jaccard*3),source:"inferred",metadata:{relationType:"shared-words",shared:l.shared}})}}getPassage(e){return this.passages.get(e)}getPassagesByDocument(e,t){var i;const n=t||((i=this.documents.get(e))==null?void 0:i.currentVersionId);return n?Array.from(this.passages.values()).filter(s=>s.documentId===e&&s.versionId===n):[]}addRelation(e){const t=pn("rel",e.sourceId,e.targetId,e.type,String(e.metadata.relationType||"")),n=this.relations.get(t);if(n)return n;const i={...e,relationId:t};return this.relations.set(t,i),this.passageToRelations.has(e.sourceId)||this.passageToRelations.set(e.sourceId,new Set),this.passageToRelations.get(e.sourceId).add(t),this.passageToRelations.has(e.targetId)||this.passageToRelations.set(e.targetId,new Set),this.passageToRelations.get(e.targetId).add(t),i}getRelationsForPassage(e){const t=this.passageToRelations.get(e);return t?Array.from(t).map(n=>this.relations.get(n)).filter(Boolean):[]}getRelation(e){return this.relations.get(e)}observe(e){var m;const t=this.passages.get(e);if(!t)return null;const n=this.getRelationsForPassage(e);(m=this.documents.get(t.documentId))==null||m.versions.get(t.versionId);const i=this.documents.get(t.documentId);let s;if(t.level==="sentence"&&t.parentId){const p=this.passages.get(t.parentId);s=p?p.childrenIds.map(S=>this.passages.get(S)).filter(Boolean):[]}else s=this.getPassagesByDocument(t.documentId,t.versionId).filter(p=>p.level===t.level).sort((p,S)=>p.span[0]-S.span[0]);const a=s.findIndex(p=>p.passageId===e),o=a>0?s[a-1]:void 0,c=a>=0&&a<s.length-1?s[a+1]:void 0,l=t.parentId?this.passages.get(t.parentId):void 0,h=t.childrenIds.map(p=>this.passages.get(p)).filter(Boolean),u=this.getPassagesByDocument(t.documentId,t.versionId).filter(p=>p.level==="paragraph").sort((p,S)=>p.span[0]-S.span[0]),d=u.findIndex(p=>p.passageId===e),f=u.length>0?d/(u.length-1||1):0,g=i?Array.from(i.versions.keys()):[],_=Math.max(1,g.indexOf(t.versionId)+1);return{anchorId:e,passage:t,structuralNeighbors:{previous:o,next:c,parent:l,children:h},relations:n,documentContext:{documentId:t.documentId,documentTitle:(i==null?void 0:i.title)||"Unknown",versionId:t.versionId,versionNumber:_,positionInDocument:f,paragraphCount:u.length,metadata:i!=null&&i.metadata?{...i.metadata}:{}}}}getAllPassages(){return Array.from(this.passages.values())}getAllDocuments(){return Array.from(this.documents.values())}clear(){this.documents.clear(),this.passages.clear(),this.relations.clear(),this.passageToRelations.clear()}}class al{process(e){var c;const{passage:t,structuralNeighbors:n,documentContext:i}=e;let s=0,a=t;for(;a.parentId;){s++;const l=n.parent||(a.parentId?e.structuralNeighbors.parent:void 0);if(!l)break;a=l}const o=t.metadata.sectionLevel||(t.level==="paragraph"?0:t.level==="section"?1:t.level==="chapter"?2:0);return{depth:s,orderIndex:t.metadata.paragraphIndex||0,totalSiblings:((c=n.parent)==null?void 0:c.childrenIds.length)||i.paragraphCount||1,hasParent:!!t.parentId,hasChildren:t.childrenIds.length>0,childCount:t.childrenIds.length,positionInDocument:i.positionInDocument,isSectionStart:t.metadata.isSectionStart||!1,isSectionEnd:t.metadata.isSectionEnd||!1,sectionLevel:o,rawMetadata:{...t.metadata}}}processBatch(e){return e.map(t=>this.process(t))}}class ol{tokenize(e){return e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]}countPunctuation(e){const t={};for(const n of e)/[\p{P}\p{S}]/u.test(n)&&(t[n]=(t[n]||0)+1);return t}entropy(e){const t=e.reduce((n,i)=>n+i,0);return t===0?0:-e.filter(n=>n>0).map(n=>n/t).reduce((n,i)=>n+i*Math.log2(i),0)}process(e){var C,A;const t=e.passage.text,n=this.tokenize(t),i=t.split(/\s+/).filter(L=>L.length>0),s=t.split(new RegExp("(?<=[.!?])\\s+")).filter(L=>L.trim().length>0),a=this.countPunctuation(t),o=Object.values(a).reduce((L,E)=>L+E,0),c=n.map(L=>L.length),l={};for(const L of c)l[L]=(l[L]||0)+1;const h=this.entropy(Object.values(l)),u={};for(const L of i.map(E=>E.toLowerCase()))u[L]=(u[L]||0)+1;const d=Object.values(u).filter(L=>L>1).length,f=i.length>0?d/Object.keys(u).length:0,g={};for(const L of t.toLowerCase())g[L]=(g[L]||0)+1;const _=Object.values(g).filter(L=>L>1).length,m=t.length>0?_/Object.keys(g).length:0,p=((C=t.match(/[A-Z]/g))==null?void 0:C.length)||0,S=((A=t.match(/[A-Za-z]/g))==null?void 0:A.length)||1,x=p/S,w=i.filter(L=>/^[A-Z][a-z]+$/.test(L)).length,I=i.filter(L=>/^[A-Z]{2,}$/.test(L)).length;return{charLength:t.length,tokenCount:n.length,wordCount:i.length,sentenceCount:s.length,avgSentenceLength:s.length>0?t.length/s.length:0,avgWordLength:i.length>0?t.length/i.length:0,tokenRhythmEntropy:h,punctuationDensity:t.length>0?o/t.length:0,punctuationTypes:a,hasQuestionMark:t.includes("?"),hasExclamationMark:t.includes("!"),hasEllipsis:t.includes("…")||t.includes("..."),hasQuotes:/["'„"''«»]/.test(t),wordRepetitionRate:f,charRepetitionRate:m,uppercaseRatio:x,titleCaseWords:w,allCapsWords:I,textPreview:t.slice(0,100)+(t.length>100?"...":"")}}processBatch(e){return e.map(t=>this.process(t))}}const cl=new Set(["the","a","an","and","or","but","in","on","at","to","for","of","with","by","from","as","is","was","are","were","be","been","being","have","has","had","do","does","did","will","would","could","should","may","might","must","can","this","that","these","those","i","you","he","she","it","we","they","me","him","her","us","them","my","your","his","her","its","our","their","mine","yours","hers","ours","theirs","am","is","are","was","were"]),ll=["ing","ed","ize","ise","ate","ify","en"],hl=["able","ible","al","ful","less","ous","ive","ent","ant","ic","ical","ish","like","y"];class ul{tokenize(e){return e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]}getCharNgrams(e,t){const n=e.toLowerCase().replace(/\s+/g,""),i=[];for(let s=0;s<=n.length-t;s++)i.push(n.slice(s,s+t));return i}getWordNgrams(e,t){const n=[];for(let i=0;i<=e.length-t;i++)n.push(e.slice(i,i+t).join(" "));return n}entropy(e){const t={};for(const i of e)t[i]=(t[i]||0)+1;const n=e.length;return n===0?0:-Object.values(t).reduce((i,s)=>{const a=s/n;return i+a*Math.log2(a)},0)}brunetsIndex(e){const t=e.length,n=new Set(e).size/t;return t===0||n===0?0:Math.pow(t,1-Math.pow(n,.172))}honoresStatistic(e){const t={};for(const s of e)t[s]=(t[s]||0)+1;const n=Object.keys(t).length,i=Object.values(t).filter(s=>s===1).length;return n===0||i===0?0:100*Math.log10(n)/Math.max(1-i/n,1/(n+1))}process(e){const t=e.passage.text,n=this.tokenize(t),i=t.split(/\s+/).filter($=>$.length>0);if(n.length===0)return this.emptySignal();const a=new Set(n).size,o=a/n.length,c={};for(const $ of n)c[$]=(c[$]||0)+1;const l=Object.values(c).filter($=>$===1).length,h=a>0?l/a:0,u=this.getCharNgrams(t,2),d=this.getCharNgrams(t,3),f=this.getWordNgrams(n,2),g=this.entropy(u),_=this.entropy(d),m=this.entropy(f),p=this.brunetsIndex(n),S=this.honoresStatistic(n);let x=0,w=0,I=0,C=0,A=0,L=0,E=0,M=0;for(const $ of i){const W=$.toLowerCase();cl.has(W)&&C++,/^[A-Z][a-z]+$/.test($)&&!/^[A-Z][a-z]+[.!?]/.test($)&&x++,ll.some(le=>W.endsWith(le))&&w++,hl.some(le=>W.endsWith(le))&&I++,/[A-Z].*[A-Z]|[0-9]|[-_][A-Za-z]/.test($)&&A++,/^\d+(\.\d+)?$/.test($)&&L++,/\d{4}[-/.]\d{2}[-/.]\d{2}|\d{2}[-/.]\d{2}[-/.]\d{4}/.test($)&&E++,/https?:\/\/|www\./.test($)&&M++}const D=i.length||1,X=C/D,H=A/D,K=L/D,Y=m,j=Object.entries(c).sort(($,W)=>W[1]-$[1]).slice(0,10).map(([$,W])=>({word:$,count:W}));return{uniqueWordCount:a,typeTokenRatio:o,hapaxLegomenaRatio:h,charBigramEntropy:g,charTrigramEntropy:_,wordBigramEntropy:m,brunetsIndex:p,honoresStatistic:S,nounLikeCount:x,verbLikeCount:w,adjectiveLikeCount:I,functionWordRatio:X,technicalTermDensity:H,numberDensity:K,dateLikePatterns:E,urlLikePatterns:M,localCooccurrenceEntropy:Y,topWords:j}}emptySignal(){return{uniqueWordCount:0,typeTokenRatio:0,hapaxLegomenaRatio:0,charBigramEntropy:0,charTrigramEntropy:0,wordBigramEntropy:0,brunetsIndex:0,honoresStatistic:0,nounLikeCount:0,verbLikeCount:0,adjectiveLikeCount:0,functionWordRatio:0,technicalTermDensity:0,numberDensity:0,dateLikePatterns:0,urlLikePatterns:0,localCooccurrenceEntropy:0,topWords:[]}}processBatch(e){return e.map(t=>this.process(t))}}class dl{constructor(){T(this,"temporalExpressions",[/\b(yesterday|today|tomorrow|now|then|later|earlier|before|after)\b/gi,/\b(\d{1,2}[:.]\d{2})\b/g,/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,/\b(\d{4})\b/g,/\b(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\b/gi]);T(this,"tensePatterns",{past:/\b(was|were|had|did|went|came|saw|said|thought|felt|knew|took|gave|made|got)\b/gi,present:/\b(is|are|am|has|have|do|does|go|goes|come|comes|see|sees|say|says|think|thinks|feel|feels|know|knows|take|takes|give|gives|make|makes|get|gets)\b/gi,future:/\b(will|shall|going to|gonna|would|could|should|might|may)\b/gi})}process(e){const{passage:t,documentContext:n}=e,i=t.text,s=n.versionNumber;let a=0,o=!1,c=!1,l=!1;for(const d of this.temporalExpressions){const f=i.match(d);f&&(a+=f.length,(/\d{4}[-/.]\d{2}/.test(f[0])||/\d{2}[-/.]\d{2}[-/.]\d{4}/.test(f[0]))&&(o=!0),/yesterday|today|tomorrow|now|then|later|earlier|before|after/i.test(f[0])&&(c=!0),/seconds?|minutes?|hours?|days?|weeks?|months?|years?/i.test(f[0])&&(l=!0))}const h={};for(const[d,f]of Object.entries(this.tensePatterns)){const g=i.match(f);h[d]=g?g.length:0}const u=t.metadata.paragraphIndex||0;return{documentTimestamp:null,documentAge:null,versionNumber:s,sequenceIndex:u,totalInSequence:0,relativePosition:n.positionInDocument,changeMagnitude:0,changeType:"none",precedesEventCount:0,followsEventCount:0,isEventBoundary:t.metadata.isSectionStart||!1,temporalExpressionCount:a,hasExplicitDate:o,hasRelativeTime:c,hasDuration:l,tenseDistribution:h,visitCount:0,lastVisitTime:null,timeSinceLastVisit:null,firstVisitTime:null}}enrichWithHistory(e,t){const n=Date.now();return{...e,visitCount:t.visitCount,lastVisitTime:t.lastVisitTime,timeSinceLastVisit:t.lastVisitTime?n-t.lastVisitTime:null,firstVisitTime:t.firstVisitTime}}processBatch(e){return e.map(t=>this.process(t))}}const fl=[{type:"person",pattern:/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g},{type:"organization",pattern:/\b[A-Z][a-z]+ (Inc|Corp|Ltd|LLC|Company|Corporation|Group|Institute|University|Foundation)\b/g},{type:"location",pattern:/\b[A-Z][a-z]+ (City|County|State|Country|Province|Region|District)\b/g},{type:"date",pattern:/\b\d{1,2} [-/.] \d{1,2} [-/.] \d{2,4}\b/g},{type:"money",pattern:/\$\d+(?:,\d{3})*(?:\.\d{2})?\b/g},{type:"percent",pattern:/\b\d+(?:\.\d+)?%\b/g}];class pl{process(e){const{passage:t,relations:n}=e,i=t.text,s={},a=[],o=[];for(const I of n)s[I.type]=(s[I.type]||0)+1,I.sourceId===t.passageId&&a.push({type:I.type,targetId:I.targetId,confidence:I.confidence,source:I.source}),I.targetId===t.passageId&&o.push({type:I.type,sourceId:I.sourceId,confidence:I.confidence,source:I.source});const c=i.match(/["'„"''«»][^"'„"''«»]+["'„"''«»]/g)||[],l=[];let h=0;for(const I of c){const C=i.indexOf(I,h);C>=0&&(l.push({start:C,end:C+I.length}),h=C+I.length)}const u=[],d={};for(const{type:I,pattern:C}of fl){const A=i.match(C);A&&(u.push(...A),d[I]=(d[I]||0)+A.length)}let f=0;for(const I of a)e.structuralNeighbors.children.find(C=>C.passageId===I.targetId);const g=n.map(I=>I.confidence),_=g.length>0?g.reduce((I,C)=>I+C,0)/g.length:0,m=g.length>0?Math.min(...g):0,p=g.length>0?Math.max(...g):0,S=n.length,x=n.filter(I=>n.some(C=>C.sourceId===I.targetId&&C.targetId===I.sourceId)).length,w=S>1?x/(S*(S-1)):0;return{explicitRelationCount:n.length,relationsByType:s,outgoingRelations:a,incomingRelations:o,hasExplicitReference:c.length>0,referenceCount:c.length,quotedTextSpans:l,entityMentionCount:u.length,uniqueEntities:[...new Set(u)],entityTypes:d,crossDocumentLinks:f,localClusteringCoefficient:w,pagerankScore:0,betweennessCentrality:0,avgConfidence:_,minConfidence:m,maxConfidence:p}}processBatch(e){return e.map(t=>this.process(t))}}class ml{process(e){const{passage:t,documentContext:n}=e,i={...n.metadata||{},...t.metadata,...n};return{documentId:t.documentId,documentTitle:n.documentTitle,author:i.author||null,sourceType:i.sourceType||null,language:i.language||"hu",publicationDate:i.publicationDate||null,passageId:t.passageId,versionId:t.versionId,span:t.span,isOriginal:i.isOriginal!==!1,editingMarkers:i.editingMarkers||0,revisionNumber:i.revisionNumber||null,speakerId:i.speakerId||null,speakerRole:i.speakerRole||null,speakerConfidence:i.speakerConfidence||0,hasPeerReview:i.hasPeerReview||!1,citationCount:i.citationCount||null,sourceReputation:i.sourceReputation||null}}processBatch(e){return e.map(t=>this.process(t))}}class gl{constructor(){T(this,"structure",new al);T(this,"surface",new ol);T(this,"lexical",new ul);T(this,"temporal",new dl);T(this,"relations",new pl);T(this,"provenance",new ml)}process(e){const t=pn("obs",e.passage.passageId,e.passage.versionId);return{structure:this.structure.process(e),surface:this.surface.process(e),lexical:this.lexical.process(e),temporal:this.temporal.process(e),relations:this.relations.process(e),provenance:this.provenance.process(e),observationId:t,timestamp:Date.now(),passageId:e.anchorId}}processBatch(e){return e.map(t=>this.process(t))}getStructureProcessor(){return this.structure}getSurfaceProcessor(){return this.surface}getLexicalProcessor(){return this.lexical}getTemporalProcessor(){return this.temporal}getRelationsProcessor(){return this.relations}getProvenanceProcessor(){return this.provenance}}class _l{constructor(){T(this,"channels",new Map);T(this,"normalizationStats",new Map);T(this,"sampleBuffers",new Map);T(this,"bufferSize",1e3);T(this,"normalizationFrozen",!1)}registerChannel(e){const t=e.channelId||pn("chn",e.name,e.sensorFamilies.join(",")),n={...e,channelId:t};return this.channels.set(t,n),this.sampleBuffers.set(t,[]),n}getChannel(e){return this.channels.get(e)}getAllChannels(){return Array.from(this.channels.values())}getEnabledChannels(){return Array.from(this.channels.values()).filter(e=>e.enabled)}updateChannel(e,t){const n=this.channels.get(e);n&&this.channels.set(e,{...n,...t})}removeChannel(e){this.channels.delete(e),this.normalizationStats.delete(e),this.sampleBuffers.delete(e)}extractVector(e,t){const n=[];for(const i of t)switch(i){case"structure":{const s=e.structure;n.push(s.depth,s.orderIndex,s.totalSiblings,s.hasParent?1:0,s.hasChildren?1:0,s.childCount,s.positionInDocument,s.isSectionStart?1:0,s.isSectionEnd?1:0,s.sectionLevel);break}case"surface":{const s=e.surface;n.push(s.charLength,s.tokenCount,s.wordCount,s.sentenceCount,s.avgSentenceLength,s.avgWordLength,s.tokenRhythmEntropy,s.punctuationDensity,s.hasQuestionMark?1:0,s.hasExclamationMark?1:0,s.hasEllipsis?1:0,s.hasQuotes?1:0,s.wordRepetitionRate,s.charRepetitionRate,s.uppercaseRatio,s.titleCaseWords,s.allCapsWords);break}case"lexical":{const s=e.lexical;n.push(s.uniqueWordCount,s.typeTokenRatio,s.hapaxLegomenaRatio,s.charBigramEntropy,s.charTrigramEntropy,s.wordBigramEntropy,s.brunetsIndex,s.honoresStatistic,s.nounLikeCount,s.verbLikeCount,s.adjectiveLikeCount,s.functionWordRatio,s.technicalTermDensity,s.numberDensity,s.dateLikePatterns,s.urlLikePatterns,s.localCooccurrenceEntropy);break}case"temporal":{const s=e.temporal;n.push(s.documentAge||0,s.versionNumber||0,s.sequenceIndex,s.totalInSequence,s.relativePosition,s.changeMagnitude,s.precedesEventCount,s.followsEventCount,s.isEventBoundary?1:0,s.temporalExpressionCount,s.hasExplicitDate?1:0,s.hasRelativeTime?1:0,s.hasDuration?1:0,s.tenseDistribution.past||0,s.tenseDistribution.present||0,s.tenseDistribution.future||0,s.visitCount,s.timeSinceLastVisit||0);break}case"relations":{const s=e.relations;n.push(s.explicitRelationCount,s.outgoingRelations.length,s.incomingRelations.length,s.hasExplicitReference?1:0,s.referenceCount,s.entityMentionCount,s.uniqueEntities.length,s.crossDocumentLinks,s.localClusteringCoefficient,s.avgConfidence,s.minConfidence,s.maxConfidence);break}case"provenance":{const s=e.provenance;n.push(s.isOriginal?1:0,s.editingMarkers,s.revisionNumber||0,s.speakerConfidence,s.hasPeerReview?1:0,s.citationCount||0,s.sourceReputation||0);break}}return n}updateNormalizationParams(e,t){const n=this.sampleBuffers.get(e)||[];if(n.push(t),n.length>this.bufferSize&&n.shift(),this.sampleBuffers.set(e,n),n.length>=10){const i=t.length,s=new Array(i).fill(0),a=new Array(i).fill(1/0),o=new Array(i).fill(-1/0);for(const l of n)for(let h=0;h<i;h++)s[h]+=l[h],a[h]=Math.min(a[h],l[h]),o[h]=Math.max(o[h],l[h]);for(let l=0;l<i;l++)s[l]/=n.length;const c=new Array(i).fill(0);for(const l of n)for(let h=0;h<i;h++){const u=l[h]-s[h];c[h]+=u*u}for(let l=0;l<i;l++)c[l]=Math.sqrt(c[l]/n.length)||1;this.normalizationStats.set(e,{mean:s,std:c,min:a,max:o})}}normalize(e,t){return e.map((n,i)=>t.std[i]>0?(n-t.mean[i])/t.std[i]:0)}freezeNormalization(){this.normalizationFrozen=!0}isNormalizationFrozen(){return this.normalizationFrozen}resetNormalization(){this.normalizationStats.clear(),this.sampleBuffers.clear();for(const e of this.channels.keys())this.sampleBuffers.set(e,[]);this.normalizationFrozen=!1}processBundle(e){const t=this.getEnabledChannels(),n=[],i=[],s=[];for(const a of t){const o=this.extractVector(e,a.sensorFamilies);this.normalizationFrozen||this.updateNormalizationParams(a.channelId,o);const c=this.normalizationStats.get(a.channelId),l=(c?this.normalize(o,c):o).map(d=>d*a.weight),h={};for(const d of a.sensorFamilies)h[d]=e[d];const u={channelId:a.channelId,vector:l,rawData:h,metadata:{sensorFamiliesUsed:a.sensorFamilies,dimensionCount:l.length,normalizationParams:c||{mean:[],std:[],min:[],max:[]}}};n.push(u),i.push(...l),s.push(a.channelId)}return{observationId:e.observationId,timestamp:e.timestamp,passageId:e.passageId,channels:n,combinedVector:i,channelOrder:s}}}function vl(r){r.registerChannel({channelId:"structural-nav",name:"Structural Navigation",description:"Document structure and positional signals",sensorFamilies:["structure","temporal"],enabled:!0,weight:1}),r.registerChannel({channelId:"surface-form",name:"Surface Form",description:"Sentence length, punctuation and rhythm; style signals",sensorFamilies:["surface"],enabled:!0,weight:.25}),r.registerChannel({channelId:"lexical-content",name:"Lexical Content",description:"Vocabulary and n-gram patterns; identity signals",sensorFamilies:["lexical"],enabled:!0,weight:1}),r.registerChannel({channelId:"relational-context",name:"Relational Context",description:"Explicit relations, references, and entity connections",sensorFamilies:["relations","provenance"],enabled:!0,weight:1}),r.registerChannel({channelId:"full-spectrum",name:"Full Spectrum",description:"All sensor families combined",sensorFamilies:["structure","surface","lexical","temporal","relations","provenance"],enabled:!1,weight:.25}),r.registerChannel({channelId:"minimal-structure",name:"Minimal Structure",description:"Only document structure signals",sensorFamilies:["structure"],enabled:!0,weight:.5})}function xa(r){return{observationId:r.observationId,timestamp:r.timestamp,anonymousChannels:r.anonymousChannels.map(e=>({anonChannelId:e.anonChannelId,vector:[...e.vector],dimensionCount:e.dimensionCount})),combinedVector:[...r.combinedVector]}}class xl{constructor(e){T(this,"transforms",new Map);T(this,"channelIdMap",new Map);T(this,"anonIdMap",new Map);T(this,"rng");T(this,"anonIdCounter",0);let t=e||Date.now();this.rng=()=>(t=(t*1664525+1013904223)%4294967296,t/4294967296)}generateTransform(e,t){const n=Array.from({length:t},(o,c)=>c);for(let o=n.length-1;o>0;o--){const c=Math.floor(this.rng()*(o+1));[n[o],n[c]]=[n[c],n[o]]}const i=Array.from({length:t},()=>this.rng()>.5?1:-1),s=Array.from({length:t},()=>.5+this.rng()*2),a=Array.from({length:t},()=>(this.rng()-.5)*2);return{channelId:e,dimensionCount:t,permutation:n,signFlips:i,scaleFactors:s,offsets:a,timestamp:Date.now()}}applyTransform(e,t){const n=new Array(e.length);for(let i=0;i<e.length;i++){const s=t.permutation[i];s<e.length?n[i]=e[s]*t.signFlips[i]*t.scaleFactors[i]+t.offsets[i]:n[i]=0}return n}generateAnonChannelId(){return this.anonIdCounter++,`ch_${this.anonIdCounter.toString(36)}`}anonymize(e,t){const n=new Map,i=[];for(const o of e.channels){let c=this.channelIdMap.get(o.channelId);c||(c=this.generateAnonChannelId(),this.channelIdMap.set(o.channelId,c),this.anonIdMap.set(c,o.channelId)),n.set(o.channelId,c);let l=this.transforms.get(o.channelId);(!l||l.dimensionCount!==o.vector.length)&&(l=this.generateTransform(o.channelId,o.vector.length),this.transforms.set(o.channelId,l)),i.push(l)}const s=[],a=[];for(const o of e.channels){const c=n.get(o.channelId),l=this.transforms.get(o.channelId),h=this.applyTransform(o.vector,l);s.push({anonChannelId:c,vector:h,dimensionCount:h.length}),a.push(...h)}return{observationId:e.observationId,timestamp:e.timestamp,anonymousChannels:s,combinedVector:a,observerMapping:{observationId:e.observationId,originalPassageId:e.passageId,channelMapping:n,transforms:i,groundTruth:t}}}getChannelMapping(){return new Map(this.channelIdMap)}getTransforms(){return new Map(this.transforms)}reverseAnonymize(e){const t=[];for(const n of e.anonymousChannels){const i=this.anonIdMap.get(n.anonChannelId);if(!i)continue;const s=this.transforms.get(i);if(!s)continue;const a=new Array(n.vector.length);for(let o=0;o<n.vector.length;o++){const c=s.permutation[o];c<a.length&&(a[c]=(n.vector[o]-s.offsets[o])/(s.signFlips[o]*s.scaleFactors[o]))}t.push({channelId:i,vector:a,rawData:{},metadata:{sensorFamiliesUsed:[],dimensionCount:a.length,normalizationParams:{mean:[],std:[],min:[],max:[]}}})}return{observationId:e.observationId,timestamp:e.timestamp,passageId:e.observerMapping.originalPassageId,channels:t,combinedVector:e.combinedVector,channelOrder:Array.from(e.observerMapping.channelMapping.keys())}}reset(){this.transforms.clear(),this.channelIdMap.clear(),this.anonIdMap.clear(),this.anonIdCounter=0}}class yl{constructor(){T(this,"profiles",new Map);T(this,"passageToProfile",new Map);T(this,"maxProfiles",1e4)}addProfile(e){const t=`prof_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,n={...e,profileId:t};if(this.profiles.size>=this.maxProfiles){const i=Array.from(this.profiles.values()).sort((s,a)=>s.lastVisitTime-a.lastVisitTime)[0];i&&(this.profiles.delete(i.profileId),this.passageToProfile.delete(i.passageId))}return this.profiles.set(t,n),this.passageToProfile.set(e.passageId,t),n}getProfile(e){return this.profiles.get(e)}getProfileByPassage(e){const t=this.passageToProfile.get(e);return t?this.profiles.get(t):void 0}updateVisit(e){const t=this.profiles.get(e);t&&(t.visitCount++,t.lastVisitTime=Date.now())}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let a=0;a<e.length;a++)n+=e[a]*t[a],i+=e[a]*e[a],s+=t[a]*t[a];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}channelCosineSimilarity(e,t){const n={},i=new Map(t.map(s=>[s.anonChannelId,s.vector]));for(const s of e){const a=i.get(s.anonChannelId);a&&(n[s.anonChannelId]=this.cosineSimilarity(s.vector,a))}return n}findSimilar(e,t=10,n=.1){const i=[];for(const s of this.profiles.values()){if(!s.anonymousObservation)continue;const a=this.channelCosineSimilarity(e.anonymousChannels,s.anonymousObservation.anonymousChannels),o=Object.values(a);if(o.length===0)continue;const c=o.reduce((l,h)=>l+h,0)/o.length;c>=n&&i.push({profile:s,similarity:c,channelSimilarities:a})}return i.sort((s,a)=>a.similarity-s.similarity).slice(0,t)}getAllProfiles(){return Array.from(this.profiles.values())}getProfileCount(){return this.profiles.size}clear(){this.profiles.clear(),this.passageToProfile.clear()}}let ji;const Ml=new Uint8Array(16);function Sl(){if(!ji&&(ji=typeof crypto<"u"&&crypto.getRandomValues&&crypto.getRandomValues.bind(crypto),!ji))throw new Error("crypto.getRandomValues() not supported. See https://github.com/uuidjs/uuid#getrandomvalues-not-supported");return ji(Ml)}const yt=[];for(let r=0;r<256;++r)yt.push((r+256).toString(16).slice(1));function bl(r,e=0){return yt[r[e+0]]+yt[r[e+1]]+yt[r[e+2]]+yt[r[e+3]]+"-"+yt[r[e+4]]+yt[r[e+5]]+"-"+yt[r[e+6]]+yt[r[e+7]]+"-"+yt[r[e+8]]+yt[r[e+9]]+"-"+yt[r[e+10]]+yt[r[e+11]]+yt[r[e+12]]+yt[r[e+13]]+yt[r[e+14]]+yt[r[e+15]]}const El=typeof crypto<"u"&&crypto.randomUUID&&crypto.randomUUID.bind(crypto),ya={randomUUID:El};function Ye(r,e,t){if(ya.randomUUID&&!r)return ya.randomUUID();r=r||{};const n=r.random||(r.rng||Sl)();return n[6]=n[6]&15|64,n[8]=n[8]&63|128,bl(n)}class ea{constructor(e=10,t=.01){T(this,"map");T(this,"initialDimensions");T(this,"learningRate");this.initialDimensions=e,this.learningRate=t,this.map={nodes:new Map,edges:new Map,dimensionCount:e,isGeometric:!1,lastUpdated:Date.now(),version:0,projection:null}}setProjection(e){this.map.projection=e}getMap(){return this.map}ensureNode(e,t,n){let i=Array.from(this.map.nodes.values()).find(s=>s.passageId===e);if(!i){const s=n.combinedVector.slice(0,this.initialDimensions);for(;s.length<this.initialDimensions;)s.push(0);i={nodeId:`node_${Ye().slice(0,8)}`,passageId:e,profileId:t,position:s,visitCount:0,lastVisitTime:0,firstVisitTime:Date.now(),clusterId:null,centrality:0},this.map.nodes.set(i.nodeId,i)}return i.visitCount++,i.lastVisitTime=Date.now(),i.profileId=t,i}getNodeByPassage(e){return Array.from(this.map.nodes.values()).find(t=>t.passageId===e)}ensureStructuralNode(e,t=null){const n=this.getNodeByPassage(e);if(n)return n;const i=new Array(this.initialDimensions).fill(0);if(t)for(let l=0;l<Math.min(t.length,i.length);l++)i[l]=t[l]||0;let s=2166136261;for(let l=0;l<e.length;l++)s^=e.charCodeAt(l),s=Math.imul(s,16777619);const a=(s>>>0)%1e3/1e3*Math.PI*2,o=.5+(s>>>10)%100/100;i[0]+=Math.cos(a)*o,i[1]+=Math.sin(a)*o,i[2]+=Math.sin(a*1.7)*o*.5;const c={nodeId:`node_${Ye().slice(0,8)}`,passageId:e,profileId:"",position:i,visitCount:0,lastVisitTime:0,firstVisitTime:Date.now(),clusterId:null,centrality:0};return this.map.nodes.set(c.nodeId,c),c}getNode(e){return this.map.nodes.get(e)}ensureEdge(e,t,n=[],i=1){let s=Array.from(this.map.edges.values()).find(a=>a.sourceId===e&&a.targetId===t||a.sourceId===t&&a.targetId===e);if(!s)s={edgeId:`edge_${Ye().slice(0,8)}`,sourceId:e,targetId:t,weight:i,relationTypes:[...n],traversalCount:0,lastTraversalTime:0,isBidirectional:!1,predictiveness:0},this.map.edges.set(s.edgeId,s);else{s.weight=Math.max(s.weight,i);for(const a of n)s.relationTypes.includes(a)||s.relationTypes.push(a)}return s}recordTraversal(e,t){const n=Array.from(this.map.edges.values()).find(i=>i.sourceId===e&&i.targetId===t);n&&(n.traversalCount++,n.lastTraversalTime=Date.now())}getEdgesFrom(e){return Array.from(this.map.edges.values()).filter(t=>t.sourceId===e)}getEdgesTo(e){return Array.from(this.map.edges.values()).filter(t=>t.targetId===e)}getAllEdges(e){return Array.from(this.map.edges.values()).filter(t=>t.sourceId===e||t.targetId===e)}updatePositionsFromObservation(e,t){const n=this.map.nodes.get(e);if(!n)return;const i=t.combinedVector.slice(0,this.initialDimensions);for(;i.length<this.initialDimensions;)i.push(0);for(let s=0;s<this.initialDimensions;s++){const a=i[s]-n.position[s];n.position[s]+=a*this.learningRate}}computeForceLayout(e=50){const t=Array.from(this.map.nodes.values()),n=Array.from(this.map.edges.values());if(t.length<2)return;const i=100,s=1e4,a=.9;for(let o=0;o<e;o++){const c=new Map;for(const l of t)c.set(l.nodeId,new Array(this.initialDimensions).fill(0));for(let l=0;l<t.length;l++)for(let h=l+1;h<t.length;h++){const u=t[l],d=t[h],f=c.get(u.nodeId);for(let g=0;g<this.initialDimensions;g++){const _=u.position[g]-d.position[g],m=Math.abs(_)||.01,p=s/(m*m);f[g]+=_>0?p:-p;const S=c.get(d.nodeId);S[g]-=_>0?p:-p}}for(const l of n){const h=this.map.nodes.get(l.sourceId),u=this.map.nodes.get(l.targetId);if(!h||!u)continue;const d=c.get(h.nodeId),f=c.get(u.nodeId);for(let g=0;g<this.initialDimensions;g++){const _=u.position[g]-h.position[g],m=Math.abs(_)||.01,p=m*m/i*l.weight;d[g]+=_>0?p:-p,f[g]-=_>0?p:-p}}for(const l of t){const h=c.get(l.nodeId);for(let u=0;u<this.initialDimensions;u++)l.position[u]+=h[u]*a}}this.map.isGeometric=!0,this.map.lastUpdated=Date.now(),this.map.version++}detectClusters(){const e=new Set;let t=0;for(const n of this.map.nodes.values()){if(e.has(n.nodeId))continue;const i=`cluster_${t++}`,s=[n.nodeId];for(;s.length>0;){const a=s.shift();if(e.has(a))continue;e.add(a);const o=this.map.nodes.get(a);o&&(o.clusterId=i);for(const c of this.getAllEdges(a)){const l=c.sourceId===a?c.targetId:c.sourceId;e.has(l)||s.push(l)}}}}computeCentrality(e=20,t=.85){var o;const n=Array.from(this.map.nodes.values()),i=n.map(c=>c.nodeId),s=new Map(i.map(c=>[c,1/i.length])),a=new Map;for(const c of this.map.edges.values())a.has(c.sourceId)||a.set(c.sourceId,[]),a.get(c.sourceId).push(c.targetId);for(let c=0;c<e;c++){const l=new Map,h=(1-t)/i.length;for(const d of i){let f=h;for(const g of this.map.edges.values())if(g.targetId===d){const _=s.get(g.sourceId)||0,m=((o=a.get(g.sourceId))==null?void 0:o.length)||1;f+=t*_/m}l.set(d,f)}const u=Array.from(l.values()).reduce((d,f)=>d+f,0);for(const[d,f]of l)s.set(d,f/u)}for(const c of n)c.centrality=s.get(c.nodeId)||0}getNavigationContext(e){if(!e)return{currentNodeId:null,candidateNodes:Array.from(this.map.nodes.values()),edgeWeights:new Map,uncertainty:1};const t=this.map.nodes.get(e);if(!t)return{currentNodeId:null,candidateNodes:Array.from(this.map.nodes.values()),edgeWeights:new Map,uncertainty:1};const n=this.getAllEdges(e),i=[],s=new Map;for(const c of n){const l=c.sourceId===e?c.targetId:c.sourceId,h=this.map.nodes.get(l);h&&(i.push(h),s.set(c.edgeId,c.weight))}const a=n.length>0?n.reduce((c,l)=>c+l.predictiveness,0)/n.length:0,o=Math.max(0,1-t.visitCount*.1-a);return{currentNodeId:e,candidateNodes:i,edgeWeights:s,uncertainty:o}}toJSON(){return JSON.stringify({nodes:Array.from(this.map.nodes.entries()),edges:Array.from(this.map.edges.entries()),dimensionCount:this.map.dimensionCount,isGeometric:this.map.isGeometric,lastUpdated:this.map.lastUpdated,version:this.map.version})}static fromJSON(e){const t=JSON.parse(e),n=new ea(t.dimensionCount);return n.map.nodes=new Map(t.nodes),n.map.edges=new Map(t.edges),n.map.isGeometric=t.isGeometric,n.map.lastUpdated=t.lastUpdated,n.map.version=t.version,n}}class As{constructor(e=96,t){T(this,"state");T(this,"stateDimension");this.stateDimension=e,this.state=this.createInitialState(e,t)}createInitialState(e,t){let n=t||Date.now();const i=()=>(n=(n*1664525+1013904223)%4294967296,n/4294967296);return{readerId:`reader_${Ye().slice(0,8)}`,sessionId:`session_${Ye().slice(0,8)}`,stateVector:Array.from({length:e},()=>(i()-.5)*.1),stateDimension:e,uncertainty:1,confidence:0,observationCount:0,actionCount:0,lastObservationTime:0,lastActionTime:0,learningRate:.01,adaptationRate:.005,pressure:0,saturation:0,momentum:new Array(e).fill(0),recentStates:[],recentObservations:[],maxHistoryLength:100}}getState(){return this.state}getStateVector(){return[...this.state.stateVector]}getUncertainty(){return this.state.uncertainty}getConfidence(){return this.state.confidence}perceive(e){const t=Date.now(),n=this.stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);this.state.recentObservations.push(i),this.state.recentObservations.length>this.state.maxHistoryLength&&this.state.recentObservations.shift();for(let o=0;o<n;o++){const c=i[o]-this.state.stateVector[o];this.state.momentum[o]=this.state.momentum[o]*.9+c*this.state.learningRate,this.state.stateVector[o]+=this.state.momentum[o]}const s=this.computeSurprise(i);this.state.pressure=Math.min(1,this.state.pressure*.95+s*.1);const a=Math.sqrt(this.state.stateVector.reduce((o,c)=>o+c*c,0));this.state.saturation=Math.tanh(a),this.state.uncertainty=Math.max(.01,Math.min(1,this.state.uncertainty*.99+s*.1-this.state.observationCount*1e-4)),this.state.confidence=1-this.state.uncertainty,this.state.observationCount++,this.state.lastObservationTime=t,this.state.recentStates.push([...this.state.stateVector]),this.state.recentStates.length>this.state.maxHistoryLength&&this.state.recentStates.shift()}computeSurprise(e){let t=0;for(let n=0;n<this.stateDimension;n++){const i=e[n]-this.state.stateVector[n];t+=i*i}return Math.min(1,Math.sqrt(t/this.stateDimension))}recordAction(e,t){const n=Date.now(),i=this.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);for(let a=0;a<i;a++)this.state.stateVector[a]+=s[a]*this.state.adaptationRate;switch(t){case"success":this.state.pressure=Math.max(0,this.state.pressure-.1),this.state.uncertainty=Math.max(.01,this.state.uncertainty*.9);break;case"failure":this.state.pressure=Math.min(1,this.state.pressure+.2),this.state.uncertainty=Math.min(1,this.state.uncertainty*1.2);break;case"ambiguous":this.state.pressure=Math.min(1,this.state.pressure+.05),this.state.uncertainty=Math.min(1,this.state.uncertainty*1.05);break}this.state.confidence=1-this.state.uncertainty,this.state.actionCount++,this.state.lastActionTime=n}predictNextObservation(){const e=new Array(this.stateDimension);for(let t=0;t<this.stateDimension;t++)e[t]=this.state.stateVector[t]+this.state.momentum[t];return e}computePredictionError(e){const t=this.predictNextObservation(),n=Math.min(t.length,e.length,this.stateDimension);let i=0;for(let s=0;s<n;s++){const a=e[s]-t[s];i+=a*a}return Math.sqrt(i/n)}discriminate(e){const t=[],n=this.state.stateVector;for(const i of e){const s=i.slice(0,this.stateDimension);for(;s.length<this.stateDimension;)s.push(0);let a=0,o=0,c=0;for(let h=0;h<this.stateDimension;h++)a+=n[h]*s[h],o+=n[h]*n[h],c+=s[h]*s[h];const l=o>0&&c>0?a/(Math.sqrt(o)*Math.sqrt(c)):0;t.push(l)}return t}toJSON(){return JSON.stringify(this.state)}static fromJSON(e,t){const n=JSON.parse(e),i=new As(t);return i.state=n,i}reset(e){this.state=this.createInitialState(this.stateDimension,e)}}class Cs{constructor(e,t){T(this,"stateManager");T(this,"patterns",new Map);T(this,"eventLog",[]);T(this,"maxEvents",1e4);T(this,"maxPatterns",1e3);T(this,"patternThreshold",.85);T(this,"rng");this.stateManager=e;let n=t||Date.now();this.rng=()=>(n=(n*1664525+1013904223)%4294967296,n/4294967296)}recordPerception(e){const t=this.stateManager.getState();this.logEvent({type:"perception",observationVector:e,stateVector:t.stateVector,metadata:{uncertainty:t.uncertainty,pressure:t.pressure}})}recordAction(e,t){const n=this.stateManager.getState();this.logEvent({type:"action",observationVector:[],stateVector:n.stateVector,actionVector:e,outcome:t,metadata:{}})}recordPredictionError(e){const t=this.stateManager.getState();this.logEvent({type:"prediction_error",observationVector:[],stateVector:t.stateVector,predictionError:e,metadata:{}})}logEvent(e){const t={...e,eventId:`evt_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,timestamp:Date.now()};this.eventLog.push(t),this.eventLog.length>this.maxEvents&&this.eventLog.shift()}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let a=0;a<e.length;a++)n+=e[a]*t[a],i+=e[a]*e[a],s+=t[a]*t[a];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}findMatchingPattern(e){let t=null,n=this.patternThreshold;for(const i of this.patterns.values()){const s=this.cosineSimilarity(e,i.prototype);s>n&&(n=s,t=i)}return t}learnFromObservation(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);let s=this.findMatchingPattern(i);if(s){for(let o=0;o<n;o++)s.prototype[o]=s.prototype[o]*(1-.1)+i[o]*.1;s.count++,s.strength=Math.min(1,s.strength+.01),s.lastSeen=Date.now()}else if(this.patterns.size<this.maxPatterns){const a=`pat_${Date.now()}_${Math.random().toString(36).slice(2,9)}`;s={patternId:a,prototype:[...i],count:1,strength:.5,lastSeen:Date.now(),associatedActions:new Map,contexts:[]},this.patterns.set(a,s)}return s}learnActionOutcome(e,t,n){if(!n)return;const i=this.patterns.get(n);if(!i)return;const s=this.vectorToKey(e),a=i.associatedActions.get(s)||.5,o=t==="success"?1:t==="failure"?0:.5,c=a*.9+o*.1;i.associatedActions.set(s,c)}vectorToKey(e){return e.map(t=>Math.round(t*100)).join(",")}scoreObservation(e){const t=this.stateManager.getState().stateDimension,n=e.slice(0,t);for(;n.length<t;)n.push(0);let i=-1/0;for(const s of this.patterns.values()){const a=this.cosineSimilarity(n,s.prototype);if(a>0){const o=Math.log(a)+Math.log(s.strength);i=Math.max(i,o)}}return i===-1/0?-10:i}scoreAction(e,t){const n=this.findMatchingPattern(t);if(!n)return .5;const i=this.vectorToKey(e);return n.associatedActions.get(i)||.5}adapt(e,t){const n=this.stateManager.getState(),i=n.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);const a=t.slice(0,i);for(;a.length<i;)a.push(0);const o=n.adaptationRate;for(let c=0;c<i;c++){const l=a[c]-s[c];n.stateVector[c]+=l*o}}getStats(){const t=this.eventLog.slice(-100).filter(i=>i.type==="prediction_error"&&i.predictionError!==void 0).map(i=>i.predictionError),n=t.length>0?t.reduce((i,s)=>i+s,0)/t.length:0;return{totalEvents:this.eventLog.length,patternCount:this.patterns.size,avgPredictionError:n,recentAdaptationRate:this.stateManager.getState().adaptationRate}}getPatterns(){return Array.from(this.patterns.values()).sort((e,t)=>t.strength-e.strength)}getPattern(e){return this.patterns.get(e)}getRecentEvents(e=100){return this.eventLog.slice(-e)}toJSON(){return JSON.stringify({patterns:Array.from(this.patterns.entries()),eventLog:this.eventLog.slice(-1e3),patternThreshold:this.patternThreshold})}static fromJSON(e,t){const n=JSON.parse(e),i=new Cs(t);return i.patterns=new Map(n.patterns.map(([s,a])=>[s,{...a,associatedActions:new Map(a.associatedActions)}])),i.eventLog=n.eventLog||[],i.patternThreshold=n.patternThreshold||.85,i}clear(){this.patterns.clear(),this.eventLog.length=0}}class Ma{constructor(e){T(this,"stateManager");T(this,"observationHistory",[]);T(this,"predictionErrors",[]);T(this,"maxHistory",500);this.stateManager=e}estimate(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);const s=this.computeAleatoricUncertainty(i),a=this.computeEpistemicUncertainty(i),o=Math.min(1,s+a),c=1-o;return{aleatoric:s,epistemic:a,total:o,confidence:c}}computeAleatoricUncertainty(e){if(this.observationHistory.length<10)return .5;const t=e.length,n=this.observationHistory.slice(-50),i=[];for(let a=0;a<t;a++){const o=n.map(h=>h[a]),c=o.reduce((h,u)=>h+u,0)/o.length,l=o.reduce((h,u)=>h+(u-c)**2,0)/o.length;i.push(l)}const s=i.reduce((a,o)=>a+o,0)/i.length;return Math.min(1,s*10)}computeEpistemicUncertainty(e){const t=this.stateManager.getState();let n=t.uncertainty*.5;const i=this.computeNovelty(e);n+=i*.3;const s=t.observationCount>0?this.stateManager.computePredictionError(e):1;return n+=s*.2,Math.min(1,n)}computeNovelty(e){if(this.observationHistory.length<5)return 1;let t=1/0;for(const n of this.observationHistory.slice(-100)){let i=0;for(let a=0;a<e.length;a++){const o=e[a]-n[a];i+=o*o}const s=Math.sqrt(i/e.length);t=Math.min(t,s)}return Math.min(1,t*2)}decomposeSources(e){const t=[],n=this.stateManager.getState(),i=n.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);if(this.observationHistory.length>=10){const l=this.computeAleatoricUncertainty(s);l>.1&&t.push({source:"observation_noise",magnitude:l,description:"Variability in repeated observations of similar passages"})}n.uncertainty>.1&&t.push({source:"model_uncertainty",magnitude:n.uncertainty*.5,description:"Internal model uncertainty from limited experience"});const a=this.computeStateAmbiguity(s);a>.1&&t.push({source:"state_ambiguity",magnitude:a,description:"Current state matches multiple learned patterns"});const o=n.observationCount>0?this.stateManager.computePredictionError(s):1;o>.1&&t.push({source:"prediction_error",magnitude:o*.2,description:"Difference between predicted and actual observation"});const c=this.computeNovelty(s);return c>.1&&t.push({source:"novelty",magnitude:c*.3,description:"Observation differs significantly from all past experience"}),t}computeStateAmbiguity(e){return this.stateManager.getState().saturation*.5}recordObservation(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);this.observationHistory.push(i),this.observationHistory.length>this.maxHistory&&this.observationHistory.shift()}recordPredictionError(e){this.predictionErrors.push(e),this.predictionErrors.length>this.maxHistory&&this.predictionErrors.shift()}calibrate(e){if(e.length===0)return 0;const t=10,n=new Array(t).fill(0),i=new Array(t).fill(0),s=new Array(t).fill(0);for(const o of e){const c=1-o,l=Math.min(t-1,Math.floor(c*t));n[l]++,i[l]+=o,s[l]+=c}let a=0;for(let o=0;o<t;o++)if(n[o]>0){const c=i[o]/n[o],l=s[o]/n[o];a+=n[o]/e.length*Math.abs(l-(1-c))}return a}}class Rs{constructor(){T(this,"visits",[]);T(this,"passageMemories",new Map);T(this,"temporalContext");T(this,"maxVisits",5e4);T(this,"maxPassageMemories",1e4);T(this,"currentVisitStart",0);this.temporalContext={currentSequence:[],recentPassages:[],returnHistory:new Map,sessionStartTime:Date.now()}}startVisit(e,t,n,i){if(this.currentVisitStart=Date.now(),this.temporalContext.currentSequence.length>0){const s=this.temporalContext.currentSequence[this.temporalContext.currentSequence.length-1];s.dwellTime=this.currentVisitStart-s.timestamp}}endVisit(e,t,n,i,s,a){const o=Date.now(),c=o-this.currentVisitStart,l={visitId:`visit_${Ye().slice(0,8)}`,passageId:e,timestamp:this.currentVisitStart,observationId:t,stateVector:[...n],uncertainty:i,actionTaken:s,outcome:a,dwellTime:c};this.visits.push(l),this.visits.length>this.maxVisits&&this.visits.shift(),this.updatePassageMemory(l),this.temporalContext.currentSequence.push(l),this.temporalContext.recentPassages.push(e),this.temporalContext.recentPassages.length>50&&this.temporalContext.recentPassages.shift();const h=this.temporalContext.returnHistory.get(e)||[];return h.push(this.currentVisitStart),h.length>20&&h.shift(),this.temporalContext.returnHistory.set(e,h),this.currentVisitStart=o,l}updatePassageMemory(e){let t=this.passageMemories.get(e.passageId);if(t||(t={passageId:e.passageId,visitCount:0,firstVisitTime:e.timestamp,lastVisitTime:e.timestamp,totalDwellTime:0,avgUncertainty:0,commonActions:new Map,outcomes:new Map,associatedPatterns:[],strength:0},this.passageMemories.set(e.passageId,t)),t.visitCount++,t.lastVisitTime=e.timestamp,t.totalDwellTime+=e.dwellTime,t.avgUncertainty=(t.avgUncertainty*(t.visitCount-1)+e.uncertainty)/t.visitCount,e.actionTaken){const i=t.commonActions.get(e.actionTaken)||0;t.commonActions.set(e.actionTaken,i+1)}if(e.outcome){const i=t.outcomes.get(e.outcome)||0;t.outcomes.set(e.outcome,i+1)}const n=1/(1+(Date.now()-t.lastVisitTime)/(1e3*60*60*24));if(t.strength=Math.min(1,Math.log10(t.visitCount+1)*n*(1-t.avgUncertainty)),this.passageMemories.size>this.maxPassageMemories){let i=null;for(const s of this.passageMemories.values())(!i||s.strength<i.strength)&&(i=s);i&&this.passageMemories.delete(i.passageId)}}getPassageMemory(e){return this.passageMemories.get(e)}getVisitHistory(e,t=10){return this.visits.filter(n=>n.passageId===e).slice(-t).reverse()}getRecentVisits(e=20){return this.visits.slice(-e).reverse()}getTemporalContext(){return this.temporalContext}getReturnIntervals(e){const t=this.temporalContext.returnHistory.get(e)||[],n=[];for(let i=1;i<t.length;i++)n.push(t[i]-t[i-1]);return n}getAvgReturnInterval(e){const t=this.getReturnIntervals(e);return t.length===0?null:t.reduce((n,i)=>n+i,0)/t.length}getSessionPassages(){return[...this.temporalContext.recentPassages]}getOneTimeVisits(){return Array.from(this.passageMemories.values()).filter(e=>e.visitCount===1)}getMostVisited(e=10){return Array.from(this.passageMemories.values()).sort((t,n)=>n.visitCount-t.visitCount).slice(0,e)}getStrongestMemories(e=10){return Array.from(this.passageMemories.values()).sort((t,n)=>n.strength-t.strength).slice(0,e)}getWorkingMemory(e=5){return this.temporalContext.currentSequence.slice(-e)}predictNextPassage(e){const t={};for(let s=0;s<this.visits.length-1;s++)if(this.visits[s].passageId===e){const a=this.visits[s+1].passageId;t[a]=(t[a]||0)+1}let n=null,i=0;for(const[s,a]of Object.entries(t))a>i&&(i=a,n=s);return n}getStats(){const e=Array.from(this.passageMemories.values()),t=this.visits.length,n=e.length,i=e.reduce((c,l)=>c+l.totalDwellTime,0),s=t>0?i/t:0;let a=null,o=null;for(const c of e)(!a||c.strength>a.strength)&&(a=c),(!o||c.strength<o.strength)&&(o=c);return{totalVisits:t,uniquePassages:n,totalDwellTime:i,avgDwellTime:s,strongestMemory:a,weakestMemory:o}}toJSON(){return JSON.stringify({visits:this.visits.slice(-1e3),passageMemories:Array.from(this.passageMemories.entries()),temporalContext:{currentSequence:this.temporalContext.currentSequence.slice(-100),recentPassages:this.temporalContext.recentPassages,returnHistory:Array.from(this.temporalContext.returnHistory.entries()),sessionStartTime:this.temporalContext.sessionStartTime}})}static fromJSON(e){var i,s,a,o;const t=JSON.parse(e),n=new Rs;return n.visits=t.visits||[],n.passageMemories=new Map((t.passageMemories||[]).map(([c,l])=>[c,{...l,commonActions:new Map(l.commonActions),outcomes:new Map(l.outcomes)}])),n.temporalContext={currentSequence:((i=t.temporalContext)==null?void 0:i.currentSequence)||[],recentPassages:((s=t.temporalContext)==null?void 0:s.recentPassages)||[],returnHistory:new Map(((a=t.temporalContext)==null?void 0:a.returnHistory)||[]),sessionStartTime:((o=t.temporalContext)==null?void 0:o.sessionStartTime)||Date.now()},n}clear(){this.visits.length=0,this.passageMemories.clear(),this.temporalContext={currentSequence:[],recentPassages:[],returnHistory:new Map,sessionStartTime:Date.now()}}}class Ps{constructor(e){T(this,"stateManager");T(this,"trials",[]);T(this,"maxTrials",1e4);this.stateManager=e}discriminateSameDifferent(e,t){const n=e.combinedVector,i=t.combinedVector,s=this.cosineSimilarity(n,i);return{trialId:"",scores:[s],normalizedScores:[1],choice:0,confidence:s,entropy:0,isCorrect:null}}discriminateOddOneOut(e,t){const n=e.combinedVector,i=t.map(u=>this.cosineSimilarity(n,u.combinedVector)),s=i.indexOf(Math.min(...i)),a=i.map(u=>1-u),o=a.reduce((u,d)=>u+d,0)||1,c=a.map(u=>u/o),l=Math.max(...c),h=-c.reduce((u,d)=>u+(d>0?d*Math.log2(d):0),0);return{trialId:"",scores:i,normalizedScores:c,choice:s,confidence:l,entropy:h,isCorrect:null}}discriminateMatching(e,t){const n=e.combinedVector,i=t.map(d=>this.cosineSimilarity(n,d.combinedVector)),s=i.indexOf(Math.max(...i)),a=Math.max(...i),o=i.map(d=>Math.exp(d-a)),c=o.reduce((d,f)=>d+f,0),l=o.map(d=>d/c),h=Math.max(...l),u=-l.reduce((d,f)=>d+(f>0?f*Math.log2(f):0),0);return{trialId:"",scores:i,normalizedScores:l,choice:s,confidence:h,entropy:u,isCorrect:null}}discriminateCategorization(e,t){const n=e.combinedVector,s=Array.from(t.keys()).map(f=>this.cosineSimilarity(n,t.get(f).combinedVector)),a=s.indexOf(Math.max(...s)),o=Math.max(...s),c=s.map(f=>Math.exp(f-o)),l=c.reduce((f,g)=>f+g,0),h=c.map(f=>f/l),u=Math.max(...h),d=-h.reduce((f,g)=>f+(g>0?g*Math.log2(g):0),0);return{trialId:"",scores:s,normalizedScores:h,choice:a,confidence:u,entropy:d,isCorrect:null}}cosineSimilarity(e,t){const n=Math.min(e.length,t.length);if(n===0)return 0;let i=0,s=0,a=0;for(let o=0;o<n;o++)i+=e[o]*t[o],s+=e[o]*e[o],a+=t[o]*t[o];return s===0||a===0?0:i/(Math.sqrt(s)*Math.sqrt(a))}runTrial(e,t,n,i,s={}){const a=Date.now();let o;switch(e){case"same_different":o=this.discriminateSameDifferent(t,n[0]);break;case"odd_one_out":o=this.discriminateOddOneOut(t,n);break;case"matching":o=this.discriminateMatching(t,n);break;case"categorization":const u=new Map;n.forEach((d,f)=>u.set(`cat_${f}`,d)),o=this.discriminateCategorization(t,u);break}o.trialId=`trial_${Ye().slice(0,8)}`;const c=Date.now()-a,l=o.choice===i,h={trialId:o.trialId,timestamp:a,type:e,referenceObservation:t,targetObservations:n,correctIndex:i,readerChoice:o.choice,readerScores:o.scores,isCorrect:l,responseTime:c,metadata:s};return this.trials.push(h),this.trials.length>this.maxTrials&&this.trials.shift(),h}getStats(){const e=this.trials.filter(c=>c.isCorrect!==null),t=e.filter(c=>c.isCorrect).length,n=e.length,i={};for(const c of e)i[c.type]||(i[c.type]={trials:0,correct:0,accuracy:0}),i[c.type].trials++,c.isCorrect&&i[c.type].correct++,i[c.type].accuracy=i[c.type].correct/i[c.type].trials;const s=e.length>0?e.reduce((c,l)=>{const h=Math.max(...l.readerScores);return c+h},0)/e.length:0,a=e.length>0?e.reduce((c,l)=>{const h=l.readerScores,u=Math.max(...h),d=h.map(m=>Math.exp(m-u)),f=d.reduce((m,p)=>m+p,0),_=-d.map(m=>m/f).reduce((m,p)=>m+(p>0?p*Math.log2(p):0),0);return c+_},0)/e.length:0,o=e.length>0?e.reduce((c,l)=>c+(l.responseTime||0),0)/e.length:0;return{totalTrials:this.trials.length,correctTrials:t,accuracy:n>0?t/n:0,avgConfidence:s,avgEntropy:a,avgResponseTime:o,byType:i}}getRecentTrials(e=100){return this.trials.slice(-e)}getTrialsByType(e){return this.trials.filter(t=>t.type===e)}async runAblationStudy(e,t){const n={};await e(t);for(const i of t){const s=t.filter(a=>a!==i);await e(s),n[`without_${i}`]={totalTrials:0,correctTrials:0,accuracy:0,avgConfidence:0,avgEntropy:0,avgResponseTime:0,byType:{}}}return n}toJSON(){return JSON.stringify({trials:this.trials.slice(-1e3)})}static fromJSON(e,t){const n=JSON.parse(e),i=new Ps(t);return i.trials=n.trials||[],i}clear(){this.trials.length=0}}class Oi{constructor(e,t,n={}){T(this,"stateManager");T(this,"worldMap");T(this,"config");T(this,"choiceHistory",[]);T(this,"outcomeHistory",[]);T(this,"rng");this.stateManager=e,this.worldMap=t,this.config={temperature:1,explorationRate:.1,pressureThreshold:.1,uncertaintyThreshold:.9,minOptions:2,maxOptions:8,...n};let i=Date.now();this.rng=()=>(i=(i*1664525+1013904223)%4294967296,i/4294967296)}generateOptions(e,t,n){var u;const i=[],s=this.worldMap.getNavigationContext(((u=this.worldMap.getNodeByPassage(t))==null?void 0:u.nodeId)||null),a=this.createContinueOption(t,n);a&&i.push(a);const o=this.createStructuralOptions(t,n);i.push(...o);const c=this.createReferenceOptions(t,n);i.push(...c);const l=this.createReturnOption(n);l&&i.push(l);const h=this.createExploreOptions(s,n);return i.push(...h),i.push(this.createStopOption()),i.push(this.createWaitOption()),i.slice(0,this.config.maxOptions)}createContinueOption(e,t){return{actionId:`act_continue_${Ye().slice(0,6)}`,type:"continue",targetPassageId:null,label:"Continue to next passage",features:this.encodeActionFeatures("continue",!1,1),metadata:{relationType:"structural-next",confidence:.9,distance:1,isVisited:!1}}}createStructuralOptions(e,t){const n=this.worldMap.getNodeByPassage(e);if(!n)return[];const i=[],s=this.worldMap.getAllEdges(n.nodeId);for(const a of s.slice(0,4)){const o=a.sourceId===n.nodeId?a.targetId:a.sourceId,c=this.worldMap.getNode(o);if(!c)continue;const l=t.has(c.passageId);i.push({actionId:`act_struct_${Ye().slice(0,6)}`,type:"structural_neighbor",targetPassageId:c.passageId,label:`Structural neighbor (${a.relationTypes.join(", ")})`,features:this.encodeActionFeatures("structural_neighbor",l,a.weight),metadata:{relationType:a.relationTypes[0],confidence:a.weight,distance:1,isVisited:l}})}return i}createReferenceOptions(e,t){const n=this.worldMap.getNodeByPassage(e);if(!n)return[];const i=[],s=this.worldMap.getAllEdges(n.nodeId);for(const a of s){if(!a.relationTypes.some(h=>["reference","quote","reply","contradiction"].includes(h)))continue;const o=a.sourceId===n.nodeId?a.targetId:a.sourceId,c=this.worldMap.getNode(o);if(!c)continue;const l=t.has(c.passageId);i.push({actionId:`act_ref_${Ye().slice(0,6)}`,type:"reference_link",targetPassageId:c.passageId,label:`Reference link (${a.relationTypes.join(", ")})`,features:this.encodeActionFeatures("reference_link",l,a.weight),metadata:{relationType:a.relationTypes[0],confidence:a.weight,distance:1,isVisited:l}})}return i.slice(0,3)}createReturnOption(e){if(e.size<2)return null;const t=Array.from(e),n=t[t.length-2];return{actionId:`act_return_${Ye().slice(0,6)}`,type:"return",targetPassageId:n,label:"Return to previous passage",features:this.encodeActionFeatures("return",!0,.8),metadata:{relationType:"return",confidence:.8,distance:0,isVisited:!0}}}createExploreOptions(e,t){const n=[];for(const i of e.candidateNodes.slice(0,3))t.has(i.passageId)||n.push({actionId:`act_explore_${Ye().slice(0,6)}`,type:"explore",targetPassageId:i.passageId,label:`Explore unvisited (centrality: ${i.centrality.toFixed(2)})`,features:this.encodeActionFeatures("explore",!1,i.centrality),metadata:{relationType:"explore",confidence:i.centrality,distance:2,isVisited:!1}});return n}createStopOption(){return{actionId:`act_stop_${Ye().slice(0,6)}`,type:"stop",targetPassageId:null,label:"Stop reading",features:this.encodeActionFeatures("stop",!1,0),metadata:{relationType:"stop",confidence:1,distance:0,isVisited:!1}}}createWaitOption(){return{actionId:`act_wait_${Ye().slice(0,6)}`,type:"wait",targetPassageId:null,label:"Wait for more input",features:this.encodeActionFeatures("wait",!1,0),metadata:{relationType:"wait",confidence:1,distance:0,isVisited:!1}}}encodeActionFeatures(e,t,n){return[...{continue:[1,0,0,0,0,0,0],structural_neighbor:[0,1,0,0,0,0,0],reference_link:[0,0,1,0,0,0,0],return:[0,0,0,1,0,0,0],explore:[0,0,0,0,1,0,0],stop:[0,0,0,0,0,1,0],wait:[0,0,0,0,0,0,1]}[e],t?1:0,n,0,0,0]}selectAction(e,t,n){const i=this.stateManager.getState(),s=this.generateOptions(e,t,n);if(s.length<this.config.minOptions)for(;s.length<this.config.minOptions;)s.push(this.createWaitOption());const a=this.scoreOptions(s,i.stateVector),o=this.softmax(a,this.config.temperature);let c;this.rng()<this.config.explorationRate?c=Math.floor(this.rng()*s.length):c=o.indexOf(Math.max(...o));const l=-o.reduce((d,f)=>d+(f>0?f*Math.log2(f):0),0),h=o[c],u={choiceId:`choice_${Ye().slice(0,8)}`,timestamp:Date.now(),selectedActionId:s[c].actionId,selectedOption:s[c],allOptions:s,scores:a,normalizedScores:o,entropy:l,confidence:h,stateVector:[...i.stateVector],pressure:i.pressure,uncertainty:i.uncertainty};return this.choiceHistory.push(u),this.choiceHistory.length>1e3&&this.choiceHistory.shift(),u}scoreOptions(e,t){return e.map(n=>{let i=0;const s=Math.min(t.length,n.features.length);for(let a=0;a<s;a++)i+=t[a]*n.features[a];return i*=n.metadata.confidence||1,n.type!=="stop"&&n.type!=="wait"&&(i+=t.length>12?t[12]*.5:0),(n.type==="explore"||n.type==="wait")&&(i+=(1-(t.length>13?t[13]:.5))*.3),n.type==="explore"&&n.metadata.isVisited&&(i-=.5),i})}softmax(e,t){if(t<=0){const a=new Array(e.length).fill(0);return a[e.indexOf(Math.max(...e))]=1,a}const n=Math.max(...e),i=e.map(a=>Math.exp((a-n)/t)),s=i.reduce((a,o)=>a+o,0);return i.map(a=>a/s)}recordOutcome(e){this.outcomeHistory.push(e),this.outcomeHistory.length>1e3&&this.outcomeHistory.shift();const t=this.choiceHistory.find(n=>n.choiceId===e.choiceId);if(t){e.technicalSuccess||e.status;const n=t.selectedOption.features;this.stateManager.recordAction(n,e.technicalSuccess?"success":e.status==="ambiguous"?"ambiguous":"failure")}}getChoiceHistory(e=100){return this.choiceHistory.slice(-e)}getOutcomeHistory(e=100){return this.outcomeHistory.slice(-e)}getActionDistribution(){const e={continue:0,structural_neighbor:0,reference_link:0,return:0,explore:0,stop:0,wait:0};for(const t of this.choiceHistory)e[t.selectedOption.type]++;return e}getSuccessRateByAction(){const e={continue:{total:0,success:0,rate:0},structural_neighbor:{total:0,success:0,rate:0},reference_link:{total:0,success:0,rate:0},return:{total:0,success:0,rate:0},explore:{total:0,success:0,rate:0},stop:{total:0,success:0,rate:0},wait:{total:0,success:0,rate:0}};for(const t of this.outcomeHistory){const n=this.choiceHistory.find(i=>i.choiceId===t.choiceId);if(n){const i=n.selectedOption.type;e[i].total++,t.technicalSuccess&&e[i].success++,e[i].rate=e[i].total>0?e[i].success/e[i].total:0}}return e}toJSON(){return JSON.stringify({config:this.config,choiceHistory:this.choiceHistory.slice(-500),outcomeHistory:this.outcomeHistory.slice(-500)})}static fromJSON(e,t,n){const i=JSON.parse(e),s=new Oi(t,n,i.config);return s.choiceHistory=i.choiceHistory||[],s.outcomeHistory=i.outcomeHistory||[],s}}class ta{constructor(e={}){T(this,"config");T(this,"stateManager");T(this,"learningEngine");T(this,"uncertaintyEstimator");T(this,"memory");T(this,"discriminator");T(this,"actionSelector",null);T(this,"textWorld",null);T(this,"textProcessors",null);T(this,"channelRegistry",null);T(this,"collector",null);T(this,"profileStore",null);T(this,"worldMap",null);T(this,"currentPassageId",null);T(this,"currentObservation",null);T(this,"visitedPassages",new Set);T(this,"sessionStartTime",Date.now());this.config={stateDimension:96,enableLearning:!0,enableMemory:!0,enableDiscrimination:!0,enableActionSelection:!0,...e},this.stateManager=new As(this.config.stateDimension,this.config.seed),this.learningEngine=new Cs(this.stateManager,this.config.seed),this.uncertaintyEstimator=new Ma(this.stateManager),this.memory=new Rs,this.discriminator=new Ps(this.stateManager)}setTextWorld(e){this.textWorld=e}setTextProcessors(e){this.textProcessors=e}setChannelRegistry(e){this.channelRegistry=e}setCollector(e){this.collector=e}setProfileStore(e){this.profileStore=e}setWorldMap(e){this.worldMap=e,this.config.enableActionSelection&&e&&(this.actionSelector=new Oi(this.stateManager,e))}perceive(e){if(!this.textWorld||!this.textProcessors||!this.channelRegistry||!this.collector)throw new Error("Dependencies not set: TextWorld, TextProcessors, ChannelRegistry, Collector required");const t=this.textWorld.observe(e);if(!t)return null;const n=this.textProcessors.process(t),i=this.channelRegistry.processBundle(n),s={passageText:t.passage.text,documentTitle:t.documentContext.documentTitle,positionInDocument:t.documentContext.positionInDocument},a=xa(this.collector.anonymize(i,s));this.stateManager.perceive(a.combinedVector),this.uncertaintyEstimator.recordObservation(a.combinedVector);const o=this.stateManager.computePredictionError(a.combinedVector);if(this.uncertaintyEstimator.recordPredictionError(o),this.config.enableLearning&&(this.learningEngine.recordPerception(a.combinedVector),this.learningEngine.learnFromObservation(a.combinedVector)),this.config.enableMemory&&this.memory.startVisit(e,a.observationId,this.stateManager.getStateVector(),this.stateManager.getUncertainty()),this.profileStore){const c=this.profileStore.getProfileByPassage(e);c?this.profileStore.updateVisit(c.profileId):this.profileStore.addProfile({passageId:e,timestamp:Date.now(),sensorBundle:n,anonymousObservation:a,visitCount:1,lastVisitTime:Date.now(),metadata:{}})}if(this.worldMap){const c=this.worldMap.ensureNode(e,"",a);this.worldMap.updatePositionsFromObservation(c.nodeId,a);const l=[t.structuralNeighbors.previous,t.structuralNeighbors.next,t.structuralNeighbors.parent,...t.structuralNeighbors.children].filter(h=>!!h);for(const h of l){const u=this.worldMap.ensureStructuralNode(h.passageId,c.position);this.worldMap.ensureEdge(c.nodeId,u.nodeId,["structural"],1)}for(const h of t.relations){if(h.type!=="reference"||h.sourceId!==e)continue;const u=this.worldMap.ensureStructuralNode(h.targetId,c.position);this.worldMap.ensureEdge(c.nodeId,u.nodeId,["reference"],h.confidence)}}return this.currentPassageId=e,this.currentObservation=a,this.visitedPassages.add(e),a}completeVisit(e,t){!this.currentPassageId||!this.currentObservation||this.config.enableMemory&&this.memory.endVisit(this.currentPassageId,this.currentObservation.observationId,this.stateManager.getStateVector(),this.stateManager.getUncertainty(),e,t)}discriminate(e,t,n,i){if(!this.config.enableDiscrimination||!this.textWorld||!this.textProcessors||!this.channelRegistry||!this.collector)return null;const s=c=>{const l=this.textWorld.observe(c);if(!l)return null;const h=this.textProcessors.process(l),u=this.channelRegistry.processBundle(h),d={passageText:l.passage.text,documentTitle:l.documentContext.documentTitle,positionInDocument:l.documentContext.positionInDocument};return xa(this.collector.anonymize(u,d))},a=s(t),o=n.map(s).filter(c=>c!==null);return!a||o.length===0?null:this.discriminator.runTrial(e,a,o,i)}chooseAction(){return!this.config.enableActionSelection||!this.actionSelector||!this.currentObservation||!this.currentPassageId?null:this.actionSelector.selectAction(this.currentObservation,this.currentPassageId,this.visitedPassages)}async executeAction(e){var n;const t={choiceId:e.choiceId,timestamp:Date.now(),status:"resolved",resolvedPassageId:e.selectedOption.targetPassageId,sourceText:e.selectedOption.targetPassageId?"Simulated source text...":null,provenance:{simulated:!0},technicalSuccess:!!e.selectedOption.targetPassageId,readerSatisfaction:0,newObservation:null};if((n=this.actionSelector)==null||n.recordOutcome(t),this.completeVisit(e.selectedOption.type,t.technicalSuccess?"success":"failure"),t.resolvedPassageId&&t.technicalSuccess){const i=this.perceive(t.resolvedPassageId);i&&(t.newObservation=i)}return t}recordActionOutcome(e){var t;(t=this.actionSelector)==null||t.recordOutcome(e),this.completeVisit(e.newObservation?"navigate":"observe",e.technicalSuccess?"success":"failure")}async navigationStep(){if(!this.currentPassageId)return{choice:null,outcome:null};const e=this.chooseAction();if(!e)return{choice:null,outcome:null};const t=await this.executeAction(e);return{choice:e,outcome:t}}getStateManager(){return this.stateManager}getLearningEngine(){return this.learningEngine}getUncertaintyEstimator(){return this.uncertaintyEstimator}getMemory(){return this.memory}getDiscriminator(){return this.discriminator}getActionSelector(){return this.actionSelector}getCurrentPassageId(){return this.currentPassageId}getCurrentObservation(){return this.currentObservation}getVisitedPassages(){return Array.from(this.visitedPassages)}getSnapshot(){var t;const e=this.stateManager.getState();return{readerId:e.readerId,timestamp:Date.now(),stateVector:e.stateVector,uncertainty:e.uncertainty,confidence:e.confidence,pressure:e.pressure,observationCount:e.observationCount,actionCount:e.actionCount,currentPassageId:this.currentPassageId,visitedPassages:Array.from(this.visitedPassages),choiceHistoryLength:((t=this.actionSelector)==null?void 0:t.getChoiceHistory().length)||0,memoryStats:this.memory.getStats(),learningStats:this.learningEngine.getStats(),discriminationStats:this.discriminator.getStats()}}resetSession(e){this.stateManager.reset(e),this.learningEngine.clear(),this.uncertaintyEstimator=new Ma(this.stateManager),this.memory.clear(),this.discriminator.clear(),this.actionSelector&&this.worldMap&&(this.actionSelector=new Oi(this.stateManager,this.worldMap)),this.currentPassageId=null,this.currentObservation=null,this.visitedPassages.clear(),this.sessionStartTime=Date.now()}toJSON(){var e;return JSON.stringify({config:this.config,stateManager:this.stateManager.toJSON(),learningEngine:this.learningEngine.toJSON(),memory:this.memory.toJSON(),discriminator:this.discriminator.toJSON(),actionSelector:(e=this.actionSelector)==null?void 0:e.toJSON(),currentPassageId:this.currentPassageId,visitedPassages:Array.from(this.visitedPassages),sessionStartTime:this.sessionStartTime})}static fromJSON(e){const t=JSON.parse(e),n=new ta(t.config);return n.stateManager=As.fromJSON(t.stateManager,t.config.stateDimension),n.learningEngine=Cs.fromJSON(t.learningEngine,n.stateManager),n.memory=Rs.fromJSON(t.memory),n.discriminator=Ps.fromJSON(t.discriminator,n.stateManager),t.actionSelector&&n.worldMap&&(n.actionSelector=Oi.fromJSON(t.actionSelector,n.stateManager,n.worldMap)),n.currentPassageId=t.currentPassageId,n.visitedPassages=new Set(t.visitedPassages),n.sessionStartTime=t.sessionStartTime,n}}const De={NXP:12,NX:14,FEEL:6,NY:8,NA:6,MAXC:60,THR:1.8,SET:[.5,.7,.45,.15],W:[1,1.5,.6,.5],GAMMA:.8,KAPPA:.3,H:5,TEMP:.05,PERIOD:240,GMAX:.5,TRACE_MAX:320,RESTS_TO_SLEEP:16,AWAKE_TO_SLEEP:150,SLEEP_TICKS:120},Fi=["rest","continue","structural_neighbor","reference_link","return","explore"],wl={rest:0,continue:.25,structural_neighbor:.3,reference_link:.35,return:.25,explore:.4};class Qs{constructor(e){T(this,"s");this.s=e>>>0||1}next(){let e=this.s+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}normal(e=0,t=1){const n=Math.max(1e-9,this.next()),i=this.next();return e+t*Math.sqrt(-2*Math.log(n))*Math.cos(2*Math.PI*i)}choice(e){const t=this.next();let n=0;for(let i=0;i<e.length;i++)if(n+=e[i],t<n)return i;return e.length-1}}const Ei=(r,e,t)=>Math.min(t,Math.max(e,r)),ws=r=>{let e=-1/0;for(const i of r)e=Math.max(e,i);const t=r.map(i=>Math.exp(i-e)),n=t.reduce((i,s)=>i+s,0);return t.map(i=>i/n)},Sa=r=>Math.round(r*1e3)/1e3;function ba(r,e=3){const t=r.slice();let n=0;for(;n<t.length;){let i=n;for(;i<t.length&&r[i]===r[n];)i++;if(i-n<e&&n>0)for(let s=n;s<i;s++)t[s]=t[n-1];n=i}return t}class Tl{constructor(e){T(this,"seed");T(this,"rng");T(this,"A");T(this,"c");T(this,"h");T(this,"mu",[]);T(this,"vr",[]);T(this,"n",[]);T(this,"Q",[]);T(this,"F",[]);T(this,"T",[]);T(this,"xavg",new Array(De.NX).fill(.5));T(this,"belief",null);T(this,"felt",0);T(this,"hist",[]);T(this,"prev",0);T(this,"reading",-1);T(this,"mode","awake");T(this,"trace",[]);T(this,"reports",[]);T(this,"age",0);T(this,"rests",0);T(this,"awake",0);T(this,"sleeps",0);T(this,"lastAct",0);T(this,"lastR",null);T(this,"lastNov",0);T(this,"actCounts",new Array(De.NA).fill(0));T(this,"projSeed");T(this,"projRows",[]);T(this,"senseN",0);T(this,"senseMean",new Array(De.NXP).fill(0));T(this,"senseM2",new Array(De.NXP).fill(0));this.seed=e>>>0,this.rng=new Qs(this.seed);const t=new Qs(this.seed^1540483477);this.A=Array.from({length:De.FEEL},()=>Array.from({length:4},()=>t.normal(0,1.8))),this.c=Array.from({length:De.FEEL},()=>t.normal(0,.3)),this.h=De.SET.slice(),this.h[0]=.4,this.projSeed=(this.seed^2654435769)>>>0}ensureProjection(e){var i;if(this.projRows.length&&this.projRows[0].length>=e)return;const t=new Qs(this.projSeed),n=Math.max(e,((i=this.projRows[0])==null?void 0:i.length)??0);this.projRows=Array.from({length:De.NXP},()=>Array.from({length:n},()=>t.normal(0,1/Math.sqrt(n))))}sense(e,t,n){this.ensureProjection(e.length);const i=this.projRows.map(a=>{let o=0;for(let c=0;c<e.length;c++){const l=e[c];Number.isFinite(l)&&(o+=a[c]*Ei(l,-6,6))}return o});this.senseN++;const s=[];for(let a=0;a<De.NXP;a++){const o=i[a]-this.senseMean[a];this.senseMean[a]+=o/this.senseN,this.senseM2[a]+=o*(i[a]-this.senseMean[a]);const c=this.senseN>1?Math.sqrt(this.senseM2[a]/(this.senseN-1)):0,l=c>1e-9?(i[a]-this.senseMean[a])/c:0;s.push(.5+.4*Math.tanh(l/2))}return s.push(t,n),s.map(a=>a+this.rng.normal(0,.04))}parts(e,t){const n=this.mu[t],i=this.vr[t];let s=0,a=0;for(let o=0;o<e.length;o++){const c=e[o]-n[o],l=-.5*(c*c/i[o]+Math.log(2*Math.PI*i[o]));o<De.NX?s+=l:a+=l}return[s,a]}loglik(e,t){const n=e.concat(t);let i=0;for(const s of this.n)i+=s;return this.mu.map((s,a)=>{const[o,c]=this.parts(n,a);return Math.log(this.n[a]/i)+o+c})}interpret(e,t){return this.mu.length?ws(this.loglik(e,t)):[]}learn(e,t){const n=e.concat(t);if(this.mu.length){let i=0,s=-1/0;for(let u=0;u<this.mu.length;u++){const[d,f]=this.parts(n,u);d+f>s&&(s=d+f,i=u)}let a=0,o=0;const c=this.mu[i],l=this.vr[i];for(let u=0;u<n.length;u++){const d=(n[u]-c[u])**2/l[u];u<De.NX?a+=d:o+=d}if(Math.max(a/De.NX,o/De.NY)<De.THR||this.mu.length>=De.MAXC){this.n[i]+=1;const u=Math.min(.5,Math.max(1/this.n[i],.02)),d=Math.min(u,.05);for(let f=0;f<n.length;f++){const g=n[f]-c[f];c[f]+=u*g,l[f]=Ei((1-d)*l[f]+d*g*g,.01,.5)}return i}}return this.mu.push(n.slice()),this.vr.push(n.map(()=>.3)),this.n.push(1),this.Q.push(new Array(De.NA).fill(0)),this.F.push(.3),this.T.forEach(i=>i.push(0)),this.T.push(new Array(this.mu.length).fill(0)),this.mu.length-1}distress(e=this.h){let t=0;for(let n=0;n<4;n++)t+=De.W[n]*(e[n]-De.SET[n])**2;return Math.sqrt(t)}feel(e){const t=this.A.map((n,i)=>Math.tanh(n.reduce((s,a,o)=>s+a*(this.h[o]-.5),0)+this.c[i])+this.rng.normal(0,.08));return t.push(e+this.rng.normal(0,.1)),t.push(3*this.distress()),t}bodyStep(e,t,n){let i=0;for(let a=0;a<De.NX;a++)a<De.NXP&&(i+=Math.abs(e[a]-this.xavg[a])),this.xavg[a]+=.05*(e[a]-this.xavg[a]);i/=De.NXP,this.lastNov=i;const s=this.h;s[0]+=.02*(.33-s[0])+.02*Math.min(i,.4),s[1]+=.02*(.7-s[1])-.08*Math.max(0,i-.25)-(n.failed?.05:0),s[2]+=.03*(.2+.6*Ei(n.connected,0,1)-s[2]),s[3]=.85*s[3]+.15*wl[Fi[t]],this.h=s.map(a=>Ei(a+this.rng.normal(0,.003),0,1))}qv(e,t){let n=0;for(let i=0;i<e.length;i++)n+=e[i]*this.Q[i][t];return n}choose(e){let t=0;if(this.mode==="awake"&&this.belief&&this.belief.length){const n=[];for(let i=0;i<De.NA;i++)n.push(this.qv(this.belief,i)/De.TEMP);t=this.rng.choice(ws(n))}else this.mode==="awake"&&(t=Math.floor(this.rng.next()*De.NA));return e[t]||(t=0),t}live(e,t,n){this.age++;const i=e>0?1:0;this.bodyStep(t,e,n);const s=this.feel(i),a=this.learn(t,s),o=this.interpret(t,s);this.T[this.prev]&&(this.T[this.prev][a]+=1);const c=s[De.NY-1]/3;this.hist.push(this.belief||o);let l=0;if(this.hist.length>De.H){const u=this.hist.shift();let d=0;u.forEach((g,_)=>d+=g*this.F[_]);const f=c-d;u.forEach((g,_)=>this.F[_]+=.05*g*f),l=Math.abs(f)}let h=null;if(this.belief&&this.belief.length){h=10*(this.felt-c)-.1*c-De.KAPPA*10*l;let u=-1/0;for(let g=0;g<De.NA;g++)u=Math.max(u,this.qv(o,g));const d=this.qv(this.belief,e),f=h+De.GAMMA*u;for(let g=0;g<this.belief.length;g++)this.Q[g][e]+=.1*this.belief[g]*(f-d)}return this.belief=o,this.felt=c,this.prev=a,this.reading=a,this.lastAct=e,this.lastR=h,this.actCounts[e]++,this.rests=e===0?this.rests+1:0,this.awake++,{act:e,reading:a,reward:h,felt:c}}shouldSleep(){return this.mode!=="awake"?!1:this.rests>=De.RESTS_TO_SLEEP||this.rests>0&&this.awake>=De.AWAKE_TO_SLEEP}imagined(e){const t=this.T[e]||[],n=t.reduce((s,a)=>s+a,0)+.01*this.mu.length,i=new Array(De.NX).fill(0);return this.mu.forEach((s,a)=>{const o=((t[a]||0)+.01)/n;for(let c=0;c<De.NX;c++)i[c]+=o*s[c]}),i}sleepTick(e,t){const n=[.2*Math.sin(t/47),.18*Math.sin(t/71+1),.15*Math.sin(t/29+2),.05*Math.sin(t/19)];this.h=this.h.map((h,u)=>Ei(h+.05*(De.SET[u]+n[u]-h)+this.rng.normal(0,.01),0,1));const i=this.feel(0),s=t%De.PERIOD/De.PERIOD,a=.03+De.GMAX*(.5-.5*Math.cos(2*Math.PI*s))**2,o=this.imagined(this.prev),c=e.map((h,u)=>a*h+(1-a)*o[u]+this.rng.normal(0,.1));let l=this.prev;if(this.mu.length){const h=this.T[this.prev]||[],u=this.loglik(c,i),d=h.reduce((g,_)=>g+_,0)+.01*this.mu.length,f=ws(u.map((g,_)=>g+Math.log(((h[_]||0)+.01)/d)));l=this.rng.choice(f)}this.prev=l,this.reading=l,this.trace.push({y:i.map(Sa),k:l,g:Sa(a)}),this.trace.length>De.TRACE_MAX&&this.trace.shift()}sleep(e,t=De.SLEEP_TICKS){this.mode="asleep";for(let n=0;n<t;n++)this.sleepTick(e,n);return this.sleeps++,this.rests=0,this.awake=0,this.belief=null,this.hist=[],this.mode="awake",this.wake(e,t)}wake(e,t){const n=this.trace.slice(-80);if(!n.length||!this.mu.length)return null;const i=n.map(c=>c.k),s=[];let a=i[0];for(const c of n){const l=this.imagined(a),h=e.map((f,g)=>.7*f+.3*l[g]),u=this.loglik(h,c.y);let d=0;for(let f=1;f<u.length;f++)u[f]>u[d]&&(d=f);s.push(d),a=d}const o={age:this.age,ticks:t,dreamt:ba(i),report:ba(s)};return this.reports.unshift(o),this.reports=this.reports.slice(0,6),o}snapshot(){const e={};return Fi.forEach((t,n)=>e[t]=this.actCounts[n]),{mode:this.mode,age:this.age,hidden:this.h.slice(),distress:this.distress(),felt:this.felt,patterns:this.mu.length,reading:this.reading,lastAct:Fi[this.lastAct],lastReward:this.lastR,rests:this.rests,sleeps:this.sleeps,actCounts:e,lastReport:this.reports[0]??null,novelty:this.lastNov}}}function Al(){return[{ruleId:"guard_valid_action",name:"Valid Action",description:"Action must be from the offered set",validate:(r,e)=>({allowed:!0})},{ruleId:"guard_not_stale",name:"Not Stale",description:"Action must reference current passage",validate:(r,e)=>(r.actionType==="continue"||r.actionType==="structural_neighbor")&&!e.currentPassageId?{allowed:!1,reason:"No current passage for relative action"}:{allowed:!0}},{ruleId:"guard_session_limit",name:"Session Action Limit",description:"Prevent infinite loops",validate:(r,e)=>e.actionCount>1e3?{allowed:!1,reason:"Session action limit exceeded"}:{allowed:!0}},{ruleId:"guard_pressure_threshold",name:"Pressure Threshold",description:"Require minimum pressure for exploratory actions",validate:(r,e)=>(r.actionType==="explore"||r.actionType==="reference_link")&&r.pressure<.1?{allowed:!1,reason:"Insufficient pressure for exploratory action"}:{allowed:!0}}]}class Cl{constructor(e){T(this,"textWorld");T(this,"guards",[]);T(this,"requestLog",[]);T(this,"responseLog",[]);T(this,"maxLogSize",1e4);this.textWorld=e,this.guards=Al()}addGuard(e){this.guards.push(e)}removeGuard(e){this.guards=this.guards.filter(t=>t.ruleId!==e)}execute(e,t){const n={requestId:`req_${Ye().slice(0,8)}`,timestamp:Date.now(),choiceId:e.choiceId,actionId:e.selectedActionId,actionType:e.selectedOption.type,targetPassageId:e.selectedOption.targetPassageId,readerStateHash:this.hashState(e.stateVector),pressure:e.pressure,uncertainty:e.uncertainty};for(const s of this.guards){const a=s.validate(n,t);if(!a.allowed){const o={requestId:n.requestId,status:"refused",selectedActionId:n.actionId,resolvedAnchorId:null,source:null,confidence:0,provenance:{refusedBy:s.ruleId,reason:a.reason}};return this.logRequest(n),this.logResponse(o),o}}const i=this.executeAction(n,t);return this.logRequest(n),this.logResponse(i),i}executeAction(e,t){const{actionType:n,targetPassageId:i}=e;try{let s=null,a="resolved",o=1;switch(n){case"continue":s=this.resolveContinue(t.currentPassageId);break;case"structural_neighbor":s=i&&this.textWorld.getPassage(i)||null;break;case"reference_link":s=i&&this.textWorld.getPassage(i)||null;break;case"return":s=i&&this.textWorld.getPassage(i)||null;break;case"explore":s=i&&this.textWorld.getPassage(i)||null;break;case"stop":return this.createResponse(e,"resolved",null,null,1,{action:"stop"});case"wait":return this.createResponse(e,"resolved",null,null,1,{action:"wait"});default:return this.createResponse(e,"error",null,null,0,{error:"Unknown action type"})}s?s.passageId!==i&&i&&(a="ambiguous",o=.5):(a="empty",o=0);const c=s?{documentId:s.documentId,version:s.versionId,span:s.span,text:s.text}:null;return this.createResponse(e,a,(s==null?void 0:s.passageId)||null,c,o,{actionType:n,targetPassageId:i})}catch(s){return this.createResponse(e,"error",null,null,0,{error:s instanceof Error?s.message:"Unknown error"})}}resolveContinue(e){const t=this.textWorld.getPassage(e);if(!t)return null;const n=this.textWorld.getPassagesByDocument(t.documentId,t.versionId).filter(s=>s.level==="paragraph").sort((s,a)=>s.span[0]-a.span[0]),i=n.findIndex(s=>s.passageId===e);return i>=0&&i<n.length-1?n[i+1]:null}createResponse(e,t,n,i,s,a){return{requestId:e.requestId,status:t,selectedActionId:e.actionId,resolvedAnchorId:n,source:i,confidence:s,provenance:a}}hashState(e){let t=0;for(const n of e)t=(t<<5)-t+Math.round(n*1e3)|0;return t.toString(16)}logRequest(e){this.requestLog.push(e),this.requestLog.length>this.maxLogSize&&this.requestLog.shift()}logResponse(e){this.responseLog.push(e),this.responseLog.length>this.maxLogSize&&this.responseLog.shift()}getRequestLog(e=100){return this.requestLog.slice(-e)}getResponseLog(e=100){return this.responseLog.slice(-e)}getGuardRules(){return[...this.guards]}}class Rl{constructor(e){T(this,"textWorld");T(this,"resolutionLog",[]);T(this,"maxLogSize",5e3);this.textWorld=e}resolve(e){const t=[],n=(s,a,o)=>{t.push({step:t.length+1,description:s,input:a,output:o,timestamp:Date.now()})};n("Resolution started",{actionType:e.actionType,targetAnchorId:e.targetAnchorId},{});let i;try{switch(e.actionType){case"continue":i=this.resolveContinue(e,n);break;case"structural_neighbor":case"reference_link":case"return":case"explore":i=this.resolveDirectAnchor(e,n);break;case"stop":case"wait":i=this.createResult(e,"resolved",null,null,1,{action:e.actionType},t);break;default:i=this.createResult(e,"error",null,null,0,{error:"Unknown action type"},t)}}catch(s){i=this.createResult(e,"error",null,null,0,{error:s instanceof Error?s.message:"Resolution error"},t)}return this.resolutionLog.push(i),this.resolutionLog.length>this.maxLogSize&&this.resolutionLog.shift(),i}resolveContinue(e,t){const n=e.readerContext.currentPassageId;if(!n)return this.createResult(e,"stale",null,null,0,{reason:"No current passage"},[]);const i=this.textWorld.getPassage(n);if(!i)return this.createResult(e,"stale",null,null,0,{reason:"Current passage not found"},[]);t("Find next structural passage",{currentPassageId:n,level:i.level},{});const s=this.textWorld.getPassagesByDocument(i.documentId,i.versionId).filter(o=>o.level==="paragraph").sort((o,c)=>o.span[0]-c.span[0]),a=s.findIndex(o=>o.passageId===n);if(t("Locate current index",{currentIndex:a,totalPassages:s.length},{currentIndex:a}),a>=0&&a<s.length-1){const o=s[a+1];return t("Resolve next passage",{nextPassageId:o.passageId},{resolved:!0}),this.createResult(e,"resolved",o.passageId,this.toSource(o),1,{},[])}return t("No next passage",{},{atEnd:!0}),this.createResult(e,"empty",null,null,0,{reason:"End of document"},[])}resolveDirectAnchor(e,t){const n=e.targetAnchorId;if(!n)return this.createResult(e,"ambiguous",null,null,0,{reason:"No target anchor provided"},[]);t("Direct anchor lookup",{targetAnchorId:n},{});const i=this.textWorld.getPassage(n);if(!i)return t("Anchor not found",{targetAnchorId:n},{found:!1}),this.createResult(e,"empty",null,null,0,{reason:"Target passage not found"},[]);t("Anchor found",{passageId:i.passageId},{found:!0});const s=this.textWorld.getCurrentVersion(i.documentId);return s&&i.versionId!==s.versionId?(t("Version mismatch",{passageVersion:i.versionId,currentVersion:s.versionId},{stale:!0}),this.createResult(e,"stale",i.passageId,this.toSource(i),.5,{reason:"Passage version outdated"},[])):this.createResult(e,"resolved",i.passageId,this.toSource(i),1,{},[])}toSource(e){return{documentId:e.documentId,version:e.versionId,span:e.span,text:e.text,passage:e}}createResult(e,t,n,i,s,a,o){return{requestId:e.requestId,status:t,selectedActionId:e.actionId,resolvedAnchorId:n,source:i,confidence:s,provenance:{...a,resolvedAt:Date.now()},resolutionPath:o}}resolveBatch(e){return e.map(t=>this.resolve(t))}getResolutionLog(e=100){return this.resolutionLog.slice(-e)}replayResolution(e){return this.resolutionLog.find(t=>t.requestId===e)||null}verifyDeterministic(e,t){const n=this.resolve(e);return n.status===t.status&&n.resolvedAnchorId===t.resolvedAnchorId&&n.confidence===t.confidence}}class Pl{constructor(e){T(this,"textWorld");T(this,"retrievalLog",[]);T(this,"maxLogSize",5e3);this.textWorld=e}fetch(e,t){const i={retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,passageId:e,timestamp:Date.now(),context:t||{requestId:"",actionType:"",readerState:{}}};let s;try{const a=this.textWorld.getPassage(e);if(!a)s=this.createResult(i,"not_found",null,"Passage not found");else{const o=this.textWorld.getDocument(a.documentId);if(!o)s=this.createResult(i,"not_found",null,"Document not found");else{const c=o.versions.get(o.currentVersionId);c&&a.versionId!==c.versionId?s=this.createResult(i,"version_mismatch",this.toSourcePassage(a),"Passage version differs from current document version"):s=this.createResult(i,"success",this.toSourcePassage(a))}}}catch(a){s=this.createResult(i,"error",null,a instanceof Error?a.message:"Retrieval error")}return this.retrievalLog.push(s),this.retrievalLog.length>this.maxLogSize&&this.retrievalLog.shift(),s.passage}fetchWithProvenance(e,t){const i={retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,passageId:e,timestamp:Date.now(),context:t||{requestId:"",actionType:"",readerState:{}}};let s;try{const a=this.textWorld.getPassage(e);if(!a)s=this.createResult(i,"not_found",null,"Passage not found");else{const o=this.textWorld.getDocument(a.documentId);if(!o)s=this.createResult(i,"not_found",null,"Document not found");else{const c=o.versions.get(o.currentVersionId);c&&a.versionId!==c.versionId?s=this.createResult(i,"version_mismatch",this.toSourcePassage(a),"Passage version differs from current document version"):s=this.createResult(i,"success",this.toSourcePassage(a))}}}catch(a){s=this.createResult(i,"error",null,a instanceof Error?a.message:"Retrieval error")}return this.retrievalLog.push(s),this.retrievalLog.length>this.maxLogSize&&this.retrievalLog.shift(),s}fetchBatch(e){return e.map(t=>this.fetch(t)).filter(t=>t!==null)}toSourcePassage(e){const t=this.textWorld.getDocument(e.documentId);return{passageId:e.passageId,documentId:e.documentId,documentTitle:(t==null?void 0:t.title)||"Unknown",versionId:e.versionId,span:e.span,text:e.text,level:e.level,metadata:{...e.metadata},retrievedAt:Date.now(),retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`}}createResult(e,t,n,i){return{retrievalId:e.retrievalId,status:t,passage:n,errorMessage:i,provenance:{requestedPassageId:e.passageId,requestedAt:e.timestamp,context:e.context}}}getRetrievalLog(e=100){return this.retrievalLog.slice(-e)}replayRetrieval(e){return this.retrievalLog.find(t=>t.retrievalId===e)||null}}class Ea{constructor(){T(this,"renderLog",[]);T(this,"maxLogSize",5e3);T(this,"llmGenerator",null)}setLLMGenerator(e){this.llmGenerator=e}async render(e){let t;switch(e.mode){case"verbatim":t=this.renderVerbatim(e);break;case"excerpt":t=this.renderExcerpt(e);break;case"summary":t=await this.renderSummary(e);break;case"paraphrase":t=await this.renderParaphrase(e);break;case"translation":t=await this.renderTranslation(e);break;default:t=this.createErrorResult(e,`Unknown render mode: ${e.mode}`)}return t.timestamp=Date.now(),this.renderLog.push(t),this.renderLog.length>this.maxLogSize&&this.renderLog.shift(),t}renderVerbatim(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");let t=e.passage.text;if(e.options.highlightSpan&&e.options.highlightSpan[0]>=0){const[n,i]=e.options.highlightSpan;n<t.length&&i<=t.length&&n<i&&(t=t.slice(0,n)+">>>"+t.slice(n,i)+"<<<"+t.slice(i))}return e.options.maxLength&&t.length>e.options.maxLength&&(t=t.slice(0,e.options.maxLength)+"..."),{requestId:e.requestId,mode:"verbatim",content:t,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,warnings:[]},timestamp:0}}renderExcerpt(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");const t=e.options.maxLength||500;let n=e.passage.text;if(n.length>t){const i=n.slice(0,t),s=Math.max(i.lastIndexOf("."),i.lastIndexOf("!"),i.lastIndexOf("?"));s>t*.5?n=i.slice(0,s+1)+" [...]":n=i+"..."}return{requestId:e.requestId,mode:"excerpt",content:n,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,warnings:["Excerpt may be truncated"]},timestamp:0}}async renderSummary(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.extractiveSummary(e);try{const t=e.options.summaryLength||"medium",n=this.buildSummaryPrompt(e.passage.text,t),i=await this.llmGenerator.generate(n,{maxTokens:t==="short"?50:t==="medium"?150:300});return{requestId:e.requestId,mode:"summary",content:i,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{length:t,prompt:n},warnings:["Generated summary - verify against original"]},timestamp:0}}catch{return this.extractiveSummary(e)}}extractiveSummary(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");const t=e.passage.text.split(new RegExp("(?<=[.!?])\\s+")).filter(s=>s.trim().length>0),n=e.options.summaryLength==="short"?1:e.options.summaryLength==="medium"?3:5,i=t.slice(0,n).join(" ");return{requestId:e.requestId,mode:"summary",content:i,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"extractive",warnings:["Extractive summary (first sentences)"]},timestamp:0}}async renderParaphrase(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.createErrorResult(e,"LLM generator not available for paraphrase");try{const t=`Paraphrase the following text, preserving its exact meaning but using different words:

${e.passage.text}`,n=await this.llmGenerator.generate(t,{maxTokens:200});return{requestId:e.requestId,mode:"paraphrase",content:n,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{prompt:t},warnings:["Generated paraphrase - verify against original"]},timestamp:0}}catch(t){return this.createErrorResult(e,`Paraphrase failed: ${t}`)}}async renderTranslation(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.createErrorResult(e,"LLM generator not available for translation");const t=e.options.language||"English";try{const n=`Translate the following text to ${t}:

${e.passage.text}`,i=await this.llmGenerator.generate(n,{maxTokens:300});return{requestId:e.requestId,mode:"translation",content:i,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{prompt:n,targetLanguage:t},warnings:["Generated translation - verify against original"]},timestamp:0}}catch(n){return this.createErrorResult(e,`Translation failed: ${n}`)}}buildSummaryPrompt(e,t){return`Summarize the following text ${{short:"in 1-2 sentences",medium:"in 3-5 sentences",long:"in a paragraph"}[t]}:

${e}`}createErrorResult(e,t){var n,i,s,a,o,c;return{requestId:e.requestId,mode:e.mode,content:`[ERROR] ${t}`,isGenerated:!0,sourcePassageId:((n=e.passage)==null?void 0:n.passageId)||null,provenance:{originalText:((i=e.passage)==null?void 0:i.text)||"",originalSpan:((s=e.passage)==null?void 0:s.span)||[0,0],documentId:((a=e.passage)==null?void 0:a.documentId)||"",documentTitle:((o=e.passage)==null?void 0:o.documentTitle)||"",versionId:((c=e.passage)==null?void 0:c.versionId)||"",warnings:[t]},timestamp:0}}getRenderLog(e=100){return this.renderLog.slice(-e)}verifySourceFidelity(e){return!e.isGenerated&&e.provenance.originalText?e.provenance.originalText.includes(e.content.replace(">>>","").replace("<<<","").replace(" [...]","").replace("...","")):!0}}let Il=class{constructor(){T(this,"modelName","mock-generator")}async generate(e,t){return await new Promise(n=>setTimeout(n,10)),`[MOCK GENERATED] ${e.slice(0,50)}...`}};class Ll{constructor(e,t={}){T(this,"llm",null);T(this,"stateManager");T(this,"config");T(this,"offerLog",[]);T(this,"evaluationLog",[]);T(this,"maxLogSize",1e3);this.stateManager=e,this.config={maxBursts:4,maxWordsPerBurst:8,temperature:.7,includeSilence:!0,evaluationDimensions:8,...t}}setLLM(e){this.llm=e}async offer(e,t=8){if(!this.llm)return this.createEmptyOffer(e);const n=`offer_${Ye().slice(0,8)}`,i=Math.min(t,this.config.maxWordsPerBurst),s=i*2,a=this.buildPrompt(e,i);try{const o=this.llm,l=(await o.generate(a,{maxTokens:s,temperature:this.config.temperature,n:this.config.maxBursts})).map((d,f)=>({burstId:`burst_${n}_${f}`,text:d.trim(),wordCount:d.trim().split(/\s+/).length,features:this.extractBurstFeatures(d,e),metadata:{promptUsed:a,modelName:o.modelName,temperature:this.config.temperature,generatedAt:Date.now()}})),h={burstId:`burst_${n}_silence`,text:"[silence]",wordCount:0,features:this.extractSilenceFeatures(),metadata:{promptUsed:"silence",modelName:"system",temperature:0,generatedAt:Date.now()}},u={offerId:n,transcript:e,candidates:l,silenceOption:h,timestamp:Date.now()};return this.offerLog.push(u),this.offerLog.length>this.maxLogSize&&this.offerLog.shift(),u}catch{return this.createEmptyOffer(e)}}buildPrompt(e,t){return`${e}

Continue briefly (max ${t} words):`}extractBurstFeatures(e,t){const n=[];n.push(Math.min(1,e.length/100)),n.push(Math.min(1,e.split(/\s+/).length/20));const i=new Set(e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]),s=new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]),a=[...i].filter(h=>s.has(h)).length,o=new Set([...i,...s]).size;n.push(o>0?a/o:0),n.push((e.match(/[.!?]/g)||[]).length/Math.max(1,e.length/100)),n.push((e.match(/[,;:]/g)||[]).length/Math.max(1,e.length/100));const c=e.split(/\s+/).filter(h=>h.length>0),l=c.filter(h=>/^[A-Z]/.test(h)).length;for(n.push(c.length>0?l/c.length:0),n.push(e.includes("?")?1:0),n.push(e.includes("!")?1:0);n.length<this.config.evaluationDimensions;)n.push(0);return n.slice(0,this.config.evaluationDimensions)}extractSilenceFeatures(){return new Array(this.config.evaluationDimensions).fill(0).map((e,t)=>t===0?-1:0)}createEmptyOffer(e){const t=`offer_${Ye().slice(0,8)}_empty`,n={burstId:`burst_${t}_silence`,text:"[silence]",wordCount:0,features:this.extractSilenceFeatures(),metadata:{promptUsed:"silence",modelName:"system",temperature:0,generatedAt:Date.now()}};return{offerId:t,transcript:e,candidates:[],silenceOption:n,timestamp:Date.now()}}evaluateBursts(e,t){const n=this.stateManager.getState(),i=[];for(const c of e.candidates){const l=this.evaluateSingleBurst(c,t,n);i.push(l)}const s=this.evaluateSingleBurst(e.silenceOption,t,n);i.push(s);let a=0,o=-1/0;for(let c=0;c<i.length;c++){const l=i[c].scores.alignment;l>o&&(o=l,a=c)}return i[a].chosen=!0,this.evaluationLog.push(...i),this.evaluationLog.length>this.maxLogSize&&this.evaluationLog.shift(),i}evaluateSingleBurst(e,t,n){const i=e.features,s=Math.min(i.length,t.length);let a=0,o=0,c=0;for(let g=0;g<s;g++)a+=i[g]*t[g],o+=i[g]*i[g],c+=t[g]*t[g];const l=o>0&&c>0?a/(Math.sqrt(o)*Math.sqrt(c)):0,h=i[2]||0,u=1-Math.min(1,e.wordCount/20)*.5,d=this.stateManager.computePredictionError(i),f=Math.min(1,d);return{burstId:e.burstId,wordCount:e.wordCount,scores:{relevance:h,fluency:u,surprise:f,alignment:l},chosen:!1,evaluationTime:Date.now()}}async steerAndOffer(e,t,n,i=8){return console.warn("Activation steering requires LLM internals access - not implemented"),this.offer(e,i)}getOfferLog(e=50){return this.offerLog.slice(-e)}getEvaluationLog(e=100){return this.evaluationLog.slice(-e)}getSpeechStats(){const e=this.offerLog.length;let t=0,n=0,i=0;for(const s of this.evaluationLog)s.chosen&&(s.burstId.includes("silence")?n++:i+=s.wordCount,t++);return{totalOffers:e,totalBursts:t,silenceRate:t>0?n/t:0,avgBurstLength:t>0?i/t:0}}}function Dl(r,e){return new Ll(r,e)}class Nl{constructor(){T(this,"modelName","mock-llm");T(this,"counter",0)}async generate(e,t){const n=t.n||1,i=(e.match(/[\p{L}\p{N}]+/gu)||[]).slice(-3),s=[];for(let a=0;a<n;a++)this.counter++,s.push(`[mock ${this.counter}] ${i.join(" ")||"folytatás"} ${a+1}`);return s}}class na{constructor(e,t,n={}){T(this,"mouth");T(this,"stateManager");T(this,"config");T(this,"conversation");T(this,"turnLog",[]);T(this,"maxLogSize",1e3);this.mouth=e,this.stateManager=t,this.config={maxTurns:100,autoAdvance:!0,silenceTimeout:5e3,evaluationThreshold:.3,...n},this.conversation={transcript:"",turnHistory:[],isActive:!0,lastSpeakerTime:0,consecutiveSilence:0}}async takeTurn(){if(!this.conversation.isActive)return null;if(this.conversation.turnHistory.length>=this.config.maxTurns)return this.conversation.isActive=!1,null;const e=`turn_${Ye().slice(0,8)}`,t=Date.now(),n=await this.mouth.offer(this.conversation.transcript,8),i=this.stateManager.getStateVector(),s=this.mouth.evaluateBursts(n,i),a=s.find(u=>u.chosen),o=a?a.burstId.includes("silence")?n.silenceOption:n.candidates.find(u=>u.burstId===a.burstId)||null:null,c=(o==null?void 0:o.text)==="[silence]"?null:(o==null?void 0:o.text)||null,l=this.generateEfferenceCopy(o,i),h={turnId:e,timestamp:t,transcript:this.conversation.transcript,offer:n,evaluations:s,chosenBurst:o,spokenText:c,efferenceCopy:l,actualFeedback:null,predictionError:null};return c?(this.conversation.transcript+=(this.conversation.transcript?" ":"")+c,this.conversation.consecutiveSilence=0):this.conversation.consecutiveSilence++,this.conversation.lastSpeakerTime=Date.now(),this.conversation.turnHistory.push(h),this.turnLog.push(h),this.turnLog.length>this.maxLogSize&&this.turnLog.shift(),h}processFeedback(e,t){const n=this.turnLog.find(i=>i.turnId===e);if(n){if(n.actualFeedback=t,n.efferenceCopy.length>0&&t.combinedVector.length>0){const i=Math.min(n.efferenceCopy.length,t.combinedVector.length);let s=0;for(let a=0;a<i;a++){const o=t.combinedVector[a]-n.efferenceCopy[a];s+=o*o}n.predictionError=Math.sqrt(s/i)}this.stateManager.perceive(t.combinedVector)}}generateEfferenceCopy(e,t){if(!e||e.text==="[silence]")return t.map(a=>a*.95);const n=e.features,i=Math.min(t.length,n.length),s=[...t];for(let a=0;a<i;a++)s[a]=t[a]*.9+n[a]*.1;return s}startConversation(e=""){this.conversation={transcript:e,turnHistory:[],isActive:!0,lastSpeakerTime:Date.now(),consecutiveSilence:0}}endConversation(){this.conversation.isActive=!1}pauseConversation(){this.conversation.isActive=!1}resumeConversation(){this.conversation.isActive=!0}getConversationStats(){const e=this.turnLog,t=e.filter(a=>a.spokenText!==null).length,n=e.filter(a=>a.spokenText===null).length,i=e.reduce((a,o)=>{var c;return a+(((c=o.spokenText)==null?void 0:c.split(/\s+/).length)||0)},0),s=e.filter(a=>a.predictionError!==null).map(a=>a.predictionError);return{totalTurns:e.length,spokenTurns:t,silentTurns:n,avgWordsPerTurn:e.length>0?i/e.length:0,avgPredictionError:s.length>0?s.reduce((a,o)=>a+o,0)/s.length:0,silenceRate:e.length>0?n/e.length:0}}getRecentTurns(e=10){return this.turnLog.slice(-e)}getTranscript(){return this.conversation.transcript}isActive(){return this.conversation.isActive}toJSON(){return JSON.stringify({config:this.config,conversation:this.conversation,turnLog:this.turnLog.slice(-100)})}static fromJSON(e,t,n){const i=JSON.parse(e),s=new na(t,n,i.config);return s.conversation=i.conversation,s.turnLog=i.turnLog||[],s}}function Ul(r,e,t){return new na(r,e,t)}function Ol(r){return[{ruleId:"permit_read_own_documents",name:"Read Own Documents",description:"Allow reading passages from documents in the world",permission:"read_passage",condition:e=>e.targetPassageId?!!r.getPassage(e.targetPassageId):!1,effect:"allow",priority:10},{ruleId:"permit_structural_navigation",name:"Structural Navigation",description:"Allow moving to structurally adjacent passages",permission:"navigate_structural",condition:e=>e.actionType==="structural_neighbor",effect:"allow",priority:20},{ruleId:"permit_reference_navigation",name:"Reference Navigation",description:"Allow following explicit references and quotes",permission:"navigate_references",condition:e=>e.actionType==="reference_link",effect:"allow",priority:20},{ruleId:"permit_return_navigation",name:"Return Navigation",description:"Allow returning to previously visited passages",permission:"navigate_return",condition:e=>e.actionType==="return"&&e.visitedPassages.has(e.targetPassageId||""),effect:"allow",priority:20},{ruleId:"permit_explore_navigation",name:"Explore Navigation",description:"Allow exploring unvisited neighbors (with pressure check)",permission:"navigate_explore",condition:e=>e.actionType==="explore"&&e.readerPressure>.1,effect:"allow",priority:15},{ruleId:"deny_unknown_passage",name:"Deny Unknown Passage",description:"Deny access to passages not in TextWorld",permission:"read_passage",condition:e=>e.targetPassageId?!r.getPassage(e.targetPassageId):!1,effect:"deny",priority:100},{ruleId:"deny_excessive_actions",name:"Deny Excessive Actions",description:"Prevent runaway action loops",permission:"navigate_structural",condition:e=>e.actionCount>500,effect:"deny",priority:90},{ruleId:"deny_high_uncertainty_explore",name:"Deny High Uncertainty Explore",description:"Prevent exploration when uncertainty is too high",permission:"navigate_explore",condition:e=>e.actionType==="explore"&&e.readerUncertainty>.9,effect:"deny",priority:50}]}class ia{constructor(e=[]){T(this,"rules",[]);T(this,"decisionLog",[]);T(this,"maxLogSize",5e3);this.rules=[...e].sort((t,n)=>n.priority-t.priority)}addRule(e){this.rules.push(e),this.rules.sort((t,n)=>n.priority-t.priority)}removeRule(e){this.rules=this.rules.filter(t=>t.ruleId!==e)}evaluate(e){const t=[],n=[];let i="deny",s="No matching allow rule";for(const o of this.rules)try{if(o.condition(e)){if(t.push(o.ruleId),o.effect==="allow")i="allow",s=`Allowed by rule: ${o.name}`;else if(o.effect==="deny"){i="deny",n.push(o.ruleId),s=`Denied by rule: ${o.name}`;break}}}catch{n.push(`${o.ruleId}:error`),i="deny",s=`Rule evaluation error: ${o.name}`;break}const a={allowed:i==="allow",permission:e.actionType,matchedRules:t,deniedRules:n,reason:s,metadata:{actionType:e.actionType,targetPassageId:e.targetPassageId,evaluatedAt:Date.now()}};return this.decisionLog.push(a),this.decisionLog.length>this.maxLogSize&&this.decisionLog.shift(),a}evaluateBatch(e){return e.map(t=>this.evaluate(t))}getDecisionLog(e=100){return this.decisionLog.slice(-e)}getDecisionsForAction(e){return this.decisionLog.filter(t=>t.metadata.actionType===e)}getDenialRate(){return this.decisionLog.length===0?0:this.decisionLog.filter(e=>!e.allowed).length/this.decisionLog.length}toJSON(){return JSON.stringify({rules:this.rules.map(e=>({...e,condition:e.condition.toString()})),decisionLog:this.decisionLog.slice(-1e3)})}static fromJSON(e){const t=JSON.parse(e),n=new ia;return n.decisionLog=t.decisionLog||[],n}}function Fl(r){return new ia(Ol(r))}class sa{constructor(){T(this,"policies",new Map);T(this,"defaultPolicy");T(this,"decisionLog",[]);T(this,"maxLogSize",1e4);this.defaultPolicy=this.createDefaultPolicy()}createDefaultPolicy(){return{policyId:"default",name:"Default Policy",description:"Allow all read operations, deny write/delete",documentRules:[{ruleId:"default_read_all",documentPattern:"*",permissions:["read"],conditions:[]}],operationRules:[{ruleId:"default_read_ops",operation:"read",targetType:"document",permissions:["allow"],conditions:[]},{ruleId:"default_read_passage",operation:"read",targetType:"passage",permissions:["allow"],conditions:[]},{ruleId:"default_navigate",operation:"navigate",targetType:"passage",permissions:["allow"],conditions:[]},{ruleId:"default_write_deny",operation:"write",targetType:"document",permissions:["deny"],conditions:[]}],defaultAllow:!0}}addPolicy(e){this.policies.set(e.policyId,e)}removePolicy(e){return e==="default"?!1:this.policies.delete(e)}getPolicy(e){return this.policies.get(e)}evaluate(e){const t=[this.defaultPolicy,...Array.from(this.policies.values())].sort((n,i)=>i.documentRules.length-n.documentRules.length);for(const n of t){for(const i of n.documentRules)if(this.matchPattern(e.targetId,i.documentPattern)&&this.checkConditions(e,i.conditions)&&i.permissions.includes("read")&&e.operation==="read")return this.createDecision(e,"allow",n.policyId,[i.ruleId],"Document rule allows read");for(const i of n.operationRules)if(i.operation===e.operation&&i.targetType===e.targetType&&this.checkConditions(e,i.conditions))for(const s of i.permissions){if(s==="allow")return this.createDecision(e,"allow",n.policyId,[i.ruleId],"Operation rule allows");if(s==="deny")return this.createDecision(e,"deny",n.policyId,[i.ruleId],"Operation rule denies");if(s==="require_approval")return this.createDecision(e,"require_approval",n.policyId,[i.ruleId],"Requires approval")}}return this.createDecision(e,this.defaultPolicy.defaultAllow?"allow":"deny","default",[],"Default policy")}matchPattern(e,t){if(t==="*"||t===e)return!0;const n=t.replace(/\*/g,".*").replace(/\?/g,".");return new RegExp(`^${n}$`).test(e)}checkConditions(e,t){for(const n of t){const i=e.context[n.attribute];if(i===void 0)return!1;let s=!1;switch(n.operator){case"equals":s=i===n.value;break;case"not_equals":s=i!==n.value;break;case"contains":s=String(i).includes(String(n.value));break;case"matches":s=new RegExp(String(n.value)).test(String(i));break;case"gt":s=Number(i)>Number(n.value);break;case"lt":s=Number(i)<Number(n.value);break}if(!s)return!1}return!0}createDecision(e,t,n,i,s){const a=t==="allow",o={requestId:e.requestId,allowed:a,decision:t,matchedPolicy:n,matchedRules:i,reason:s,expiresAt:null};return this.decisionLog.push(o),this.decisionLog.length>this.maxLogSize&&this.decisionLog.shift(),o}evaluateBatch(e){return e.map(t=>this.evaluate(t))}getDecisionLog(e=100){return this.decisionLog.slice(-e)}getDenialRate(){return this.decisionLog.length===0?0:this.decisionLog.filter(e=>!e.allowed).length/this.decisionLog.length}toJSON(){return JSON.stringify({policies:Array.from(this.policies.entries()),defaultPolicy:this.defaultPolicy,decisionLog:this.decisionLog.slice(-1e3)})}static fromJSON(e){const t=JSON.parse(e),n=new sa;return n.policies=new Map(t.policies||[]),n.defaultPolicy=t.defaultPolicy||n.defaultPolicy,n.decisionLog=t.decisionLog||[],n}}function zl(){return new sa}class kl{constructor(e,t,n="0.1.0"){T(this,"currentSession",null);T(this,"sessions",new Map);T(this,"configHash");T(this,"seed");T(this,"version");this.configHash=this.hashConfig(e),this.seed=t,this.version=n}hashConfig(e){const t=JSON.stringify(e);let n=0;for(let i=0;i<t.length;i++)n=(n<<5)-n+t.charCodeAt(i)|0;return n.toString(16)}startSession(e,t={}){const n=`session_${Ye().slice(0,8)}`;return this.currentSession={sessionId:n,readerId:e,startTime:Date.now(),endTime:null,events:[],config:t,summary:{totalEvents:0,perceptionCount:0,actionCount:0,discriminationTrials:0,speechTurns:0,errors:0,avgUncertainty:0,finalStateVector:[]}},this.sessions.set(n,this.currentSession),this.recordEvent({type:"session_start",publicData:{sessionId:n,readerId:e},privateData:{config:t}}),n}endSession(){if(!this.currentSession)return null;this.recordEvent({type:"session_end",publicData:{sessionId:this.currentSession.sessionId},privateData:{}}),this.currentSession.endTime=Date.now(),this.updateSummary();const e=this.currentSession;return this.currentSession=null,e}getCurrentSession(){return this.currentSession}getSession(e){return this.sessions.get(e)}getAllSessions(){return Array.from(this.sessions.values())}recordEvent(e){if(!this.currentSession)return;const t={eventId:`evt_${Ye().slice(0,8)}`,timestamp:Date.now(),sessionId:this.currentSession.sessionId,readerId:this.currentSession.readerId,metadata:{seed:this.seed,version:this.version,configHash:this.configHash,piiFiltered:!0},...e};this.currentSession.events.push(t)}recordPerception(e,t,n,i={}){this.recordEvent({type:"perception",publicData:{passageId:e,vectorDim:t.length,uncertainty:n},privateData:{fullVector:t,...i}}),this.currentSession&&this.currentSession.summary.perceptionCount++}recordActionChoice(e,t,n,i,s,a={}){this.recordEvent({type:"action_choice",publicData:{choiceId:e,options:t,selectedIndex:n,entropy:s},privateData:{scores:i,...a}}),this.currentSession&&this.currentSession.summary.actionCount++}recordActionExecution(e,t,n,i={}){this.recordEvent({type:"action_execution",publicData:{requestId:e,status:t,resolvedPassageId:n},privateData:i})}recordOutcome(e,t,n,i={}){this.recordEvent({type:"outcome",publicData:{choiceId:e,technicalSuccess:t,readerSatisfaction:n},privateData:i})}recordLearningUpdate(e,t,n,i={}){this.recordEvent({type:"learning_update",publicData:{patternId:e,patternStrength:t,predictionError:n},privateData:i})}recordDiscriminationTrial(e,t,n,i,s,a={}){this.recordEvent({type:"discrimination_trial",publicData:{trialId:e,type:t,isCorrect:n,confidence:i,entropy:s},privateData:a}),this.currentSession&&this.currentSession.summary.discriminationTrials++}recordSpeechOffer(e,t,n={}){this.recordEvent({type:"speech_offer",publicData:{offerId:e,numCandidates:t},privateData:n})}recordSpeechEvaluation(e,t,n,i,s={}){this.recordEvent({type:"speech_evaluation",publicData:{offerId:e,chosenBurstId:t,isSilence:n,alignment:i},privateData:s})}recordSpeechUtterance(e,t,n,i,s={}){this.recordEvent({type:"speech_utterance",publicData:{turnId:e,textLength:t.length,isSilence:n,predictionError:i},privateData:{fullText:t,...s}}),this.currentSession&&this.currentSession.summary.speechTurns++}recordError(e,t={}){this.recordEvent({type:"error",publicData:{message:e.message,stack:e.stack},privateData:{context:t}}),this.currentSession&&this.currentSession.summary.errors++}recordCustom(e,t,n={}){this.recordEvent({type:"custom",publicData:{...t,customType:e},privateData:n})}updateSummary(){if(!this.currentSession)return;const e=this.currentSession.summary;e.totalEvents=this.currentSession.events.length;const t=this.currentSession.events.filter(n=>n.type==="perception");t.length>0&&(e.avgUncertainty=t.reduce((n,i)=>n+i.publicData.uncertainty,0)/t.length)}exportSession(e,t=!1){const n=this.sessions.get(e);if(!n)return null;const i={...n,events:n.events.map(s=>({...s,privateData:t?s.privateData:{}}))};return JSON.stringify(i,null,2)}exportAllSessions(e=!1){const t={version:this.version,seed:this.seed,configHash:this.configHash,sessions:Array.from(this.sessions.values()).map(n=>({...n,events:n.events.map(i=>({...i,privateData:e?i.privateData:{}}))}))};return JSON.stringify(t,null,2)}getReplayEvents(e,t){const n=this.sessions.get(e);return n?t?n.events.filter(i=>t.includes(i.type)):n.events:[]}verifyReplay(e,t){const n=this.sessions.get(e);return n?n.events.length===t:!1}}function Bl(r,e){return new kl(r,e)}class Vl{constructor(e){T(this,"traceRecorder");this.traceRecorder=e}computePerceptionStability(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("perception_stability");const n=t.events.filter(c=>c.type==="perception");if(n.length<2)return this.emptyMetric("perception_stability",n.length);const i=new Map;for(const c of n){const l=c.publicData.passageId,h=c.privateData.fullVector;l&&h&&(i.has(l)||i.set(l,[]),i.get(l).push(h))}let s=0,a=0;for(const[c,l]of i)if(l.length>=2)for(let h=0;h<l.length-1;h++)for(let u=h+1;u<l.length;u++)s+=this.cosineSimilarity(l[h],l[u]),a++;const o=a>0?s/a:0;return{metricId:`metric_${Date.now()}`,name:"perception_stability",value:o,sampleSize:a,timestamp:Date.now(),metadata:{repeatedPassages:i.size}}}computePerceptionSensitivity(e,t){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyMetric("perception_sensitivity");const i=new Map;for(const c of n.events.filter(l=>l.type==="perception")){const l=c.publicData.passageId,h=c.privateData.fullVector;l&&h&&i.set(l,h)}let s=0,a=0;for(const{base:c,perturbed:l}of t){const h=i.get(c),u=i.get(l);h&&u&&(a++,this.cosineSimilarity(h,u)<.9&&s++)}const o=a>0?s/a:0;return{metricId:`metric_${Date.now()}`,name:"perception_sensitivity",value:o,sampleSize:a,timestamp:Date.now(),metadata:{detectedChanges:s,totalPairs:a}}}computeDiscriminationAccuracy(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("discrimination_accuracy");const n=t.events.filter(a=>a.type==="discrimination_trial");if(n.length===0)return this.emptyMetric("discrimination_accuracy");const i=n.filter(a=>a.publicData.isCorrect===!0).length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"discrimination_accuracy",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{correct:i,total:n.length}}}computeDiscriminationAUC(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("discrimination_auc");const n=t.events.filter(c=>c.type==="discrimination_trial");if(n.length===0)return this.emptyMetric("discrimination_auc");const i=n.filter(c=>c.publicData.isCorrect===!0).map(c=>c.publicData.confidence),s=n.filter(c=>c.publicData.isCorrect===!1).map(c=>c.publicData.confidence);if(i.length===0||s.length===0)return this.emptyMetric("discrimination_auc",n.length);let a=0;for(const c of i)for(const l of s)c>l?a++:c===l&&(a+=.5);const o=a/(i.length*s.length);return{metricId:`metric_${Date.now()}`,name:"discrimination_auc",value:o,sampleSize:n.length,timestamp:Date.now(),metadata:{correctCount:i.length,incorrectCount:s.length}}}computeNavigationSuccessRate(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("navigation_success_rate");const n=t.events.filter(a=>a.type==="action_execution");if(n.length===0)return this.emptyMetric("navigation_success_rate");const i=n.filter(a=>a.publicData.status==="resolved").length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"navigation_success_rate",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{resolved:i,total:n.length}}}computeReturnUtility(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("return_utility");const n=t.events.filter(a=>a.type==="action_choice"&&a.privateData.actionType==="return");if(n.length===0)return this.emptyMetric("return_utility");let i=0;for(const a of n){const o=a.publicData.choiceId,c=t.events.find(l=>l.type==="outcome"&&l.publicData.choiceId===o);c&&c.publicData.technicalSuccess&&Number(c.publicData.readerSatisfaction)>0&&i++}const s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"return_utility",value:s,sampleSize:n.length,timestamp:Date.now(),metadata:{usefulReturns:i,totalReturns:n.length}}}computePredictionErrorReduction(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("prediction_error_reduction");const n=t.events.filter(h=>h.type==="learning_update");if(n.length<10)return this.emptyMetric("prediction_error_reduction",n.length);const i=n.map(h=>h.publicData.predictionError),s=i.slice(0,Math.floor(i.length/2)),a=i.slice(Math.floor(i.length/2)),o=s.reduce((h,u)=>h+u,0)/s.length,c=a.reduce((h,u)=>h+u,0)/a.length,l=o>0?(o-c)/o:0;return{metricId:`metric_${Date.now()}`,name:"prediction_error_reduction",value:l,sampleSize:i.length,timestamp:Date.now(),metadata:{firstHalfAvg:o,secondHalfAvg:c}}}computeSpeechQuality(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("speech_quality");const n=t.events.filter(o=>o.type==="speech_utterance"&&!o.publicData.isSilence);if(n.length===0)return this.emptyMetric("speech_quality");const i=n.map(o=>o.publicData.predictionError).filter(o=>o!==null),s=i.length>0?i.reduce((o,c)=>o+c,0)/i.length:0,a=Math.max(0,1-s);return{metricId:`metric_${Date.now()}`,name:"speech_quality",value:a,sampleSize:n.length,timestamp:Date.now(),metadata:{avgPredictionError:s,utteranceCount:n.length}}}computeSilenceRate(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("silence_rate");const n=t.events.filter(a=>a.type==="speech_utterance");if(n.length===0)return this.emptyMetric("silence_rate");const i=n.filter(a=>a.publicData.isSilence).length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"silence_rate",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{silenceCount:i,totalUtterances:n.length}}}computeLabelLeakage(e,t){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyMetric("label_leakage");const i=n.events.filter(s=>s.type==="discrimination_trial");return i.length<20?this.emptyMetric("label_leakage",i.length):{metricId:`metric_${Date.now()}`,name:"label_leakage",value:0,sampleSize:i.length,timestamp:Date.now(),metadata:{note:"Requires controlled permutation test"}}}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let a=0;a<e.length;a++)n+=e[a]*t[a],i+=e[a]*e[a],s+=t[a]*t[a];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}binomialCI(e,t){if(t===0)return[0,0];const n=e/t,i=1.96,s=Math.sqrt(n*(1-n)/t);return[Math.max(0,n-i*s),Math.min(1,n+i*s)]}emptyMetric(e,t=0){return{metricId:`metric_${Date.now()}`,name:e,value:0,sampleSize:t,timestamp:Date.now(),metadata:{note:"Insufficient data"}}}computeAllMetrics(e){return[this.computePerceptionStability(e),this.computeDiscriminationAccuracy(e),this.computeDiscriminationAUC(e),this.computeNavigationSuccessRate(e),this.computeReturnUtility(e),this.computePredictionErrorReduction(e),this.computeSpeechQuality(e),this.computeSilenceRate(e)]}computeExperimentMetrics(e,t){const n=[];for(const s of t){const a=this.computeAllMetrics(s);n.push(...a)}const i=this.aggregateMetrics(n);return{experimentId:e,sessionIds:t,metrics:i,computedAt:Date.now(),config:{}}}aggregateMetrics(e){const t=new Map;for(const i of e)t.has(i.name)||t.set(i.name,[]),t.get(i.name).push(i);const n=[];for(const[i,s]of t){const a=s.map(l=>l.value),o=a.reduce((l,h)=>l+h,0)/a.length,c=s.reduce((l,h)=>l+h.sampleSize,0);n.push({metricId:`metric_agg_${Date.now()}`,name:i,value:o,sampleSize:c,timestamp:Date.now(),metadata:{sessions:s.length,min:Math.min(...a),max:Math.max(...a),std:Math.sqrt(a.reduce((l,h)=>l+(h-o)**2,0)/a.length)}})}return n}}function Hl(r){return new Vl(r)}class Gl{constructor(e,t){T(this,"traceRecorder");T(this,"collector");this.traceRecorder=e,this.collector=t}async runLabelPermutationTest(e,t={numPermutations:1e3,alpha:.05,testStatistic:"accuracy"}){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyResult("label_permutation_test",e,"Session not found");const i=n.events.filter(u=>u.type==="discrimination_trial");if(i.length<10)return this.emptyResult("label_permutation_test",e,"Insufficient trials");const s=i.map(u=>u.privateData.correctIndex),a=i.map(u=>u.publicData.readerChoice),o=this.computeStatistic(s,a,t.testStatistic);let c=0;for(let u=0;u<t.numPermutations;u++){const d=this.shuffle([...s]);this.computeStatistic(d,a,t.testStatistic)>=o&&c++}const l=(c+1)/(t.numPermutations+1),h=l<t.alpha;return{testId:`leak_${Ye().slice(0,8)}`,name:"label_permutation_test",sessionId:e,nullHypothesis:"Reader performance is independent of observer labels",alternativeHypothesis:"Reader performance depends on observer labels",statistic:o,pValue:l,significant:h,alpha:t.alpha,sampleSize:i.length,metadata:{originalStatistic:o,extremeCount:c,permutations:t.numPermutations,testStatistic:t.testStatistic},timestamp:Date.now()}}computeStatistic(e,t,n){switch(n){case"accuracy":return e.filter((i,s)=>i===t[s]).length/e.length;case"auc":return this.simpleAUC(e,t);case"correlation":return this.pearsonCorrelation(e.map(i=>i===0?0:1),t.map(i=>i===0?0:1));default:return 0}}simpleAUC(e,t){const n=e.map((a,o)=>({label:a,pred:t[o]})).filter(a=>a.label===1).map(a=>a.pred),i=e.map((a,o)=>({label:a,pred:t[o]})).filter(a=>a.label===0).map(a=>a.pred);if(n.length===0||i.length===0)return .5;let s=0;for(const a of n)for(const o of i)a>o?s++:a===o&&(s+=.5);return s/(n.length*i.length)}pearsonCorrelation(e,t){const n=Math.min(e.length,t.length);if(n<2)return 0;const i=e.reduce((l,h)=>l+h,0)/n,s=t.reduce((l,h)=>l+h,0)/n;let a=0,o=0,c=0;for(let l=0;l<n;l++){const h=e[l]-i,u=t[l]-s;a+=h*u,o+=h*h,c+=u*u}return o===0||c===0?0:a/Math.sqrt(o*c)}async runFieldScrambleTest(e,t={fieldsToScramble:["hm","label","category"],numTrials:100,alpha:.05}){return this.traceRecorder.getSession(e)?{testId:`leak_${Ye().slice(0,8)}`,name:"field_scramble_test",sessionId:e,nullHypothesis:"Reader performance is unaffected by scrambling observer fields",alternativeHypothesis:"Reader performance degrades when observer fields are scrambled",statistic:0,pValue:1,significant:!1,alpha:t.alpha,sampleSize:0,metadata:{note:"Requires experimental re-run with scrambled data",fieldsToScramble:t.fieldsToScramble,numTrials:t.numTrials},timestamp:Date.now()}:this.emptyResult("field_scramble_test",e,"Session not found")}async verifyAnonymization(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyResult("anonymization_verification",e,"Session not found");const n=t.events.filter(u=>u.type==="perception");if(n.length<20)return this.emptyResult("anonymization_verification",e,"Insufficient perceptions");const i=[],s=[];for(const u of n){const d=u.privateData.fullVector,f=u.privateData.groundTruthLabel;d&&f&&(i.push(d),s.push(f))}if(i.length<20)return this.emptyResult("anonymization_verification",e,"Insufficient labeled data");const a=this.computeMutualInformation(i,s),o=Math.max(...a),c=a.reduce((u,d)=>u+d,0)/a.length,l=.01,h=o>l;return{testId:`leak_${Ye().slice(0,8)}`,name:"anonymization_verification",sessionId:e,nullHypothesis:"Anonymous vectors contain no information about ground truth labels",alternativeHypothesis:"Anonymous vectors leak ground truth label information",statistic:o,pValue:h?.01:.5,significant:h,alpha:.05,sampleSize:i.length,metadata:{maxMutualInfo:o,avgMutualInfo:c,dimensionCount:i[0].length,uniqueLabels:new Set(s).size,threshold:l},timestamp:Date.now()}}computeMutualInformation(e,t){const n=e[0].length,i=[...new Set(t)],s=new Map(i.map((o,c)=>[o,c])),a=[];for(let o=0;o<n;o++){const c=e.map(S=>S[o]),l=Math.min(...c),h=Math.max(...c),u=10,d=(h-l)/u||1,f=new Array(u).fill(0).map(()=>new Array(i.length).fill(0)),g=new Array(u).fill(0),_=new Array(i.length).fill(0);for(let S=0;S<e.length;S++){const x=Math.min(u-1,Math.floor((c[S]-l)/d)),w=s.get(t[S]);f[x][w]++,g[x]++,_[w]++}const m=e.length;let p=0;for(let S=0;S<u;S++)for(let x=0;x<i.length;x++){const w=f[S][x]/m;if(w>0){const I=g[S]/m,C=_[x]/m;p+=w*Math.log2(w/(I*C))}}a.push(p)}return a}async runChannelAblationTest(e,t){return this.traceRecorder.getSession(e)?t.map(i=>({testId:`leak_${Ye().slice(0,8)}`,name:"channel_ablation_test",sessionId:e,nullHypothesis:`Removing channel ${i} does not affect discrimination performance`,alternativeHypothesis:`Channel ${i} carries label information`,statistic:0,pValue:1,significant:!1,alpha:.05,sampleSize:0,metadata:{channelName:i,note:"Requires experimental re-run"},timestamp:Date.now()})):[this.emptyResult("channel_ablation",e,"Session not found")]}shuffle(e){for(let t=e.length-1;t>0;t--){const n=Math.floor(Math.random()*(t+1));[e[t],e[n]]=[e[n],e[t]]}return e}emptyResult(e,t,n){return{testId:`leak_${Ye().slice(0,8)}`,name:e,sessionId:t,nullHypothesis:"",alternativeHypothesis:"",statistic:0,pValue:1,significant:!1,alpha:.05,sampleSize:0,metadata:{note:n},timestamp:Date.now()}}async runFullLeakageSuite(e){const t=[];return t.push(await this.runLabelPermutationTest(e)),t.push(await this.verifyAnonymization(e)),t.push(await this.runFieldScrambleTest(e)),t}}function Wl(r,e){return new Gl(r,e)}class Xl{constructor(e,t,n){T(this,"traceRecorder");T(this,"metricsComputer");T(this,"leakageDetector");this.traceRecorder=e,this.metricsComputer=t,this.leakageDetector=n}async generateSessionReport(e){const t=this.traceRecorder.getSession(e);if(!t)throw new Error(`Session not found: ${e}`);const n=(t.endTime||Date.now())-t.startTime,i=this.metricsComputer.computeAllMetrics(e),s=await this.leakageDetector.runFullLeakageSuite(e),a=t.events.slice(0,50).map(o=>`[${new Date(o.timestamp).toISOString()}] ${o.type}: ${JSON.stringify(o.publicData).slice(0,100)}`);return{reportId:`rpt_${Date.now()}`,sessionId:e,readerId:t.readerId,generatedAt:Date.now(),duration:n,summary:{totalEvents:t.events.length,perceptions:t.summary.perceptionCount,actions:t.summary.actionCount,discriminationTrials:t.summary.discriminationTrials,speechTurns:t.summary.speechTurns,errors:t.summary.errors},metrics:i,leakageTests:s,timeline:a}}async generateExperimentReport(e,t,n){const i=this.metricsComputer.computeExperimentMetrics(e,t),s=[];for(const l of t){const h=await this.leakageDetector.runFullLeakageSuite(l);s.push(...h)}const a=this.buildExperimentSections(i,s),o=this.drawConclusions(i,s),c=this.generateRecommendations(i,s);return{reportId:`rpt_${Date.now()}`,experimentId:e,title:n,generatedAt:Date.now(),sessions:t,sections:a,metrics:i.metrics,leakageTests:s,conclusions:o,recommendations:c}}buildExperimentSections(e,t){const n=[];n.push({title:"Experiment Overview",level:1,content:`Experiment ${e.experimentId} across ${e.sessionIds.length} sessions. 
      Computed ${e.metrics.length} aggregated metrics at ${new Date(e.computedAt).toISOString()}.`});const i=this.groupMetricsByCategory(e.metrics);for(const[s,a]of Object.entries(i))n.push({title:s,level:2,content:a.map(o=>`- **${o.name}**: ${o.value.toFixed(4)} (n=${o.sampleSize})${o.confidenceInterval?` [CI: ${o.confidenceInterval[0].toFixed(3)}-${o.confidenceInterval[1].toFixed(3)}]`:""}`).join(`
`)});return n.push({title:"Leakage Detection",level:1,content:t.map(s=>`- **${s.name}**: ${s.significant?"⚠️ SIGNIFICANT LEAKAGE":"✓ No leakage detected"} (p=${s.pValue.toFixed(4)}, stat=${s.statistic.toFixed(4)})`).join(`
`)}),n}groupMetricsByCategory(e){const t={};for(const n of e){const i=n.name.split("_")[0];t[i]||(t[i]=[]),t[i].push(n)}return t}drawConclusions(e,t){const n=[],i=t.filter(c=>c.significant);i.length>0?n.push(`⚠️ CRITICAL: ${i.length} significant leakage(s) detected. Results may be invalid.`):n.push("✓ No significant observer leakage detected.");const s=e.metrics.find(c=>c.name==="discrimination_accuracy");s&&(s.value>.7?n.push(`✓ Strong discrimination accuracy: ${s.value.toFixed(3)}`):s.value>.55?n.push(`~ Moderate discrimination accuracy: ${s.value.toFixed(3)} (above chance)`):n.push(`✗ Weak discrimination accuracy: ${s.value.toFixed(3)} (near chance)`));const a=e.metrics.find(c=>c.name==="navigation_success_rate");a&&n.push(`Navigation success rate: ${a.value.toFixed(3)}`);const o=e.metrics.find(c=>c.name==="prediction_error_reduction");return o&&o.value>.1&&n.push(`✓ Prediction error reduced by ${(o.value*100).toFixed(1)}% over session`),n}generateRecommendations(e,t){const n=[];t.filter(c=>c.significant).length>0&&n.push("URGENT: Fix leakage before drawing conclusions. Check anonymization and channel separation.");const s=e.metrics.find(c=>c.name==="discrimination_accuracy");s&&s.value<.6&&n.push("Discrimination near chance. Consider: more training, better sensors, or different task.");const a=e.metrics.find(c=>c.name==="perception_stability");a&&a.value<.8&&n.push("Low perception stability. Check sensor reproducibility and anonymization consistency.");const o=e.metrics.find(c=>c.name==="navigation_success_rate");return o&&o.value<.8&&n.push("Navigation success rate low. Verify Hand/Resolver logic and TextWorld connectivity."),n.length===0&&n.push("All core metrics healthy. Consider advancing to next experimental phase."),n}formatSessionReport(e){return`# Session Report: ${e.sessionId}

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
`}}function $l(r,e,t){return new Xl(r,e,t)}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ra="165",Hn={ROTATE:0,DOLLY:1,PAN:2},Gn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},jl=0,wa=1,ql=2,cc=1,lc=2,tn=3,rn=0,Et=1,nn=2,vn=0,ui=1,Bi=2,Ta=3,Aa=4,Yl=5,Dn=100,Kl=101,Zl=102,Jl=103,Ql=104,eh=200,th=201,nh=202,ih=203,Vr=204,Hr=205,sh=206,rh=207,ah=208,oh=209,ch=210,lh=211,hh=212,uh=213,dh=214,fh=0,ph=1,mh=2,Is=3,gh=4,_h=5,vh=6,xh=7,hc=0,yh=1,Mh=2,xn=0,Sh=1,bh=2,Eh=3,wh=4,Th=5,Ah=6,Ch=7,uc=300,mi=301,gi=302,Gr=303,Wr=304,Vs=306,Xr=1e3,On=1001,$r=1002,kt=1003,Rh=1004,qi=1005,Gt=1006,er=1007,Fn=1008,yn=1009,Ph=1010,Ih=1011,Ls=1012,dc=1013,_i=1014,_n=1015,Hs=1016,fc=1017,pc=1018,vi=1020,Lh=35902,Dh=1021,Nh=1022,jt=1023,Uh=1024,Oh=1025,di=1026,xi=1027,Fh=1028,mc=1029,zh=1030,gc=1031,_c=1033,tr=33776,nr=33777,ir=33778,sr=33779,Ca=35840,Ra=35841,Pa=35842,Ia=35843,La=36196,Da=37492,Na=37496,Ua=37808,Oa=37809,Fa=37810,za=37811,ka=37812,Ba=37813,Va=37814,Ha=37815,Ga=37816,Wa=37817,Xa=37818,$a=37819,ja=37820,qa=37821,rr=36492,Ya=36494,Ka=36495,kh=36283,Za=36284,Ja=36285,Qa=36286,Bh=3200,Vh=3201,vc=0,Hh=1,gn="",Xt="srgb",Sn="srgb-linear",aa="display-p3",Gs="display-p3-linear",Ds="linear",Je="srgb",Ns="rec709",Us="p3",Wn=7680,eo=519,Gh=512,Wh=513,Xh=514,xc=515,$h=516,jh=517,qh=518,Yh=519,to=35044,no="300 es",sn=2e3,Os=2001;class Vn{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const i=this._listeners[e];if(i!==void 0){const s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let s=0,a=i.length;s<a;s++)i[s].call(this,e);e.target=null}}}const St=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],zi=Math.PI/180,jr=180/Math.PI;function Hi(){const r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(St[r&255]+St[r>>8&255]+St[r>>16&255]+St[r>>24&255]+"-"+St[e&255]+St[e>>8&255]+"-"+St[e>>16&15|64]+St[e>>24&255]+"-"+St[t&63|128]+St[t>>8&255]+"-"+St[t>>16&255]+St[t>>24&255]+St[n&255]+St[n>>8&255]+St[n>>16&255]+St[n>>24&255]).toLowerCase()}function _t(r,e,t){return Math.max(e,Math.min(t,r))}function Kh(r,e){return(r%e+e)%e}function ar(r,e,t){return(1-t)*r+t*e}function wi(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function Ct(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}const Zh={DEG2RAD:zi};class Me{constructor(e=0,t=0){Me.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(_t(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*i+e.x,this.y=s*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ue{constructor(e,t,n,i,s,a,o,c,l){Ue.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,c,l)}set(e,t,n,i,s,a,o,c,l){const h=this.elements;return h[0]=e,h[1]=i,h[2]=o,h[3]=t,h[4]=s,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],_=i[0],m=i[3],p=i[6],S=i[1],x=i[4],w=i[7],I=i[2],C=i[5],A=i[8];return s[0]=a*_+o*S+c*I,s[3]=a*m+o*x+c*C,s[6]=a*p+o*w+c*A,s[1]=l*_+h*S+u*I,s[4]=l*m+h*x+u*C,s[7]=l*p+h*w+u*A,s[2]=d*_+f*S+g*I,s[5]=d*m+f*x+g*C,s[8]=d*p+f*w+g*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8];return t*a*h-t*o*l-n*s*h+n*o*c+i*s*l-i*a*c}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=h*a-o*l,d=o*c-h*s,f=l*s-a*c,g=t*u+n*d+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return e[0]=u*_,e[1]=(i*l-h*n)*_,e[2]=(o*n-i*a)*_,e[3]=d*_,e[4]=(h*t-i*c)*_,e[5]=(i*s-o*t)*_,e[6]=f*_,e[7]=(n*c-l*t)*_,e[8]=(a*t-n*s)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,a,o){const c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-i*l,i*c,-i*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(or.makeScale(e,t)),this}rotate(e){return this.premultiply(or.makeRotation(-e)),this}translate(e,t){return this.premultiply(or.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const or=new Ue;function yc(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function Fs(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function Jh(){const r=Fs("canvas");return r.style.display="block",r}const io={};function Mc(r){r in io||(io[r]=!0,console.warn(r))}function Qh(r,e,t){return new Promise(function(n,i){function s(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}const so=new Ue().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),ro=new Ue().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Yi={[Sn]:{transfer:Ds,primaries:Ns,toReference:r=>r,fromReference:r=>r},[Xt]:{transfer:Je,primaries:Ns,toReference:r=>r.convertSRGBToLinear(),fromReference:r=>r.convertLinearToSRGB()},[Gs]:{transfer:Ds,primaries:Us,toReference:r=>r.applyMatrix3(ro),fromReference:r=>r.applyMatrix3(so)},[aa]:{transfer:Je,primaries:Us,toReference:r=>r.convertSRGBToLinear().applyMatrix3(ro),fromReference:r=>r.applyMatrix3(so).convertLinearToSRGB()}},eu=new Set([Sn,Gs]),qe={enabled:!0,_workingColorSpace:Sn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(r){if(!eu.has(r))throw new Error(`Unsupported working color space, "${r}".`);this._workingColorSpace=r},convert:function(r,e,t){if(this.enabled===!1||e===t||!e||!t)return r;const n=Yi[e].toReference,i=Yi[t].fromReference;return i(n(r))},fromWorkingColorSpace:function(r,e){return this.convert(r,this._workingColorSpace,e)},toWorkingColorSpace:function(r,e){return this.convert(r,e,this._workingColorSpace)},getPrimaries:function(r){return Yi[r].primaries},getTransfer:function(r){return r===gn?Ds:Yi[r].transfer}};function fi(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function cr(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}let Xn;class tu{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Xn===void 0&&(Xn=Fs("canvas")),Xn.width=e.width,Xn.height=e.height;const n=Xn.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Xn}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Fs("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=fi(s[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(fi(t[n]/255)*255):t[n]=fi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let nu=0;class Sc{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:nu++}),this.uuid=Hi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(lr(i[a].image)):s.push(lr(i[a]))}else s=lr(i);n.url=s}return t||(e.images[this.uuid]=n),n}}function lr(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?tu.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let iu=0;class It extends Vn{constructor(e=It.DEFAULT_IMAGE,t=It.DEFAULT_MAPPING,n=On,i=On,s=Gt,a=Fn,o=jt,c=yn,l=It.DEFAULT_ANISOTROPY,h=gn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:iu++}),this.uuid=Hi(),this.name="",this.source=new Sc(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Me(0,0),this.repeat=new Me(1,1),this.center=new Me(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ue,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==uc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Xr:e.x=e.x-Math.floor(e.x);break;case On:e.x=e.x<0?0:1;break;case $r:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Xr:e.y=e.y-Math.floor(e.y);break;case On:e.y=e.y<0?0:1;break;case $r:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}It.DEFAULT_IMAGE=null;It.DEFAULT_MAPPING=uc;It.DEFAULT_ANISOTROPY=1;class et{constructor(e=0,t=0,n=0,i=1){et.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s;const c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],g=c[9],_=c[2],m=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+_)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(l+1)/2,w=(f+1)/2,I=(p+1)/2,C=(h+d)/4,A=(u+_)/4,L=(g+m)/4;return x>w&&x>I?x<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(x),i=C/n,s=A/n):w>I?w<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(w),n=C/i,s=L/i):I<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(I),n=A/s,i=L/s),this.set(n,i,s,t),this}let S=Math.sqrt((m-g)*(m-g)+(u-_)*(u-_)+(d-h)*(d-h));return Math.abs(S)<.001&&(S=1),this.x=(m-g)/S,this.y=(u-_)/S,this.z=(d-h)/S,this.w=Math.acos((l+f+p-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class su extends Vn{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new et(0,0,e,t),this.scissorTest=!1,this.viewport=new et(0,0,e,t);const i={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Gt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const s=new It(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);s.flipY=!1,s.generateMipmaps=n.generateMipmaps,s.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,s=this.textures.length;i<s;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Sc(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class kn extends su{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class bc extends It{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=kt,this.minFilter=kt,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class ru extends It{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=kt,this.minFilter=kt,this.wrapR=On,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Bn{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,a,o){let c=n[i+0],l=n[i+1],h=n[i+2],u=n[i+3];const d=s[a+0],f=s[a+1],g=s[a+2],_=s[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=_;return}if(u!==_||c!==d||l!==f||h!==g){let m=1-o;const p=c*d+l*f+h*g+u*_,S=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const I=Math.sqrt(x),C=Math.atan2(I,p*S);m=Math.sin(m*C)/I,o=Math.sin(o*C)/I}const w=o*S;if(c=c*m+d*w,l=l*m+f*w,h=h*m+g*w,u=u*m+_*w,m===1-o){const I=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=I,l*=I,h*=I,u*=I}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,s,a){const o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],u=s[a],d=s[a+1],f=s[a+2],g=s[a+3];return e[t]=o*g+h*u+c*f-l*d,e[t+1]=c*g+h*d+l*u-o*f,e[t+2]=l*g+h*f+o*d-c*u,e[t+3]=h*g-o*u-c*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,s=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),u=o(s/2),d=c(n/2),f=c(i/2),g=c(s/2);switch(a){case"XYZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"YZX":this._x=d*h*u+l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u-d*f*g;break;case"XZY":this._x=d*h*u-l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],s=t[8],a=t[1],o=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+o+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(s-l)*f,this._z=(a-i)*f}else if(n>o&&n>u){const f=2*Math.sqrt(1+n-o-u);this._w=(h-c)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(s+l)/f}else if(o>u){const f=2*Math.sqrt(1+o-n-u);this._w=(s-l)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(s+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(_t(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,s=e._z,a=e._w,o=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+a*o+i*l-s*c,this._y=i*h+a*c+s*o-n*l,this._z=s*h+a*l+n*c-i*o,this._w=a*h-n*o-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,s=this._z,a=this._w;let o=a*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=s,this;const c=1-o*o;if(c<=Number.EPSILON){const f=1-t;return this._w=f*a+t*this._w,this._x=f*n+t*this._x,this._y=f*i+t*this._y,this._z=f*s+t*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,o),u=Math.sin((1-t)*h)/l,d=Math.sin(t*h)/l;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=i*u+this._y*d,this._z=s*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class P{constructor(e=0,t=0,n=0){P.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ao.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ao.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,s=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*i-o*n),h=2*(o*t-s*i),u=2*(s*n-a*t);return this.x=t+c*l+a*u-o*h,this.y=n+c*h+o*l-s*u,this.z=i+c*u+s*h-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,s=e.z,a=t.x,o=t.y,c=t.z;return this.x=i*c-s*o,this.y=s*a-n*c,this.z=n*o-i*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return hr.copy(this).projectOnVector(e),this.sub(hr)}reflect(e){return this.sub(hr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(_t(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const hr=new P,ao=new Bn;class Gi{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Bt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Bt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Bt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Bt):Bt.fromBufferAttribute(s,a),Bt.applyMatrix4(e.matrixWorld),this.expandByPoint(Bt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ki.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ki.copy(n.boundingBox)),Ki.applyMatrix4(e.matrixWorld),this.union(Ki)}const i=e.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,Bt),Bt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ti),Zi.subVectors(this.max,Ti),$n.subVectors(e.a,Ti),jn.subVectors(e.b,Ti),qn.subVectors(e.c,Ti),cn.subVectors(jn,$n),ln.subVectors(qn,jn),Tn.subVectors($n,qn);let t=[0,-cn.z,cn.y,0,-ln.z,ln.y,0,-Tn.z,Tn.y,cn.z,0,-cn.x,ln.z,0,-ln.x,Tn.z,0,-Tn.x,-cn.y,cn.x,0,-ln.y,ln.x,0,-Tn.y,Tn.x,0];return!ur(t,$n,jn,qn,Zi)||(t=[1,0,0,0,1,0,0,0,1],!ur(t,$n,jn,qn,Zi))?!1:(Ji.crossVectors(cn,ln),t=[Ji.x,Ji.y,Ji.z],ur(t,$n,jn,qn,Zi))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Bt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Bt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Kt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Kt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Kt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Kt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Kt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Kt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Kt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Kt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Kt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Kt=[new P,new P,new P,new P,new P,new P,new P,new P],Bt=new P,Ki=new Gi,$n=new P,jn=new P,qn=new P,cn=new P,ln=new P,Tn=new P,Ti=new P,Zi=new P,Ji=new P,An=new P;function ur(r,e,t,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){An.fromArray(r,s);const o=i.x*Math.abs(An.x)+i.y*Math.abs(An.y)+i.z*Math.abs(An.z),c=e.dot(An),l=t.dot(An),h=n.dot(An);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const au=new Gi,Ai=new P,dr=new P;class Ws{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):au.setFromPoints(e).getCenter(n);let i=0;for(let s=0,a=e.length;s<a;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ai.subVectors(e,this.center);const t=Ai.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(Ai,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(dr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ai.copy(e.center).add(dr)),this.expandByPoint(Ai.copy(e.center).sub(dr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Zt=new P,fr=new P,Qi=new P,hn=new P,pr=new P,es=new P,mr=new P;class Xs{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Zt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Zt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Zt.copy(this.origin).addScaledVector(this.direction,t),Zt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){fr.copy(e).add(t).multiplyScalar(.5),Qi.copy(t).sub(e).normalize(),hn.copy(this.origin).sub(fr);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Qi),o=hn.dot(this.direction),c=-hn.dot(Qi),l=hn.lengthSq(),h=Math.abs(1-a*a);let u,d,f,g;if(h>0)if(u=a*c-o,d=a*o-c,g=s*h,u>=0)if(d>=-g)if(d<=g){const _=1/h;u*=_,d*=_,f=u*(u+a*d+2*o)+d*(a*u+d+2*c)+l}else d=s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d=-s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;else d<=-g?(u=Math.max(0,-(-a*s+o)),d=u>0?-s:Math.min(Math.max(-s,-c),s),f=-u*u+d*(d+2*c)+l):d<=g?(u=0,d=Math.min(Math.max(-s,-c),s),f=d*(d+2*c)+l):(u=Math.max(0,-(a*s+o)),d=u>0?s:Math.min(Math.max(-s,-c),s),f=-u*u+d*(d+2*c)+l);else d=a>0?-s:s,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(fr).addScaledVector(Qi,d),f}intersectSphere(e,t){Zt.subVectors(e.center,this.origin);const n=Zt.dot(this.direction),i=Zt.dot(Zt)-n*n,s=e.radius*e.radius;if(i>s)return null;const a=Math.sqrt(s-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,i=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,i=(e.min.x-d.x)*l),h>=0?(s=(e.min.y-d.y)*h,a=(e.max.y-d.y)*h):(s=(e.max.y-d.y)*h,a=(e.min.y-d.y)*h),n>a||s>i||((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),u>=0?(o=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Zt)!==null}intersectTriangle(e,t,n,i,s){pr.subVectors(t,e),es.subVectors(n,e),mr.crossVectors(pr,es);let a=this.direction.dot(mr),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;hn.subVectors(this.origin,e);const c=o*this.direction.dot(es.crossVectors(hn,es));if(c<0)return null;const l=o*this.direction.dot(pr.cross(hn));if(l<0||c+l>a)return null;const h=-o*hn.dot(mr);return h<0?null:this.at(h/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Qe{constructor(e,t,n,i,s,a,o,c,l,h,u,d,f,g,_,m){Qe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,c,l,h,u,d,f,g,_,m)}set(e,t,n,i,s,a,o,c,l,h,u,d,f,g,_,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=s,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/Yn.setFromMatrixColumn(e,0).length(),s=1/Yn.setFromMatrixColumn(e,1).length(),a=1/Yn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(s),u=Math.sin(s);if(e.order==="XYZ"){const d=a*h,f=a*u,g=o*h,_=o*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+g*l,t[5]=d-_*l,t[9]=-o*c,t[2]=_-d*l,t[6]=g+f*l,t[10]=a*c}else if(e.order==="YXZ"){const d=c*h,f=c*u,g=l*h,_=l*u;t[0]=d+_*o,t[4]=g*o-f,t[8]=a*l,t[1]=a*u,t[5]=a*h,t[9]=-o,t[2]=f*o-g,t[6]=_+d*o,t[10]=a*c}else if(e.order==="ZXY"){const d=c*h,f=c*u,g=l*h,_=l*u;t[0]=d-_*o,t[4]=-a*u,t[8]=g+f*o,t[1]=f+g*o,t[5]=a*h,t[9]=_-d*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){const d=a*h,f=a*u,g=o*h,_=o*u;t[0]=c*h,t[4]=g*l-f,t[8]=d*l+_,t[1]=c*u,t[5]=_*l+d,t[9]=f*l-g,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){const d=a*c,f=a*l,g=o*c,_=o*l;t[0]=c*h,t[4]=_-d*u,t[8]=g*u+f,t[1]=u,t[5]=a*h,t[9]=-o*h,t[2]=-l*h,t[6]=f*u+g,t[10]=d-_*u}else if(e.order==="XZY"){const d=a*c,f=a*l,g=o*c,_=o*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+_,t[5]=a*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=o*h,t[10]=_*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ou,e,cu)}lookAt(e,t,n){const i=this.elements;return Ut.subVectors(e,t),Ut.lengthSq()===0&&(Ut.z=1),Ut.normalize(),un.crossVectors(n,Ut),un.lengthSq()===0&&(Math.abs(n.z)===1?Ut.x+=1e-4:Ut.z+=1e-4,Ut.normalize(),un.crossVectors(n,Ut)),un.normalize(),ts.crossVectors(Ut,un),i[0]=un.x,i[4]=ts.x,i[8]=Ut.x,i[1]=un.y,i[5]=ts.y,i[9]=Ut.y,i[2]=un.z,i[6]=ts.z,i[10]=Ut.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],_=n[6],m=n[10],p=n[14],S=n[3],x=n[7],w=n[11],I=n[15],C=i[0],A=i[4],L=i[8],E=i[12],M=i[1],D=i[5],X=i[9],H=i[13],K=i[2],Y=i[6],j=i[10],$=i[14],W=i[3],le=i[7],ue=i[11],me=i[15];return s[0]=a*C+o*M+c*K+l*W,s[4]=a*A+o*D+c*Y+l*le,s[8]=a*L+o*X+c*j+l*ue,s[12]=a*E+o*H+c*$+l*me,s[1]=h*C+u*M+d*K+f*W,s[5]=h*A+u*D+d*Y+f*le,s[9]=h*L+u*X+d*j+f*ue,s[13]=h*E+u*H+d*$+f*me,s[2]=g*C+_*M+m*K+p*W,s[6]=g*A+_*D+m*Y+p*le,s[10]=g*L+_*X+m*j+p*ue,s[14]=g*E+_*H+m*$+p*me,s[3]=S*C+x*M+w*K+I*W,s[7]=S*A+x*D+w*Y+I*le,s[11]=S*L+x*X+w*j+I*ue,s[15]=S*E+x*H+w*$+I*me,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],a=e[1],o=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],_=e[7],m=e[11],p=e[15];return g*(+s*c*u-i*l*u-s*o*d+n*l*d+i*o*f-n*c*f)+_*(+t*c*f-t*l*d+s*a*d-i*a*f+i*l*h-s*c*h)+m*(+t*l*u-t*o*f-s*a*u+n*a*f+s*o*h-n*l*h)+p*(-i*o*h-t*c*u+t*o*d+i*a*u-n*a*d+n*c*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],_=e[13],m=e[14],p=e[15],S=u*m*l-_*d*l+_*c*f-o*m*f-u*c*p+o*d*p,x=g*d*l-h*m*l-g*c*f+a*m*f+h*c*p-a*d*p,w=h*_*l-g*u*l+g*o*f-a*_*f-h*o*p+a*u*p,I=g*u*c-h*_*c-g*o*d+a*_*d+h*o*m-a*u*m,C=t*S+n*x+i*w+s*I;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/C;return e[0]=S*A,e[1]=(_*d*s-u*m*s-_*i*f+n*m*f+u*i*p-n*d*p)*A,e[2]=(o*m*s-_*c*s+_*i*l-n*m*l-o*i*p+n*c*p)*A,e[3]=(u*c*s-o*d*s-u*i*l+n*d*l+o*i*f-n*c*f)*A,e[4]=x*A,e[5]=(h*m*s-g*d*s+g*i*f-t*m*f-h*i*p+t*d*p)*A,e[6]=(g*c*s-a*m*s-g*i*l+t*m*l+a*i*p-t*c*p)*A,e[7]=(a*d*s-h*c*s+h*i*l-t*d*l-a*i*f+t*c*f)*A,e[8]=w*A,e[9]=(g*u*s-h*_*s-g*n*f+t*_*f+h*n*p-t*u*p)*A,e[10]=(a*_*s-g*o*s+g*n*l-t*_*l-a*n*p+t*o*p)*A,e[11]=(h*o*s-a*u*s-h*n*l+t*u*l+a*n*f-t*o*f)*A,e[12]=I*A,e[13]=(h*_*i-g*u*i+g*n*d-t*_*d-h*n*m+t*u*m)*A,e[14]=(g*o*i-a*_*i-g*n*c+t*_*c+a*n*m-t*o*m)*A,e[15]=(a*u*i-h*o*i+h*n*c-t*u*c-a*n*d+t*o*d)*A,this}scale(e){const t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),s=1-n,a=e.x,o=e.y,c=e.z,l=s*a,h=s*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*a,0,l*c-i*o,h*c+i*a,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,a){return this.set(1,n,s,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,s=t._x,a=t._y,o=t._z,c=t._w,l=s+s,h=a+a,u=o+o,d=s*l,f=s*h,g=s*u,_=a*h,m=a*u,p=o*u,S=c*l,x=c*h,w=c*u,I=n.x,C=n.y,A=n.z;return i[0]=(1-(_+p))*I,i[1]=(f+w)*I,i[2]=(g-x)*I,i[3]=0,i[4]=(f-w)*C,i[5]=(1-(d+p))*C,i[6]=(m+S)*C,i[7]=0,i[8]=(g+x)*A,i[9]=(m-S)*A,i[10]=(1-(d+_))*A,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let s=Yn.set(i[0],i[1],i[2]).length();const a=Yn.set(i[4],i[5],i[6]).length(),o=Yn.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],Vt.copy(this);const l=1/s,h=1/a,u=1/o;return Vt.elements[0]*=l,Vt.elements[1]*=l,Vt.elements[2]*=l,Vt.elements[4]*=h,Vt.elements[5]*=h,Vt.elements[6]*=h,Vt.elements[8]*=u,Vt.elements[9]*=u,Vt.elements[10]*=u,t.setFromRotationMatrix(Vt),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,a,o=sn){const c=this.elements,l=2*s/(t-e),h=2*s/(n-i),u=(t+e)/(t-e),d=(n+i)/(n-i);let f,g;if(o===sn)f=-(a+s)/(a-s),g=-2*a*s/(a-s);else if(o===Os)f=-a/(a-s),g=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,a,o=sn){const c=this.elements,l=1/(t-e),h=1/(n-i),u=1/(a-s),d=(t+e)*l,f=(n+i)*h;let g,_;if(o===sn)g=(a+s)*u,_=-2*u;else if(o===Os)g=s*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-d,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const Yn=new P,Vt=new Qe,ou=new P(0,0,0),cu=new P(1,1,1),un=new P,ts=new P,Ut=new P,oo=new Qe,co=new Bn;class qt{constructor(e=0,t=0,n=0,i=qt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,s=i[0],a=i[4],o=i[8],c=i[1],l=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(_t(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-_t(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(_t(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-_t(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(_t(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-_t(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return oo.makeRotationFromQuaternion(e),this.setFromRotationMatrix(oo,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return co.setFromEuler(this),this.setFromQuaternion(co,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}qt.DEFAULT_ORDER="XYZ";class oa{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let lu=0;const lo=new P,Kn=new Bn,Jt=new Qe,ns=new P,Ci=new P,hu=new P,uu=new Bn,ho=new P(1,0,0),uo=new P(0,1,0),fo=new P(0,0,1),po={type:"added"},du={type:"removed"},Zn={type:"childadded",child:null},gr={type:"childremoved",child:null};class xt extends Vn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lu++}),this.uuid=Hi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=xt.DEFAULT_UP.clone();const e=new P,t=new qt,n=new Bn,i=new P(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Qe},normalMatrix:{value:new Ue}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=xt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new oa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Kn.setFromAxisAngle(e,t),this.quaternion.multiply(Kn),this}rotateOnWorldAxis(e,t){return Kn.setFromAxisAngle(e,t),this.quaternion.premultiply(Kn),this}rotateX(e){return this.rotateOnAxis(ho,e)}rotateY(e){return this.rotateOnAxis(uo,e)}rotateZ(e){return this.rotateOnAxis(fo,e)}translateOnAxis(e,t){return lo.copy(e).applyQuaternion(this.quaternion),this.position.add(lo.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ho,e)}translateY(e){return this.translateOnAxis(uo,e)}translateZ(e){return this.translateOnAxis(fo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Jt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ns.copy(e):ns.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),Ci.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Jt.lookAt(Ci,ns,this.up):Jt.lookAt(ns,Ci,this.up),this.quaternion.setFromRotationMatrix(Jt),i&&(Jt.extractRotation(i.matrixWorld),Kn.setFromRotationMatrix(Jt),this.quaternion.premultiply(Kn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(po),Zn.child=e,this.dispatchEvent(Zn),Zn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(du),gr.child=e,this.dispatchEvent(gr),gr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Jt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Jt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Jt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(po),Zn.child=e,this.dispatchEvent(Zn),Zn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ci,e,hu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ci,uu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++){const s=t[n];(s.matrixWorldAutoUpdate===!0||e===!0)&&s.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const i=this.children;for(let s=0,a=i.length;s<a;s++){const o=i[s];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxGeometryCount=this._maxGeometryCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];s(e.shapes,u)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];i.animations.push(s(e.animations,c))}}if(t){const o=a(e.geometries),c=a(e.materials),l=a(e.textures),h=a(e.images),u=a(e.shapes),d=a(e.skeletons),f=a(e.animations),g=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}xt.DEFAULT_UP=new P(0,1,0);xt.DEFAULT_MATRIX_AUTO_UPDATE=!0;xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Ht=new P,Qt=new P,_r=new P,en=new P,Jn=new P,Qn=new P,mo=new P,vr=new P,xr=new P,yr=new P;class Wt{constructor(e=new P,t=new P,n=new P){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Ht.subVectors(e,t),i.cross(Ht);const s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){Ht.subVectors(i,t),Qt.subVectors(n,t),_r.subVectors(e,t);const a=Ht.dot(Ht),o=Ht.dot(Qt),c=Ht.dot(_r),l=Qt.dot(Qt),h=Qt.dot(_r),u=a*l-o*o;if(u===0)return s.set(0,0,0),null;const d=1/u,f=(l*c-o*h)*d,g=(a*h-o*c)*d;return s.set(1-f-g,g,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,en)===null?!1:en.x>=0&&en.y>=0&&en.x+en.y<=1}static getInterpolation(e,t,n,i,s,a,o,c){return this.getBarycoord(e,t,n,i,en)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,en.x),c.addScaledVector(a,en.y),c.addScaledVector(o,en.z),c)}static isFrontFacing(e,t,n,i){return Ht.subVectors(n,t),Qt.subVectors(e,t),Ht.cross(Qt).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ht.subVectors(this.c,this.b),Qt.subVectors(this.a,this.b),Ht.cross(Qt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Wt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Wt.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return Wt.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return Wt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Wt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,s=this.c;let a,o;Jn.subVectors(i,n),Qn.subVectors(s,n),vr.subVectors(e,n);const c=Jn.dot(vr),l=Qn.dot(vr);if(c<=0&&l<=0)return t.copy(n);xr.subVectors(e,i);const h=Jn.dot(xr),u=Qn.dot(xr);if(h>=0&&u<=h)return t.copy(i);const d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return a=c/(c-h),t.copy(n).addScaledVector(Jn,a);yr.subVectors(e,s);const f=Jn.dot(yr),g=Qn.dot(yr);if(g>=0&&f<=g)return t.copy(s);const _=f*l-c*g;if(_<=0&&l>=0&&g<=0)return o=l/(l-g),t.copy(n).addScaledVector(Qn,o);const m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return mo.subVectors(s,i),o=(u-h)/(u-h+(f-g)),t.copy(i).addScaledVector(mo,o);const p=1/(m+_+d);return a=_*p,o=d*p,t.copy(n).addScaledVector(Jn,a).addScaledVector(Qn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Ec={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},dn={h:0,s:0,l:0},is={h:0,s:0,l:0};function Mr(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}class pe{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Xt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,qe.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=qe.workingColorSpace){return this.r=e,this.g=t,this.b=n,qe.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=qe.workingColorSpace){if(e=Kh(e,1),t=_t(t,0,1),n=_t(n,0,1),t===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=Mr(a,s,e+1/3),this.g=Mr(a,s,e),this.b=Mr(a,s,e-1/3)}return qe.toWorkingColorSpace(this,i),this}setStyle(e,t=Xt){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Xt){const n=Ec[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}copyLinearToSRGB(e){return this.r=cr(e.r),this.g=cr(e.g),this.b=cr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Xt){return qe.fromWorkingColorSpace(bt.copy(this),e),Math.round(_t(bt.r*255,0,255))*65536+Math.round(_t(bt.g*255,0,255))*256+Math.round(_t(bt.b*255,0,255))}getHexString(e=Xt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=qe.workingColorSpace){qe.fromWorkingColorSpace(bt.copy(this),t);const n=bt.r,i=bt.g,s=bt.b,a=Math.max(n,i,s),o=Math.min(n,i,s);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case n:c=(i-s)/u+(i<s?6:0);break;case i:c=(s-n)/u+2;break;case s:c=(n-i)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=qe.workingColorSpace){return qe.fromWorkingColorSpace(bt.copy(this),t),e.r=bt.r,e.g=bt.g,e.b=bt.b,e}getStyle(e=Xt){qe.fromWorkingColorSpace(bt.copy(this),e);const t=bt.r,n=bt.g,i=bt.b;return e!==Xt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(dn),this.setHSL(dn.h+e,dn.s+t,dn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(dn),e.getHSL(is);const n=ar(dn.h,is.h,t),i=ar(dn.s,is.s,t),s=ar(dn.l,is.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const bt=new pe;pe.NAMES=Ec;let fu=0;class Mi extends Vn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:fu++}),this.uuid=Hi(),this.name="",this.type="Material",this.blending=ui,this.side=rn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vr,this.blendDst=Hr,this.blendEquation=Dn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new pe(0,0,0),this.blendAlpha=0,this.depthFunc=Is,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=eo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Wn,this.stencilZFail=Wn,this.stencilZPass=Wn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ui&&(n.blending=this.blending),this.side!==rn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Vr&&(n.blendSrc=this.blendSrc),this.blendDst!==Hr&&(n.blendDst=this.blendDst),this.blendEquation!==Dn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Is&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==eo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Wn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Wn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Wn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){const a=[];for(const o in s){const c=s[o];delete c.metadata,a.push(c)}return a}if(t){const s=i(e.textures),a=i(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class Vi extends Mi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new pe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qt,this.combine=hc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const ht=new P,ss=new Me;class Pt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=to,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=_n,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return Mc("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ss.fromBufferAttribute(this,t),ss.applyMatrix3(e),this.setXY(t,ss.x,ss.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ht.fromBufferAttribute(this,t),ht.applyMatrix3(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ht.fromBufferAttribute(this,t),ht.applyMatrix4(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ht.fromBufferAttribute(this,t),ht.applyNormalMatrix(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ht.fromBufferAttribute(this,t),ht.transformDirection(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=wi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Ct(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=wi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ct(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=wi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ct(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=wi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ct(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=wi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ct(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Ct(t,this.array),n=Ct(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=Ct(t,this.array),n=Ct(n,this.array),i=Ct(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=Ct(t,this.array),n=Ct(n,this.array),i=Ct(i,this.array),s=Ct(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==to&&(e.usage=this.usage),e}}class wc extends Pt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class Tc extends Pt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class at extends Pt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let pu=0;const zt=new Qe,Sr=new xt,ei=new P,Ot=new Gi,Ri=new Gi,mt=new P;class vt extends Vn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pu++}),this.uuid=Hi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(yc(e)?Tc:wc)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new Ue().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return zt.makeRotationFromQuaternion(e),this.applyMatrix4(zt),this}rotateX(e){return zt.makeRotationX(e),this.applyMatrix4(zt),this}rotateY(e){return zt.makeRotationY(e),this.applyMatrix4(zt),this}rotateZ(e){return zt.makeRotationZ(e),this.applyMatrix4(zt),this}translate(e,t,n){return zt.makeTranslation(e,t,n),this.applyMatrix4(zt),this}scale(e,t,n){return zt.makeScale(e,t,n),this.applyMatrix4(zt),this}lookAt(e){return Sr.lookAt(e),Sr.updateMatrix(),this.applyMatrix4(Sr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ei).negate(),this.translate(ei.x,ei.y,ei.z),this}setFromPoints(e){const t=[];for(let n=0,i=e.length;n<i;n++){const s=e[n];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new at(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Gi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const s=t[n];Ot.setFromBufferAttribute(s),this.morphTargetsRelative?(mt.addVectors(this.boundingBox.min,Ot.min),this.boundingBox.expandByPoint(mt),mt.addVectors(this.boundingBox.max,Ot.max),this.boundingBox.expandByPoint(mt)):(this.boundingBox.expandByPoint(Ot.min),this.boundingBox.expandByPoint(Ot.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ws);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){const n=this.boundingSphere.center;if(Ot.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];Ri.setFromBufferAttribute(o),this.morphTargetsRelative?(mt.addVectors(Ot.min,Ri.min),Ot.expandByPoint(mt),mt.addVectors(Ot.max,Ri.max),Ot.expandByPoint(mt)):(Ot.expandByPoint(Ri.min),Ot.expandByPoint(Ri.max))}Ot.getCenter(n);let i=0;for(let s=0,a=e.count;s<a;s++)mt.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(mt));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)mt.fromBufferAttribute(o,l),c&&(ei.fromBufferAttribute(e,l),mt.add(ei)),i=Math.max(i,n.distanceToSquared(mt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Pt(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let L=0;L<n.count;L++)o[L]=new P,c[L]=new P;const l=new P,h=new P,u=new P,d=new Me,f=new Me,g=new Me,_=new P,m=new P;function p(L,E,M){l.fromBufferAttribute(n,L),h.fromBufferAttribute(n,E),u.fromBufferAttribute(n,M),d.fromBufferAttribute(s,L),f.fromBufferAttribute(s,E),g.fromBufferAttribute(s,M),h.sub(l),u.sub(l),f.sub(d),g.sub(d);const D=1/(f.x*g.y-g.x*f.y);isFinite(D)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(D),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(D),o[L].add(_),o[E].add(_),o[M].add(_),c[L].add(m),c[E].add(m),c[M].add(m))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let L=0,E=S.length;L<E;++L){const M=S[L],D=M.start,X=M.count;for(let H=D,K=D+X;H<K;H+=3)p(e.getX(H+0),e.getX(H+1),e.getX(H+2))}const x=new P,w=new P,I=new P,C=new P;function A(L){I.fromBufferAttribute(i,L),C.copy(I);const E=o[L];x.copy(E),x.sub(I.multiplyScalar(I.dot(E))).normalize(),w.crossVectors(C,E);const D=w.dot(c[L])<0?-1:1;a.setXYZW(L,x.x,x.y,x.z,D)}for(let L=0,E=S.length;L<E;++L){const M=S[L],D=M.start,X=M.count;for(let H=D,K=D+X;H<K;H+=3)A(e.getX(H+0)),A(e.getX(H+1)),A(e.getX(H+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Pt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);const i=new P,s=new P,a=new P,o=new P,c=new P,l=new P,h=new P,u=new P;if(e)for(let d=0,f=e.count;d<f;d+=3){const g=e.getX(d+0),_=e.getX(d+1),m=e.getX(d+2);i.fromBufferAttribute(t,g),s.fromBufferAttribute(t,_),a.fromBufferAttribute(t,m),h.subVectors(a,s),u.subVectors(i,s),h.cross(u),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),s.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),h.subVectors(a,s),u.subVectors(i,s),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)mt.fromBufferAttribute(e,t),mt.normalize(),e.setXYZ(t,mt.x,mt.y,mt.z)}toNonIndexed(){function e(o,c){const l=o.array,h=o.itemSize,u=o.normalized,d=new l.constructor(c.length*h);let f=0,g=0;for(let _=0,m=c.length;_<m;_++){o.isInterleavedBufferAttribute?f=c[_]*o.data.stride+o.offset:f=c[_]*h;for(let p=0;p<h;p++)d[g++]=l[f++]}return new Pt(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new vt,n=this.index.array,i=this.attributes;for(const o in i){const c=i[o],l=e(c,n);t.setAttribute(o,l)}const s=this.morphAttributes;for(const o in s){const c=[],l=s[o];for(let h=0,u=l.length;h<u;h++){const d=l[h],f=e(d,n);c.push(f)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const i={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){const f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(i[c]=h,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const i=e.attributes;for(const l in i){const h=i[l];this.setAttribute(l,h.clone(t))}const s=e.morphAttributes;for(const l in s){const h=[],u=s[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,h=a.length;l<h;l++){const u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const go=new Qe,Cn=new Xs,rs=new Ws,_o=new P,ti=new P,ni=new P,ii=new P,br=new P,as=new P,os=new Me,cs=new Me,ls=new Me,vo=new P,xo=new P,yo=new P,hs=new P,us=new P;class ut extends xt{constructor(e=new vt,t=new Vi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){const o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const o=this.morphTargetInfluences;if(s&&o){as.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const h=o[c],u=s[c];h!==0&&(br.fromBufferAttribute(u,e),a?as.addScaledVector(br,h):as.addScaledVector(br.sub(t),h))}t.add(as)}return t}raycast(e,t){const n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),rs.copy(n.boundingSphere),rs.applyMatrix4(s),Cn.copy(e.ray).recast(e.near),!(rs.containsPoint(Cn.origin)===!1&&(Cn.intersectSphere(rs,_o)===null||Cn.origin.distanceToSquared(_o)>(e.far-e.near)**2))&&(go.copy(s).invert(),Cn.copy(e.ray).applyMatrix4(go),!(n.boundingBox!==null&&Cn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Cn)))}_computeIntersections(e,t,n){let i;const s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,d=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=a[m.materialIndex],S=Math.max(m.start,f.start),x=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let w=S,I=x;w<I;w+=3){const C=o.getX(w),A=o.getX(w+1),L=o.getX(w+2);i=ds(this,p,e,n,l,h,u,C,A,L),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const g=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const S=o.getX(m),x=o.getX(m+1),w=o.getX(m+2);i=ds(this,a,e,n,l,h,u,S,x,w),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,_=d.length;g<_;g++){const m=d[g],p=a[m.materialIndex],S=Math.max(m.start,f.start),x=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let w=S,I=x;w<I;w+=3){const C=w,A=w+1,L=w+2;i=ds(this,p,e,n,l,h,u,C,A,L),i&&(i.faceIndex=Math.floor(w/3),i.face.materialIndex=m.materialIndex,t.push(i))}}else{const g=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const S=m,x=m+1,w=m+2;i=ds(this,a,e,n,l,h,u,S,x,w),i&&(i.faceIndex=Math.floor(m/3),t.push(i))}}}}function mu(r,e,t,n,i,s,a,o){let c;if(e.side===Et?c=n.intersectTriangle(a,s,i,!0,o):c=n.intersectTriangle(i,s,a,e.side===rn,o),c===null)return null;us.copy(o),us.applyMatrix4(r.matrixWorld);const l=t.ray.origin.distanceTo(us);return l<t.near||l>t.far?null:{distance:l,point:us.clone(),object:r}}function ds(r,e,t,n,i,s,a,o,c,l){r.getVertexPosition(o,ti),r.getVertexPosition(c,ni),r.getVertexPosition(l,ii);const h=mu(r,e,t,n,ti,ni,ii,hs);if(h){i&&(os.fromBufferAttribute(i,o),cs.fromBufferAttribute(i,c),ls.fromBufferAttribute(i,l),h.uv=Wt.getInterpolation(hs,ti,ni,ii,os,cs,ls,new Me)),s&&(os.fromBufferAttribute(s,o),cs.fromBufferAttribute(s,c),ls.fromBufferAttribute(s,l),h.uv1=Wt.getInterpolation(hs,ti,ni,ii,os,cs,ls,new Me)),a&&(vo.fromBufferAttribute(a,o),xo.fromBufferAttribute(a,c),yo.fromBufferAttribute(a,l),h.normal=Wt.getInterpolation(hs,ti,ni,ii,vo,xo,yo,new P),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:c,c:l,normal:new P,materialIndex:0};Wt.getNormal(ti,ni,ii,u.normal),h.face=u}return h}class Si extends vt{constructor(e=1,t=1,n=1,i=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:a};const o=this;i=Math.floor(i),s=Math.floor(s),a=Math.floor(a);const c=[],l=[],h=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,n,t,e,a,s,0),g("z","y","x",1,-1,n,t,-e,a,s,1),g("x","z","y",1,1,e,n,t,i,a,2),g("x","z","y",1,-1,e,n,-t,i,a,3),g("x","y","z",1,-1,e,t,n,i,s,4),g("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(c),this.setAttribute("position",new at(l,3)),this.setAttribute("normal",new at(h,3)),this.setAttribute("uv",new at(u,2));function g(_,m,p,S,x,w,I,C,A,L,E){const M=w/A,D=I/L,X=w/2,H=I/2,K=C/2,Y=A+1,j=L+1;let $=0,W=0;const le=new P;for(let ue=0;ue<j;ue++){const me=ue*D-H;for(let Be=0;Be<Y;Be++){const We=Be*M-X;le[_]=We*S,le[m]=me*x,le[p]=K,l.push(le.x,le.y,le.z),le[_]=0,le[m]=0,le[p]=C>0?1:-1,h.push(le.x,le.y,le.z),u.push(Be/A),u.push(1-ue/L),$+=1}}for(let ue=0;ue<L;ue++)for(let me=0;me<A;me++){const Be=d+me+Y*ue,We=d+me+Y*(ue+1),q=d+(me+1)+Y*(ue+1),te=d+(me+1)+Y*ue;c.push(Be,We,te),c.push(We,q,te),W+=6}o.addGroup(f,W,E),f+=W,d+=$}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Si(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function yi(r){const e={};for(const t in r){e[t]={};for(const n in r[t]){const i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function Tt(r){const e={};for(let t=0;t<r.length;t++){const n=yi(r[t]);for(const i in n)e[i]=n[i]}return e}function gu(r){const e=[];for(let t=0;t<r.length;t++)e.push(r[t].clone());return e}function Ac(r){const e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:qe.workingColorSpace}const _u={clone:yi,merge:Tt};var vu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,xu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Mn extends Mi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vu,this.fragmentShader=xu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=yi(e.uniforms),this.uniformsGroups=gu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Cc extends xt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=sn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const fn=new P,Mo=new Me,So=new Me;class Rt extends Cc{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=jr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(zi*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return jr*2*Math.atan(Math.tan(zi*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){fn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(fn.x,fn.y).multiplyScalar(-e/fn.z),fn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(fn.x,fn.y).multiplyScalar(-e/fn.z)}getViewSize(e,t){return this.getViewBounds(e,Mo,So),t.subVectors(So,Mo)}setViewOffset(e,t,n,i,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(zi*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;s+=a.offsetX*i/c,t-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const si=-90,ri=1;class yu extends xt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Rt(si,ri,e,t);i.layers=this.layers,this.add(i);const s=new Rt(si,ri,e,t);s.layers=this.layers,this.add(s);const a=new Rt(si,ri,e,t);a.layers=this.layers,this.add(a);const o=new Rt(si,ri,e,t);o.layers=this.layers,this.add(o);const c=new Rt(si,ri,e,t);c.layers=this.layers,this.add(c);const l=new Rt(si,ri,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,s,a,o,c]=t;for(const l of t)this.remove(l);if(e===sn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Os)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,s),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,o),e.setRenderTarget(n,3,i),e.render(t,c),e.setRenderTarget(n,4,i),e.render(t,l),n.texture.generateMipmaps=_,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Rc extends It{constructor(e,t,n,i,s,a,o,c,l,h){e=e!==void 0?e:[],t=t!==void 0?t:mi,super(e,t,n,i,s,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Mu extends kn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Rc(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Gt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Si(5,5,5),s=new Mn({name:"CubemapFromEquirect",uniforms:yi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Et,blending:vn});s.uniforms.tEquirect.value=t;const a=new ut(i,s),o=t.minFilter;return t.minFilter===Fn&&(t.minFilter=Gt),new yu(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(s)}}const Er=new P,Su=new P,bu=new Ue;class mn{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=Er.subVectors(n,t).cross(Su.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(Er),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||bu.getNormalMatrix(e),i=this.coplanarPoint(Er).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Rn=new Ws,fs=new P;class ca{constructor(e=new mn,t=new mn,n=new mn,i=new mn,s=new mn,a=new mn){this.planes=[e,t,n,i,s,a]}set(e,t,n,i,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=sn){const n=this.planes,i=e.elements,s=i[0],a=i[1],o=i[2],c=i[3],l=i[4],h=i[5],u=i[6],d=i[7],f=i[8],g=i[9],_=i[10],m=i[11],p=i[12],S=i[13],x=i[14],w=i[15];if(n[0].setComponents(c-s,d-l,m-f,w-p).normalize(),n[1].setComponents(c+s,d+l,m+f,w+p).normalize(),n[2].setComponents(c+a,d+h,m+g,w+S).normalize(),n[3].setComponents(c-a,d-h,m-g,w-S).normalize(),n[4].setComponents(c-o,d-u,m-_,w-x).normalize(),t===sn)n[5].setComponents(c+o,d+u,m+_,w+x).normalize();else if(t===Os)n[5].setComponents(o,u,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Rn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Rn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Rn)}intersectsSprite(e){return Rn.center.set(0,0,0),Rn.radius=.7071067811865476,Rn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Rn)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(fs.x=i.normal.x>0?e.max.x:e.min.x,fs.y=i.normal.y>0?e.max.y:e.min.y,fs.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(fs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Pc(){let r=null,e=!1,t=null,n=null;function i(s,a){t(s,a),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function Eu(r){const e=new WeakMap;function t(o,c){const l=o.array,h=o.usage,u=l.byteLength,d=r.createBuffer();r.bindBuffer(c,d),r.bufferData(c,l,h),o.onUploadCallback();let f;if(l instanceof Float32Array)f=r.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=r.HALF_FLOAT:f=r.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=r.SHORT;else if(l instanceof Uint32Array)f=r.UNSIGNED_INT;else if(l instanceof Int32Array)f=r.INT;else if(l instanceof Int8Array)f=r.BYTE;else if(l instanceof Uint8Array)f=r.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function n(o,c,l){const h=c.array,u=c._updateRange,d=c.updateRanges;if(r.bindBuffer(l,o),u.count===-1&&d.length===0&&r.bufferSubData(l,0,h),d.length!==0){for(let f=0,g=d.length;f<g;f++){const _=d[f];r.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}u.count!==-1&&(r.bufferSubData(l,u.offset*h.BYTES_PER_ELEMENT,h,u.offset,u.count),u.count=-1),c.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=e.get(o);c&&(r.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isGLBufferAttribute){const h=e.get(o);(!h||h.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:i,remove:s,update:a}}class Wi extends vt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const s=e/2,a=t/2,o=Math.floor(n),c=Math.floor(i),l=o+1,h=c+1,u=e/o,d=t/c,f=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const S=p*d-a;for(let x=0;x<l;x++){const w=x*u-s;g.push(w,-S,0),_.push(0,0,1),m.push(x/o),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let S=0;S<o;S++){const x=S+l*p,w=S+l*(p+1),I=S+1+l*(p+1),C=S+1+l*p;f.push(x,w,C),f.push(w,I,C)}this.setIndex(f),this.setAttribute("position",new at(g,3)),this.setAttribute("normal",new at(_,3)),this.setAttribute("uv",new at(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Wi(e.width,e.height,e.widthSegments,e.heightSegments)}}var wu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Tu=`#ifdef USE_ALPHAHASH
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
#endif`,Au=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Cu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ru=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Pu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Iu=`#ifdef USE_AOMAP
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
#endif`,Lu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Du=`#ifdef USE_BATCHING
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
#endif`,Nu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Uu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ou=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fu=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,zu=`#ifdef USE_IRIDESCENCE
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
#endif`,ku=`#ifdef USE_BUMPMAP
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
#endif`,Bu=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Vu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Gu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Xu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$u=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ju=`#if defined( USE_COLOR_ALPHA )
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
#endif`,qu=`#define PI 3.141592653589793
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
} // validated`,Yu=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Ku=`vec3 transformedNormal = objectNormal;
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
#endif`,Zu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ju=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ed=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,td="gl_FragColor = linearToOutputTexel( gl_FragColor );",nd=`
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
}`,id=`#ifdef USE_ENVMAP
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
#endif`,sd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,rd=`#ifdef USE_ENVMAP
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
#endif`,ad=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,od=`#ifdef USE_ENVMAP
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
#endif`,cd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ld=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ud=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,dd=`#ifdef USE_GRADIENTMAP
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
}`,fd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,pd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,md=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,gd=`uniform bool receiveShadow;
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
#endif`,_d=`#ifdef USE_ENVMAP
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
#endif`,vd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,xd=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,yd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Md=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Sd=`PhysicalMaterial material;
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
#endif`,bd=`struct PhysicalMaterial {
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
}`,Ed=`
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
#endif`,wd=`#if defined( RE_IndirectDiffuse )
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
#endif`,Td=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ad=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Cd=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rd=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Pd=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Id=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ld=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Dd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Nd=`#if defined( USE_POINTS_UV )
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
#endif`,Ud=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Od=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Fd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,zd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,kd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Bd=`#ifdef USE_MORPHTARGETS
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
#endif`,Vd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Gd=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Wd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$d=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,jd=`#ifdef USE_NORMALMAP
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
#endif`,qd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Yd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Kd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Zd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Jd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qd=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ef=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,tf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,nf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,sf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,rf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,af=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,of=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,cf=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,lf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,hf=`float getShadowMask() {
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
}`,uf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,df=`#ifdef USE_SKINNING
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
#endif`,ff=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,pf=`#ifdef USE_SKINNING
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
#endif`,mf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,gf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,_f=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,vf=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,xf=`#ifdef USE_TRANSMISSION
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
#endif`,yf=`#ifdef USE_TRANSMISSION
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
#endif`,Mf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Sf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ef=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const wf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Tf=`uniform sampler2D t2D;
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
}`,Af=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cf=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Rf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,If=`#include <common>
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
}`,Lf=`#if DEPTH_PACKING == 3200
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
}`,Df=`#define DISTANCE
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
}`,Nf=`#define DISTANCE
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
}`,Uf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Of=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ff=`uniform float scale;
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
}`,zf=`uniform vec3 diffuse;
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
}`,kf=`#include <common>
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
}`,Bf=`uniform vec3 diffuse;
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
}`,Vf=`#define LAMBERT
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
}`,Hf=`#define LAMBERT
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
}`,Gf=`#define MATCAP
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
}`,Wf=`#define MATCAP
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
}`,Xf=`#define NORMAL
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
}`,$f=`#define NORMAL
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
}`,jf=`#define PHONG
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
}`,qf=`#define PHONG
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
}`,Yf=`#define STANDARD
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
}`,Kf=`#define STANDARD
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
}`,Zf=`#define TOON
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
}`,Jf=`#define TOON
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
}`,Qf=`uniform float size;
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
}`,ep=`uniform vec3 diffuse;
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
}`,tp=`#include <common>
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
}`,np=`uniform vec3 color;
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
}`,ip=`uniform float rotation;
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
}`,sp=`uniform vec3 diffuse;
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
}`,Ne={alphahash_fragment:wu,alphahash_pars_fragment:Tu,alphamap_fragment:Au,alphamap_pars_fragment:Cu,alphatest_fragment:Ru,alphatest_pars_fragment:Pu,aomap_fragment:Iu,aomap_pars_fragment:Lu,batching_pars_vertex:Du,batching_vertex:Nu,begin_vertex:Uu,beginnormal_vertex:Ou,bsdfs:Fu,iridescence_fragment:zu,bumpmap_pars_fragment:ku,clipping_planes_fragment:Bu,clipping_planes_pars_fragment:Vu,clipping_planes_pars_vertex:Hu,clipping_planes_vertex:Gu,color_fragment:Wu,color_pars_fragment:Xu,color_pars_vertex:$u,color_vertex:ju,common:qu,cube_uv_reflection_fragment:Yu,defaultnormal_vertex:Ku,displacementmap_pars_vertex:Zu,displacementmap_vertex:Ju,emissivemap_fragment:Qu,emissivemap_pars_fragment:ed,colorspace_fragment:td,colorspace_pars_fragment:nd,envmap_fragment:id,envmap_common_pars_fragment:sd,envmap_pars_fragment:rd,envmap_pars_vertex:ad,envmap_physical_pars_fragment:_d,envmap_vertex:od,fog_vertex:cd,fog_pars_vertex:ld,fog_fragment:hd,fog_pars_fragment:ud,gradientmap_pars_fragment:dd,lightmap_pars_fragment:fd,lights_lambert_fragment:pd,lights_lambert_pars_fragment:md,lights_pars_begin:gd,lights_toon_fragment:vd,lights_toon_pars_fragment:xd,lights_phong_fragment:yd,lights_phong_pars_fragment:Md,lights_physical_fragment:Sd,lights_physical_pars_fragment:bd,lights_fragment_begin:Ed,lights_fragment_maps:wd,lights_fragment_end:Td,logdepthbuf_fragment:Ad,logdepthbuf_pars_fragment:Cd,logdepthbuf_pars_vertex:Rd,logdepthbuf_vertex:Pd,map_fragment:Id,map_pars_fragment:Ld,map_particle_fragment:Dd,map_particle_pars_fragment:Nd,metalnessmap_fragment:Ud,metalnessmap_pars_fragment:Od,morphinstance_vertex:Fd,morphcolor_vertex:zd,morphnormal_vertex:kd,morphtarget_pars_vertex:Bd,morphtarget_vertex:Vd,normal_fragment_begin:Hd,normal_fragment_maps:Gd,normal_pars_fragment:Wd,normal_pars_vertex:Xd,normal_vertex:$d,normalmap_pars_fragment:jd,clearcoat_normal_fragment_begin:qd,clearcoat_normal_fragment_maps:Yd,clearcoat_pars_fragment:Kd,iridescence_pars_fragment:Zd,opaque_fragment:Jd,packing:Qd,premultiplied_alpha_fragment:ef,project_vertex:tf,dithering_fragment:nf,dithering_pars_fragment:sf,roughnessmap_fragment:rf,roughnessmap_pars_fragment:af,shadowmap_pars_fragment:of,shadowmap_pars_vertex:cf,shadowmap_vertex:lf,shadowmask_pars_fragment:hf,skinbase_vertex:uf,skinning_pars_vertex:df,skinning_vertex:ff,skinnormal_vertex:pf,specularmap_fragment:mf,specularmap_pars_fragment:gf,tonemapping_fragment:_f,tonemapping_pars_fragment:vf,transmission_fragment:xf,transmission_pars_fragment:yf,uv_pars_fragment:Mf,uv_pars_vertex:Sf,uv_vertex:bf,worldpos_vertex:Ef,background_vert:wf,background_frag:Tf,backgroundCube_vert:Af,backgroundCube_frag:Cf,cube_vert:Rf,cube_frag:Pf,depth_vert:If,depth_frag:Lf,distanceRGBA_vert:Df,distanceRGBA_frag:Nf,equirect_vert:Uf,equirect_frag:Of,linedashed_vert:Ff,linedashed_frag:zf,meshbasic_vert:kf,meshbasic_frag:Bf,meshlambert_vert:Vf,meshlambert_frag:Hf,meshmatcap_vert:Gf,meshmatcap_frag:Wf,meshnormal_vert:Xf,meshnormal_frag:$f,meshphong_vert:jf,meshphong_frag:qf,meshphysical_vert:Yf,meshphysical_frag:Kf,meshtoon_vert:Zf,meshtoon_frag:Jf,points_vert:Qf,points_frag:ep,shadow_vert:tp,shadow_frag:np,sprite_vert:ip,sprite_frag:sp},ae={common:{diffuse:{value:new pe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ue}},envmap:{envMap:{value:null},envMapRotation:{value:new Ue},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ue}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ue}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ue},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ue},normalScale:{value:new Me(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ue},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ue}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ue}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ue}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new pe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new pe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0},uvTransform:{value:new Ue}},sprite:{diffuse:{value:new pe(16777215)},opacity:{value:1},center:{value:new Me(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}}},$t={basic:{uniforms:Tt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.fog]),vertexShader:Ne.meshbasic_vert,fragmentShader:Ne.meshbasic_frag},lambert:{uniforms:Tt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new pe(0)}}]),vertexShader:Ne.meshlambert_vert,fragmentShader:Ne.meshlambert_frag},phong:{uniforms:Tt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new pe(0)},specular:{value:new pe(1118481)},shininess:{value:30}}]),vertexShader:Ne.meshphong_vert,fragmentShader:Ne.meshphong_frag},standard:{uniforms:Tt([ae.common,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.roughnessmap,ae.metalnessmap,ae.fog,ae.lights,{emissive:{value:new pe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag},toon:{uniforms:Tt([ae.common,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.gradientmap,ae.fog,ae.lights,{emissive:{value:new pe(0)}}]),vertexShader:Ne.meshtoon_vert,fragmentShader:Ne.meshtoon_frag},matcap:{uniforms:Tt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,{matcap:{value:null}}]),vertexShader:Ne.meshmatcap_vert,fragmentShader:Ne.meshmatcap_frag},points:{uniforms:Tt([ae.points,ae.fog]),vertexShader:Ne.points_vert,fragmentShader:Ne.points_frag},dashed:{uniforms:Tt([ae.common,ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ne.linedashed_vert,fragmentShader:Ne.linedashed_frag},depth:{uniforms:Tt([ae.common,ae.displacementmap]),vertexShader:Ne.depth_vert,fragmentShader:Ne.depth_frag},normal:{uniforms:Tt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,{opacity:{value:1}}]),vertexShader:Ne.meshnormal_vert,fragmentShader:Ne.meshnormal_frag},sprite:{uniforms:Tt([ae.sprite,ae.fog]),vertexShader:Ne.sprite_vert,fragmentShader:Ne.sprite_frag},background:{uniforms:{uvTransform:{value:new Ue},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ne.background_vert,fragmentShader:Ne.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ue}},vertexShader:Ne.backgroundCube_vert,fragmentShader:Ne.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ne.cube_vert,fragmentShader:Ne.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ne.equirect_vert,fragmentShader:Ne.equirect_frag},distanceRGBA:{uniforms:Tt([ae.common,ae.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ne.distanceRGBA_vert,fragmentShader:Ne.distanceRGBA_frag},shadow:{uniforms:Tt([ae.lights,ae.fog,{color:{value:new pe(0)},opacity:{value:1}}]),vertexShader:Ne.shadow_vert,fragmentShader:Ne.shadow_frag}};$t.physical={uniforms:Tt([$t.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ue},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ue},clearcoatNormalScale:{value:new Me(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ue},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ue},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ue},sheen:{value:0},sheenColor:{value:new pe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ue},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ue},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ue},transmissionSamplerSize:{value:new Me},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ue},attenuationDistance:{value:0},attenuationColor:{value:new pe(0)},specularColor:{value:new pe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ue},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ue},anisotropyVector:{value:new Me},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ue}}]),vertexShader:Ne.meshphysical_vert,fragmentShader:Ne.meshphysical_frag};const ps={r:0,b:0,g:0},Pn=new qt,rp=new Qe;function ap(r,e,t,n,i,s,a){const o=new pe(0);let c=s===!0?0:1,l,h,u=null,d=0,f=null;function g(S){let x=S.isScene===!0?S.background:null;return x&&x.isTexture&&(x=(S.backgroundBlurriness>0?t:e).get(x)),x}function _(S){let x=!1;const w=g(S);w===null?p(o,c):w&&w.isColor&&(p(w,1),x=!0);const I=r.xr.getEnvironmentBlendMode();I==="additive"?n.buffers.color.setClear(0,0,0,1,a):I==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(r.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function m(S,x){const w=g(x);w&&(w.isCubeTexture||w.mapping===Vs)?(h===void 0&&(h=new ut(new Si(1,1,1),new Mn({name:"BackgroundCubeMaterial",uniforms:yi($t.backgroundCube.uniforms),vertexShader:$t.backgroundCube.vertexShader,fragmentShader:$t.backgroundCube.fragmentShader,side:Et,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(I,C,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Pn.copy(x.backgroundRotation),Pn.x*=-1,Pn.y*=-1,Pn.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(Pn.y*=-1,Pn.z*=-1),h.material.uniforms.envMap.value=w,h.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(rp.makeRotationFromEuler(Pn)),h.material.toneMapped=qe.getTransfer(w.colorSpace)!==Je,(u!==w||d!==w.version||f!==r.toneMapping)&&(h.material.needsUpdate=!0,u=w,d=w.version,f=r.toneMapping),h.layers.enableAll(),S.unshift(h,h.geometry,h.material,0,0,null)):w&&w.isTexture&&(l===void 0&&(l=new ut(new Wi(2,2),new Mn({name:"BackgroundMaterial",uniforms:yi($t.background.uniforms),vertexShader:$t.background.vertexShader,fragmentShader:$t.background.fragmentShader,side:rn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=w,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=qe.getTransfer(w.colorSpace)!==Je,w.matrixAutoUpdate===!0&&w.updateMatrix(),l.material.uniforms.uvTransform.value.copy(w.matrix),(u!==w||d!==w.version||f!==r.toneMapping)&&(l.material.needsUpdate=!0,u=w,d=w.version,f=r.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function p(S,x){S.getRGB(ps,Ac(r)),n.buffers.color.setClear(ps.r,ps.g,ps.b,x,a)}return{getClearColor:function(){return o},setClearColor:function(S,x=1){o.set(S),c=x,p(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(S){c=S,p(o,c)},render:_,addToRenderList:m}}function op(r,e){const t=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=d(null);let s=i,a=!1;function o(M,D,X,H,K){let Y=!1;const j=u(H,X,D);s!==j&&(s=j,l(s.object)),Y=f(M,H,X,K),Y&&g(M,H,X,K),K!==null&&e.update(K,r.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,w(M,D,X,H),K!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(K).buffer))}function c(){return r.createVertexArray()}function l(M){return r.bindVertexArray(M)}function h(M){return r.deleteVertexArray(M)}function u(M,D,X){const H=X.wireframe===!0;let K=n[M.id];K===void 0&&(K={},n[M.id]=K);let Y=K[D.id];Y===void 0&&(Y={},K[D.id]=Y);let j=Y[H];return j===void 0&&(j=d(c()),Y[H]=j),j}function d(M){const D=[],X=[],H=[];for(let K=0;K<t;K++)D[K]=0,X[K]=0,H[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:X,attributeDivisors:H,object:M,attributes:{},index:null}}function f(M,D,X,H){const K=s.attributes,Y=D.attributes;let j=0;const $=X.getAttributes();for(const W in $)if($[W].location>=0){const ue=K[W];let me=Y[W];if(me===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(me=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(me=M.instanceColor)),ue===void 0||ue.attribute!==me||me&&ue.data!==me.data)return!0;j++}return s.attributesNum!==j||s.index!==H}function g(M,D,X,H){const K={},Y=D.attributes;let j=0;const $=X.getAttributes();for(const W in $)if($[W].location>=0){let ue=Y[W];ue===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(ue=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(ue=M.instanceColor));const me={};me.attribute=ue,ue&&ue.data&&(me.data=ue.data),K[W]=me,j++}s.attributes=K,s.attributesNum=j,s.index=H}function _(){const M=s.newAttributes;for(let D=0,X=M.length;D<X;D++)M[D]=0}function m(M){p(M,0)}function p(M,D){const X=s.newAttributes,H=s.enabledAttributes,K=s.attributeDivisors;X[M]=1,H[M]===0&&(r.enableVertexAttribArray(M),H[M]=1),K[M]!==D&&(r.vertexAttribDivisor(M,D),K[M]=D)}function S(){const M=s.newAttributes,D=s.enabledAttributes;for(let X=0,H=D.length;X<H;X++)D[X]!==M[X]&&(r.disableVertexAttribArray(X),D[X]=0)}function x(M,D,X,H,K,Y,j){j===!0?r.vertexAttribIPointer(M,D,X,K,Y):r.vertexAttribPointer(M,D,X,H,K,Y)}function w(M,D,X,H){_();const K=H.attributes,Y=X.getAttributes(),j=D.defaultAttributeValues;for(const $ in Y){const W=Y[$];if(W.location>=0){let le=K[$];if(le===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(le=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(le=M.instanceColor)),le!==void 0){const ue=le.normalized,me=le.itemSize,Be=e.get(le);if(Be===void 0)continue;const We=Be.buffer,q=Be.type,te=Be.bytesPerElement,de=q===r.INT||q===r.UNSIGNED_INT||le.gpuType===dc;if(le.isInterleavedBufferAttribute){const oe=le.data,Oe=oe.stride,Ce=le.offset;if(oe.isInstancedInterleavedBuffer){for(let Ve=0;Ve<W.locationSize;Ve++)p(W.location+Ve,oe.meshPerAttribute);M.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let Ve=0;Ve<W.locationSize;Ve++)m(W.location+Ve);r.bindBuffer(r.ARRAY_BUFFER,We);for(let Ve=0;Ve<W.locationSize;Ve++)x(W.location+Ve,me/W.locationSize,q,ue,Oe*te,(Ce+me/W.locationSize*Ve)*te,de)}else{if(le.isInstancedBufferAttribute){for(let oe=0;oe<W.locationSize;oe++)p(W.location+oe,le.meshPerAttribute);M.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let oe=0;oe<W.locationSize;oe++)m(W.location+oe);r.bindBuffer(r.ARRAY_BUFFER,We);for(let oe=0;oe<W.locationSize;oe++)x(W.location+oe,me/W.locationSize,q,ue,me*te,me/W.locationSize*oe*te,de)}}else if(j!==void 0){const ue=j[$];if(ue!==void 0)switch(ue.length){case 2:r.vertexAttrib2fv(W.location,ue);break;case 3:r.vertexAttrib3fv(W.location,ue);break;case 4:r.vertexAttrib4fv(W.location,ue);break;default:r.vertexAttrib1fv(W.location,ue)}}}}S()}function I(){L();for(const M in n){const D=n[M];for(const X in D){const H=D[X];for(const K in H)h(H[K].object),delete H[K];delete D[X]}delete n[M]}}function C(M){if(n[M.id]===void 0)return;const D=n[M.id];for(const X in D){const H=D[X];for(const K in H)h(H[K].object),delete H[K];delete D[X]}delete n[M.id]}function A(M){for(const D in n){const X=n[D];if(X[M.id]===void 0)continue;const H=X[M.id];for(const K in H)h(H[K].object),delete H[K];delete X[M.id]}}function L(){E(),a=!0,s!==i&&(s=i,l(s.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:L,resetDefaultState:E,dispose:I,releaseStatesOfGeometry:C,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:m,disableUnusedAttributes:S}}function cp(r,e,t){let n;function i(l){n=l}function s(l,h){r.drawArrays(n,l,h),t.update(h,n,1)}function a(l,h,u){u!==0&&(r.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function o(l,h,u){if(u===0)return;const d=e.get("WEBGL_multi_draw");if(d===null)for(let f=0;f<u;f++)this.render(l[f],h[f]);else{d.multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];t.update(f,n,1)}}function c(l,h,u,d){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)a(l[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_];for(let _=0;_<d.length;_++)t.update(g,n,d[_])}}this.setMode=i,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function lp(r,e,t,n){let i;function s(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const C=e.get("EXT_texture_filter_anisotropic");i=r.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(C){return!(C!==jt&&n.convert(C)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){const A=C===Hs&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==yn&&n.convert(C)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==_n&&!A)}function c(C){if(C==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=t.logarithmicDepthBuffer===!0,d=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),f=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=r.getParameter(r.MAX_TEXTURE_SIZE),_=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),m=r.getParameter(r.MAX_VERTEX_ATTRIBS),p=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),S=r.getParameter(r.MAX_VARYING_VECTORS),x=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),w=f>0,I=r.getParameter(r.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,maxTextures:d,maxVertexTextures:f,maxTextureSize:g,maxCubemapSize:_,maxAttributes:m,maxVertexUniforms:p,maxVaryings:S,maxFragmentUniforms:x,vertexTextures:w,maxSamples:I}}function hp(r){const e=this;let t=null,n=0,i=!1,s=!1;const a=new mn,o=new Ue,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,_=u.clipIntersection,m=u.clipShadows,p=r.get(u);if(!i||g===null||g.length===0||s&&!m)s?h(null):l();else{const S=s?0:n,x=S*4;let w=p.clippingState||null;c.value=w,w=h(g,d,x,f);for(let I=0;I!==x;++I)w[I]=t[I];p.clippingState=w,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,g){const _=u!==null?u.length:0;let m=null;if(_!==0){if(m=c.value,g!==!0||m===null){const p=f+_*4,S=d.matrixWorldInverse;o.getNormalMatrix(S),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,w=f;x!==_;++x,w+=4)a.copy(u[x]).applyMatrix4(S,o),a.normal.toArray(m,w),m[w+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function up(r){let e=new WeakMap;function t(a,o){return o===Gr?a.mapping=mi:o===Wr&&(a.mapping=gi),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===Gr||o===Wr)if(e.has(a)){const c=e.get(a).texture;return t(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new Mu(c.height);return l.fromEquirectangularTexture(r,a),e.set(a,l),a.addEventListener("dispose",i),t(l.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}class Ic extends Cc{constructor(e=-1,t=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let s=n-e,a=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const ci=4,bo=[.125,.215,.35,.446,.526,.582],Nn=20,wr=new Ic,Eo=new pe;let Tr=null,Ar=0,Cr=0,Rr=!1;const Ln=(1+Math.sqrt(5))/2,ai=1/Ln,wo=[new P(-Ln,ai,0),new P(Ln,ai,0),new P(-ai,0,Ln),new P(ai,0,Ln),new P(0,Ln,-ai),new P(0,Ln,ai),new P(-1,1,-1),new P(1,1,-1),new P(-1,1,1),new P(1,1,1)];class To{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){Tr=this._renderer.getRenderTarget(),Ar=this._renderer.getActiveCubeFace(),Cr=this._renderer.getActiveMipmapLevel(),Rr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,i,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ro(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Co(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Tr,Ar,Cr),this._renderer.xr.enabled=Rr,e.scissorTest=!1,ms(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===mi||e.mapping===gi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Tr=this._renderer.getRenderTarget(),Ar=this._renderer.getActiveCubeFace(),Cr=this._renderer.getActiveMipmapLevel(),Rr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Gt,minFilter:Gt,generateMipmaps:!1,type:Hs,format:jt,colorSpace:Sn,depthBuffer:!1},i=Ao(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ao(e,t,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=dp(s)),this._blurMaterial=fp(s,e,t)}return i}_compileMaterial(e){const t=new ut(this._lodPlanes[0],e);this._renderer.compile(t,wr)}_sceneToCubeUV(e,t,n,i){const o=new Rt(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,d=h.toneMapping;h.getClearColor(Eo),h.toneMapping=xn,h.autoClear=!1;const f=new Vi({name:"PMREM.Background",side:Et,depthWrite:!1,depthTest:!1}),g=new ut(new Si,f);let _=!1;const m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,_=!0):(f.color.copy(Eo),_=!0);for(let p=0;p<6;p++){const S=p%3;S===0?(o.up.set(0,c[p],0),o.lookAt(l[p],0,0)):S===1?(o.up.set(0,0,c[p]),o.lookAt(0,l[p],0)):(o.up.set(0,c[p],0),o.lookAt(0,0,l[p]));const x=this._cubeSize;ms(i,S*x,p>2?x:0,x,x),h.setRenderTarget(i),_&&h.render(g,o),h.render(e,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=d,h.autoClear=u,e.background=m}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===mi||e.mapping===gi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ro()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Co());const s=i?this._cubemapMaterial:this._equirectMaterial,a=new ut(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=e;const c=this._cubeSize;ms(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,wr)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodPlanes.length;for(let s=1;s<i;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=wo[(i-s-1)%wo.length];this._blur(e,s-1,s,a,o)}t.autoClear=n}_blur(e,t,n,i,s){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",s),this._halfBlur(a,e,n,n,i,"longitudinal",s)}_halfBlur(e,t,n,i,s,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new ut(this._lodPlanes[i],l),d=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*Nn-1),_=s/g,m=isFinite(s)?1+Math.floor(h*_):Nn;m>Nn&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Nn}`);const p=[];let S=0;for(let A=0;A<Nn;++A){const L=A/_,E=Math.exp(-L*L/2);p.push(E),A===0?S+=E:A<m&&(S+=2*E)}for(let A=0;A<p.length;A++)p[A]=p[A]/S;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:x}=this;d.dTheta.value=g,d.mipInt.value=x-n;const w=this._sizeLods[i],I=3*w*(i>x-ci?i-x+ci:0),C=4*(this._cubeSize-w);ms(t,I,C,3*w,2*w),c.setRenderTarget(t),c.render(u,wr)}}function dp(r){const e=[],t=[],n=[];let i=r;const s=r-ci+1+bo.length;for(let a=0;a<s;a++){const o=Math.pow(2,i);t.push(o);let c=1/o;a>r-ci?c=bo[a-r+ci-1]:a===0&&(c=0),n.push(c);const l=1/(o-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,_=3,m=2,p=1,S=new Float32Array(_*g*f),x=new Float32Array(m*g*f),w=new Float32Array(p*g*f);for(let C=0;C<f;C++){const A=C%3*2/3-1,L=C>2?0:-1,E=[A,L,0,A+2/3,L,0,A+2/3,L+1,0,A,L,0,A+2/3,L+1,0,A,L+1,0];S.set(E,_*g*C),x.set(d,m*g*C);const M=[C,C,C,C,C,C];w.set(M,p*g*C)}const I=new vt;I.setAttribute("position",new Pt(S,_)),I.setAttribute("uv",new Pt(x,m)),I.setAttribute("faceIndex",new Pt(w,p)),e.push(I),i>ci&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Ao(r,e,t){const n=new kn(r,e,t);return n.texture.mapping=Vs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ms(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function fp(r,e,t){const n=new Float32Array(Nn),i=new P(0,1,0);return new Mn({name:"SphericalGaussianBlur",defines:{n:Nn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:la(),fragmentShader:`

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
		`,blending:vn,depthTest:!1,depthWrite:!1})}function Co(){return new Mn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:la(),fragmentShader:`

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
		`,blending:vn,depthTest:!1,depthWrite:!1})}function Ro(){return new Mn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:la(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:vn,depthTest:!1,depthWrite:!1})}function la(){return`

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
	`}function pp(r){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const c=o.mapping,l=c===Gr||c===Wr,h=c===mi||c===gi;if(l||h){let u=e.get(o);const d=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new To(r)),u=l?t.fromEquirectangular(o,u):t.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return l&&f&&f.height>0||h&&f&&i(f)?(t===null&&(t=new To(r)),u=l?t.fromEquirectangular(o):t.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,e.set(o,u),o.addEventListener("dispose",s),u.texture):null}}}return o}function i(o){let c=0;const l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function s(o){const c=o.target;c.removeEventListener("dispose",s);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function mp(r){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&Mc("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function gp(r,e,t,n){const i={},s=new WeakMap;function a(u){const d=u.target;d.index!==null&&e.remove(d.index);for(const g in d.attributes)e.remove(d.attributes[g]);for(const g in d.morphAttributes){const _=d.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)e.remove(_[m])}d.removeEventListener("dispose",a),delete i[d.id];const f=s.get(d);f&&(e.remove(f),s.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(u,d){return i[d.id]===!0||(d.addEventListener("dispose",a),i[d.id]=!0,t.memory.geometries++),d}function c(u){const d=u.attributes;for(const g in d)e.update(d[g],r.ARRAY_BUFFER);const f=u.morphAttributes;for(const g in f){const _=f[g];for(let m=0,p=_.length;m<p;m++)e.update(_[m],r.ARRAY_BUFFER)}}function l(u){const d=[],f=u.index,g=u.attributes.position;let _=0;if(f!==null){const S=f.array;_=f.version;for(let x=0,w=S.length;x<w;x+=3){const I=S[x+0],C=S[x+1],A=S[x+2];d.push(I,C,C,A,A,I)}}else if(g!==void 0){const S=g.array;_=g.version;for(let x=0,w=S.length/3-1;x<w;x+=3){const I=x+0,C=x+1,A=x+2;d.push(I,C,C,A,A,I)}}else return;const m=new(yc(d)?Tc:wc)(d,1);m.version=_;const p=s.get(u);p&&e.remove(p),s.set(u,m)}function h(u){const d=s.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return s.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function _p(r,e,t){let n;function i(d){n=d}let s,a;function o(d){s=d.type,a=d.bytesPerElement}function c(d,f){r.drawElements(n,f,s,d*a),t.update(f,n,1)}function l(d,f,g){g!==0&&(r.drawElementsInstanced(n,f,s,d*a,g),t.update(f,n,g))}function h(d,f,g){if(g===0)return;const _=e.get("WEBGL_multi_draw");if(_===null)for(let m=0;m<g;m++)this.render(d[m]/a,f[m]);else{_.multiDrawElementsWEBGL(n,f,0,s,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];t.update(m,n,1)}}function u(d,f,g,_){if(g===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)l(d[p]/a,f[p],_[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,s,d,0,_,0,g);let p=0;for(let S=0;S<g;S++)p+=f[S];for(let S=0;S<_.length;S++)t.update(p,n,_[S])}}this.setMode=i,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function vp(r){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(t.calls++,a){case r.TRIANGLES:t.triangles+=o*(s/3);break;case r.LINES:t.lines+=o*(s/2);break;case r.LINE_STRIP:t.lines+=o*(s-1);break;case r.LINE_LOOP:t.lines+=o*s;break;case r.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function xp(r,e,t){const n=new WeakMap,i=new et;function s(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let d=n.get(o);if(d===void 0||d.count!==u){let M=function(){L.dispose(),n.delete(o),o.removeEventListener("dispose",M)};var f=M;d!==void 0&&d.texture.dispose();const g=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],S=o.morphAttributes.normal||[],x=o.morphAttributes.color||[];let w=0;g===!0&&(w=1),_===!0&&(w=2),m===!0&&(w=3);let I=o.attributes.position.count*w,C=1;I>e.maxTextureSize&&(C=Math.ceil(I/e.maxTextureSize),I=e.maxTextureSize);const A=new Float32Array(I*C*4*u),L=new bc(A,I,C,u);L.type=_n,L.needsUpdate=!0;const E=w*4;for(let D=0;D<u;D++){const X=p[D],H=S[D],K=x[D],Y=I*C*4*D;for(let j=0;j<X.count;j++){const $=j*E;g===!0&&(i.fromBufferAttribute(X,j),A[Y+$+0]=i.x,A[Y+$+1]=i.y,A[Y+$+2]=i.z,A[Y+$+3]=0),_===!0&&(i.fromBufferAttribute(H,j),A[Y+$+4]=i.x,A[Y+$+5]=i.y,A[Y+$+6]=i.z,A[Y+$+7]=0),m===!0&&(i.fromBufferAttribute(K,j),A[Y+$+8]=i.x,A[Y+$+9]=i.y,A[Y+$+10]=i.z,A[Y+$+11]=K.itemSize===4?i.w:1)}}d={count:u,texture:L,size:new Me(I,C)},n.set(o,d),o.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(r,"morphTexture",a.morphTexture,t);else{let g=0;for(let m=0;m<l.length;m++)g+=l[m];const _=o.morphTargetsRelative?1:1-g;c.getUniforms().setValue(r,"morphTargetBaseInfluence",_),c.getUniforms().setValue(r,"morphTargetInfluences",l)}c.getUniforms().setValue(r,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}return{update:s}}function yp(r,e,t,n){let i=new WeakMap;function s(c){const l=n.render.frame,h=c.geometry,u=e.get(c,h);if(i.get(u)!==l&&(e.update(u),i.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),i.get(c)!==l&&(t.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,r.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){const d=c.skeleton;i.get(d)!==l&&(d.update(),i.set(d,l))}return u}function a(){i=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:a}}class Lc extends It{constructor(e,t,n,i,s,a,o,c,l,h=di){if(h!==di&&h!==xi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===di&&(n=_i),n===void 0&&h===xi&&(n=vi),super(null,i,s,a,o,c,h,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:kt,this.minFilter=c!==void 0?c:kt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Dc=new It,Nc=new Lc(1,1);Nc.compareFunction=xc;const Uc=new bc,Oc=new ru,Fc=new Rc,Po=[],Io=[],Lo=new Float32Array(16),Do=new Float32Array(9),No=new Float32Array(4);function bi(r,e,t){const n=r[0];if(n<=0||n>0)return r;const i=e*t;let s=Po[i];if(s===void 0&&(s=new Float32Array(i),Po[i]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,r[a].toArray(s,o)}return s}function dt(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function ft(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function $s(r,e){let t=Io[e];t===void 0&&(t=new Int32Array(e),Io[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function Mp(r,e){const t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Sp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dt(t,e))return;r.uniform2fv(this.addr,e),ft(t,e)}}function bp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(dt(t,e))return;r.uniform3fv(this.addr,e),ft(t,e)}}function Ep(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dt(t,e))return;r.uniform4fv(this.addr,e),ft(t,e)}}function wp(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(dt(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),ft(t,e)}else{if(dt(t,n))return;No.set(n),r.uniformMatrix2fv(this.addr,!1,No),ft(t,n)}}function Tp(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(dt(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),ft(t,e)}else{if(dt(t,n))return;Do.set(n),r.uniformMatrix3fv(this.addr,!1,Do),ft(t,n)}}function Ap(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(dt(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),ft(t,e)}else{if(dt(t,n))return;Lo.set(n),r.uniformMatrix4fv(this.addr,!1,Lo),ft(t,n)}}function Cp(r,e){const t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function Rp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dt(t,e))return;r.uniform2iv(this.addr,e),ft(t,e)}}function Pp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(dt(t,e))return;r.uniform3iv(this.addr,e),ft(t,e)}}function Ip(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dt(t,e))return;r.uniform4iv(this.addr,e),ft(t,e)}}function Lp(r,e){const t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function Dp(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dt(t,e))return;r.uniform2uiv(this.addr,e),ft(t,e)}}function Np(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(dt(t,e))return;r.uniform3uiv(this.addr,e),ft(t,e)}}function Up(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dt(t,e))return;r.uniform4uiv(this.addr,e),ft(t,e)}}function Op(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);const s=this.type===r.SAMPLER_2D_SHADOW?Nc:Dc;t.setTexture2D(e||s,i)}function Fp(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Oc,i)}function zp(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||Fc,i)}function kp(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||Uc,i)}function Bp(r){switch(r){case 5126:return Mp;case 35664:return Sp;case 35665:return bp;case 35666:return Ep;case 35674:return wp;case 35675:return Tp;case 35676:return Ap;case 5124:case 35670:return Cp;case 35667:case 35671:return Rp;case 35668:case 35672:return Pp;case 35669:case 35673:return Ip;case 5125:return Lp;case 36294:return Dp;case 36295:return Np;case 36296:return Up;case 35678:case 36198:case 36298:case 36306:case 35682:return Op;case 35679:case 36299:case 36307:return Fp;case 35680:case 36300:case 36308:case 36293:return zp;case 36289:case 36303:case 36311:case 36292:return kp}}function Vp(r,e){r.uniform1fv(this.addr,e)}function Hp(r,e){const t=bi(e,this.size,2);r.uniform2fv(this.addr,t)}function Gp(r,e){const t=bi(e,this.size,3);r.uniform3fv(this.addr,t)}function Wp(r,e){const t=bi(e,this.size,4);r.uniform4fv(this.addr,t)}function Xp(r,e){const t=bi(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function $p(r,e){const t=bi(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function jp(r,e){const t=bi(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function qp(r,e){r.uniform1iv(this.addr,e)}function Yp(r,e){r.uniform2iv(this.addr,e)}function Kp(r,e){r.uniform3iv(this.addr,e)}function Zp(r,e){r.uniform4iv(this.addr,e)}function Jp(r,e){r.uniform1uiv(this.addr,e)}function Qp(r,e){r.uniform2uiv(this.addr,e)}function em(r,e){r.uniform3uiv(this.addr,e)}function tm(r,e){r.uniform4uiv(this.addr,e)}function nm(r,e,t){const n=this.cache,i=e.length,s=$s(t,i);dt(n,s)||(r.uniform1iv(this.addr,s),ft(n,s));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||Dc,s[a])}function im(r,e,t){const n=this.cache,i=e.length,s=$s(t,i);dt(n,s)||(r.uniform1iv(this.addr,s),ft(n,s));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||Oc,s[a])}function sm(r,e,t){const n=this.cache,i=e.length,s=$s(t,i);dt(n,s)||(r.uniform1iv(this.addr,s),ft(n,s));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||Fc,s[a])}function rm(r,e,t){const n=this.cache,i=e.length,s=$s(t,i);dt(n,s)||(r.uniform1iv(this.addr,s),ft(n,s));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||Uc,s[a])}function am(r){switch(r){case 5126:return Vp;case 35664:return Hp;case 35665:return Gp;case 35666:return Wp;case 35674:return Xp;case 35675:return $p;case 35676:return jp;case 5124:case 35670:return qp;case 35667:case 35671:return Yp;case 35668:case 35672:return Kp;case 35669:case 35673:return Zp;case 5125:return Jp;case 36294:return Qp;case 36295:return em;case 36296:return tm;case 35678:case 36198:case 36298:case 36306:case 35682:return nm;case 35679:case 36299:case 36307:return im;case 35680:case 36300:case 36308:case 36293:return sm;case 36289:case 36303:case 36311:case 36292:return rm}}class om{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Bp(t.type)}}class cm{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=am(t.type)}}class lm{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let s=0,a=i.length;s!==a;++s){const o=i[s];o.setValue(e,t[o.id],n)}}}const Pr=/(\w+)(\])?(\[|\.)?/g;function Uo(r,e){r.seq.push(e),r.map[e.id]=e}function hm(r,e,t){const n=r.name,i=n.length;for(Pr.lastIndex=0;;){const s=Pr.exec(n),a=Pr.lastIndex;let o=s[1];const c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===i){Uo(t,l===void 0?new om(o,r,e):new cm(o,r,e));break}else{let u=t.map[o];u===void 0&&(u=new lm(o),Uo(t,u)),t=u}}}class Ts{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const s=e.getActiveUniform(t,i),a=e.getUniformLocation(t,s.name);hm(s,a,this)}}setValue(e,t,n,i){const s=this.map[t];s!==void 0&&s.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,a=t.length;s!==a;++s){const o=t[s],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,s=e.length;i!==s;++i){const a=e[i];a.id in t&&n.push(a)}return n}}function Oo(r,e,t){const n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}const um=37297;let dm=0;function fm(r,e){const t=r.split(`
`),n=[],i=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=i;a<s;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}function pm(r){const e=qe.getPrimaries(qe.workingColorSpace),t=qe.getPrimaries(r);let n;switch(e===t?n="":e===Us&&t===Ns?n="LinearDisplayP3ToLinearSRGB":e===Ns&&t===Us&&(n="LinearSRGBToLinearDisplayP3"),r){case Sn:case Gs:return[n,"LinearTransferOETF"];case Xt:case aa:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",r),[n,"LinearTransferOETF"]}}function Fo(r,e,t){const n=r.getShaderParameter(e,r.COMPILE_STATUS),i=r.getShaderInfoLog(e).trim();if(n&&i==="")return"";const s=/ERROR: 0:(\d+)/.exec(i);if(s){const a=parseInt(s[1]);return t.toUpperCase()+`

`+i+`

`+fm(r.getShaderSource(e),a)}else return i}function mm(r,e){const t=pm(e);return`vec4 ${r}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function gm(r,e){let t;switch(e){case Sh:t="Linear";break;case bh:t="Reinhard";break;case Eh:t="OptimizedCineon";break;case wh:t="ACESFilmic";break;case Ah:t="AgX";break;case Ch:t="Neutral";break;case Th:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function _m(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Di).join(`
`)}function vm(r){const e=[];for(const t in r){const n=r[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function xm(r,e){const t={},n=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const s=r.getActiveAttrib(e,i),a=s.name;let o=1;s.type===r.FLOAT_MAT2&&(o=2),s.type===r.FLOAT_MAT3&&(o=3),s.type===r.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:r.getAttribLocation(e,a),locationSize:o}}return t}function Di(r){return r!==""}function zo(r,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ko(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const ym=/^[ \t]*#include +<([\w\d./]+)>/gm;function qr(r){return r.replace(ym,Sm)}const Mm=new Map;function Sm(r,e){let t=Ne[e];if(t===void 0){const n=Mm.get(e);if(n!==void 0)t=Ne[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return qr(t)}const bm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Bo(r){return r.replace(bm,Em)}function Em(r,e,t,n){let i="";for(let s=parseInt(e);s<parseInt(t);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function Vo(r){let e=`precision ${r.precision} float;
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
#define LOW_PRECISION`),e}function wm(r){let e="SHADOWMAP_TYPE_BASIC";return r.shadowMapType===cc?e="SHADOWMAP_TYPE_PCF":r.shadowMapType===lc?e="SHADOWMAP_TYPE_PCF_SOFT":r.shadowMapType===tn&&(e="SHADOWMAP_TYPE_VSM"),e}function Tm(r){let e="ENVMAP_TYPE_CUBE";if(r.envMap)switch(r.envMapMode){case mi:case gi:e="ENVMAP_TYPE_CUBE";break;case Vs:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Am(r){let e="ENVMAP_MODE_REFLECTION";if(r.envMap)switch(r.envMapMode){case gi:e="ENVMAP_MODE_REFRACTION";break}return e}function Cm(r){let e="ENVMAP_BLENDING_NONE";if(r.envMap)switch(r.combine){case hc:e="ENVMAP_BLENDING_MULTIPLY";break;case yh:e="ENVMAP_BLENDING_MIX";break;case Mh:e="ENVMAP_BLENDING_ADD";break}return e}function Rm(r){const e=r.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function Pm(r,e,t,n){const i=r.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const c=wm(t),l=Tm(t),h=Am(t),u=Cm(t),d=Rm(t),f=_m(t),g=vm(s),_=i.createProgram();let m,p,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Di).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Di).join(`
`),p.length>0&&(p+=`
`)):(m=[Vo(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Di).join(`
`),p=[Vo(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==xn?"#define TONE_MAPPING":"",t.toneMapping!==xn?Ne.tonemapping_pars_fragment:"",t.toneMapping!==xn?gm("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Ne.colorspace_pars_fragment,mm("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Di).join(`
`)),a=qr(a),a=zo(a,t),a=ko(a,t),o=qr(o),o=zo(o,t),o=ko(o,t),a=Bo(a),o=Bo(o),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===no?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===no?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const x=S+m+a,w=S+p+o,I=Oo(i,i.VERTEX_SHADER,x),C=Oo(i,i.FRAGMENT_SHADER,w);i.attachShader(_,I),i.attachShader(_,C),t.index0AttributeName!==void 0?i.bindAttribLocation(_,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function A(D){if(r.debug.checkShaderErrors){const X=i.getProgramInfoLog(_).trim(),H=i.getShaderInfoLog(I).trim(),K=i.getShaderInfoLog(C).trim();let Y=!0,j=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(Y=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,_,I,C);else{const $=Fo(i,I,"vertex"),W=Fo(i,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+X+`
`+$+`
`+W)}else X!==""?console.warn("THREE.WebGLProgram: Program Info Log:",X):(H===""||K==="")&&(j=!1);j&&(D.diagnostics={runnable:Y,programLog:X,vertexShader:{log:H,prefix:m},fragmentShader:{log:K,prefix:p}})}i.deleteShader(I),i.deleteShader(C),L=new Ts(i,_),E=xm(i,_)}let L;this.getUniforms=function(){return L===void 0&&A(this),L};let E;this.getAttributes=function(){return E===void 0&&A(this),E};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=i.getProgramParameter(_,um)),M},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=dm++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=I,this.fragmentShader=C,this}let Im=0;class Lm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Dm(e),t.set(e,n)),n}}class Dm{constructor(e){this.id=Im++,this.code=e,this.usedTimes=0}}function Nm(r,e,t,n,i,s,a){const o=new oa,c=new Lm,l=new Set,h=[],u=i.logarithmicDepthBuffer,d=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(E){return l.add(E),E===0?"uv":`uv${E}`}function m(E,M,D,X,H){const K=X.fog,Y=H.geometry,j=E.isMeshStandardMaterial?X.environment:null,$=(E.isMeshStandardMaterial?t:e).get(E.envMap||j),W=$&&$.mapping===Vs?$.image.height:null,le=g[E.type];E.precision!==null&&(f=i.getMaxPrecision(E.precision),f!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",f,"instead."));const ue=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,me=ue!==void 0?ue.length:0;let Be=0;Y.morphAttributes.position!==void 0&&(Be=1),Y.morphAttributes.normal!==void 0&&(Be=2),Y.morphAttributes.color!==void 0&&(Be=3);let We,q,te,de;if(le){const Xe=$t[le];We=Xe.vertexShader,q=Xe.fragmentShader}else We=E.vertexShader,q=E.fragmentShader,c.update(E),te=c.getVertexShaderID(E),de=c.getFragmentShaderID(E);const oe=r.getRenderTarget(),Oe=H.isInstancedMesh===!0,Ce=H.isBatchedMesh===!0,Ve=!!E.map,N=!!E.matcap,He=!!$,ke=!!E.aoMap,Ze=!!E.lightMap,Se=!!E.bumpMap,Ge=!!E.normalMap,Fe=!!E.displacementMap,Re=!!E.emissiveMap,tt=!!E.metalnessMap,R=!!E.roughnessMap,y=E.anisotropy>0,B=E.clearcoat>0,Z=E.dispersion>0,Q=E.iridescence>0,ee=E.sheen>0,ve=E.transmission>0,re=y&&!!E.anisotropyMap,se=B&&!!E.clearcoatMap,Pe=B&&!!E.clearcoatNormalMap,ne=B&&!!E.clearcoatRoughnessMap,ge=Q&&!!E.iridescenceMap,ze=Q&&!!E.iridescenceThicknessMap,Ee=ee&&!!E.sheenColorMap,ce=ee&&!!E.sheenRoughnessMap,Ie=!!E.specularMap,Le=!!E.specularColorMap,nt=!!E.specularIntensityMap,v=ve&&!!E.transmissionMap,V=ve&&!!E.thicknessMap,F=!!E.gradientMap,G=!!E.alphaMap,J=E.alphaTest>0,xe=!!E.alphaHash,Ae=!!E.extensions;let it=xn;E.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(it=r.toneMapping);const ot={shaderID:le,shaderType:E.type,shaderName:E.name,vertexShader:We,fragmentShader:q,defines:E.defines,customVertexShaderID:te,customFragmentShaderID:de,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:f,batching:Ce,batchingColor:Ce&&H._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&H.instanceColor!==null,instancingMorph:Oe&&H.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:oe===null?r.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:Sn,alphaToCoverage:!!E.alphaToCoverage,map:Ve,matcap:N,envMap:He,envMapMode:He&&$.mapping,envMapCubeUVHeight:W,aoMap:ke,lightMap:Ze,bumpMap:Se,normalMap:Ge,displacementMap:d&&Fe,emissiveMap:Re,normalMapObjectSpace:Ge&&E.normalMapType===Hh,normalMapTangentSpace:Ge&&E.normalMapType===vc,metalnessMap:tt,roughnessMap:R,anisotropy:y,anisotropyMap:re,clearcoat:B,clearcoatMap:se,clearcoatNormalMap:Pe,clearcoatRoughnessMap:ne,dispersion:Z,iridescence:Q,iridescenceMap:ge,iridescenceThicknessMap:ze,sheen:ee,sheenColorMap:Ee,sheenRoughnessMap:ce,specularMap:Ie,specularColorMap:Le,specularIntensityMap:nt,transmission:ve,transmissionMap:v,thicknessMap:V,gradientMap:F,opaque:E.transparent===!1&&E.blending===ui&&E.alphaToCoverage===!1,alphaMap:G,alphaTest:J,alphaHash:xe,combine:E.combine,mapUv:Ve&&_(E.map.channel),aoMapUv:ke&&_(E.aoMap.channel),lightMapUv:Ze&&_(E.lightMap.channel),bumpMapUv:Se&&_(E.bumpMap.channel),normalMapUv:Ge&&_(E.normalMap.channel),displacementMapUv:Fe&&_(E.displacementMap.channel),emissiveMapUv:Re&&_(E.emissiveMap.channel),metalnessMapUv:tt&&_(E.metalnessMap.channel),roughnessMapUv:R&&_(E.roughnessMap.channel),anisotropyMapUv:re&&_(E.anisotropyMap.channel),clearcoatMapUv:se&&_(E.clearcoatMap.channel),clearcoatNormalMapUv:Pe&&_(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ne&&_(E.clearcoatRoughnessMap.channel),iridescenceMapUv:ge&&_(E.iridescenceMap.channel),iridescenceThicknessMapUv:ze&&_(E.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&_(E.sheenColorMap.channel),sheenRoughnessMapUv:ce&&_(E.sheenRoughnessMap.channel),specularMapUv:Ie&&_(E.specularMap.channel),specularColorMapUv:Le&&_(E.specularColorMap.channel),specularIntensityMapUv:nt&&_(E.specularIntensityMap.channel),transmissionMapUv:v&&_(E.transmissionMap.channel),thicknessMapUv:V&&_(E.thicknessMap.channel),alphaMapUv:G&&_(E.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Ge||y),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!Y.attributes.uv&&(Ve||G),fog:!!K,useFog:E.fog===!0,fogExp2:!!K&&K.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:H.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:me,morphTextureStride:Be,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:E.dithering,shadowMapEnabled:r.shadowMap.enabled&&D.length>0,shadowMapType:r.shadowMap.type,toneMapping:it,decodeVideoTexture:Ve&&E.map.isVideoTexture===!0&&qe.getTransfer(E.map.colorSpace)===Je,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===nn,flipSided:E.side===Et,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:Ae&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:Ae&&E.extensions.multiDraw===!0&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return ot.vertexUv1s=l.has(1),ot.vertexUv2s=l.has(2),ot.vertexUv3s=l.has(3),l.clear(),ot}function p(E){const M=[];if(E.shaderID?M.push(E.shaderID):(M.push(E.customVertexShaderID),M.push(E.customFragmentShaderID)),E.defines!==void 0)for(const D in E.defines)M.push(D),M.push(E.defines[D]);return E.isRawShaderMaterial===!1&&(S(M,E),x(M,E),M.push(r.outputColorSpace)),M.push(E.customProgramCacheKey),M.join()}function S(E,M){E.push(M.precision),E.push(M.outputColorSpace),E.push(M.envMapMode),E.push(M.envMapCubeUVHeight),E.push(M.mapUv),E.push(M.alphaMapUv),E.push(M.lightMapUv),E.push(M.aoMapUv),E.push(M.bumpMapUv),E.push(M.normalMapUv),E.push(M.displacementMapUv),E.push(M.emissiveMapUv),E.push(M.metalnessMapUv),E.push(M.roughnessMapUv),E.push(M.anisotropyMapUv),E.push(M.clearcoatMapUv),E.push(M.clearcoatNormalMapUv),E.push(M.clearcoatRoughnessMapUv),E.push(M.iridescenceMapUv),E.push(M.iridescenceThicknessMapUv),E.push(M.sheenColorMapUv),E.push(M.sheenRoughnessMapUv),E.push(M.specularMapUv),E.push(M.specularColorMapUv),E.push(M.specularIntensityMapUv),E.push(M.transmissionMapUv),E.push(M.thicknessMapUv),E.push(M.combine),E.push(M.fogExp2),E.push(M.sizeAttenuation),E.push(M.morphTargetsCount),E.push(M.morphAttributeCount),E.push(M.numDirLights),E.push(M.numPointLights),E.push(M.numSpotLights),E.push(M.numSpotLightMaps),E.push(M.numHemiLights),E.push(M.numRectAreaLights),E.push(M.numDirLightShadows),E.push(M.numPointLightShadows),E.push(M.numSpotLightShadows),E.push(M.numSpotLightShadowsWithMaps),E.push(M.numLightProbes),E.push(M.shadowMapType),E.push(M.toneMapping),E.push(M.numClippingPlanes),E.push(M.numClipIntersection),E.push(M.depthPacking)}function x(E,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),E.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.skinning&&o.enable(4),M.morphTargets&&o.enable(5),M.morphNormals&&o.enable(6),M.morphColors&&o.enable(7),M.premultipliedAlpha&&o.enable(8),M.shadowMapEnabled&&o.enable(9),M.doubleSided&&o.enable(10),M.flipSided&&o.enable(11),M.useDepthPacking&&o.enable(12),M.dithering&&o.enable(13),M.transmission&&o.enable(14),M.sheen&&o.enable(15),M.opaque&&o.enable(16),M.pointsUvs&&o.enable(17),M.decodeVideoTexture&&o.enable(18),M.alphaToCoverage&&o.enable(19),E.push(o.mask)}function w(E){const M=g[E.type];let D;if(M){const X=$t[M];D=_u.clone(X.uniforms)}else D=E.uniforms;return D}function I(E,M){let D;for(let X=0,H=h.length;X<H;X++){const K=h[X];if(K.cacheKey===M){D=K,++D.usedTimes;break}}return D===void 0&&(D=new Pm(r,M,E,s),h.push(D)),D}function C(E){if(--E.usedTimes===0){const M=h.indexOf(E);h[M]=h[h.length-1],h.pop(),E.destroy()}}function A(E){c.remove(E)}function L(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:w,acquireProgram:I,releaseProgram:C,releaseShaderCache:A,programs:h,dispose:L}}function Um(){let r=new WeakMap;function e(s){let a=r.get(s);return a===void 0&&(a={},r.set(s,a)),a}function t(s){r.delete(s)}function n(s,a,o){r.get(s)[a]=o}function i(){r=new WeakMap}return{get:e,remove:t,update:n,dispose:i}}function Om(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function Ho(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function Go(){const r=[];let e=0;const t=[],n=[],i=[];function s(){e=0,t.length=0,n.length=0,i.length=0}function a(u,d,f,g,_,m){let p=r[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:_,group:m},r[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=m),e++,p}function o(u,d,f,g,_,m){const p=a(u,d,f,g,_,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):t.push(p)}function c(u,d,f,g,_,m){const p=a(u,d,f,g,_,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):t.unshift(p)}function l(u,d){t.length>1&&t.sort(u||Om),n.length>1&&n.sort(d||Ho),i.length>1&&i.sort(d||Ho)}function h(){for(let u=e,d=r.length;u<d;u++){const f=r[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:i,init:s,push:o,unshift:c,finish:h,sort:l}}function Fm(){let r=new WeakMap;function e(n,i){const s=r.get(n);let a;return s===void 0?(a=new Go,r.set(n,[a])):i>=s.length?(a=new Go,s.push(a)):a=s[i],a}function t(){r=new WeakMap}return{get:e,dispose:t}}function zm(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new P,color:new pe};break;case"SpotLight":t={position:new P,direction:new P,color:new pe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new pe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new pe,groundColor:new pe};break;case"RectAreaLight":t={color:new pe,position:new P,halfWidth:new P,halfHeight:new P};break}return r[e.id]=t,t}}}function km(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=t,t}}}let Bm=0;function Vm(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function Hm(r){const e=new zm,t=km(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new P);const i=new P,s=new Qe,a=new Qe;function o(l){let h=0,u=0,d=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let f=0,g=0,_=0,m=0,p=0,S=0,x=0,w=0,I=0,C=0,A=0;l.sort(Vm);for(let E=0,M=l.length;E<M;E++){const D=l[E],X=D.color,H=D.intensity,K=D.distance,Y=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)h+=X.r*H,u+=X.g*H,d+=X.b*H;else if(D.isLightProbe){for(let j=0;j<9;j++)n.probe[j].addScaledVector(D.sh.coefficients[j],H);A++}else if(D.isDirectionalLight){const j=e.get(D);if(j.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const $=D.shadow,W=t.get(D);W.shadowBias=$.bias,W.shadowNormalBias=$.normalBias,W.shadowRadius=$.radius,W.shadowMapSize=$.mapSize,n.directionalShadow[f]=W,n.directionalShadowMap[f]=Y,n.directionalShadowMatrix[f]=D.shadow.matrix,S++}n.directional[f]=j,f++}else if(D.isSpotLight){const j=e.get(D);j.position.setFromMatrixPosition(D.matrixWorld),j.color.copy(X).multiplyScalar(H),j.distance=K,j.coneCos=Math.cos(D.angle),j.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),j.decay=D.decay,n.spot[_]=j;const $=D.shadow;if(D.map&&(n.spotLightMap[I]=D.map,I++,$.updateMatrices(D),D.castShadow&&C++),n.spotLightMatrix[_]=$.matrix,D.castShadow){const W=t.get(D);W.shadowBias=$.bias,W.shadowNormalBias=$.normalBias,W.shadowRadius=$.radius,W.shadowMapSize=$.mapSize,n.spotShadow[_]=W,n.spotShadowMap[_]=Y,w++}_++}else if(D.isRectAreaLight){const j=e.get(D);j.color.copy(X).multiplyScalar(H),j.halfWidth.set(D.width*.5,0,0),j.halfHeight.set(0,D.height*.5,0),n.rectArea[m]=j,m++}else if(D.isPointLight){const j=e.get(D);if(j.color.copy(D.color).multiplyScalar(D.intensity),j.distance=D.distance,j.decay=D.decay,D.castShadow){const $=D.shadow,W=t.get(D);W.shadowBias=$.bias,W.shadowNormalBias=$.normalBias,W.shadowRadius=$.radius,W.shadowMapSize=$.mapSize,W.shadowCameraNear=$.camera.near,W.shadowCameraFar=$.camera.far,n.pointShadow[g]=W,n.pointShadowMap[g]=Y,n.pointShadowMatrix[g]=D.shadow.matrix,x++}n.point[g]=j,g++}else if(D.isHemisphereLight){const j=e.get(D);j.skyColor.copy(D.color).multiplyScalar(H),j.groundColor.copy(D.groundColor).multiplyScalar(H),n.hemi[p]=j,p++}}m>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ae.LTC_FLOAT_1,n.rectAreaLTC2=ae.LTC_FLOAT_2):(n.rectAreaLTC1=ae.LTC_HALF_1,n.rectAreaLTC2=ae.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;const L=n.hash;(L.directionalLength!==f||L.pointLength!==g||L.spotLength!==_||L.rectAreaLength!==m||L.hemiLength!==p||L.numDirectionalShadows!==S||L.numPointShadows!==x||L.numSpotShadows!==w||L.numSpotMaps!==I||L.numLightProbes!==A)&&(n.directional.length=f,n.spot.length=_,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=w,n.spotShadowMap.length=w,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=w+I-C,n.spotLightMap.length=I,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=A,L.directionalLength=f,L.pointLength=g,L.spotLength=_,L.rectAreaLength=m,L.hemiLength=p,L.numDirectionalShadows=S,L.numPointShadows=x,L.numSpotShadows=w,L.numSpotMaps=I,L.numLightProbes=A,n.version=Bm++)}function c(l,h){let u=0,d=0,f=0,g=0,_=0;const m=h.matrixWorldInverse;for(let p=0,S=l.length;p<S;p++){const x=l[p];if(x.isDirectionalLight){const w=n.directional[u];w.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(m),u++}else if(x.isSpotLight){const w=n.spot[f];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(m),w.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),w.direction.sub(i),w.direction.transformDirection(m),f++}else if(x.isRectAreaLight){const w=n.rectArea[g];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(m),a.identity(),s.copy(x.matrixWorld),s.premultiply(m),a.extractRotation(s),w.halfWidth.set(x.width*.5,0,0),w.halfHeight.set(0,x.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),g++}else if(x.isPointLight){const w=n.point[d];w.position.setFromMatrixPosition(x.matrixWorld),w.position.applyMatrix4(m),d++}else if(x.isHemisphereLight){const w=n.hemi[_];w.direction.setFromMatrixPosition(x.matrixWorld),w.direction.transformDirection(m),_++}}}return{setup:o,setupView:c,state:n}}function Wo(r){const e=new Hm(r),t=[],n=[];function i(h){l.camera=h,t.length=0,n.length=0}function s(h){t.push(h)}function a(h){n.push(h)}function o(){e.setup(t)}function c(h){e.setupView(t,h)}const l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:o,setupLightsView:c,pushLight:s,pushShadow:a}}function Gm(r){let e=new WeakMap;function t(i,s=0){const a=e.get(i);let o;return a===void 0?(o=new Wo(r),e.set(i,[o])):s>=a.length?(o=new Wo(r),a.push(o)):o=a[s],o}function n(){e=new WeakMap}return{get:t,dispose:n}}class Wm extends Mi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Bh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Xm extends Mi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const $m=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,jm=`uniform sampler2D shadow_pass;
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
}`;function qm(r,e,t){let n=new ca;const i=new Me,s=new Me,a=new et,o=new Wm({depthPacking:Vh}),c=new Xm,l={},h=t.maxTextureSize,u={[rn]:Et,[Et]:rn,[nn]:nn},d=new Mn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Me},radius:{value:4}},vertexShader:$m,fragmentShader:jm}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new vt;g.setAttribute("position",new Pt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new ut(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=cc;let p=this.type;this.render=function(C,A,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;const E=r.getRenderTarget(),M=r.getActiveCubeFace(),D=r.getActiveMipmapLevel(),X=r.state;X.setBlending(vn),X.buffers.color.setClear(1,1,1,1),X.buffers.depth.setTest(!0),X.setScissorTest(!1);const H=p!==tn&&this.type===tn,K=p===tn&&this.type!==tn;for(let Y=0,j=C.length;Y<j;Y++){const $=C[Y],W=$.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);const le=W.getFrameExtents();if(i.multiply(le),s.copy(W.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(s.x=Math.floor(h/le.x),i.x=s.x*le.x,W.mapSize.x=s.x),i.y>h&&(s.y=Math.floor(h/le.y),i.y=s.y*le.y,W.mapSize.y=s.y)),W.map===null||H===!0||K===!0){const me=this.type!==tn?{minFilter:kt,magFilter:kt}:{};W.map!==null&&W.map.dispose(),W.map=new kn(i.x,i.y,me),W.map.texture.name=$.name+".shadowMap",W.camera.updateProjectionMatrix()}r.setRenderTarget(W.map),r.clear();const ue=W.getViewportCount();for(let me=0;me<ue;me++){const Be=W.getViewport(me);a.set(s.x*Be.x,s.y*Be.y,s.x*Be.z,s.y*Be.w),X.viewport(a),W.updateMatrices($,me),n=W.getFrustum(),w(A,L,W.camera,$,this.type)}W.isPointLightShadow!==!0&&this.type===tn&&S(W,L),W.needsUpdate=!1}p=this.type,m.needsUpdate=!1,r.setRenderTarget(E,M,D)};function S(C,A){const L=e.update(_);d.defines.VSM_SAMPLES!==C.blurSamples&&(d.defines.VSM_SAMPLES=C.blurSamples,f.defines.VSM_SAMPLES=C.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new kn(i.x,i.y)),d.uniforms.shadow_pass.value=C.map.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,r.setRenderTarget(C.mapPass),r.clear(),r.renderBufferDirect(A,null,L,d,_,null),f.uniforms.shadow_pass.value=C.mapPass.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,r.setRenderTarget(C.map),r.clear(),r.renderBufferDirect(A,null,L,f,_,null)}function x(C,A,L,E){let M=null;const D=L.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(D!==void 0)M=D;else if(M=L.isPointLight===!0?c:o,r.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const X=M.uuid,H=A.uuid;let K=l[X];K===void 0&&(K={},l[X]=K);let Y=K[H];Y===void 0&&(Y=M.clone(),K[H]=Y,A.addEventListener("dispose",I)),M=Y}if(M.visible=A.visible,M.wireframe=A.wireframe,E===tn?M.side=A.shadowSide!==null?A.shadowSide:A.side:M.side=A.shadowSide!==null?A.shadowSide:u[A.side],M.alphaMap=A.alphaMap,M.alphaTest=A.alphaTest,M.map=A.map,M.clipShadows=A.clipShadows,M.clippingPlanes=A.clippingPlanes,M.clipIntersection=A.clipIntersection,M.displacementMap=A.displacementMap,M.displacementScale=A.displacementScale,M.displacementBias=A.displacementBias,M.wireframeLinewidth=A.wireframeLinewidth,M.linewidth=A.linewidth,L.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const X=r.properties.get(M);X.light=L}return M}function w(C,A,L,E,M){if(C.visible===!1)return;if(C.layers.test(A.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&M===tn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,C.matrixWorld);const H=e.update(C),K=C.material;if(Array.isArray(K)){const Y=H.groups;for(let j=0,$=Y.length;j<$;j++){const W=Y[j],le=K[W.materialIndex];if(le&&le.visible){const ue=x(C,le,E,M);C.onBeforeShadow(r,C,A,L,H,ue,W),r.renderBufferDirect(L,null,H,ue,C,W),C.onAfterShadow(r,C,A,L,H,ue,W)}}}else if(K.visible){const Y=x(C,K,E,M);C.onBeforeShadow(r,C,A,L,H,Y,null),r.renderBufferDirect(L,null,H,Y,C,null),C.onAfterShadow(r,C,A,L,H,Y,null)}}const X=C.children;for(let H=0,K=X.length;H<K;H++)w(X[H],A,L,E,M)}function I(C){C.target.removeEventListener("dispose",I);for(const L in l){const E=l[L],M=C.target.uuid;M in E&&(E[M].dispose(),delete E[M])}}}function Ym(r){function e(){let v=!1;const V=new et;let F=null;const G=new et(0,0,0,0);return{setMask:function(J){F!==J&&!v&&(r.colorMask(J,J,J,J),F=J)},setLocked:function(J){v=J},setClear:function(J,xe,Ae,it,ot){ot===!0&&(J*=it,xe*=it,Ae*=it),V.set(J,xe,Ae,it),G.equals(V)===!1&&(r.clearColor(J,xe,Ae,it),G.copy(V))},reset:function(){v=!1,F=null,G.set(-1,0,0,0)}}}function t(){let v=!1,V=null,F=null,G=null;return{setTest:function(J){J?de(r.DEPTH_TEST):oe(r.DEPTH_TEST)},setMask:function(J){V!==J&&!v&&(r.depthMask(J),V=J)},setFunc:function(J){if(F!==J){switch(J){case fh:r.depthFunc(r.NEVER);break;case ph:r.depthFunc(r.ALWAYS);break;case mh:r.depthFunc(r.LESS);break;case Is:r.depthFunc(r.LEQUAL);break;case gh:r.depthFunc(r.EQUAL);break;case _h:r.depthFunc(r.GEQUAL);break;case vh:r.depthFunc(r.GREATER);break;case xh:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}F=J}},setLocked:function(J){v=J},setClear:function(J){G!==J&&(r.clearDepth(J),G=J)},reset:function(){v=!1,V=null,F=null,G=null}}}function n(){let v=!1,V=null,F=null,G=null,J=null,xe=null,Ae=null,it=null,ot=null;return{setTest:function(Xe){v||(Xe?de(r.STENCIL_TEST):oe(r.STENCIL_TEST))},setMask:function(Xe){V!==Xe&&!v&&(r.stencilMask(Xe),V=Xe)},setFunc:function(Xe,ct,lt){(F!==Xe||G!==ct||J!==lt)&&(r.stencilFunc(Xe,ct,lt),F=Xe,G=ct,J=lt)},setOp:function(Xe,ct,lt){(xe!==Xe||Ae!==ct||it!==lt)&&(r.stencilOp(Xe,ct,lt),xe=Xe,Ae=ct,it=lt)},setLocked:function(Xe){v=Xe},setClear:function(Xe){ot!==Xe&&(r.clearStencil(Xe),ot=Xe)},reset:function(){v=!1,V=null,F=null,G=null,J=null,xe=null,Ae=null,it=null,ot=null}}}const i=new e,s=new t,a=new n,o=new WeakMap,c=new WeakMap;let l={},h={},u=new WeakMap,d=[],f=null,g=!1,_=null,m=null,p=null,S=null,x=null,w=null,I=null,C=new pe(0,0,0),A=0,L=!1,E=null,M=null,D=null,X=null,H=null;const K=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let Y=!1,j=0;const $=r.getParameter(r.VERSION);$.indexOf("WebGL")!==-1?(j=parseFloat(/^WebGL (\d)/.exec($)[1]),Y=j>=1):$.indexOf("OpenGL ES")!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),Y=j>=2);let W=null,le={};const ue=r.getParameter(r.SCISSOR_BOX),me=r.getParameter(r.VIEWPORT),Be=new et().fromArray(ue),We=new et().fromArray(me);function q(v,V,F,G){const J=new Uint8Array(4),xe=r.createTexture();r.bindTexture(v,xe),r.texParameteri(v,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(v,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let Ae=0;Ae<F;Ae++)v===r.TEXTURE_3D||v===r.TEXTURE_2D_ARRAY?r.texImage3D(V,0,r.RGBA,1,1,G,0,r.RGBA,r.UNSIGNED_BYTE,J):r.texImage2D(V+Ae,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,J);return xe}const te={};te[r.TEXTURE_2D]=q(r.TEXTURE_2D,r.TEXTURE_2D,1),te[r.TEXTURE_CUBE_MAP]=q(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),te[r.TEXTURE_2D_ARRAY]=q(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),te[r.TEXTURE_3D]=q(r.TEXTURE_3D,r.TEXTURE_3D,1,1),i.setClear(0,0,0,1),s.setClear(1),a.setClear(0),de(r.DEPTH_TEST),s.setFunc(Is),Se(!1),Ge(wa),de(r.CULL_FACE),ke(vn);function de(v){l[v]!==!0&&(r.enable(v),l[v]=!0)}function oe(v){l[v]!==!1&&(r.disable(v),l[v]=!1)}function Oe(v,V){return h[v]!==V?(r.bindFramebuffer(v,V),h[v]=V,v===r.DRAW_FRAMEBUFFER&&(h[r.FRAMEBUFFER]=V),v===r.FRAMEBUFFER&&(h[r.DRAW_FRAMEBUFFER]=V),!0):!1}function Ce(v,V){let F=d,G=!1;if(v){F=u.get(V),F===void 0&&(F=[],u.set(V,F));const J=v.textures;if(F.length!==J.length||F[0]!==r.COLOR_ATTACHMENT0){for(let xe=0,Ae=J.length;xe<Ae;xe++)F[xe]=r.COLOR_ATTACHMENT0+xe;F.length=J.length,G=!0}}else F[0]!==r.BACK&&(F[0]=r.BACK,G=!0);G&&r.drawBuffers(F)}function Ve(v){return f!==v?(r.useProgram(v),f=v,!0):!1}const N={[Dn]:r.FUNC_ADD,[Kl]:r.FUNC_SUBTRACT,[Zl]:r.FUNC_REVERSE_SUBTRACT};N[Jl]=r.MIN,N[Ql]=r.MAX;const He={[eh]:r.ZERO,[th]:r.ONE,[nh]:r.SRC_COLOR,[Vr]:r.SRC_ALPHA,[ch]:r.SRC_ALPHA_SATURATE,[ah]:r.DST_COLOR,[sh]:r.DST_ALPHA,[ih]:r.ONE_MINUS_SRC_COLOR,[Hr]:r.ONE_MINUS_SRC_ALPHA,[oh]:r.ONE_MINUS_DST_COLOR,[rh]:r.ONE_MINUS_DST_ALPHA,[lh]:r.CONSTANT_COLOR,[hh]:r.ONE_MINUS_CONSTANT_COLOR,[uh]:r.CONSTANT_ALPHA,[dh]:r.ONE_MINUS_CONSTANT_ALPHA};function ke(v,V,F,G,J,xe,Ae,it,ot,Xe){if(v===vn){g===!0&&(oe(r.BLEND),g=!1);return}if(g===!1&&(de(r.BLEND),g=!0),v!==Yl){if(v!==_||Xe!==L){if((m!==Dn||x!==Dn)&&(r.blendEquation(r.FUNC_ADD),m=Dn,x=Dn),Xe)switch(v){case ui:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Bi:r.blendFunc(r.ONE,r.ONE);break;case Ta:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Aa:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",v);break}else switch(v){case ui:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Bi:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case Ta:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Aa:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",v);break}p=null,S=null,w=null,I=null,C.set(0,0,0),A=0,_=v,L=Xe}return}J=J||V,xe=xe||F,Ae=Ae||G,(V!==m||J!==x)&&(r.blendEquationSeparate(N[V],N[J]),m=V,x=J),(F!==p||G!==S||xe!==w||Ae!==I)&&(r.blendFuncSeparate(He[F],He[G],He[xe],He[Ae]),p=F,S=G,w=xe,I=Ae),(it.equals(C)===!1||ot!==A)&&(r.blendColor(it.r,it.g,it.b,ot),C.copy(it),A=ot),_=v,L=!1}function Ze(v,V){v.side===nn?oe(r.CULL_FACE):de(r.CULL_FACE);let F=v.side===Et;V&&(F=!F),Se(F),v.blending===ui&&v.transparent===!1?ke(vn):ke(v.blending,v.blendEquation,v.blendSrc,v.blendDst,v.blendEquationAlpha,v.blendSrcAlpha,v.blendDstAlpha,v.blendColor,v.blendAlpha,v.premultipliedAlpha),s.setFunc(v.depthFunc),s.setTest(v.depthTest),s.setMask(v.depthWrite),i.setMask(v.colorWrite);const G=v.stencilWrite;a.setTest(G),G&&(a.setMask(v.stencilWriteMask),a.setFunc(v.stencilFunc,v.stencilRef,v.stencilFuncMask),a.setOp(v.stencilFail,v.stencilZFail,v.stencilZPass)),Re(v.polygonOffset,v.polygonOffsetFactor,v.polygonOffsetUnits),v.alphaToCoverage===!0?de(r.SAMPLE_ALPHA_TO_COVERAGE):oe(r.SAMPLE_ALPHA_TO_COVERAGE)}function Se(v){E!==v&&(v?r.frontFace(r.CW):r.frontFace(r.CCW),E=v)}function Ge(v){v!==jl?(de(r.CULL_FACE),v!==M&&(v===wa?r.cullFace(r.BACK):v===ql?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):oe(r.CULL_FACE),M=v}function Fe(v){v!==D&&(Y&&r.lineWidth(v),D=v)}function Re(v,V,F){v?(de(r.POLYGON_OFFSET_FILL),(X!==V||H!==F)&&(r.polygonOffset(V,F),X=V,H=F)):oe(r.POLYGON_OFFSET_FILL)}function tt(v){v?de(r.SCISSOR_TEST):oe(r.SCISSOR_TEST)}function R(v){v===void 0&&(v=r.TEXTURE0+K-1),W!==v&&(r.activeTexture(v),W=v)}function y(v,V,F){F===void 0&&(W===null?F=r.TEXTURE0+K-1:F=W);let G=le[F];G===void 0&&(G={type:void 0,texture:void 0},le[F]=G),(G.type!==v||G.texture!==V)&&(W!==F&&(r.activeTexture(F),W=F),r.bindTexture(v,V||te[v]),G.type=v,G.texture=V)}function B(){const v=le[W];v!==void 0&&v.type!==void 0&&(r.bindTexture(v.type,null),v.type=void 0,v.texture=void 0)}function Z(){try{r.compressedTexImage2D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Q(){try{r.compressedTexImage3D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function ee(){try{r.texSubImage2D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function ve(){try{r.texSubImage3D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function re(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function se(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Pe(){try{r.texStorage2D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function ne(){try{r.texStorage3D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function ge(){try{r.texImage2D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function ze(){try{r.texImage3D.apply(r,arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Ee(v){Be.equals(v)===!1&&(r.scissor(v.x,v.y,v.z,v.w),Be.copy(v))}function ce(v){We.equals(v)===!1&&(r.viewport(v.x,v.y,v.z,v.w),We.copy(v))}function Ie(v,V){let F=c.get(V);F===void 0&&(F=new WeakMap,c.set(V,F));let G=F.get(v);G===void 0&&(G=r.getUniformBlockIndex(V,v.name),F.set(v,G))}function Le(v,V){const G=c.get(V).get(v);o.get(V)!==G&&(r.uniformBlockBinding(V,G,v.__bindingPointIndex),o.set(V,G))}function nt(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),l={},W=null,le={},h={},u=new WeakMap,d=[],f=null,g=!1,_=null,m=null,p=null,S=null,x=null,w=null,I=null,C=new pe(0,0,0),A=0,L=!1,E=null,M=null,D=null,X=null,H=null,Be.set(0,0,r.canvas.width,r.canvas.height),We.set(0,0,r.canvas.width,r.canvas.height),i.reset(),s.reset(),a.reset()}return{buffers:{color:i,depth:s,stencil:a},enable:de,disable:oe,bindFramebuffer:Oe,drawBuffers:Ce,useProgram:Ve,setBlending:ke,setMaterial:Ze,setFlipSided:Se,setCullFace:Ge,setLineWidth:Fe,setPolygonOffset:Re,setScissorTest:tt,activeTexture:R,bindTexture:y,unbindTexture:B,compressedTexImage2D:Z,compressedTexImage3D:Q,texImage2D:ge,texImage3D:ze,updateUBOMapping:Ie,uniformBlockBinding:Le,texStorage2D:Pe,texStorage3D:ne,texSubImage2D:ee,texSubImage3D:ve,compressedTexSubImage2D:re,compressedTexSubImage3D:se,scissor:Ee,viewport:ce,reset:nt}}function Km(r,e,t,n,i,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Me,h=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,y){return f?new OffscreenCanvas(R,y):Fs("canvas")}function _(R,y,B){let Z=1;const Q=tt(R);if((Q.width>B||Q.height>B)&&(Z=B/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const ee=Math.floor(Z*Q.width),ve=Math.floor(Z*Q.height);u===void 0&&(u=g(ee,ve));const re=y?g(ee,ve):u;return re.width=ee,re.height=ve,re.getContext("2d").drawImage(R,0,0,ee,ve),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+ee+"x"+ve+")."),re}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),R;return R}function m(R){return R.generateMipmaps&&R.minFilter!==kt&&R.minFilter!==Gt}function p(R){r.generateMipmap(R)}function S(R,y,B,Z,Q=!1){if(R!==null){if(r[R]!==void 0)return r[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ee=y;if(y===r.RED&&(B===r.FLOAT&&(ee=r.R32F),B===r.HALF_FLOAT&&(ee=r.R16F),B===r.UNSIGNED_BYTE&&(ee=r.R8)),y===r.RED_INTEGER&&(B===r.UNSIGNED_BYTE&&(ee=r.R8UI),B===r.UNSIGNED_SHORT&&(ee=r.R16UI),B===r.UNSIGNED_INT&&(ee=r.R32UI),B===r.BYTE&&(ee=r.R8I),B===r.SHORT&&(ee=r.R16I),B===r.INT&&(ee=r.R32I)),y===r.RG&&(B===r.FLOAT&&(ee=r.RG32F),B===r.HALF_FLOAT&&(ee=r.RG16F),B===r.UNSIGNED_BYTE&&(ee=r.RG8)),y===r.RG_INTEGER&&(B===r.UNSIGNED_BYTE&&(ee=r.RG8UI),B===r.UNSIGNED_SHORT&&(ee=r.RG16UI),B===r.UNSIGNED_INT&&(ee=r.RG32UI),B===r.BYTE&&(ee=r.RG8I),B===r.SHORT&&(ee=r.RG16I),B===r.INT&&(ee=r.RG32I)),y===r.RGB&&B===r.UNSIGNED_INT_5_9_9_9_REV&&(ee=r.RGB9_E5),y===r.RGBA){const ve=Q?Ds:qe.getTransfer(Z);B===r.FLOAT&&(ee=r.RGBA32F),B===r.HALF_FLOAT&&(ee=r.RGBA16F),B===r.UNSIGNED_BYTE&&(ee=ve===Je?r.SRGB8_ALPHA8:r.RGBA8),B===r.UNSIGNED_SHORT_4_4_4_4&&(ee=r.RGBA4),B===r.UNSIGNED_SHORT_5_5_5_1&&(ee=r.RGB5_A1)}return(ee===r.R16F||ee===r.R32F||ee===r.RG16F||ee===r.RG32F||ee===r.RGBA16F||ee===r.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function x(R,y){let B;return R?y===null||y===_i||y===vi?B=r.DEPTH24_STENCIL8:y===_n?B=r.DEPTH32F_STENCIL8:y===Ls&&(B=r.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===_i||y===vi?B=r.DEPTH_COMPONENT24:y===_n?B=r.DEPTH_COMPONENT32F:y===Ls&&(B=r.DEPTH_COMPONENT16),B}function w(R,y){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==kt&&R.minFilter!==Gt?Math.log2(Math.max(y.width,y.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?y.mipmaps.length:1}function I(R){const y=R.target;y.removeEventListener("dispose",I),A(y),y.isVideoTexture&&h.delete(y)}function C(R){const y=R.target;y.removeEventListener("dispose",C),E(y)}function A(R){const y=n.get(R);if(y.__webglInit===void 0)return;const B=R.source,Z=d.get(B);if(Z){const Q=Z[y.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&L(R),Object.keys(Z).length===0&&d.delete(B)}n.remove(R)}function L(R){const y=n.get(R);r.deleteTexture(y.__webglTexture);const B=R.source,Z=d.get(B);delete Z[y.__cacheKey],a.memory.textures--}function E(R){const y=n.get(R);if(R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(y.__webglFramebuffer[Z]))for(let Q=0;Q<y.__webglFramebuffer[Z].length;Q++)r.deleteFramebuffer(y.__webglFramebuffer[Z][Q]);else r.deleteFramebuffer(y.__webglFramebuffer[Z]);y.__webglDepthbuffer&&r.deleteRenderbuffer(y.__webglDepthbuffer[Z])}else{if(Array.isArray(y.__webglFramebuffer))for(let Z=0;Z<y.__webglFramebuffer.length;Z++)r.deleteFramebuffer(y.__webglFramebuffer[Z]);else r.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&r.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&r.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let Z=0;Z<y.__webglColorRenderbuffer.length;Z++)y.__webglColorRenderbuffer[Z]&&r.deleteRenderbuffer(y.__webglColorRenderbuffer[Z]);y.__webglDepthRenderbuffer&&r.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const B=R.textures;for(let Z=0,Q=B.length;Z<Q;Z++){const ee=n.get(B[Z]);ee.__webglTexture&&(r.deleteTexture(ee.__webglTexture),a.memory.textures--),n.remove(B[Z])}n.remove(R)}let M=0;function D(){M=0}function X(){const R=M;return R>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+i.maxTextures),M+=1,R}function H(R){const y=[];return y.push(R.wrapS),y.push(R.wrapT),y.push(R.wrapR||0),y.push(R.magFilter),y.push(R.minFilter),y.push(R.anisotropy),y.push(R.internalFormat),y.push(R.format),y.push(R.type),y.push(R.generateMipmaps),y.push(R.premultiplyAlpha),y.push(R.flipY),y.push(R.unpackAlignment),y.push(R.colorSpace),y.join()}function K(R,y){const B=n.get(R);if(R.isVideoTexture&&Fe(R),R.isRenderTargetTexture===!1&&R.version>0&&B.__version!==R.version){const Z=R.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{We(B,R,y);return}}t.bindTexture(r.TEXTURE_2D,B.__webglTexture,r.TEXTURE0+y)}function Y(R,y){const B=n.get(R);if(R.version>0&&B.__version!==R.version){We(B,R,y);return}t.bindTexture(r.TEXTURE_2D_ARRAY,B.__webglTexture,r.TEXTURE0+y)}function j(R,y){const B=n.get(R);if(R.version>0&&B.__version!==R.version){We(B,R,y);return}t.bindTexture(r.TEXTURE_3D,B.__webglTexture,r.TEXTURE0+y)}function $(R,y){const B=n.get(R);if(R.version>0&&B.__version!==R.version){q(B,R,y);return}t.bindTexture(r.TEXTURE_CUBE_MAP,B.__webglTexture,r.TEXTURE0+y)}const W={[Xr]:r.REPEAT,[On]:r.CLAMP_TO_EDGE,[$r]:r.MIRRORED_REPEAT},le={[kt]:r.NEAREST,[Rh]:r.NEAREST_MIPMAP_NEAREST,[qi]:r.NEAREST_MIPMAP_LINEAR,[Gt]:r.LINEAR,[er]:r.LINEAR_MIPMAP_NEAREST,[Fn]:r.LINEAR_MIPMAP_LINEAR},ue={[Gh]:r.NEVER,[Yh]:r.ALWAYS,[Wh]:r.LESS,[xc]:r.LEQUAL,[Xh]:r.EQUAL,[qh]:r.GEQUAL,[$h]:r.GREATER,[jh]:r.NOTEQUAL};function me(R,y){if(y.type===_n&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===Gt||y.magFilter===er||y.magFilter===qi||y.magFilter===Fn||y.minFilter===Gt||y.minFilter===er||y.minFilter===qi||y.minFilter===Fn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(R,r.TEXTURE_WRAP_S,W[y.wrapS]),r.texParameteri(R,r.TEXTURE_WRAP_T,W[y.wrapT]),(R===r.TEXTURE_3D||R===r.TEXTURE_2D_ARRAY)&&r.texParameteri(R,r.TEXTURE_WRAP_R,W[y.wrapR]),r.texParameteri(R,r.TEXTURE_MAG_FILTER,le[y.magFilter]),r.texParameteri(R,r.TEXTURE_MIN_FILTER,le[y.minFilter]),y.compareFunction&&(r.texParameteri(R,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(R,r.TEXTURE_COMPARE_FUNC,ue[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===kt||y.minFilter!==qi&&y.minFilter!==Fn||y.type===_n&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){const B=e.get("EXT_texture_filter_anisotropic");r.texParameterf(R,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,i.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function Be(R,y){let B=!1;R.__webglInit===void 0&&(R.__webglInit=!0,y.addEventListener("dispose",I));const Z=y.source;let Q=d.get(Z);Q===void 0&&(Q={},d.set(Z,Q));const ee=H(y);if(ee!==R.__cacheKey){Q[ee]===void 0&&(Q[ee]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,B=!0),Q[ee].usedTimes++;const ve=Q[R.__cacheKey];ve!==void 0&&(Q[R.__cacheKey].usedTimes--,ve.usedTimes===0&&L(y)),R.__cacheKey=ee,R.__webglTexture=Q[ee].texture}return B}function We(R,y,B){let Z=r.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(Z=r.TEXTURE_2D_ARRAY),y.isData3DTexture&&(Z=r.TEXTURE_3D);const Q=Be(R,y),ee=y.source;t.bindTexture(Z,R.__webglTexture,r.TEXTURE0+B);const ve=n.get(ee);if(ee.version!==ve.__version||Q===!0){t.activeTexture(r.TEXTURE0+B);const re=qe.getPrimaries(qe.workingColorSpace),se=y.colorSpace===gn?null:qe.getPrimaries(y.colorSpace),Pe=y.colorSpace===gn||re===se?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,y.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,y.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe);let ne=_(y.image,!1,i.maxTextureSize);ne=Re(y,ne);const ge=s.convert(y.format,y.colorSpace),ze=s.convert(y.type);let Ee=S(y.internalFormat,ge,ze,y.colorSpace,y.isVideoTexture);me(Z,y);let ce;const Ie=y.mipmaps,Le=y.isVideoTexture!==!0,nt=ve.__version===void 0||Q===!0,v=ee.dataReady,V=w(y,ne);if(y.isDepthTexture)Ee=x(y.format===xi,y.type),nt&&(Le?t.texStorage2D(r.TEXTURE_2D,1,Ee,ne.width,ne.height):t.texImage2D(r.TEXTURE_2D,0,Ee,ne.width,ne.height,0,ge,ze,null));else if(y.isDataTexture)if(Ie.length>0){Le&&nt&&t.texStorage2D(r.TEXTURE_2D,V,Ee,Ie[0].width,Ie[0].height);for(let F=0,G=Ie.length;F<G;F++)ce=Ie[F],Le?v&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,ge,ze,ce.data):t.texImage2D(r.TEXTURE_2D,F,Ee,ce.width,ce.height,0,ge,ze,ce.data);y.generateMipmaps=!1}else Le?(nt&&t.texStorage2D(r.TEXTURE_2D,V,Ee,ne.width,ne.height),v&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,ne.width,ne.height,ge,ze,ne.data)):t.texImage2D(r.TEXTURE_2D,0,Ee,ne.width,ne.height,0,ge,ze,ne.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Le&&nt&&t.texStorage3D(r.TEXTURE_2D_ARRAY,V,Ee,Ie[0].width,Ie[0].height,ne.depth);for(let F=0,G=Ie.length;F<G;F++)if(ce=Ie[F],y.format!==jt)if(ge!==null)if(Le){if(v)if(y.layerUpdates.size>0){for(const J of y.layerUpdates){const xe=ce.width*ce.height;t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,J,ce.width,ce.height,1,ge,ce.data.slice(xe*J,xe*(J+1)),0,0)}y.clearLayerUpdates()}else t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,0,ce.width,ce.height,ne.depth,ge,ce.data,0,0)}else t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,F,Ee,ce.width,ce.height,ne.depth,0,ce.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Le?v&&t.texSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,0,ce.width,ce.height,ne.depth,ge,ze,ce.data):t.texImage3D(r.TEXTURE_2D_ARRAY,F,Ee,ce.width,ce.height,ne.depth,0,ge,ze,ce.data)}else{Le&&nt&&t.texStorage2D(r.TEXTURE_2D,V,Ee,Ie[0].width,Ie[0].height);for(let F=0,G=Ie.length;F<G;F++)ce=Ie[F],y.format!==jt?ge!==null?Le?v&&t.compressedTexSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,ge,ce.data):t.compressedTexImage2D(r.TEXTURE_2D,F,Ee,ce.width,ce.height,0,ce.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Le?v&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,ge,ze,ce.data):t.texImage2D(r.TEXTURE_2D,F,Ee,ce.width,ce.height,0,ge,ze,ce.data)}else if(y.isDataArrayTexture)if(Le){if(nt&&t.texStorage3D(r.TEXTURE_2D_ARRAY,V,Ee,ne.width,ne.height,ne.depth),v)if(y.layerUpdates.size>0){let F;switch(ze){case r.UNSIGNED_BYTE:switch(ge){case r.ALPHA:F=1;break;case r.LUMINANCE:F=1;break;case r.LUMINANCE_ALPHA:F=2;break;case r.RGB:F=3;break;case r.RGBA:F=4;break;default:throw new Error(`Unknown texel size for format ${ge}.`)}break;case r.UNSIGNED_SHORT_4_4_4_4:case r.UNSIGNED_SHORT_5_5_5_1:case r.UNSIGNED_SHORT_5_6_5:F=1;break;default:throw new Error(`Unknown texel size for type ${ze}.`)}const G=ne.width*ne.height*F;for(const J of y.layerUpdates)t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,J,ne.width,ne.height,1,ge,ze,ne.data.slice(G*J,G*(J+1)));y.clearLayerUpdates()}else t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,ge,ze,ne.data)}else t.texImage3D(r.TEXTURE_2D_ARRAY,0,Ee,ne.width,ne.height,ne.depth,0,ge,ze,ne.data);else if(y.isData3DTexture)Le?(nt&&t.texStorage3D(r.TEXTURE_3D,V,Ee,ne.width,ne.height,ne.depth),v&&t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,ge,ze,ne.data)):t.texImage3D(r.TEXTURE_3D,0,Ee,ne.width,ne.height,ne.depth,0,ge,ze,ne.data);else if(y.isFramebufferTexture){if(nt)if(Le)t.texStorage2D(r.TEXTURE_2D,V,Ee,ne.width,ne.height);else{let F=ne.width,G=ne.height;for(let J=0;J<V;J++)t.texImage2D(r.TEXTURE_2D,J,Ee,F,G,0,ge,ze,null),F>>=1,G>>=1}}else if(Ie.length>0){if(Le&&nt){const F=tt(Ie[0]);t.texStorage2D(r.TEXTURE_2D,V,Ee,F.width,F.height)}for(let F=0,G=Ie.length;F<G;F++)ce=Ie[F],Le?v&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,ge,ze,ce):t.texImage2D(r.TEXTURE_2D,F,Ee,ge,ze,ce);y.generateMipmaps=!1}else if(Le){if(nt){const F=tt(ne);t.texStorage2D(r.TEXTURE_2D,V,Ee,F.width,F.height)}v&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,ge,ze,ne)}else t.texImage2D(r.TEXTURE_2D,0,Ee,ge,ze,ne);m(y)&&p(Z),ve.__version=ee.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function q(R,y,B){if(y.image.length!==6)return;const Z=Be(R,y),Q=y.source;t.bindTexture(r.TEXTURE_CUBE_MAP,R.__webglTexture,r.TEXTURE0+B);const ee=n.get(Q);if(Q.version!==ee.__version||Z===!0){t.activeTexture(r.TEXTURE0+B);const ve=qe.getPrimaries(qe.workingColorSpace),re=y.colorSpace===gn?null:qe.getPrimaries(y.colorSpace),se=y.colorSpace===gn||ve===re?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,y.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,y.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,se);const Pe=y.isCompressedTexture||y.image[0].isCompressedTexture,ne=y.image[0]&&y.image[0].isDataTexture,ge=[];for(let G=0;G<6;G++)!Pe&&!ne?ge[G]=_(y.image[G],!0,i.maxCubemapSize):ge[G]=ne?y.image[G].image:y.image[G],ge[G]=Re(y,ge[G]);const ze=ge[0],Ee=s.convert(y.format,y.colorSpace),ce=s.convert(y.type),Ie=S(y.internalFormat,Ee,ce,y.colorSpace),Le=y.isVideoTexture!==!0,nt=ee.__version===void 0||Z===!0,v=Q.dataReady;let V=w(y,ze);me(r.TEXTURE_CUBE_MAP,y);let F;if(Pe){Le&&nt&&t.texStorage2D(r.TEXTURE_CUBE_MAP,V,Ie,ze.width,ze.height);for(let G=0;G<6;G++){F=ge[G].mipmaps;for(let J=0;J<F.length;J++){const xe=F[J];y.format!==jt?Ee!==null?Le?v&&t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J,0,0,xe.width,xe.height,Ee,xe.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J,Ie,xe.width,xe.height,0,xe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Le?v&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J,0,0,xe.width,xe.height,Ee,ce,xe.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J,Ie,xe.width,xe.height,0,Ee,ce,xe.data)}}}else{if(F=y.mipmaps,Le&&nt){F.length>0&&V++;const G=tt(ge[0]);t.texStorage2D(r.TEXTURE_CUBE_MAP,V,Ie,G.width,G.height)}for(let G=0;G<6;G++)if(ne){Le?v&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,0,0,ge[G].width,ge[G].height,Ee,ce,ge[G].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,Ie,ge[G].width,ge[G].height,0,Ee,ce,ge[G].data);for(let J=0;J<F.length;J++){const Ae=F[J].image[G].image;Le?v&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J+1,0,0,Ae.width,Ae.height,Ee,ce,Ae.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J+1,Ie,Ae.width,Ae.height,0,Ee,ce,Ae.data)}}else{Le?v&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,0,0,Ee,ce,ge[G]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,Ie,Ee,ce,ge[G]);for(let J=0;J<F.length;J++){const xe=F[J];Le?v&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J+1,0,0,Ee,ce,xe.image[G]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J+1,Ie,Ee,ce,xe.image[G])}}}m(y)&&p(r.TEXTURE_CUBE_MAP),ee.__version=Q.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function te(R,y,B,Z,Q,ee){const ve=s.convert(B.format,B.colorSpace),re=s.convert(B.type),se=S(B.internalFormat,ve,re,B.colorSpace);if(!n.get(y).__hasExternalTextures){const ne=Math.max(1,y.width>>ee),ge=Math.max(1,y.height>>ee);Q===r.TEXTURE_3D||Q===r.TEXTURE_2D_ARRAY?t.texImage3D(Q,ee,se,ne,ge,y.depth,0,ve,re,null):t.texImage2D(Q,ee,se,ne,ge,0,ve,re,null)}t.bindFramebuffer(r.FRAMEBUFFER,R),Ge(y)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Z,Q,n.get(B).__webglTexture,0,Se(y)):(Q===r.TEXTURE_2D||Q>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,Z,Q,n.get(B).__webglTexture,ee),t.bindFramebuffer(r.FRAMEBUFFER,null)}function de(R,y,B){if(r.bindRenderbuffer(r.RENDERBUFFER,R),y.depthBuffer){const Z=y.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,ee=x(y.stencilBuffer,Q),ve=y.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,re=Se(y);Ge(y)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,re,ee,y.width,y.height):B?r.renderbufferStorageMultisample(r.RENDERBUFFER,re,ee,y.width,y.height):r.renderbufferStorage(r.RENDERBUFFER,ee,y.width,y.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,ve,r.RENDERBUFFER,R)}else{const Z=y.textures;for(let Q=0;Q<Z.length;Q++){const ee=Z[Q],ve=s.convert(ee.format,ee.colorSpace),re=s.convert(ee.type),se=S(ee.internalFormat,ve,re,ee.colorSpace),Pe=Se(y);B&&Ge(y)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,Pe,se,y.width,y.height):Ge(y)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Pe,se,y.width,y.height):r.renderbufferStorage(r.RENDERBUFFER,se,y.width,y.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function oe(R,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,R),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(y.depthTexture).__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),K(y.depthTexture,0);const Z=n.get(y.depthTexture).__webglTexture,Q=Se(y);if(y.depthTexture.format===di)Ge(y)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0,Q):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0);else if(y.depthTexture.format===xi)Ge(y)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0,Q):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function Oe(R){const y=n.get(R),B=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!y.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");oe(y.__webglFramebuffer,R)}else if(B){y.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)t.bindFramebuffer(r.FRAMEBUFFER,y.__webglFramebuffer[Z]),y.__webglDepthbuffer[Z]=r.createRenderbuffer(),de(y.__webglDepthbuffer[Z],R,!1)}else t.bindFramebuffer(r.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer=r.createRenderbuffer(),de(y.__webglDepthbuffer,R,!1);t.bindFramebuffer(r.FRAMEBUFFER,null)}function Ce(R,y,B){const Z=n.get(R);y!==void 0&&te(Z.__webglFramebuffer,R,R.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),B!==void 0&&Oe(R)}function Ve(R){const y=R.texture,B=n.get(R),Z=n.get(y);R.addEventListener("dispose",C);const Q=R.textures,ee=R.isWebGLCubeRenderTarget===!0,ve=Q.length>1;if(ve||(Z.__webglTexture===void 0&&(Z.__webglTexture=r.createTexture()),Z.__version=y.version,a.memory.textures++),ee){B.__webglFramebuffer=[];for(let re=0;re<6;re++)if(y.mipmaps&&y.mipmaps.length>0){B.__webglFramebuffer[re]=[];for(let se=0;se<y.mipmaps.length;se++)B.__webglFramebuffer[re][se]=r.createFramebuffer()}else B.__webglFramebuffer[re]=r.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){B.__webglFramebuffer=[];for(let re=0;re<y.mipmaps.length;re++)B.__webglFramebuffer[re]=r.createFramebuffer()}else B.__webglFramebuffer=r.createFramebuffer();if(ve)for(let re=0,se=Q.length;re<se;re++){const Pe=n.get(Q[re]);Pe.__webglTexture===void 0&&(Pe.__webglTexture=r.createTexture(),a.memory.textures++)}if(R.samples>0&&Ge(R)===!1){B.__webglMultisampledFramebuffer=r.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let re=0;re<Q.length;re++){const se=Q[re];B.__webglColorRenderbuffer[re]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,B.__webglColorRenderbuffer[re]);const Pe=s.convert(se.format,se.colorSpace),ne=s.convert(se.type),ge=S(se.internalFormat,Pe,ne,se.colorSpace,R.isXRRenderTarget===!0),ze=Se(R);r.renderbufferStorageMultisample(r.RENDERBUFFER,ze,ge,R.width,R.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+re,r.RENDERBUFFER,B.__webglColorRenderbuffer[re])}r.bindRenderbuffer(r.RENDERBUFFER,null),R.depthBuffer&&(B.__webglDepthRenderbuffer=r.createRenderbuffer(),de(B.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(ee){t.bindTexture(r.TEXTURE_CUBE_MAP,Z.__webglTexture),me(r.TEXTURE_CUBE_MAP,y);for(let re=0;re<6;re++)if(y.mipmaps&&y.mipmaps.length>0)for(let se=0;se<y.mipmaps.length;se++)te(B.__webglFramebuffer[re][se],R,y,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+re,se);else te(B.__webglFramebuffer[re],R,y,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+re,0);m(y)&&p(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ve){for(let re=0,se=Q.length;re<se;re++){const Pe=Q[re],ne=n.get(Pe);t.bindTexture(r.TEXTURE_2D,ne.__webglTexture),me(r.TEXTURE_2D,Pe),te(B.__webglFramebuffer,R,Pe,r.COLOR_ATTACHMENT0+re,r.TEXTURE_2D,0),m(Pe)&&p(r.TEXTURE_2D)}t.unbindTexture()}else{let re=r.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(re=R.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(re,Z.__webglTexture),me(re,y),y.mipmaps&&y.mipmaps.length>0)for(let se=0;se<y.mipmaps.length;se++)te(B.__webglFramebuffer[se],R,y,r.COLOR_ATTACHMENT0,re,se);else te(B.__webglFramebuffer,R,y,r.COLOR_ATTACHMENT0,re,0);m(y)&&p(re),t.unbindTexture()}R.depthBuffer&&Oe(R)}function N(R){const y=R.textures;for(let B=0,Z=y.length;B<Z;B++){const Q=y[B];if(m(Q)){const ee=R.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:r.TEXTURE_2D,ve=n.get(Q).__webglTexture;t.bindTexture(ee,ve),p(ee),t.unbindTexture()}}}const He=[],ke=[];function Ze(R){if(R.samples>0){if(Ge(R)===!1){const y=R.textures,B=R.width,Z=R.height;let Q=r.COLOR_BUFFER_BIT;const ee=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ve=n.get(R),re=y.length>1;if(re)for(let se=0;se<y.length;se++)t.bindFramebuffer(r.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,ve.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,ve.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,ve.__webglFramebuffer);for(let se=0;se<y.length;se++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(Q|=r.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(Q|=r.STENCIL_BUFFER_BIT)),re){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,ve.__webglColorRenderbuffer[se]);const Pe=n.get(y[se]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Pe,0)}r.blitFramebuffer(0,0,B,Z,0,0,B,Z,Q,r.NEAREST),c===!0&&(He.length=0,ke.length=0,He.push(r.COLOR_ATTACHMENT0+se),R.depthBuffer&&R.resolveDepthBuffer===!1&&(He.push(ee),ke.push(ee),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,ke)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,He))}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),re)for(let se=0;se<y.length;se++){t.bindFramebuffer(r.FRAMEBUFFER,ve.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.RENDERBUFFER,ve.__webglColorRenderbuffer[se]);const Pe=n.get(y[se]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,ve.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.TEXTURE_2D,Pe,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,ve.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&c){const y=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[y])}}}function Se(R){return Math.min(i.maxSamples,R.samples)}function Ge(R){const y=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Fe(R){const y=a.render.frame;h.get(R)!==y&&(h.set(R,y),R.update())}function Re(R,y){const B=R.colorSpace,Z=R.format,Q=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||B!==Sn&&B!==gn&&(qe.getTransfer(B)===Je?(Z!==jt||Q!==yn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),y}function tt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(l.width=R.naturalWidth||R.width,l.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(l.width=R.displayWidth,l.height=R.displayHeight):(l.width=R.width,l.height=R.height),l}this.allocateTextureUnit=X,this.resetTextureUnits=D,this.setTexture2D=K,this.setTexture2DArray=Y,this.setTexture3D=j,this.setTextureCube=$,this.rebindTextures=Ce,this.setupRenderTarget=Ve,this.updateRenderTargetMipmap=N,this.updateMultisampleRenderTarget=Ze,this.setupDepthRenderbuffer=Oe,this.setupFrameBufferTexture=te,this.useMultisampledRTT=Ge}function Zm(r,e){function t(n,i=gn){let s;const a=qe.getTransfer(i);if(n===yn)return r.UNSIGNED_BYTE;if(n===fc)return r.UNSIGNED_SHORT_4_4_4_4;if(n===pc)return r.UNSIGNED_SHORT_5_5_5_1;if(n===Lh)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===Ph)return r.BYTE;if(n===Ih)return r.SHORT;if(n===Ls)return r.UNSIGNED_SHORT;if(n===dc)return r.INT;if(n===_i)return r.UNSIGNED_INT;if(n===_n)return r.FLOAT;if(n===Hs)return r.HALF_FLOAT;if(n===Dh)return r.ALPHA;if(n===Nh)return r.RGB;if(n===jt)return r.RGBA;if(n===Uh)return r.LUMINANCE;if(n===Oh)return r.LUMINANCE_ALPHA;if(n===di)return r.DEPTH_COMPONENT;if(n===xi)return r.DEPTH_STENCIL;if(n===Fh)return r.RED;if(n===mc)return r.RED_INTEGER;if(n===zh)return r.RG;if(n===gc)return r.RG_INTEGER;if(n===_c)return r.RGBA_INTEGER;if(n===tr||n===nr||n===ir||n===sr)if(a===Je)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===tr)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===nr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ir)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===sr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===tr)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===nr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ir)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===sr)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ca||n===Ra||n===Pa||n===Ia)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===Ca)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ra)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Pa)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ia)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===La||n===Da||n===Na)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===La||n===Da)return a===Je?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===Na)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Ua||n===Oa||n===Fa||n===za||n===ka||n===Ba||n===Va||n===Ha||n===Ga||n===Wa||n===Xa||n===$a||n===ja||n===qa)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===Ua)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Oa)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Fa)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===za)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ka)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ba)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Va)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ha)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ga)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Wa)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Xa)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===$a)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ja)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===qa)return a===Je?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===rr||n===Ya||n===Ka)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===rr)return a===Je?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ya)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ka)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===kh||n===Za||n===Ja||n===Qa)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===rr)return s.COMPRESSED_RED_RGTC1_EXT;if(n===Za)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ja)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Qa)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===vi?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:t}}class Jm extends Rt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class li extends xt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Qm={type:"move"};class Ir{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new li,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new li,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new li,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,s=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const _ of e.hand.values()){const m=t.getJointPose(_,n),p=this._getHandJoint(l,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;l.inputState.pinching&&d>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Qm)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new li;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const eg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,tg=`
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

}`;class ng{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const i=new It,s=e.properties.get(i);s.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Mn({vertexShader:eg,fragmentShader:tg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ut(new Wi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}}class ig extends Vn{constructor(e,t){super();const n=this;let i=null,s=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,g=null;const _=new ng,m=t.getContextAttributes();let p=null,S=null;const x=[],w=[],I=new Me;let C=null;const A=new Rt;A.layers.enable(1),A.viewport=new et;const L=new Rt;L.layers.enable(2),L.viewport=new et;const E=[A,L],M=new Jm;M.layers.enable(1),M.layers.enable(2);let D=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let te=x[q];return te===void 0&&(te=new Ir,x[q]=te),te.getTargetRaySpace()},this.getControllerGrip=function(q){let te=x[q];return te===void 0&&(te=new Ir,x[q]=te),te.getGripSpace()},this.getHand=function(q){let te=x[q];return te===void 0&&(te=new Ir,x[q]=te),te.getHandSpace()};function H(q){const te=w.indexOf(q.inputSource);if(te===-1)return;const de=x[te];de!==void 0&&(de.update(q.inputSource,q.frame,l||a),de.dispatchEvent({type:q.type,data:q.inputSource}))}function K(){i.removeEventListener("select",H),i.removeEventListener("selectstart",H),i.removeEventListener("selectend",H),i.removeEventListener("squeeze",H),i.removeEventListener("squeezestart",H),i.removeEventListener("squeezeend",H),i.removeEventListener("end",K),i.removeEventListener("inputsourceschange",Y);for(let q=0;q<x.length;q++){const te=w[q];te!==null&&(w[q]=null,x[q].disconnect(te))}D=null,X=null,_.reset(),e.setRenderTarget(p),f=null,d=null,u=null,i=null,S=null,We.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(I.width,I.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){s=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(p=e.getRenderTarget(),i.addEventListener("select",H),i.addEventListener("selectstart",H),i.addEventListener("selectend",H),i.addEventListener("squeeze",H),i.addEventListener("squeezestart",H),i.addEventListener("squeezeend",H),i.addEventListener("end",K),i.addEventListener("inputsourceschange",Y),m.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(I),i.renderState.layers===void 0){const te={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(i,t,te),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),S=new kn(f.framebufferWidth,f.framebufferHeight,{format:jt,type:yn,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil})}else{let te=null,de=null,oe=null;m.depth&&(oe=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,te=m.stencil?xi:di,de=m.stencil?vi:_i);const Oe={colorFormat:t.RGBA8,depthFormat:oe,scaleFactor:s};u=new XRWebGLBinding(i,t),d=u.createProjectionLayer(Oe),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),S=new kn(d.textureWidth,d.textureHeight,{format:jt,type:yn,depthTexture:new Lc(d.textureWidth,d.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,te),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await i.requestReferenceSpace(o),We.setContext(i),We.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode};function Y(q){for(let te=0;te<q.removed.length;te++){const de=q.removed[te],oe=w.indexOf(de);oe>=0&&(w[oe]=null,x[oe].disconnect(de))}for(let te=0;te<q.added.length;te++){const de=q.added[te];let oe=w.indexOf(de);if(oe===-1){for(let Ce=0;Ce<x.length;Ce++)if(Ce>=w.length){w.push(de),oe=Ce;break}else if(w[Ce]===null){w[Ce]=de,oe=Ce;break}if(oe===-1)break}const Oe=x[oe];Oe&&Oe.connect(de)}}const j=new P,$=new P;function W(q,te,de){j.setFromMatrixPosition(te.matrixWorld),$.setFromMatrixPosition(de.matrixWorld);const oe=j.distanceTo($),Oe=te.projectionMatrix.elements,Ce=de.projectionMatrix.elements,Ve=Oe[14]/(Oe[10]-1),N=Oe[14]/(Oe[10]+1),He=(Oe[9]+1)/Oe[5],ke=(Oe[9]-1)/Oe[5],Ze=(Oe[8]-1)/Oe[0],Se=(Ce[8]+1)/Ce[0],Ge=Ve*Ze,Fe=Ve*Se,Re=oe/(-Ze+Se),tt=Re*-Ze;te.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(tt),q.translateZ(Re),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert();const R=Ve+Re,y=N+Re,B=Ge-tt,Z=Fe+(oe-tt),Q=He*N/y*R,ee=ke*N/y*R;q.projectionMatrix.makePerspective(B,Z,Q,ee,R,y),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}function le(q,te){te===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(te.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;_.texture!==null&&(q.near=_.depthNear,q.far=_.depthFar),M.near=L.near=A.near=q.near,M.far=L.far=A.far=q.far,(D!==M.near||X!==M.far)&&(i.updateRenderState({depthNear:M.near,depthFar:M.far}),D=M.near,X=M.far,A.near=D,A.far=X,L.near=D,L.far=X,A.updateProjectionMatrix(),L.updateProjectionMatrix(),q.updateProjectionMatrix());const te=q.parent,de=M.cameras;le(M,te);for(let oe=0;oe<de.length;oe++)le(de[oe],te);de.length===2?W(M,A,L):M.projectionMatrix.copy(A.projectionMatrix),ue(q,M,te)};function ue(q,te,de){de===null?q.matrix.copy(te.matrixWorld):(q.matrix.copy(de.matrixWorld),q.matrix.invert(),q.matrix.multiply(te.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(te.projectionMatrix),q.projectionMatrixInverse.copy(te.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=jr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(q){c=q,d!==null&&(d.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let me=null;function Be(q,te){if(h=te.getViewerPose(l||a),g=te,h!==null){const de=h.views;f!==null&&(e.setRenderTargetFramebuffer(S,f.framebuffer),e.setRenderTarget(S));let oe=!1;de.length!==M.cameras.length&&(M.cameras.length=0,oe=!0);for(let Ce=0;Ce<de.length;Ce++){const Ve=de[Ce];let N=null;if(f!==null)N=f.getViewport(Ve);else{const ke=u.getViewSubImage(d,Ve);N=ke.viewport,Ce===0&&(e.setRenderTargetTextures(S,ke.colorTexture,d.ignoreDepthValues?void 0:ke.depthStencilTexture),e.setRenderTarget(S))}let He=E[Ce];He===void 0&&(He=new Rt,He.layers.enable(Ce),He.viewport=new et,E[Ce]=He),He.matrix.fromArray(Ve.transform.matrix),He.matrix.decompose(He.position,He.quaternion,He.scale),He.projectionMatrix.fromArray(Ve.projectionMatrix),He.projectionMatrixInverse.copy(He.projectionMatrix).invert(),He.viewport.set(N.x,N.y,N.width,N.height),Ce===0&&(M.matrix.copy(He.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),oe===!0&&M.cameras.push(He)}const Oe=i.enabledFeatures;if(Oe&&Oe.includes("depth-sensing")){const Ce=u.getDepthInformation(de[0]);Ce&&Ce.isValid&&Ce.texture&&_.init(e,Ce,i.renderState)}}for(let de=0;de<x.length;de++){const oe=w[de],Oe=x[de];oe!==null&&Oe!==void 0&&Oe.update(oe,te,l||a)}me&&me(q,te),te.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:te}),g=null}const We=new Pc;We.setAnimationLoop(Be),this.setAnimationLoop=function(q){me=q},this.dispose=function(){}}}const In=new qt,sg=new Qe;function rg(r,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Ac(r)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,S,x,w){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(m,p):p.isMeshToonMaterial?(s(m,p),u(m,p)):p.isMeshPhongMaterial?(s(m,p),h(m,p)):p.isMeshStandardMaterial?(s(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,w)):p.isMeshMatcapMaterial?(s(m,p),g(m,p)):p.isMeshDepthMaterial?s(m,p):p.isMeshDistanceMaterial?(s(m,p),_(m,p)):p.isMeshNormalMaterial?s(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?c(m,p,S,x):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Et&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Et&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const S=e.get(p),x=S.envMap,w=S.envMapRotation;x&&(m.envMap.value=x,In.copy(w),In.x*=-1,In.y*=-1,In.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(In.y*=-1,In.z*=-1),m.envMapRotation.value.setFromMatrix4(sg.makeRotationFromEuler(In)),m.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,S,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*S,m.scale.value=x*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,S){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Et&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=S.texture,m.transmissionSamplerSize.value.set(S.width,S.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const S=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(S.matrixWorld),m.nearDistance.value=S.shadow.camera.near,m.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function ag(r,e,t,n){let i={},s={},a=[];const o=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function c(S,x){const w=x.program;n.uniformBlockBinding(S,w)}function l(S,x){let w=i[S.id];w===void 0&&(g(S),w=h(S),i[S.id]=w,S.addEventListener("dispose",m));const I=x.program;n.updateUBOMapping(S,I);const C=e.render.frame;s[S.id]!==C&&(d(S),s[S.id]=C)}function h(S){const x=u();S.__bindingPointIndex=x;const w=r.createBuffer(),I=S.__size,C=S.usage;return r.bindBuffer(r.UNIFORM_BUFFER,w),r.bufferData(r.UNIFORM_BUFFER,I,C),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,x,w),w}function u(){for(let S=0;S<o;S++)if(a.indexOf(S)===-1)return a.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(S){const x=i[S.id],w=S.uniforms,I=S.__cache;r.bindBuffer(r.UNIFORM_BUFFER,x);for(let C=0,A=w.length;C<A;C++){const L=Array.isArray(w[C])?w[C]:[w[C]];for(let E=0,M=L.length;E<M;E++){const D=L[E];if(f(D,C,E,I)===!0){const X=D.__offset,H=Array.isArray(D.value)?D.value:[D.value];let K=0;for(let Y=0;Y<H.length;Y++){const j=H[Y],$=_(j);typeof j=="number"||typeof j=="boolean"?(D.__data[0]=j,r.bufferSubData(r.UNIFORM_BUFFER,X+K,D.__data)):j.isMatrix3?(D.__data[0]=j.elements[0],D.__data[1]=j.elements[1],D.__data[2]=j.elements[2],D.__data[3]=0,D.__data[4]=j.elements[3],D.__data[5]=j.elements[4],D.__data[6]=j.elements[5],D.__data[7]=0,D.__data[8]=j.elements[6],D.__data[9]=j.elements[7],D.__data[10]=j.elements[8],D.__data[11]=0):(j.toArray(D.__data,K),K+=$.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,X,D.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)}function f(S,x,w,I){const C=S.value,A=x+"_"+w;if(I[A]===void 0)return typeof C=="number"||typeof C=="boolean"?I[A]=C:I[A]=C.clone(),!0;{const L=I[A];if(typeof C=="number"||typeof C=="boolean"){if(L!==C)return I[A]=C,!0}else if(L.equals(C)===!1)return L.copy(C),!0}return!1}function g(S){const x=S.uniforms;let w=0;const I=16;for(let A=0,L=x.length;A<L;A++){const E=Array.isArray(x[A])?x[A]:[x[A]];for(let M=0,D=E.length;M<D;M++){const X=E[M],H=Array.isArray(X.value)?X.value:[X.value];for(let K=0,Y=H.length;K<Y;K++){const j=H[K],$=_(j),W=w%I;W!==0&&I-W<$.boundary&&(w+=I-W),X.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),X.__offset=w,w+=$.storage}}}const C=w%I;return C>0&&(w+=I-C),S.__size=w,S.__cache={},this}function _(S){const x={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(x.boundary=4,x.storage=4):S.isVector2?(x.boundary=8,x.storage=8):S.isVector3||S.isColor?(x.boundary=16,x.storage=12):S.isVector4?(x.boundary=16,x.storage=16):S.isMatrix3?(x.boundary=48,x.storage=48):S.isMatrix4?(x.boundary=64,x.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),x}function m(S){const x=S.target;x.removeEventListener("dispose",m);const w=a.indexOf(x.__bindingPointIndex);a.splice(w,1),r.deleteBuffer(i[x.id]),delete i[x.id],delete s[x.id]}function p(){for(const S in i)r.deleteBuffer(i[S]);a=[],i={},s={}}return{bind:c,update:l,dispose:p}}class zc{constructor(e={}){const{canvas:t=Jh(),context:n=null,depth:i=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=a;const f=new Uint32Array(4),g=new Int32Array(4);let _=null,m=null;const p=[],S=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Xt,this.toneMapping=xn,this.toneMappingExposure=1;const x=this;let w=!1,I=0,C=0,A=null,L=-1,E=null;const M=new et,D=new et;let X=null;const H=new pe(0);let K=0,Y=t.width,j=t.height,$=1,W=null,le=null;const ue=new et(0,0,Y,j),me=new et(0,0,Y,j);let Be=!1;const We=new ca;let q=!1,te=!1;const de=new Qe,oe=new P,Oe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ce=!1;function Ve(){return A===null?$:1}let N=n;function He(b,U){return t.getContext(b,U)}try{const b={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${ra}`),t.addEventListener("webglcontextlost",V,!1),t.addEventListener("webglcontextrestored",F,!1),t.addEventListener("webglcontextcreationerror",G,!1),N===null){const U="webgl2";if(N=He(U,b),N===null)throw He(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let ke,Ze,Se,Ge,Fe,Re,tt,R,y,B,Z,Q,ee,ve,re,se,Pe,ne,ge,ze,Ee,ce,Ie,Le;function nt(){ke=new mp(N),ke.init(),ce=new Zm(N,ke),Ze=new lp(N,ke,e,ce),Se=new Ym(N),Ge=new vp(N),Fe=new Um,Re=new Km(N,ke,Se,Fe,Ze,ce,Ge),tt=new up(x),R=new pp(x),y=new Eu(N),Ie=new op(N,y),B=new gp(N,y,Ge,Ie),Z=new yp(N,B,y,Ge),ge=new xp(N,Ze,Re),se=new hp(Fe),Q=new Nm(x,tt,R,ke,Ze,Ie,se),ee=new rg(x,Fe),ve=new Fm,re=new Gm(ke),ne=new ap(x,tt,R,Se,Z,d,c),Pe=new qm(x,Z,Ze),Le=new ag(N,Ge,Ze,Se),ze=new cp(N,ke,Ge),Ee=new _p(N,ke,Ge),Ge.programs=Q.programs,x.capabilities=Ze,x.extensions=ke,x.properties=Fe,x.renderLists=ve,x.shadowMap=Pe,x.state=Se,x.info=Ge}nt();const v=new ig(x,N);this.xr=v,this.getContext=function(){return N},this.getContextAttributes=function(){return N.getContextAttributes()},this.forceContextLoss=function(){const b=ke.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=ke.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(b){b!==void 0&&($=b,this.setSize(Y,j,!1))},this.getSize=function(b){return b.set(Y,j)},this.setSize=function(b,U,z=!0){if(v.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Y=b,j=U,t.width=Math.floor(b*$),t.height=Math.floor(U*$),z===!0&&(t.style.width=b+"px",t.style.height=U+"px"),this.setViewport(0,0,b,U)},this.getDrawingBufferSize=function(b){return b.set(Y*$,j*$).floor()},this.setDrawingBufferSize=function(b,U,z){Y=b,j=U,$=z,t.width=Math.floor(b*z),t.height=Math.floor(U*z),this.setViewport(0,0,b,U)},this.getCurrentViewport=function(b){return b.copy(M)},this.getViewport=function(b){return b.copy(ue)},this.setViewport=function(b,U,z,k){b.isVector4?ue.set(b.x,b.y,b.z,b.w):ue.set(b,U,z,k),Se.viewport(M.copy(ue).multiplyScalar($).round())},this.getScissor=function(b){return b.copy(me)},this.setScissor=function(b,U,z,k){b.isVector4?me.set(b.x,b.y,b.z,b.w):me.set(b,U,z,k),Se.scissor(D.copy(me).multiplyScalar($).round())},this.getScissorTest=function(){return Be},this.setScissorTest=function(b){Se.setScissorTest(Be=b)},this.setOpaqueSort=function(b){W=b},this.setTransparentSort=function(b){le=b},this.getClearColor=function(b){return b.copy(ne.getClearColor())},this.setClearColor=function(){ne.setClearColor.apply(ne,arguments)},this.getClearAlpha=function(){return ne.getClearAlpha()},this.setClearAlpha=function(){ne.setClearAlpha.apply(ne,arguments)},this.clear=function(b=!0,U=!0,z=!0){let k=0;if(b){let O=!1;if(A!==null){const ie=A.texture.format;O=ie===_c||ie===gc||ie===mc}if(O){const ie=A.texture.type,he=ie===yn||ie===_i||ie===Ls||ie===vi||ie===fc||ie===pc,fe=ne.getClearColor(),_e=ne.getClearAlpha(),we=fe.r,Te=fe.g,be=fe.b;he?(f[0]=we,f[1]=Te,f[2]=be,f[3]=_e,N.clearBufferuiv(N.COLOR,0,f)):(g[0]=we,g[1]=Te,g[2]=be,g[3]=_e,N.clearBufferiv(N.COLOR,0,g))}else k|=N.COLOR_BUFFER_BIT}U&&(k|=N.DEPTH_BUFFER_BIT),z&&(k|=N.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",V,!1),t.removeEventListener("webglcontextrestored",F,!1),t.removeEventListener("webglcontextcreationerror",G,!1),ve.dispose(),re.dispose(),Fe.dispose(),tt.dispose(),R.dispose(),Z.dispose(),Ie.dispose(),Le.dispose(),Q.dispose(),v.dispose(),v.removeEventListener("sessionstart",ct),v.removeEventListener("sessionend",lt),Lt.stop()};function V(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function F(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;const b=Ge.autoReset,U=Pe.enabled,z=Pe.autoUpdate,k=Pe.needsUpdate,O=Pe.type;nt(),Ge.autoReset=b,Pe.enabled=U,Pe.autoUpdate=z,Pe.needsUpdate=k,Pe.type=O}function G(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function J(b){const U=b.target;U.removeEventListener("dispose",J),xe(U)}function xe(b){Ae(b),Fe.remove(b)}function Ae(b){const U=Fe.get(b).programs;U!==void 0&&(U.forEach(function(z){Q.releaseProgram(z)}),b.isShaderMaterial&&Q.releaseShaderCache(b))}this.renderBufferDirect=function(b,U,z,k,O,ie){U===null&&(U=Oe);const he=O.isMesh&&O.matrixWorld.determinant()<0,fe=Qc(b,U,z,k,O);Se.setMaterial(k,he);let _e=z.index,we=1;if(k.wireframe===!0){if(_e=B.getWireframeAttribute(z),_e===void 0)return;we=2}const Te=z.drawRange,be=z.attributes.position;let $e=Te.start*we,st=(Te.start+Te.count)*we;ie!==null&&($e=Math.max($e,ie.start*we),st=Math.min(st,(ie.start+ie.count)*we)),_e!==null?($e=Math.max($e,0),st=Math.min(st,_e.count)):be!=null&&($e=Math.max($e,0),st=Math.min(st,be.count));const rt=st-$e;if(rt<0||rt===1/0)return;Ie.setup(O,k,fe,z,_e);let Nt,je=ze;if(_e!==null&&(Nt=y.get(_e),je=Ee,je.setIndex(Nt)),O.isMesh)k.wireframe===!0?(Se.setLineWidth(k.wireframeLinewidth*Ve()),je.setMode(N.LINES)):je.setMode(N.TRIANGLES);else if(O.isLine){let ye=k.linewidth;ye===void 0&&(ye=1),Se.setLineWidth(ye*Ve()),O.isLineSegments?je.setMode(N.LINES):O.isLineLoop?je.setMode(N.LINE_LOOP):je.setMode(N.LINE_STRIP)}else O.isPoints?je.setMode(N.POINTS):O.isSprite&&je.setMode(N.TRIANGLES);if(O.isBatchedMesh)O._multiDrawInstances!==null?je.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances):je.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else if(O.isInstancedMesh)je.renderInstances($e,rt,O.count);else if(z.isInstancedBufferGeometry){const ye=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,wt=Math.min(z.instanceCount,ye);je.renderInstances($e,rt,wt)}else je.render($e,rt)};function it(b,U,z){b.transparent===!0&&b.side===nn&&b.forceSinglePass===!1?(b.side=Et,b.needsUpdate=!0,Xi(b,U,z),b.side=rn,b.needsUpdate=!0,Xi(b,U,z),b.side=nn):Xi(b,U,z)}this.compile=function(b,U,z=null){z===null&&(z=b),m=re.get(z),m.init(U),S.push(m),z.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),b!==z&&b.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(m.pushLight(O),O.castShadow&&m.pushShadow(O))}),m.setupLights();const k=new Set;return b.traverse(function(O){const ie=O.material;if(ie)if(Array.isArray(ie))for(let he=0;he<ie.length;he++){const fe=ie[he];it(fe,z,O),k.add(fe)}else it(ie,z,O),k.add(ie)}),S.pop(),m=null,k},this.compileAsync=function(b,U,z=null){const k=this.compile(b,U,z);return new Promise(O=>{function ie(){if(k.forEach(function(he){Fe.get(he).currentProgram.isReady()&&k.delete(he)}),k.size===0){O(b);return}setTimeout(ie,10)}ke.get("KHR_parallel_shader_compile")!==null?ie():setTimeout(ie,10)})};let ot=null;function Xe(b){ot&&ot(b)}function ct(){Lt.stop()}function lt(){Lt.start()}const Lt=new Pc;Lt.setAnimationLoop(Xe),typeof self<"u"&&Lt.setContext(self),this.setAnimationLoop=function(b){ot=b,v.setAnimationLoop(b),b===null?Lt.stop():Lt.start()},v.addEventListener("sessionstart",ct),v.addEventListener("sessionend",lt),this.render=function(b,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),v.enabled===!0&&v.isPresenting===!0&&(v.cameraAutoUpdate===!0&&v.updateCamera(U),U=v.getCamera()),b.isScene===!0&&b.onBeforeRender(x,b,U,A),m=re.get(b,S.length),m.init(U),S.push(m),de.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),We.setFromProjectionMatrix(de),te=this.localClippingEnabled,q=se.init(this.clippingPlanes,te),_=ve.get(b,p.length),_.init(),p.push(_),v.enabled===!0&&v.isPresenting===!0){const ie=x.xr.getDepthSensingMesh();ie!==null&&Dt(ie,U,-1/0,x.sortObjects)}Dt(b,U,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(W,le),Ce=v.enabled===!1||v.isPresenting===!1||v.hasDepthSensing()===!1,Ce&&ne.addToRenderList(_,b),this.info.render.frame++,q===!0&&se.beginShadows();const z=m.state.shadowsArray;Pe.render(z,b,U),q===!0&&se.endShadows(),this.info.autoReset===!0&&this.info.reset();const k=_.opaque,O=_.transmissive;if(m.setupLights(),U.isArrayCamera){const ie=U.cameras;if(O.length>0)for(let he=0,fe=ie.length;he<fe;he++){const _e=ie[he];bn(k,O,b,_e)}Ce&&ne.render(b);for(let he=0,fe=ie.length;he<fe;he++){const _e=ie[he];an(_,b,_e,_e.viewport)}}else O.length>0&&bn(k,O,b,U),Ce&&ne.render(b),an(_,b,U);A!==null&&(Re.updateMultisampleRenderTarget(A),Re.updateRenderTargetMipmap(A)),b.isScene===!0&&b.onAfterRender(x,b,U),Ie.resetDefaultState(),L=-1,E=null,S.pop(),S.length>0?(m=S[S.length-1],q===!0&&se.setGlobalState(x.clippingPlanes,m.state.camera)):m=null,p.pop(),p.length>0?_=p[p.length-1]:_=null};function Dt(b,U,z,k){if(b.visible===!1)return;if(b.layers.test(U.layers)){if(b.isGroup)z=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(U);else if(b.isLight)m.pushLight(b),b.castShadow&&m.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||We.intersectsSprite(b)){k&&oe.setFromMatrixPosition(b.matrixWorld).applyMatrix4(de);const he=Z.update(b),fe=b.material;fe.visible&&_.push(b,he,fe,z,oe.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||We.intersectsObject(b))){const he=Z.update(b),fe=b.material;if(k&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),oe.copy(b.boundingSphere.center)):(he.boundingSphere===null&&he.computeBoundingSphere(),oe.copy(he.boundingSphere.center)),oe.applyMatrix4(b.matrixWorld).applyMatrix4(de)),Array.isArray(fe)){const _e=he.groups;for(let we=0,Te=_e.length;we<Te;we++){const be=_e[we],$e=fe[be.materialIndex];$e&&$e.visible&&_.push(b,he,$e,z,oe.z,be)}}else fe.visible&&_.push(b,he,fe,z,oe.z,null)}}const ie=b.children;for(let he=0,fe=ie.length;he<fe;he++)Dt(ie[he],U,z,k)}function an(b,U,z,k){const O=b.opaque,ie=b.transmissive,he=b.transparent;m.setupLightsView(z),q===!0&&se.setGlobalState(x.clippingPlanes,z),k&&Se.viewport(M.copy(k)),O.length>0&&En(O,U,z),ie.length>0&&En(ie,U,z),he.length>0&&En(he,U,z),Se.buffers.depth.setTest(!0),Se.buffers.depth.setMask(!0),Se.buffers.color.setMask(!0),Se.setPolygonOffset(!1)}function bn(b,U,z,k){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[k.id]===void 0&&(m.state.transmissionRenderTarget[k.id]=new kn(1,1,{generateMipmaps:!0,type:ke.has("EXT_color_buffer_half_float")||ke.has("EXT_color_buffer_float")?Hs:yn,minFilter:Fn,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:qe.workingColorSpace}));const ie=m.state.transmissionRenderTarget[k.id],he=k.viewport||M;ie.setSize(he.z,he.w);const fe=x.getRenderTarget();x.setRenderTarget(ie),x.getClearColor(H),K=x.getClearAlpha(),K<1&&x.setClearColor(16777215,.5),Ce?ne.render(z):x.clear();const _e=x.toneMapping;x.toneMapping=xn;const we=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),m.setupLightsView(k),q===!0&&se.setGlobalState(x.clippingPlanes,k),En(b,z,k),Re.updateMultisampleRenderTarget(ie),Re.updateRenderTargetMipmap(ie),ke.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let be=0,$e=U.length;be<$e;be++){const st=U[be],rt=st.object,Nt=st.geometry,je=st.material,ye=st.group;if(je.side===nn&&rt.layers.test(k.layers)){const wt=je.side;je.side=Et,je.needsUpdate=!0,ma(rt,z,k,Nt,je,ye),je.side=wt,je.needsUpdate=!0,Te=!0}}Te===!0&&(Re.updateMultisampleRenderTarget(ie),Re.updateRenderTargetMipmap(ie))}x.setRenderTarget(fe),x.setClearColor(H,K),we!==void 0&&(k.viewport=we),x.toneMapping=_e}function En(b,U,z){const k=U.isScene===!0?U.overrideMaterial:null;for(let O=0,ie=b.length;O<ie;O++){const he=b[O],fe=he.object,_e=he.geometry,we=k===null?he.material:k,Te=he.group;fe.layers.test(z.layers)&&ma(fe,U,z,_e,we,Te)}}function ma(b,U,z,k,O,ie){b.onBeforeRender(x,U,z,k,O,ie),b.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),O.onBeforeRender(x,U,z,k,b,ie),O.transparent===!0&&O.side===nn&&O.forceSinglePass===!1?(O.side=Et,O.needsUpdate=!0,x.renderBufferDirect(z,U,k,O,b,ie),O.side=rn,O.needsUpdate=!0,x.renderBufferDirect(z,U,k,O,b,ie),O.side=nn):x.renderBufferDirect(z,U,k,O,b,ie),b.onAfterRender(x,U,z,k,O,ie)}function Xi(b,U,z){U.isScene!==!0&&(U=Oe);const k=Fe.get(b),O=m.state.lights,ie=m.state.shadowsArray,he=O.state.version,fe=Q.getParameters(b,O.state,ie,U,z),_e=Q.getProgramCacheKey(fe);let we=k.programs;k.environment=b.isMeshStandardMaterial?U.environment:null,k.fog=U.fog,k.envMap=(b.isMeshStandardMaterial?R:tt).get(b.envMap||k.environment),k.envMapRotation=k.environment!==null&&b.envMap===null?U.environmentRotation:b.envMapRotation,we===void 0&&(b.addEventListener("dispose",J),we=new Map,k.programs=we);let Te=we.get(_e);if(Te!==void 0){if(k.currentProgram===Te&&k.lightsStateVersion===he)return _a(b,fe),Te}else fe.uniforms=Q.getUniforms(b),b.onBuild(z,fe,x),b.onBeforeCompile(fe,x),Te=Q.acquireProgram(fe,_e),we.set(_e,Te),k.uniforms=fe.uniforms;const be=k.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(be.clippingPlanes=se.uniform),_a(b,fe),k.needsLights=tl(b),k.lightsStateVersion=he,k.needsLights&&(be.ambientLightColor.value=O.state.ambient,be.lightProbe.value=O.state.probe,be.directionalLights.value=O.state.directional,be.directionalLightShadows.value=O.state.directionalShadow,be.spotLights.value=O.state.spot,be.spotLightShadows.value=O.state.spotShadow,be.rectAreaLights.value=O.state.rectArea,be.ltc_1.value=O.state.rectAreaLTC1,be.ltc_2.value=O.state.rectAreaLTC2,be.pointLights.value=O.state.point,be.pointLightShadows.value=O.state.pointShadow,be.hemisphereLights.value=O.state.hemi,be.directionalShadowMap.value=O.state.directionalShadowMap,be.directionalShadowMatrix.value=O.state.directionalShadowMatrix,be.spotShadowMap.value=O.state.spotShadowMap,be.spotLightMatrix.value=O.state.spotLightMatrix,be.spotLightMap.value=O.state.spotLightMap,be.pointShadowMap.value=O.state.pointShadowMap,be.pointShadowMatrix.value=O.state.pointShadowMatrix),k.currentProgram=Te,k.uniformsList=null,Te}function ga(b){if(b.uniformsList===null){const U=b.currentProgram.getUniforms();b.uniformsList=Ts.seqWithValue(U.seq,b.uniforms)}return b.uniformsList}function _a(b,U){const z=Fe.get(b);z.outputColorSpace=U.outputColorSpace,z.batching=U.batching,z.batchingColor=U.batchingColor,z.instancing=U.instancing,z.instancingColor=U.instancingColor,z.instancingMorph=U.instancingMorph,z.skinning=U.skinning,z.morphTargets=U.morphTargets,z.morphNormals=U.morphNormals,z.morphColors=U.morphColors,z.morphTargetsCount=U.morphTargetsCount,z.numClippingPlanes=U.numClippingPlanes,z.numIntersection=U.numClipIntersection,z.vertexAlphas=U.vertexAlphas,z.vertexTangents=U.vertexTangents,z.toneMapping=U.toneMapping}function Qc(b,U,z,k,O){U.isScene!==!0&&(U=Oe),Re.resetTextureUnits();const ie=U.fog,he=k.isMeshStandardMaterial?U.environment:null,fe=A===null?x.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Sn,_e=(k.isMeshStandardMaterial?R:tt).get(k.envMap||he),we=k.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Te=!!z.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),be=!!z.morphAttributes.position,$e=!!z.morphAttributes.normal,st=!!z.morphAttributes.color;let rt=xn;k.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(rt=x.toneMapping);const Nt=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,je=Nt!==void 0?Nt.length:0,ye=Fe.get(k),wt=m.state.lights;if(q===!0&&(te===!0||b!==E)){const Ft=b===E&&k.id===L;se.setState(k,b,Ft)}let Ke=!1;k.version===ye.__version?(ye.needsLights&&ye.lightsStateVersion!==wt.state.version||ye.outputColorSpace!==fe||O.isBatchedMesh&&ye.batching===!1||!O.isBatchedMesh&&ye.batching===!0||O.isBatchedMesh&&ye.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&ye.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&ye.instancing===!1||!O.isInstancedMesh&&ye.instancing===!0||O.isSkinnedMesh&&ye.skinning===!1||!O.isSkinnedMesh&&ye.skinning===!0||O.isInstancedMesh&&ye.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&ye.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&ye.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&ye.instancingMorph===!1&&O.morphTexture!==null||ye.envMap!==_e||k.fog===!0&&ye.fog!==ie||ye.numClippingPlanes!==void 0&&(ye.numClippingPlanes!==se.numPlanes||ye.numIntersection!==se.numIntersection)||ye.vertexAlphas!==we||ye.vertexTangents!==Te||ye.morphTargets!==be||ye.morphNormals!==$e||ye.morphColors!==st||ye.toneMapping!==rt||ye.morphTargetsCount!==je)&&(Ke=!0):(Ke=!0,ye.__version=k.version);let Yt=ye.currentProgram;Ke===!0&&(Yt=Xi(k,U,O));let $i=!1,wn=!1,Ks=!1;const pt=Yt.getUniforms(),on=ye.uniforms;if(Se.useProgram(Yt.program)&&($i=!0,wn=!0,Ks=!0),k.id!==L&&(L=k.id,wn=!0),$i||E!==b){pt.setValue(N,"projectionMatrix",b.projectionMatrix),pt.setValue(N,"viewMatrix",b.matrixWorldInverse);const Ft=pt.map.cameraPosition;Ft!==void 0&&Ft.setValue(N,oe.setFromMatrixPosition(b.matrixWorld)),Ze.logarithmicDepthBuffer&&pt.setValue(N,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&pt.setValue(N,"isOrthographic",b.isOrthographicCamera===!0),E!==b&&(E=b,wn=!0,Ks=!0)}if(O.isSkinnedMesh){pt.setOptional(N,O,"bindMatrix"),pt.setOptional(N,O,"bindMatrixInverse");const Ft=O.skeleton;Ft&&(Ft.boneTexture===null&&Ft.computeBoneTexture(),pt.setValue(N,"boneTexture",Ft.boneTexture,Re))}O.isBatchedMesh&&(pt.setOptional(N,O,"batchingTexture"),pt.setValue(N,"batchingTexture",O._matricesTexture,Re),pt.setOptional(N,O,"batchingColorTexture"),O._colorsTexture!==null&&pt.setValue(N,"batchingColorTexture",O._colorsTexture,Re));const Zs=z.morphAttributes;if((Zs.position!==void 0||Zs.normal!==void 0||Zs.color!==void 0)&&ge.update(O,z,Yt),(wn||ye.receiveShadow!==O.receiveShadow)&&(ye.receiveShadow=O.receiveShadow,pt.setValue(N,"receiveShadow",O.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(on.envMap.value=_e,on.flipEnvMap.value=_e.isCubeTexture&&_e.isRenderTargetTexture===!1?-1:1),k.isMeshStandardMaterial&&k.envMap===null&&U.environment!==null&&(on.envMapIntensity.value=U.environmentIntensity),wn&&(pt.setValue(N,"toneMappingExposure",x.toneMappingExposure),ye.needsLights&&el(on,Ks),ie&&k.fog===!0&&ee.refreshFogUniforms(on,ie),ee.refreshMaterialUniforms(on,k,$,j,m.state.transmissionRenderTarget[b.id]),Ts.upload(N,ga(ye),on,Re)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Ts.upload(N,ga(ye),on,Re),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&pt.setValue(N,"center",O.center),pt.setValue(N,"modelViewMatrix",O.modelViewMatrix),pt.setValue(N,"normalMatrix",O.normalMatrix),pt.setValue(N,"modelMatrix",O.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const Ft=k.uniformsGroups;for(let Js=0,nl=Ft.length;Js<nl;Js++){const va=Ft[Js];Le.update(va,Yt),Le.bind(va,Yt)}}return Yt}function el(b,U){b.ambientLightColor.needsUpdate=U,b.lightProbe.needsUpdate=U,b.directionalLights.needsUpdate=U,b.directionalLightShadows.needsUpdate=U,b.pointLights.needsUpdate=U,b.pointLightShadows.needsUpdate=U,b.spotLights.needsUpdate=U,b.spotLightShadows.needsUpdate=U,b.rectAreaLights.needsUpdate=U,b.hemisphereLights.needsUpdate=U}function tl(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return I},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(b,U,z){Fe.get(b.texture).__webglTexture=U,Fe.get(b.depthTexture).__webglTexture=z;const k=Fe.get(b);k.__hasExternalTextures=!0,k.__autoAllocateDepthBuffer=z===void 0,k.__autoAllocateDepthBuffer||ke.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,U){const z=Fe.get(b);z.__webglFramebuffer=U,z.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(b,U=0,z=0){A=b,I=U,C=z;let k=!0,O=null,ie=!1,he=!1;if(b){const _e=Fe.get(b);_e.__useDefaultFramebuffer!==void 0?(Se.bindFramebuffer(N.FRAMEBUFFER,null),k=!1):_e.__webglFramebuffer===void 0?Re.setupRenderTarget(b):_e.__hasExternalTextures&&Re.rebindTextures(b,Fe.get(b.texture).__webglTexture,Fe.get(b.depthTexture).__webglTexture);const we=b.texture;(we.isData3DTexture||we.isDataArrayTexture||we.isCompressedArrayTexture)&&(he=!0);const Te=Fe.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Te[U])?O=Te[U][z]:O=Te[U],ie=!0):b.samples>0&&Re.useMultisampledRTT(b)===!1?O=Fe.get(b).__webglMultisampledFramebuffer:Array.isArray(Te)?O=Te[z]:O=Te,M.copy(b.viewport),D.copy(b.scissor),X=b.scissorTest}else M.copy(ue).multiplyScalar($).floor(),D.copy(me).multiplyScalar($).floor(),X=Be;if(Se.bindFramebuffer(N.FRAMEBUFFER,O)&&k&&Se.drawBuffers(b,O),Se.viewport(M),Se.scissor(D),Se.setScissorTest(X),ie){const _e=Fe.get(b.texture);N.framebufferTexture2D(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,N.TEXTURE_CUBE_MAP_POSITIVE_X+U,_e.__webglTexture,z)}else if(he){const _e=Fe.get(b.texture),we=U||0;N.framebufferTextureLayer(N.FRAMEBUFFER,N.COLOR_ATTACHMENT0,_e.__webglTexture,z||0,we)}L=-1},this.readRenderTargetPixels=function(b,U,z,k,O,ie,he){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let fe=Fe.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&he!==void 0&&(fe=fe[he]),fe){Se.bindFramebuffer(N.FRAMEBUFFER,fe);try{const _e=b.texture,we=_e.format,Te=_e.type;if(!Ze.textureFormatReadable(we)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ze.textureTypeReadable(Te)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=b.width-k&&z>=0&&z<=b.height-O&&N.readPixels(U,z,k,O,ce.convert(we),ce.convert(Te),ie)}finally{const _e=A!==null?Fe.get(A).__webglFramebuffer:null;Se.bindFramebuffer(N.FRAMEBUFFER,_e)}}},this.readRenderTargetPixelsAsync=async function(b,U,z,k,O,ie,he){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let fe=Fe.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&he!==void 0&&(fe=fe[he]),fe){Se.bindFramebuffer(N.FRAMEBUFFER,fe);try{const _e=b.texture,we=_e.format,Te=_e.type;if(!Ze.textureFormatReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ze.textureTypeReadable(Te))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=b.width-k&&z>=0&&z<=b.height-O){const be=N.createBuffer();N.bindBuffer(N.PIXEL_PACK_BUFFER,be),N.bufferData(N.PIXEL_PACK_BUFFER,ie.byteLength,N.STREAM_READ),N.readPixels(U,z,k,O,ce.convert(we),ce.convert(Te),0),N.flush();const $e=N.fenceSync(N.SYNC_GPU_COMMANDS_COMPLETE,0);await Qh(N,$e,4);try{N.bindBuffer(N.PIXEL_PACK_BUFFER,be),N.getBufferSubData(N.PIXEL_PACK_BUFFER,0,ie)}finally{N.deleteBuffer(be),N.deleteSync($e)}return ie}}finally{const _e=A!==null?Fe.get(A).__webglFramebuffer:null;Se.bindFramebuffer(N.FRAMEBUFFER,_e)}}},this.copyFramebufferToTexture=function(b,U=null,z=0){b.isTexture!==!0&&(console.warn("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,b=arguments[1]);const k=Math.pow(2,-z),O=Math.floor(b.image.width*k),ie=Math.floor(b.image.height*k),he=U!==null?U.x:0,fe=U!==null?U.y:0;Re.setTexture2D(b,0),N.copyTexSubImage2D(N.TEXTURE_2D,z,0,0,he,fe,O,ie),Se.unbindTexture()},this.copyTextureToTexture=function(b,U,z=null,k=null,O=0){b.isTexture!==!0&&(console.warn("WebGLRenderer: copyTextureToTexture function signature has changed."),k=arguments[0]||null,b=arguments[1],U=arguments[2],O=arguments[3]||0,z=null);let ie,he,fe,_e,we,Te;z!==null?(ie=z.max.x-z.min.x,he=z.max.y-z.min.y,fe=z.min.x,_e=z.min.y):(ie=b.image.width,he=b.image.height,fe=0,_e=0),k!==null?(we=k.x,Te=k.y):(we=0,Te=0);const be=ce.convert(U.format),$e=ce.convert(U.type);Re.setTexture2D(U,0),N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,U.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,U.unpackAlignment);const st=N.getParameter(N.UNPACK_ROW_LENGTH),rt=N.getParameter(N.UNPACK_IMAGE_HEIGHT),Nt=N.getParameter(N.UNPACK_SKIP_PIXELS),je=N.getParameter(N.UNPACK_SKIP_ROWS),ye=N.getParameter(N.UNPACK_SKIP_IMAGES),wt=b.isCompressedTexture?b.mipmaps[O]:b.image;N.pixelStorei(N.UNPACK_ROW_LENGTH,wt.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,wt.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,fe),N.pixelStorei(N.UNPACK_SKIP_ROWS,_e),b.isDataTexture?N.texSubImage2D(N.TEXTURE_2D,O,we,Te,ie,he,be,$e,wt.data):b.isCompressedTexture?N.compressedTexSubImage2D(N.TEXTURE_2D,O,we,Te,wt.width,wt.height,be,wt.data):N.texSubImage2D(N.TEXTURE_2D,O,we,Te,be,$e,wt),N.pixelStorei(N.UNPACK_ROW_LENGTH,st),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,rt),N.pixelStorei(N.UNPACK_SKIP_PIXELS,Nt),N.pixelStorei(N.UNPACK_SKIP_ROWS,je),N.pixelStorei(N.UNPACK_SKIP_IMAGES,ye),O===0&&U.generateMipmaps&&N.generateMipmap(N.TEXTURE_2D),Se.unbindTexture()},this.copyTextureToTexture3D=function(b,U,z=null,k=null,O=0){b.isTexture!==!0&&(console.warn("WebGLRenderer: copyTextureToTexture3D function signature has changed."),z=arguments[0]||null,k=arguments[1]||null,b=arguments[2],U=arguments[3],O=arguments[4]||0);let ie,he,fe,_e,we,Te,be,$e,st;const rt=b.isCompressedTexture?b.mipmaps[O]:b.image;z!==null?(ie=z.max.x-z.min.x,he=z.max.y-z.min.y,fe=z.max.z-z.min.z,_e=z.min.x,we=z.min.y,Te=z.min.z):(ie=rt.width,he=rt.height,fe=rt.depth,_e=0,we=0,Te=0),k!==null?(be=k.x,$e=k.y,st=k.z):(be=0,$e=0,st=0);const Nt=ce.convert(U.format),je=ce.convert(U.type);let ye;if(U.isData3DTexture)Re.setTexture3D(U,0),ye=N.TEXTURE_3D;else if(U.isDataArrayTexture||U.isCompressedArrayTexture)Re.setTexture2DArray(U,0),ye=N.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}N.pixelStorei(N.UNPACK_FLIP_Y_WEBGL,U.flipY),N.pixelStorei(N.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),N.pixelStorei(N.UNPACK_ALIGNMENT,U.unpackAlignment);const wt=N.getParameter(N.UNPACK_ROW_LENGTH),Ke=N.getParameter(N.UNPACK_IMAGE_HEIGHT),Yt=N.getParameter(N.UNPACK_SKIP_PIXELS),$i=N.getParameter(N.UNPACK_SKIP_ROWS),wn=N.getParameter(N.UNPACK_SKIP_IMAGES);N.pixelStorei(N.UNPACK_ROW_LENGTH,rt.width),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,rt.height),N.pixelStorei(N.UNPACK_SKIP_PIXELS,_e),N.pixelStorei(N.UNPACK_SKIP_ROWS,we),N.pixelStorei(N.UNPACK_SKIP_IMAGES,Te),b.isDataTexture||b.isData3DTexture?N.texSubImage3D(ye,O,be,$e,st,ie,he,fe,Nt,je,rt.data):U.isCompressedArrayTexture?N.compressedTexSubImage3D(ye,O,be,$e,st,ie,he,fe,Nt,rt.data):N.texSubImage3D(ye,O,be,$e,st,ie,he,fe,Nt,je,rt),N.pixelStorei(N.UNPACK_ROW_LENGTH,wt),N.pixelStorei(N.UNPACK_IMAGE_HEIGHT,Ke),N.pixelStorei(N.UNPACK_SKIP_PIXELS,Yt),N.pixelStorei(N.UNPACK_SKIP_ROWS,$i),N.pixelStorei(N.UNPACK_SKIP_IMAGES,wn),O===0&&U.generateMipmaps&&N.generateMipmap(ye),Se.unbindTexture()},this.initRenderTarget=function(b){Fe.get(b).__webglFramebuffer===void 0&&Re.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?Re.setTextureCube(b,0):b.isData3DTexture?Re.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?Re.setTexture2DArray(b,0):Re.setTexture2D(b,0),Se.unbindTexture()},this.resetState=function(){I=0,C=0,A=null,Se.reset(),Ie.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return sn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===aa?"display-p3":"srgb",t.unpackColorSpace=qe.workingColorSpace===Gs?"display-p3":"srgb"}}class ha{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new pe(e),this.density=t}clone(){return new ha(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class kc extends xt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new qt,this.environmentIntensity=1,this.environmentRotation=new qt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Un extends Mi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new pe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const zs=new P,ks=new P,Xo=new Qe,Pi=new Xs,gs=new Ws,Lr=new P,$o=new P;class ua extends xt{constructor(e=new vt,t=new Un){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)zs.fromBufferAttribute(t,i-1),ks.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=zs.distanceTo(ks);e.setAttribute("lineDistance",new at(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),gs.copy(n.boundingSphere),gs.applyMatrix4(i),gs.radius+=s,e.ray.intersectsSphere(gs)===!1)return;Xo.copy(i).invert(),Pi.copy(e.ray).applyMatrix4(Xo);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){const f=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let _=f,m=g-1;_<m;_+=l){const p=h.getX(_),S=h.getX(_+1),x=_s(this,e,Pi,c,p,S);x&&t.push(x)}if(this.isLineLoop){const _=h.getX(g-1),m=h.getX(f),p=_s(this,e,Pi,c,_,m);p&&t.push(p)}}else{const f=Math.max(0,a.start),g=Math.min(d.count,a.start+a.count);for(let _=f,m=g-1;_<m;_+=l){const p=_s(this,e,Pi,c,_,_+1);p&&t.push(p)}if(this.isLineLoop){const _=_s(this,e,Pi,c,g-1,f);_&&t.push(_)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){const o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function _s(r,e,t,n,i,s){const a=r.geometry.attributes.position;if(zs.fromBufferAttribute(a,i),ks.fromBufferAttribute(a,s),t.distanceSqToSegment(zs,ks,Lr,$o)>n)return;Lr.applyMatrix4(r.matrixWorld);const c=e.ray.origin.distanceTo(Lr);if(!(c<e.near||c>e.far))return{distance:c,point:$o.clone().applyMatrix4(r.matrixWorld),index:i,face:null,faceIndex:null,object:r}}const jo=new P,qo=new P;class vs extends ua{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let i=0,s=t.count;i<s;i+=2)jo.fromBufferAttribute(t,i),qo.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+jo.distanceTo(qo);e.setAttribute("lineDistance",new at(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class og{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){const t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let n,i=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),s+=n.distanceTo(i),t.push(s),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const n=this.getLengths();let i=0;const s=n.length;let a;t?a=t:a=e*n[s-1];let o=0,c=s-1,l;for(;o<=c;)if(i=Math.floor(o+(c-o)/2),l=n[i]-a,l<0)o=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===a)return i/(s-1);const h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(s-1)}getTangent(e,t){let i=e-1e-4,s=e+1e-4;i<0&&(i=0),s>1&&(s=1);const a=this.getPoint(i),o=this.getPoint(s),c=t||(a.isVector2?new Me:new P);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){const n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){const n=new P,i=[],s=[],a=[],o=new P,c=new Qe;for(let f=0;f<=e;f++){const g=f/e;i[f]=this.getTangentAt(g,new P)}s[0]=new P,a[0]=new P;let l=Number.MAX_VALUE;const h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),s[0].crossVectors(i[0],o),a[0].crossVectors(i[0],s[0]);for(let f=1;f<=e;f++){if(s[f]=s[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(_t(i[f-1].dot(i[f]),-1,1));s[f].applyMatrix4(c.makeRotationAxis(o,g))}a[f].crossVectors(i[f],s[f])}if(t===!0){let f=Math.acos(_t(s[0].dot(s[e]),-1,1));f/=e,i[0].dot(o.crossVectors(s[0],s[e]))>0&&(f=-f);for(let g=1;g<=e;g++)s[g].applyMatrix4(c.makeRotationAxis(i[g],f*g)),a[g].crossVectors(i[g],s[g])}return{tangents:i,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}function da(){let r=0,e=0,t=0,n=0;function i(s,a,o,c){r=s,e=o,t=-3*s+3*a-2*o-c,n=2*s-2*a+o+c}return{initCatmullRom:function(s,a,o,c,l){i(a,o,l*(o-s),l*(c-a))},initNonuniformCatmullRom:function(s,a,o,c,l,h,u){let d=(a-s)/l-(o-s)/(l+h)+(o-a)/h,f=(o-a)/h-(c-a)/(h+u)+(c-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(s){const a=s*s,o=a*s;return r+e*s+t*a+n*o}}}const xs=new P,Dr=new da,Nr=new da,Ur=new da;class cg extends og{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new P){const n=t,i=this.points,s=i.length,a=(s-(this.closed?0:1))*e;let o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:c===0&&o===s-1&&(o=s-2,c=1);let l,h;this.closed||o>0?l=i[(o-1)%s]:(xs.subVectors(i[0],i[1]).add(i[0]),l=xs);const u=i[o%s],d=i[(o+1)%s];if(this.closed||o+2<s?h=i[(o+2)%s]:(xs.subVectors(i[s-1],i[s-2]).add(i[s-1]),h=xs),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(u),f),_=Math.pow(u.distanceToSquared(d),f),m=Math.pow(d.distanceToSquared(h),f);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),Dr.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,g,_,m),Nr.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,g,_,m),Ur.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(Dr.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),Nr.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),Ur.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(Dr.calc(c),Nr.calc(c),Ur.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){const i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){const i=e.points[t];this.points.push(new P().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}class fa extends vt{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};const s=[],a=[];o(i),l(n),h(),this.setAttribute("position",new at(s,3)),this.setAttribute("normal",new at(s.slice(),3)),this.setAttribute("uv",new at(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(S){const x=new P,w=new P,I=new P;for(let C=0;C<t.length;C+=3)f(t[C+0],x),f(t[C+1],w),f(t[C+2],I),c(x,w,I,S)}function c(S,x,w,I){const C=I+1,A=[];for(let L=0;L<=C;L++){A[L]=[];const E=S.clone().lerp(w,L/C),M=x.clone().lerp(w,L/C),D=C-L;for(let X=0;X<=D;X++)X===0&&L===C?A[L][X]=E:A[L][X]=E.clone().lerp(M,X/D)}for(let L=0;L<C;L++)for(let E=0;E<2*(C-L)-1;E++){const M=Math.floor(E/2);E%2===0?(d(A[L][M+1]),d(A[L+1][M]),d(A[L][M])):(d(A[L][M+1]),d(A[L+1][M+1]),d(A[L+1][M]))}}function l(S){const x=new P;for(let w=0;w<s.length;w+=3)x.x=s[w+0],x.y=s[w+1],x.z=s[w+2],x.normalize().multiplyScalar(S),s[w+0]=x.x,s[w+1]=x.y,s[w+2]=x.z}function h(){const S=new P;for(let x=0;x<s.length;x+=3){S.x=s[x+0],S.y=s[x+1],S.z=s[x+2];const w=m(S)/2/Math.PI+.5,I=p(S)/Math.PI+.5;a.push(w,1-I)}g(),u()}function u(){for(let S=0;S<a.length;S+=6){const x=a[S+0],w=a[S+2],I=a[S+4],C=Math.max(x,w,I),A=Math.min(x,w,I);C>.9&&A<.1&&(x<.2&&(a[S+0]+=1),w<.2&&(a[S+2]+=1),I<.2&&(a[S+4]+=1))}}function d(S){s.push(S.x,S.y,S.z)}function f(S,x){const w=S*3;x.x=e[w+0],x.y=e[w+1],x.z=e[w+2]}function g(){const S=new P,x=new P,w=new P,I=new P,C=new Me,A=new Me,L=new Me;for(let E=0,M=0;E<s.length;E+=9,M+=6){S.set(s[E+0],s[E+1],s[E+2]),x.set(s[E+3],s[E+4],s[E+5]),w.set(s[E+6],s[E+7],s[E+8]),C.set(a[M+0],a[M+1]),A.set(a[M+2],a[M+3]),L.set(a[M+4],a[M+5]),I.copy(S).add(x).add(w).divideScalar(3);const D=m(I);_(C,M+0,S,D),_(A,M+2,x,D),_(L,M+4,w,D)}}function _(S,x,w,I){I<0&&S.x===1&&(a[x]=S.x-1),w.x===0&&w.z===0&&(a[x]=I/2/Math.PI+.5)}function m(S){return Math.atan2(S.z,-S.x)}function p(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new fa(e.vertices,e.indices,e.radius,e.details)}}const ys=new P,Ms=new P,Or=new P,Ss=new Wt;class lg extends vt{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){const i=Math.pow(10,4),s=Math.cos(zi*t),a=e.getIndex(),o=e.getAttribute("position"),c=a?a.count:o.count,l=[0,0,0],h=["a","b","c"],u=new Array(3),d={},f=[];for(let g=0;g<c;g+=3){a?(l[0]=a.getX(g),l[1]=a.getX(g+1),l[2]=a.getX(g+2)):(l[0]=g,l[1]=g+1,l[2]=g+2);const{a:_,b:m,c:p}=Ss;if(_.fromBufferAttribute(o,l[0]),m.fromBufferAttribute(o,l[1]),p.fromBufferAttribute(o,l[2]),Ss.getNormal(Or),u[0]=`${Math.round(_.x*i)},${Math.round(_.y*i)},${Math.round(_.z*i)}`,u[1]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,u[2]=`${Math.round(p.x*i)},${Math.round(p.y*i)},${Math.round(p.z*i)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let S=0;S<3;S++){const x=(S+1)%3,w=u[S],I=u[x],C=Ss[h[S]],A=Ss[h[x]],L=`${w}_${I}`,E=`${I}_${w}`;E in d&&d[E]?(Or.dot(d[E].normal)<=s&&(f.push(C.x,C.y,C.z),f.push(A.x,A.y,A.z)),d[E]=null):L in d||(d[L]={index0:l[S],index1:l[x],normal:Or.clone()})}}for(const g in d)if(d[g]){const{index0:_,index1:m}=d[g];ys.fromBufferAttribute(o,_),Ms.fromBufferAttribute(o,m),f.push(ys.x,ys.y,ys.z),f.push(Ms.x,Ms.y,Ms.z)}this.setAttribute("position",new at(f,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}class js extends fa{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new js(e.radius,e.detail)}}class zn extends vt{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(a+o,Math.PI);let l=0;const h=[],u=new P,d=new P,f=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){const S=[],x=p/n;let w=0;p===0&&a===0?w=.5/t:p===n&&c===Math.PI&&(w=-.5/t);for(let I=0;I<=t;I++){const C=I/t;u.x=-e*Math.cos(i+C*s)*Math.sin(a+x*o),u.y=e*Math.cos(a+x*o),u.z=e*Math.sin(i+C*s)*Math.sin(a+x*o),g.push(u.x,u.y,u.z),d.copy(u).normalize(),_.push(d.x,d.y,d.z),m.push(C+w,1-x),S.push(l++)}h.push(S)}for(let p=0;p<n;p++)for(let S=0;S<t;S++){const x=h[p][S+1],w=h[p][S],I=h[p+1][S],C=h[p+1][S+1];(p!==0||a>0)&&f.push(x,w,C),(p!==n-1||c<Math.PI)&&f.push(w,I,C)}this.setIndex(f),this.setAttribute("position",new at(g,3)),this.setAttribute("normal",new at(_,3)),this.setAttribute("uv",new at(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new zn(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class pi extends Mi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new pe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vc,this.normalScale=new Me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Yo extends pi{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Me(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return _t(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new pe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new pe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new pe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class qs extends xt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new pe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}}class hg extends qs{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(xt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new pe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Fr=new Qe,Ko=new P,Zo=new P;class Bc{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Me(512,512),this.map=null,this.mapPass=null,this.matrix=new Qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ca,this._frameExtents=new Me(1,1),this._viewportCount=1,this._viewports=[new et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Ko.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ko),Zo.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Zo),t.updateMatrixWorld(),Fr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Fr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Fr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Jo=new Qe,Ii=new P,zr=new P;class ug extends Bc{constructor(){super(new Rt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Me(4,2),this._viewportCount=6,this._viewports=[new et(2,1,1,1),new et(0,1,1,1),new et(3,1,1,1),new et(1,1,1,1),new et(3,0,1,1),new et(1,0,1,1)],this._cubeDirections=[new P(1,0,0),new P(-1,0,0),new P(0,0,1),new P(0,0,-1),new P(0,1,0),new P(0,-1,0)],this._cubeUps=[new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,1,0),new P(0,0,1),new P(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Ii.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ii),zr.copy(n.position),zr.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(zr),n.updateMatrixWorld(),i.makeTranslation(-Ii.x,-Ii.y,-Ii.z),Jo.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Jo)}}class Vc extends qs{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new ug}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class dg extends Bc{constructor(){super(new Ic(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Yr extends qs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(xt.DEFAULT_UP),this.updateMatrix(),this.target=new xt,this.shadow=new dg}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Hc extends qs{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}const Qo=new Qe;class Gc{constructor(e,t,n=0,i=1/0){this.ray=new Xs(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new oa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Qo.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Qo),this}intersectObject(e,t=!0,n=[]){return Kr(e,this,n,t),n.sort(ec),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)Kr(e[i],this,n,t);return n.sort(ec),n}}function ec(r,e){return r.distance-e.distance}function Kr(r,e,t,n){let i=!0;if(r.layers.test(e.layers)&&r.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){const s=r.children;for(let a=0,o=s.length;a<o;a++)Kr(s[a],e,t,!0)}}class tc{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(_t(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ra}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ra);const nc={type:"change"},kr={type:"start"},ic={type:"end"},bs=new Xs,sc=new mn,fg=Math.cos(70*Zh.DEG2RAD);class Wc extends Vn{constructor(e,t){super(),this.object=e,this.domElement=t,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new P,this.cursor=new P,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Hn.ROTATE,MIDDLE:Hn.DOLLY,RIGHT:Hn.PAN},this.touches={ONE:Gn.ROTATE,TWO:Gn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return o.phi},this.getAzimuthalAngle=function(){return o.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(v){v.addEventListener("keydown",se),this._domElementKeyEvents=v},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",se),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(nc),n.update(),s=i.NONE},this.update=function(){const v=new P,V=new Bn().setFromUnitVectors(e.up,new P(0,1,0)),F=V.clone().invert(),G=new P,J=new Bn,xe=new P,Ae=2*Math.PI;return function(ot=null){const Xe=n.object.position;v.copy(Xe).sub(n.target),v.applyQuaternion(V),o.setFromVector3(v),n.autoRotate&&s===i.NONE&&X(M(ot)),n.enableDamping?(o.theta+=c.theta*n.dampingFactor,o.phi+=c.phi*n.dampingFactor):(o.theta+=c.theta,o.phi+=c.phi);let ct=n.minAzimuthAngle,lt=n.maxAzimuthAngle;isFinite(ct)&&isFinite(lt)&&(ct<-Math.PI?ct+=Ae:ct>Math.PI&&(ct-=Ae),lt<-Math.PI?lt+=Ae:lt>Math.PI&&(lt-=Ae),ct<=lt?o.theta=Math.max(ct,Math.min(lt,o.theta)):o.theta=o.theta>(ct+lt)/2?Math.max(ct,o.theta):Math.min(lt,o.theta)),o.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,o.phi)),o.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor);let Lt=!1;if(n.zoomToCursor&&C||n.object.isOrthographicCamera)o.radius=ue(o.radius);else{const Dt=o.radius;o.radius=ue(o.radius*l),Lt=Dt!=o.radius}if(v.setFromSpherical(o),v.applyQuaternion(F),Xe.copy(n.target).add(v),n.object.lookAt(n.target),n.enableDamping===!0?(c.theta*=1-n.dampingFactor,c.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(c.set(0,0,0),h.set(0,0,0)),n.zoomToCursor&&C){let Dt=null;if(n.object.isPerspectiveCamera){const an=v.length();Dt=ue(an*l);const bn=an-Dt;n.object.position.addScaledVector(w,bn),n.object.updateMatrixWorld(),Lt=!!bn}else if(n.object.isOrthographicCamera){const an=new P(I.x,I.y,0);an.unproject(n.object);const bn=n.object.zoom;n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),n.object.updateProjectionMatrix(),Lt=bn!==n.object.zoom;const En=new P(I.x,I.y,0);En.unproject(n.object),n.object.position.sub(En).add(an),n.object.updateMatrixWorld(),Dt=v.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;Dt!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(Dt).add(n.object.position):(bs.origin.copy(n.object.position),bs.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(bs.direction))<fg?e.lookAt(n.target):(sc.setFromNormalAndCoplanarPoint(n.object.up,n.target),bs.intersectPlane(sc,n.target))))}else if(n.object.isOrthographicCamera){const Dt=n.object.zoom;n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),Dt!==n.object.zoom&&(n.object.updateProjectionMatrix(),Lt=!0)}return l=1,C=!1,Lt||G.distanceToSquared(n.object.position)>a||8*(1-J.dot(n.object.quaternion))>a||xe.distanceToSquared(n.target)>a?(n.dispatchEvent(nc),G.copy(n.object.position),J.copy(n.object.quaternion),xe.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",ge),n.domElement.removeEventListener("pointerdown",tt),n.domElement.removeEventListener("pointercancel",y),n.domElement.removeEventListener("wheel",Q),n.domElement.removeEventListener("pointermove",R),n.domElement.removeEventListener("pointerup",y),n.domElement.getRootNode().removeEventListener("keydown",ve,{capture:!0}),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",se),n._domElementKeyEvents=null)};const n=this,i={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let s=i.NONE;const a=1e-6,o=new tc,c=new tc;let l=1;const h=new P,u=new Me,d=new Me,f=new Me,g=new Me,_=new Me,m=new Me,p=new Me,S=new Me,x=new Me,w=new P,I=new Me;let C=!1;const A=[],L={};let E=!1;function M(v){return v!==null?2*Math.PI/60*n.autoRotateSpeed*v:2*Math.PI/60/60*n.autoRotateSpeed}function D(v){const V=Math.abs(v*.01);return Math.pow(.95,n.zoomSpeed*V)}function X(v){c.theta-=v}function H(v){c.phi-=v}const K=function(){const v=new P;return function(F,G){v.setFromMatrixColumn(G,0),v.multiplyScalar(-F),h.add(v)}}(),Y=function(){const v=new P;return function(F,G){n.screenSpacePanning===!0?v.setFromMatrixColumn(G,1):(v.setFromMatrixColumn(G,0),v.crossVectors(n.object.up,v)),v.multiplyScalar(F),h.add(v)}}(),j=function(){const v=new P;return function(F,G){const J=n.domElement;if(n.object.isPerspectiveCamera){const xe=n.object.position;v.copy(xe).sub(n.target);let Ae=v.length();Ae*=Math.tan(n.object.fov/2*Math.PI/180),K(2*F*Ae/J.clientHeight,n.object.matrix),Y(2*G*Ae/J.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(K(F*(n.object.right-n.object.left)/n.object.zoom/J.clientWidth,n.object.matrix),Y(G*(n.object.top-n.object.bottom)/n.object.zoom/J.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function $(v){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l/=v:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function W(v){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l*=v:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function le(v,V){if(!n.zoomToCursor)return;C=!0;const F=n.domElement.getBoundingClientRect(),G=v-F.left,J=V-F.top,xe=F.width,Ae=F.height;I.x=G/xe*2-1,I.y=-(J/Ae)*2+1,w.set(I.x,I.y,1).unproject(n.object).sub(n.object.position).normalize()}function ue(v){return Math.max(n.minDistance,Math.min(n.maxDistance,v))}function me(v){u.set(v.clientX,v.clientY)}function Be(v){le(v.clientX,v.clientX),p.set(v.clientX,v.clientY)}function We(v){g.set(v.clientX,v.clientY)}function q(v){d.set(v.clientX,v.clientY),f.subVectors(d,u).multiplyScalar(n.rotateSpeed);const V=n.domElement;X(2*Math.PI*f.x/V.clientHeight),H(2*Math.PI*f.y/V.clientHeight),u.copy(d),n.update()}function te(v){S.set(v.clientX,v.clientY),x.subVectors(S,p),x.y>0?$(D(x.y)):x.y<0&&W(D(x.y)),p.copy(S),n.update()}function de(v){_.set(v.clientX,v.clientY),m.subVectors(_,g).multiplyScalar(n.panSpeed),j(m.x,m.y),g.copy(_),n.update()}function oe(v){le(v.clientX,v.clientY),v.deltaY<0?W(D(v.deltaY)):v.deltaY>0&&$(D(v.deltaY)),n.update()}function Oe(v){let V=!1;switch(v.code){case n.keys.UP:v.ctrlKey||v.metaKey||v.shiftKey?H(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(0,n.keyPanSpeed),V=!0;break;case n.keys.BOTTOM:v.ctrlKey||v.metaKey||v.shiftKey?H(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(0,-n.keyPanSpeed),V=!0;break;case n.keys.LEFT:v.ctrlKey||v.metaKey||v.shiftKey?X(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(n.keyPanSpeed,0),V=!0;break;case n.keys.RIGHT:v.ctrlKey||v.metaKey||v.shiftKey?X(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):j(-n.keyPanSpeed,0),V=!0;break}V&&(v.preventDefault(),n.update())}function Ce(v){if(A.length===1)u.set(v.pageX,v.pageY);else{const V=Le(v),F=.5*(v.pageX+V.x),G=.5*(v.pageY+V.y);u.set(F,G)}}function Ve(v){if(A.length===1)g.set(v.pageX,v.pageY);else{const V=Le(v),F=.5*(v.pageX+V.x),G=.5*(v.pageY+V.y);g.set(F,G)}}function N(v){const V=Le(v),F=v.pageX-V.x,G=v.pageY-V.y,J=Math.sqrt(F*F+G*G);p.set(0,J)}function He(v){n.enableZoom&&N(v),n.enablePan&&Ve(v)}function ke(v){n.enableZoom&&N(v),n.enableRotate&&Ce(v)}function Ze(v){if(A.length==1)d.set(v.pageX,v.pageY);else{const F=Le(v),G=.5*(v.pageX+F.x),J=.5*(v.pageY+F.y);d.set(G,J)}f.subVectors(d,u).multiplyScalar(n.rotateSpeed);const V=n.domElement;X(2*Math.PI*f.x/V.clientHeight),H(2*Math.PI*f.y/V.clientHeight),u.copy(d)}function Se(v){if(A.length===1)_.set(v.pageX,v.pageY);else{const V=Le(v),F=.5*(v.pageX+V.x),G=.5*(v.pageY+V.y);_.set(F,G)}m.subVectors(_,g).multiplyScalar(n.panSpeed),j(m.x,m.y),g.copy(_)}function Ge(v){const V=Le(v),F=v.pageX-V.x,G=v.pageY-V.y,J=Math.sqrt(F*F+G*G);S.set(0,J),x.set(0,Math.pow(S.y/p.y,n.zoomSpeed)),$(x.y),p.copy(S);const xe=(v.pageX+V.x)*.5,Ae=(v.pageY+V.y)*.5;le(xe,Ae)}function Fe(v){n.enableZoom&&Ge(v),n.enablePan&&Se(v)}function Re(v){n.enableZoom&&Ge(v),n.enableRotate&&Ze(v)}function tt(v){n.enabled!==!1&&(A.length===0&&(n.domElement.setPointerCapture(v.pointerId),n.domElement.addEventListener("pointermove",R),n.domElement.addEventListener("pointerup",y)),!ce(v)&&(ze(v),v.pointerType==="touch"?Pe(v):B(v)))}function R(v){n.enabled!==!1&&(v.pointerType==="touch"?ne(v):Z(v))}function y(v){switch(Ee(v),A.length){case 0:n.domElement.releasePointerCapture(v.pointerId),n.domElement.removeEventListener("pointermove",R),n.domElement.removeEventListener("pointerup",y),n.dispatchEvent(ic),s=i.NONE;break;case 1:const V=A[0],F=L[V];Pe({pointerId:V,pageX:F.x,pageY:F.y});break}}function B(v){let V;switch(v.button){case 0:V=n.mouseButtons.LEFT;break;case 1:V=n.mouseButtons.MIDDLE;break;case 2:V=n.mouseButtons.RIGHT;break;default:V=-1}switch(V){case Hn.DOLLY:if(n.enableZoom===!1)return;Be(v),s=i.DOLLY;break;case Hn.ROTATE:if(v.ctrlKey||v.metaKey||v.shiftKey){if(n.enablePan===!1)return;We(v),s=i.PAN}else{if(n.enableRotate===!1)return;me(v),s=i.ROTATE}break;case Hn.PAN:if(v.ctrlKey||v.metaKey||v.shiftKey){if(n.enableRotate===!1)return;me(v),s=i.ROTATE}else{if(n.enablePan===!1)return;We(v),s=i.PAN}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent(kr)}function Z(v){switch(s){case i.ROTATE:if(n.enableRotate===!1)return;q(v);break;case i.DOLLY:if(n.enableZoom===!1)return;te(v);break;case i.PAN:if(n.enablePan===!1)return;de(v);break}}function Q(v){n.enabled===!1||n.enableZoom===!1||s!==i.NONE||(v.preventDefault(),n.dispatchEvent(kr),oe(ee(v)),n.dispatchEvent(ic))}function ee(v){const V=v.deltaMode,F={clientX:v.clientX,clientY:v.clientY,deltaY:v.deltaY};switch(V){case 1:F.deltaY*=16;break;case 2:F.deltaY*=100;break}return v.ctrlKey&&!E&&(F.deltaY*=10),F}function ve(v){v.key==="Control"&&(E=!0,n.domElement.getRootNode().addEventListener("keyup",re,{passive:!0,capture:!0}))}function re(v){v.key==="Control"&&(E=!1,n.domElement.getRootNode().removeEventListener("keyup",re,{passive:!0,capture:!0}))}function se(v){n.enabled===!1||n.enablePan===!1||Oe(v)}function Pe(v){switch(Ie(v),A.length){case 1:switch(n.touches.ONE){case Gn.ROTATE:if(n.enableRotate===!1)return;Ce(v),s=i.TOUCH_ROTATE;break;case Gn.PAN:if(n.enablePan===!1)return;Ve(v),s=i.TOUCH_PAN;break;default:s=i.NONE}break;case 2:switch(n.touches.TWO){case Gn.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;He(v),s=i.TOUCH_DOLLY_PAN;break;case Gn.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;ke(v),s=i.TOUCH_DOLLY_ROTATE;break;default:s=i.NONE}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent(kr)}function ne(v){switch(Ie(v),s){case i.TOUCH_ROTATE:if(n.enableRotate===!1)return;Ze(v),n.update();break;case i.TOUCH_PAN:if(n.enablePan===!1)return;Se(v),n.update();break;case i.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;Fe(v),n.update();break;case i.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;Re(v),n.update();break;default:s=i.NONE}}function ge(v){n.enabled!==!1&&v.preventDefault()}function ze(v){A.push(v.pointerId)}function Ee(v){delete L[v.pointerId];for(let V=0;V<A.length;V++)if(A[V]==v.pointerId){A.splice(V,1);return}}function ce(v){for(let V=0;V<A.length;V++)if(A[V]==v.pointerId)return!0;return!1}function Ie(v){let V=L[v.pointerId];V===void 0&&(V=new Me,L[v.pointerId]=V),V.set(v.pageX,v.pageY)}function Le(v){const V=v.pointerId===A[0]?A[1]:A[0];return L[V]}n.domElement.addEventListener("contextmenu",ge),n.domElement.addEventListener("pointerdown",tt),n.domElement.addEventListener("pointercancel",y),n.domElement.addEventListener("wheel",Q,{passive:!1}),n.domElement.getRootNode().addEventListener("keydown",ve,{passive:!0,capture:!0}),this.update()}}const gt=12,pg=400,Es=[.53,.08,.83,.33,.62,.15];class mg{constructor(e,t,n){T(this,"container");T(this,"scene",new kc);T(this,"camera");T(this,"renderer");T(this,"controls");T(this,"animationId",null);T(this,"time",0);T(this,"lastTime",performance.now());T(this,"nodeGroup",new li);T(this,"nodeMeshes",new Map);T(this,"nodeData",new Map);T(this,"linkLines");T(this,"walkedLines");T(this,"orb");T(this,"orbHalo");T(this,"orbLight");T(this,"orbTarget",new P);T(this,"trail");T(this,"trailPoints",[]);T(this,"asleep",!1);T(this,"legend");T(this,"legendKey","");T(this,"distress",0);this.container=e,this.camera=new Rt(50,t/n,.1,500),this.camera.position.set(30,22,34),this.renderer=new zc({antialias:!0,alpha:!0,preserveDrawingBuffer:!0}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.setSize(t,n),this.renderer.domElement.style.display="block",e.appendChild(this.renderer.domElement),this.scene.background=new pe(395800),this.controls=new Wc(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.06,this.controls.autoRotate=!0,this.controls.autoRotateSpeed=.35,this.controls.minDistance=8,this.controls.maxDistance=120,this.scene.add(new Hc(6320288,.7));const i=new Yr(16777215,1.1);i.position.set(20,30,15),this.scene.add(i);const s=new Yr(6809849,.6);s.position.set(-25,-10,-20),this.scene.add(s),this.legend=document.createElement("div"),this.legend.style.cssText=`position: absolute; left: 12px; bottom: 10px; z-index: 2; pointer-events: none;
      font-size: 0.7rem; line-height: 1.5; color: #a9b7cf; background: rgba(6, 10, 24, 0.6);
      padding: 6px 10px; border-radius: 6px; max-width: 46%;`,e.appendChild(this.legend),this.legend.style.display="block",this.buildCrystal(),this.scene.add(this.nodeGroup);const a=new Un({vertexColors:!0,transparent:!0,opacity:.35,depthWrite:!1});this.linkLines=new vs(new vt,a),this.scene.add(this.linkLines);const o=new Un({vertexColors:!0,transparent:!0,opacity:.9,depthWrite:!1});this.walkedLines=new vs(new vt,o),this.scene.add(this.walkedLines),this.orb=new ut(new zn(.7,32,32),new pi({color:10483711,emissive:3073776,emissiveIntensity:1.2,roughness:.2})),this.orbHalo=new ut(new zn(1.4,24,24),new Vi({color:6809849,transparent:!0,opacity:.18,depthWrite:!1,blending:Bi})),this.orb.add(this.orbHalo),this.orbLight=new Vc(6809849,2.5,18),this.orb.add(this.orbLight),this.orb.visible=!1,this.scene.add(this.orb),this.trail=new ua(new vt,new Un({vertexColors:!0,transparent:!0,opacity:.95,depthWrite:!1})),this.scene.add(this.trail),this.start()}buildCrystal(){const e=new Si(gt*2,gt*2,gt*2),t=new ut(e,new Yo({color:10475775,metalness:0,roughness:.05,transmission:.6,thickness:2,transparent:!0,opacity:.08,side:Et,depthWrite:!1}));this.scene.add(t);const n=new ut(e,new Yo({color:12577023,roughness:.02,transparent:!0,opacity:.05,side:rn,depthWrite:!1,clearcoat:1}));this.scene.add(n);const i=new vs(new lg(e),new Un({color:9431551,transparent:!0,opacity:.55}));this.scene.add(i);const s=[];for(const o of[-gt/2,0,gt/2])s.push(-gt,o,-gt,gt,o,-gt,-gt,-gt,o,-gt,gt,o,o,-gt,-gt,o,gt,-gt);const a=new vt;a.setAttribute("position",new at(s,3)),this.scene.add(new vs(a,new Un({color:3824266,transparent:!0,opacity:.25})))}toWorld(e){const t=n=>Math.max(-1,Math.min(1,Number.isFinite(n)?n:0))*(gt-.8);return new P(t(e.x),t(e.y),t(e.z))}nodeColor(e){const t=Es[e.group%Es.length];return e.current?new pe().setHSL(t,1,.75):e.visited?new pe().setHSL(t,.85,.6):e.known?new pe().setHSL(t,.45,.4):new pe().setHSL(t,.15,.25)}update(e){this.asleep=e.asleep,this.distress=e.distress,this.renderLegend(e.groups);const t=new Set;for(const h of e.nodes){t.add(h.passageId),this.nodeData.set(h.passageId,h);let u=this.nodeMeshes.get(h.passageId);if(!u){const g=h.level==="paragraph"?.42:.26;u=new ut(new js(g,0),new pi({roughness:.3,metalness:.1,transparent:!0})),u.userData.passageId=h.passageId,this.nodeGroup.add(u),this.nodeMeshes.set(h.passageId,u)}u.position.copy(this.toWorld(h.unit));const d=u.material,f=this.nodeColor(h);d.color.copy(f),d.emissive.copy(f).multiplyScalar(h.current?.9:h.visited?.45:h.known?.12:.03),d.opacity=h.visited?1:h.known?.55:.22,u.scale.setScalar(h.current?1.8:h.known||h.visited?1:.6)}for(const[h,u]of this.nodeMeshes)t.has(h)||(this.nodeGroup.remove(u),u.geometry.dispose(),u.material.dispose(),this.nodeMeshes.delete(h),this.nodeData.delete(h));const n=[],i=[],s=[],a=[],o=new pe(16761933),c=new pe(6258606),l=new pe(6809849);for(const h of e.links){const u=this.nodeMeshes.get(h.a),d=this.nodeMeshes.get(h.b);if(!u||!d)continue;const f=h.kind==="reference"?o:h.walked?l:c,g=h.walked?s:n,_=h.walked?a:i;g.push(u.position.x,u.position.y,u.position.z,d.position.x,d.position.y,d.position.z),_.push(f.r,f.g,f.b,f.r,f.g,f.b)}if(this.setLines(this.linkLines,n,i),this.setLines(this.walkedLines,s,a),e.reader){const h=this.toWorld(e.reader);this.orbTarget.copy(h),this.orb.visible||(this.orb.position.copy(h),this.orb.visible=!0);const u=this.trailPoints[this.trailPoints.length-1];(!u||u.distanceToSquared(h)>1e-4)&&(this.trailPoints.push(h.clone()),this.trailPoints.length>pg&&this.trailPoints.shift(),this.updateTrail())}}renderLegend(e){const t=e.join("|")+(this.asleep?"|z":"");if(t===this.legendKey)return;this.legendKey=t;const n=s=>`<span style="display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px;background:${s}"></span>`,i=e.map((s,a)=>{const o=new pe().setHSL(Es[a%Es.length],.85,.6),c=s.replace(/&/g,"&amp;").replace(/</g,"&lt;");return`<div>${n("#"+o.getHexString())}${c}</div>`}).join("");this.legend.innerHTML=i+`<div style="margin-top:4px">${n("#ffc44d")}kapcsolat dokumentumok között · ${n("#67e8f9")}bejárt út</div><div style="color:#7f8ba3">fényes: meglátogatott · halvány: a térképén · por: még ismeretlen</div>`+(this.asleep?'<div style="color:#8fa2ff;margin-top:4px">alszik…</div>':"")}setLines(e,t,n){const i=new vt;i.setAttribute("position",new at(t,3)),i.setAttribute("color",new at(n,3)),e.geometry.dispose(),e.geometry=i}updateTrail(){const e=this.trailPoints;if(e.length<2)return;const t=new cg(e,!1,"centripetal"),n=Math.min(e.length*8,2400),i=t.getPoints(n),s=[],a=[],o=new pe(16774056),c=new pe(3877486);i.forEach((h,u)=>{s.push(h.x,h.y,h.z);const d=c.clone().lerp(o,Math.pow(u/i.length,1.6));a.push(d.r,d.g,d.b)});const l=new vt;l.setAttribute("position",new at(s,3)),l.setAttribute("color",new at(a,3)),this.trail.geometry.dispose(),this.trail.geometry=l}start(){if(this.animationId!==null)return;this.lastTime=performance.now();const e=()=>{this.animationId=requestAnimationFrame(e),this.frame()};e()}stop(){this.animationId!==null&&cancelAnimationFrame(this.animationId),this.animationId=null}setActive(e){this.renderer.domElement.style.display=e?"block":"none",this.legend.style.display=e?"block":"none",e?this.start():this.stop()}frame(){const e=performance.now(),t=Math.min(.1,(e-this.lastTime)/1e3);this.lastTime=e,this.time+=t,this.orb.position.lerp(this.orbTarget,Math.min(1,t*3));const n=this.orb.material,i=this.orbHalo.material;if(this.asleep){n.emissive.setHex(2767514),i.color.setHex(4219135);const s=.6+.4*Math.sin(this.time*.8);n.emissiveIntensity=.4*s,this.orbLight.intensity=.8*s,this.orbHalo.scale.setScalar(1+.15*s)}else{const s=Math.min(1,this.distress/.4);n.emissive.setHSL(.5-.45*s,.9,.5),i.color.setHSL(.5-.45*s,.9,.6);const a=1+(.08+.2*s)*Math.sin(this.time*(2+6*s));n.emissiveIntensity=1.1*a,this.orbLight.intensity=2.5*a,this.orbHalo.scale.setScalar(a)}for(const[s,a]of this.nodeMeshes){const o=this.nodeData.get(s);o!=null&&o.current?a.rotation.y+=t*1.2:o!=null&&o.visited&&(a.rotation.y+=t*.25)}this.controls.update(),this.renderer.render(this.scene,this.camera)}pickPassageId(e,t){const n=this.renderer.domElement.getBoundingClientRect();if(n.width<=0||n.height<=0)return null;const i=new Me((e-n.left)/n.width*2-1,-((t-n.top)/n.height)*2+1),s=new Gc;s.setFromCamera(i,this.camera);const a=s.intersectObjects(Array.from(this.nodeMeshes.values()),!1)[0],o=a==null?void 0:a.object.userData.passageId;return typeof o=="string"?o:null}setAngle(e){e==="outside"&&this.camera.position.set(30,22,34),e==="front"&&this.camera.position.set(0,0,44),e==="top"&&this.camera.position.set(0,46,.01),this.controls.target.set(0,0,0)}setAutoRotate(e){this.controls.autoRotate=e}resize(e,t){this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t)}getCanvas(){return this.renderer.domElement}dispose(){this.stop(),this.renderer.dispose(),this.container.removeChild(this.renderer.domElement)}}class gg{constructor(e){T(this,"config");T(this,"state");T(this,"scene");T(this,"camera");T(this,"renderer");T(this,"controls",null);T(this,"terrainMesh",null);T(this,"terrainGeometry",null);T(this,"orbMesh",null);T(this,"orbGlowMesh",null);T(this,"trailMesh",null);T(this,"trailGeometry",null);T(this,"trailMaterial",null);T(this,"textObjectGroup");T(this,"textObjects",new Map);T(this,"surfaceSamples",[]);T(this,"surfaceSignature","");T(this,"animationId",null);T(this,"lastTime",0);T(this,"colorScale",[new pe(13158),new pe(26316),new pe(52479),new pe(6750156),new pe(13434726),new pe(16763904),new pe(16737792),new pe(13369446)]);T(this,"orbPointLight");this.config={width:e.width||e.container.clientWidth||800,height:e.height||e.container.clientHeight||600,terrainSize:48,terrainResolution:128,terrainHeightScale:12,orbSize:1.5,orbGlowIntensity:2,trailMaxLength:200,trailFadeTime:1e4,textObjectSize:.8,textObjectGlowIntensity:1,cameraDistance:50,cameraHeight:30,autoRotate:!0,...e},this.state={readerPosition:new P(0,0,0),readerVelocity:new P(0,0,0),trailPoints:[],terrainData:new Float32Array(this.config.terrainResolution*this.config.terrainResolution),textObjects:new Map,selectedObject:null,time:0},this.scene=new kc,this.camera=new Rt(60,this.config.width/this.config.height,.1,1e3),this.renderer=new zc({antialias:!0,alpha:!0}),this.textObjectGroup=new li,this.init()}init(){this.renderer.setSize(this.config.width,this.config.height),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=lc,this.config.container.appendChild(this.renderer.domElement),this.scene.background=new pe(526360),this.scene.fog=new ha(526360,.015),this.camera.position.set(0,this.config.cameraHeight,this.config.cameraDistance),this.camera.lookAt(0,0,0),this.controls=new Wc(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.05,this.controls.minDistance=10,this.controls.maxDistance=200,this.controls.maxPolarAngle=Math.PI/2-.1,this.controls.target.set(0,0,0),this.setupLights(),this.buildTerrain(),this.buildOrb(),this.buildTrail(),this.buildTextObjectGroup(),this.animate()}setupLights(){const e=new Hc(4473958,.5);this.scene.add(e);const t=new Yr(16777198,1);t.position.set(50,100,50),t.castShadow=!0,t.shadow.mapSize.set(2048,2048),t.shadow.camera.near=10,t.shadow.camera.far=200,t.shadow.camera.left=-100,t.shadow.camera.right=100,t.shadow.camera.top=100,t.shadow.camera.bottom=-100,this.scene.add(t);const n=new hg(8947967,2232576,.5);this.scene.add(n),this.orbPointLight=new Vc(6809849,2,30,2),this.orbPointLight.castShadow=!0,this.scene.add(this.orbPointLight)}buildTerrain(){const{terrainSize:e,terrainResolution:t}=this.config;this.terrainGeometry=new Wi(e,e,t-1,t-1),this.terrainGeometry.rotateX(-Math.PI/2);const n=this.terrainGeometry.attributes.position;for(let o=0;o<n.count;o++)n.setY(o,0),this.state.terrainData[o]=0;this.terrainGeometry.computeVertexNormals();const i=new pi({color:16777215,roughness:.85,metalness:.05,vertexColors:!0,transparent:!0,opacity:.95}),s=new Float32Array(n.count*3),a=new pe(2372170);for(let o=0;o<n.count;o++)s[o*3]=a.r,s[o*3+1]=a.g,s[o*3+2]=a.b;this.terrainGeometry.setAttribute("color",new Pt(s,3)),this.terrainMesh=new ut(this.terrainGeometry,i),this.terrainMesh.receiveShadow=!0,this.scene.add(this.terrainMesh)}buildOrb(){const{orbSize:e,orbGlowIntensity:t}=this.config,n=new zn(e,32,32),i=new pi({color:6809849,emissive:6809849,emissiveIntensity:1,metalness:.3,roughness:.2,transparent:!0,opacity:.9});this.orbMesh=new ut(n,i),this.orbMesh.castShadow=!0,this.scene.add(this.orbMesh);const s=new zn(e*1.5,16,16),a=new Vi({color:6809849,transparent:!0,opacity:.3,side:Et,depthWrite:!1});this.orbGlowMesh=new ut(s,a),this.orbMesh.add(this.orbGlowMesh),this.orbPointLight.position.copy(this.orbMesh.position)}buildTrail(){const{trailMaxLength:e}=this.config;this.trailGeometry=new vt;const t=new Float32Array(e*3),n=new Float32Array(e*3),i=new Float32Array(e);this.trailGeometry.setAttribute("position",new Pt(t,3)),this.trailGeometry.setAttribute("color",new Pt(n,3)),this.trailGeometry.setAttribute("alpha",new Pt(i,1)),this.trailGeometry.setDrawRange(0,0),this.trailMaterial=new Un({vertexColors:!0,transparent:!0,opacity:1,depthWrite:!1,blending:Bi}),this.trailMesh=new ua(this.trailGeometry,this.trailMaterial),this.scene.add(this.trailMesh)}buildTextObjectGroup(){this.scene.add(this.textObjectGroup)}updateReaderPosition(e,t){const n=this.heightAt(e.x,e.z),i=new P(e.x,n+this.config.orbSize,e.z);this.state.readerPosition.copy(i),t&&this.state.readerVelocity.copy(t),this.orbMesh&&(this.orbMesh.position.lerp(i,.1),this.orbPointLight.position.copy(this.orbMesh.position));const s=this.state.trailPoints[this.state.trailPoints.length-1];(!s||s.distanceToSquared(i)>1e-4)&&this.addTrailPoint(i.clone())}addTrailPoint(e){const{trailMaxLength:t}=this.config;this.state.trailPoints.push(e),this.state.trailPoints.length>t&&this.state.trailPoints.shift(),this.updateTrailGeometry()}updateTrailGeometry(){if(!this.trailGeometry||!this.trailMesh)return;const e=this.state.trailPoints,t=e.length;if(t<2){this.trailGeometry.setDrawRange(0,0);return}const n=this.trailGeometry.attributes.position.array,i=this.trailGeometry.attributes.color.array,s=this.trailGeometry.attributes.alpha.array;for(let a=0;a<t;a++){const o=e[a];n[a*3]=o.x,n[a*3+1]=o.y+.5,n[a*3+2]=o.z;const c=a/(t-1),l=this.getHeightColor(c).multiplyScalar(.2+c*.8);i[a*3]=l.r,i[a*3+1]=l.g,i[a*3+2]=l.b,s[a]=c*.8}this.trailGeometry.setDrawRange(0,t),this.trailGeometry.attributes.position.needsUpdate=!0,this.trailGeometry.attributes.color.needsUpdate=!0,this.trailGeometry.attributes.alpha.needsUpdate=!0}addTextObject(e,t,n={}){if(this.textObjects.has(e))return;const{textObjectSize:i}=this.config,s=this.interpolateSurface(t.x,t.z),a=new pe().setHSL(s.weight>1e-4?s.hue:.13,Math.max(.25,s.saturation),Math.max(.28,s.value*.6+.25)),o=this.heightAt(t.x,t.z)+.9,c=new js(i,0),l=new pi({color:a,emissive:a,emissiveIntensity:.5,metalness:.5,roughness:.3}),h=new ut(c,l);h.position.set(t.x,o,t.z),h.castShadow=!0,h.userData={passageId:e};const u=new zn(i*2,16,16),d=new Vi({color:a,transparent:!0,opacity:.2,depthWrite:!1,blending:Bi}),f=new ut(u,d);h.add(f);const g={id:`txt_${Date.now()}`,passageId:e,position:new P(t.x,o,t.z),mesh:h,glowMesh:f,isVisited:!1,isCurrent:!1,metadata:n};this.textObjects.set(e,g),this.textObjectGroup.add(h)}updateTextObject(e,t){const n=this.textObjects.get(e);if(n){if(t.visited!==void 0){n.isVisited=t.visited;const i=n.mesh.material,s=n.glowMesh.material;i.emissiveIntensity=t.visited?.3:.5,s.opacity=t.visited?.12:.2}if(t.current!==void 0&&(n.isCurrent=t.current,n.mesh.scale.setScalar(t.current?1.5:1),n.glowMesh.material.opacity=t.current?.5:.2),t.position){const i=this.heightAt(t.position.x,t.position.z)+.9;n.position.set(t.position.x,i,t.position.z),n.mesh.position.set(t.position.x,i,t.position.z);const s=this.interpolateSurface(t.position.x,t.position.z);if(s.weight>1e-4){const a=new pe().setHSL(s.hue,Math.max(.25,s.saturation),Math.max(.28,s.value*.6+.25));n.mesh.material.color.copy(a),n.mesh.material.emissive.copy(a),n.glowMesh.material.color.copy(a)}}}}getTextObject(e){return this.textObjects.get(e)}getTextObjects(){return Array.from(this.textObjects.values())}pickPassageId(e,t){if(this.textObjects.size===0)return null;const n=this.renderer.domElement.getBoundingClientRect();if(n.width<=0||n.height<=0)return null;const i=new Me((e-n.left)/n.width*2-1,-((t-n.top)/n.height)*2+1),s=new Gc;s.setFromCamera(i,this.camera);const a=Array.from(this.textObjects.values()).map(l=>l.mesh),o=s.intersectObjects(a,!1)[0],c=o==null?void 0:o.object.userData.passageId;return typeof c=="string"?c:null}removeTextObject(e){const t=this.textObjects.get(e);t&&(this.textObjectGroup.remove(t.mesh),t.mesh.geometry.dispose(),t.mesh.material.dispose(),t.glowMesh.geometry.dispose(),t.glowMesh.material.dispose(),this.textObjects.delete(e))}setSurfaceSamples(e){if(!this.terrainGeometry||!this.terrainMesh)return;const t=e.map(a=>`${a.x.toFixed(3)},${a.z.toFixed(3)},${a.height.toFixed(3)},${a.value.toFixed(3)},${a.hue.toFixed(3)},${a.saturation.toFixed(3)}`).join("|");if(t===this.surfaceSignature)return;this.surfaceSignature=t,this.surfaceSamples=e.map(a=>({...a}));const n=this.terrainGeometry.attributes.position,i=this.terrainGeometry.attributes.color.array,s=new pe;for(let a=0;a<n.count;a++){const o=n.getX(a),c=n.getZ(a),l=this.interpolateSurface(o,c);n.setY(a,l.height),this.state.terrainData[a]=l.height,l.weight>1e-4?s.setHSL(l.hue,Math.max(.15,l.saturation),Math.max(.18,l.value*.75+.08)):s.setHex(2372170),i[a*3]=s.r,i[a*3+1]=s.g,i[a*3+2]=s.b}this.terrainGeometry.attributes.position.needsUpdate=!0,this.terrainGeometry.attributes.color.needsUpdate=!0,this.terrainGeometry.computeVertexNormals();for(const a of this.textObjects.values()){const o=this.heightAt(a.mesh.position.x,a.mesh.position.z)+.9;a.position.y=o,a.mesh.position.y=o}if(this.orbMesh){const a=this.heightAt(this.state.readerPosition.x,this.state.readerPosition.z)+this.config.orbSize;this.orbMesh.position.y=a}}heightAt(e,t){return this.interpolateSurface(e,t).height}interpolateSurface(e,t){const n=this.surfaceSamples;if(n.length===0)return{height:0,value:0,hue:.58,saturation:0,weight:0};const i=Math.max(this.config.terrainSize*.2,8),s=2*i*i;let a=0,o=0,c=0,l=0,h=0,u=0;for(const f of n){const g=e-f.x,_=t-f.z,m=Math.exp(-(g*g+_*_)/s);if(m<1e-9)continue;a+=m,o+=f.height*m,c+=f.value*m,l+=f.saturation*m;const p=f.hue*Math.PI*2;h+=Math.sin(p)*m,u+=Math.cos(p)*m}if(a<1e-9)return{height:0,value:0,hue:.58,saturation:0,weight:0};const d=(Math.atan2(h,u)/(Math.PI*2)+1)%1;return{height:o/a,value:c/a,hue:d,saturation:l/a,weight:Math.min(1,a)}}renderFrame(){this.controls&&this.controls.update(),this.renderer.render(this.scene,this.camera)}animate(){this.animationId=requestAnimationFrame(()=>this.animate());const e=performance.now(),t=(e-this.lastTime)/1e3;if(this.lastTime=e,this.state.time+=t,this.config.autoRotate&&this.controls&&this.controls.target.lerp(this.state.readerPosition,.02),this.orbMesh){const n=Math.min(1,t*4);this.orbMesh.rotation.y+=t*.2,this.orbMesh.position.x+=(this.state.readerPosition.x-this.orbMesh.position.x)*n,this.orbMesh.position.z+=(this.state.readerPosition.z-this.orbMesh.position.z)*n,this.orbMesh.position.y=this.state.readerPosition.y+Math.sin(this.state.time*2)*.2;const i=1+Math.sin(this.state.time*3)*.1;this.orbGlowMesh.scale.setScalar(i),this.orbMesh.material.emissiveIntensity=i}this.orbPointLight.intensity=2+Math.sin(this.state.time*2)*.5;for(const n of this.textObjects.values())n.isCurrent?(n.mesh.rotation.y+=t*.5,n.glowMesh.scale.setScalar(1+Math.sin(this.state.time*4)*.1)):n.isVisited&&(n.mesh.rotation.y+=t*.1);this.renderFrame()}getHeightColor(e){const t=e*(this.colorScale.length-1),n=Math.floor(t),i=t-n;return n>=this.colorScale.length-1?this.colorScale[this.colorScale.length-1].clone():this.colorScale[n].clone().lerp(this.colorScale[n+1],i)}resize(e,t){this.config.width=e,this.config.height=t,this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t)}dispose(){this.animationId&&cancelAnimationFrame(this.animationId),this.renderer.dispose(),this.scene.traverse(e=>{e instanceof ut&&(e.geometry.dispose(),Array.isArray(e.material)?e.material.forEach(t=>t.dispose()):e.material.dispose())}),this.config.container.removeChild(this.renderer.domElement)}setView(e){switch(e){case"landscape":this.camera.position.set(0,this.config.cameraHeight,this.config.cameraDistance);break;case"path":this.camera.position.set(0,this.config.cameraHeight*.5,this.config.cameraDistance*.5);break;case"dimension":this.camera.position.set(this.config.cameraDistance,this.config.cameraHeight,0);break}this.camera.lookAt(this.state.readerPosition),this.controls&&this.controls.target.copy(this.state.readerPosition)}getCanvas(){return this.renderer.domElement}setActive(e){this.renderer.domElement.style.display=e?"block":"none",!e&&this.animationId!==null?(cancelAnimationFrame(this.animationId),this.animationId=null):e&&this.animationId===null&&(this.lastTime=performance.now(),this.animate())}}function _g(r,e){return new gg({container:r,...e})}class vg{constructor(e){T(this,"config");T(this,"landscapeViz",null);T(this,"crystalViz",null);T(this,"activeView","crystal");T(this,"rotating",!0);T(this,"root");T(this,"landscapeContainer");T(this,"stateContainer");T(this,"timelineContainer");T(this,"timelineEvents",[]);T(this,"maxTimelineEvents",100);this.config=e,this.root=this.createRoot(),this.landscapeContainer=this.root.querySelector("#landscape-panel"),this.stateContainer=this.root.querySelector("#state-panel"),this.timelineContainer=this.root.querySelector("#timeline-panel"),e.container.appendChild(this.root),this.initLandscape(),this.bindEvents()}createRoot(){const e=document.createElement("div");return e.className="mapel-root",e.style.cssText=`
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
        <div id="landscape-views" style="
          position: absolute; right: 12px; top: 8px; z-index: 2; display: flex; gap: 6px;
        ">
          <button data-view="crystal" class="view-btn">Kristály</button>
          <button data-view="rotate" class="view-btn">Forgás</button>
          <span style="width: 10px;"></span>
          <button data-view="landscape" class="view-btn">Domborzat</button>
          <button data-view="path" class="view-btn">Útvonal</button>
          <button data-view="dimension" class="view-btn">Dimenzió</button>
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
    `,e}initLandscape(){this.landscapeViz=_g(this.landscapeContainer,{width:this.landscapeContainer.clientWidth||800,height:this.landscapeContainer.clientHeight||500}),this.crystalViz=new mg(this.landscapeContainer,this.landscapeContainer.clientWidth||800,this.landscapeContainer.clientHeight||500),this.setActiveView("crystal"),typeof ResizeObserver<"u"&&new ResizeObserver(()=>{var i,s;const t=this.landscapeContainer.clientWidth,n=this.landscapeContainer.clientHeight;t>0&&n>0&&((i=this.landscapeViz)==null||i.resize(t,n),(s=this.crystalViz)==null||s.resize(t,n))}).observe(this.landscapeContainer)}updateStatePanel(e){var u;const t=this.stateContainer.querySelector("#state-content"),{snapshot:n,currentObservation:i,currentPassage:s,readerPosition:a,projection:o,notice:c,body:l}=e;let h="";if(c&&(h+=`
        <div style="margin-bottom: 16px; padding: 10px 12px; background: rgba(251, 191, 36, 0.10); border: 1px solid rgba(251, 191, 36, 0.45); border-radius: 8px; font-size: 0.78rem; color: #fde68a;">
          <div style="display: flex; justify-content: space-between; gap: 10px; align-items: center;">
            <span>${this.escapeHtml(c.text)}</span>
            <button id="resume-live" style="background: #2c3c5a; border: none; color: #e7edf8; padding: 3px 10px; border-radius: 4px; cursor: pointer; font-size: 0.72rem; white-space: nowrap;">Élő nézet</button>
          </div>
        </div>
      `),s&&(h+=`
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Jelenlegi szöveghely</div>
          <div style="font-family: monospace; font-size: 0.85rem; color: #fff; max-height: 140px; overflow: auto; line-height: 1.5;">${this.escapeHtml(s.text||String(s))}</div>
          <div style="margin-top: 8px; font-size: 0.75rem; color: #a9b7cf;">
            ${"documentTitle"in s&&s.documentTitle?`Dokumentum: ${this.escapeHtml(s.documentTitle)}`:""}
            ${s.passageId?` | ID: ${s.passageId.slice(0,12)}`:""}
            ${"span"in s&&s.span?` | span: ${s.span[0]}–${s.span[1]}`:""}
          </div>
        </div>
      `),a&&(h+=`
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Vetített koordináta</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; font-family: monospace; font-size: 0.75rem; text-align: center;">
            <div style="padding: 4px 6px; background: rgba(103, 232, 249, 0.12); border-radius: 4px;">X ${a.x.toFixed(2)}</div>
            <div style="padding: 4px 6px; background: rgba(52, 211, 153, 0.12); border-radius: 4px;">Z ${a.z.toFixed(2)}</div>
            <div style="padding: 4px 6px; background: rgba(251, 191, 36, 0.12); border-radius: 4px;">H ${a.y.toFixed(2)}</div>
          </div>
          ${o?`
            <div style="margin-top: 8px; font-size: 0.7rem; color: #a9b7cf;">
              Vetítés: X = ${o.x}, Z = ${o.z}, magasság = ${o.height}, szín = ${o.value}, hue = ${o.hue}, elhomítás = ${o.saturation}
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
          ${l.hidden.map((_,m)=>`
            <div style="display: grid; grid-template-columns: 90px 1fr 40px; gap: 6px; align-items: center; font-size: 0.75rem; margin-bottom: 4px;">
              <span style="color: #a9b7cf;">${d[m]}</span>
              <div style="position: relative; height: 8px; background: #1a2740; border-radius: 4px;">
                <div style="position: absolute; left: 0; top: 0; bottom: 0; width: ${(_*100).toFixed(1)}%; background: #67e8f9; border-radius: 4px;"></div>
                <div style="position: absolute; left: ${(f[m]*100).toFixed(1)}%; top: -2px; bottom: -2px; width: 2px; background: #fbbf24;"></div>
              </div>
              <span style="text-align: right;">${_.toFixed(2)}</span>
            </div>`).join("")}
          <div style="font-size: 0.75rem; margin-top: 6px;"><span style="color: #a9b7cf;">Rossz érzés:</span> <strong>${l.distress.toFixed(3)}</strong>
            &nbsp; <span style="color: #a9b7cf;">Jutalom:</span> <strong>${l.lastReward===null?"–":l.lastReward.toFixed(2)}</strong></div>
          <div style="font-size: 0.7rem; color: #7f8ba3; margin-top: 4px;">${Object.entries(l.actCounts).map(([_,m])=>`${g[_]??_} ${m}`).join(" · ")}</div>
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
      `),t.innerHTML=h}addTimelineEvent(e){this.timelineEvents.unshift(e),this.timelineEvents.length>this.maxTimelineEvents&&this.timelineEvents.pop(),this.renderTimeline()}renderTimeline(){const e=this.timelineContainer.querySelector("#timeline-content");e.innerHTML=this.timelineEvents.map((t,n)=>`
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
    `).join("")}getEventColor(e){switch(e){case"perception":return"#67e8f9";case"action":return"#fbbf24";case"outcome":return"#34d399";case"speech":return"#f472b6";case"discrimination":return"#a78bfa";default:return"#a9b7cf"}}clearTimeline(){this.timelineEvents=[],this.renderTimeline()}setActiveView(e){var n,i;this.activeView=e,(n=this.crystalViz)==null||n.setActive(e==="crystal"),(i=this.landscapeViz)==null||i.setActive(e==="landscape");const t=this.root.querySelector("#landscape-caption");t&&(t.textContent=e==="crystal"?"Kontextuskristály · élő nézet":"Kontextustáj · élő nézet"),this.root.querySelectorAll(".view-btn").forEach(s=>{const a=s.dataset.view===e;s.style.borderColor=a?"#67e8f9":"#2c3c5a",s.style.color=a?"#e7edf8":"#a9b7cf"})}getActiveView(){return this.activeView}getCrystalViz(){return this.crystalViz}updateCrystal(e){var t;(t=this.crystalViz)==null||t.update(e)}getLandscapeViz(){return this.landscapeViz}updateLandscape(e){if(!this.landscapeViz)return;const t=new P(e.readerPosition.x,e.readerPosition.y,e.readerPosition.z),n=e.readerVelocity?new P(e.readerVelocity.x,e.readerVelocity.y,e.readerVelocity.z):void 0;this.landscapeViz.updateReaderPosition(t,n);for(const i of e.textObjects){const s=new P(i.position.x,i.position.y,i.position.z);this.landscapeViz.getTextObject(i.passageId)||this.landscapeViz.addTextObject(i.passageId,s,{}),this.landscapeViz.updateTextObject(i.passageId,{visited:i.visited,current:i.current,position:s})}}bindEvents(){var e,t,n,i;(e=this.root.querySelector("#clear-timeline"))==null||e.addEventListener("click",()=>this.clearTimeline()),this.stateContainer.addEventListener("click",s=>{var a,o;s.target.id==="resume-live"&&((o=(a=this.config).onResumeLive)==null||o.call(a))}),(t=this.landscapeViz)==null||t.getCanvas().addEventListener("click",s=>{var o,c,l;const a=(o=this.landscapeViz)==null?void 0:o.pickPassageId(s.clientX,s.clientY);a&&((l=(c=this.config).onPassageSelect)==null||l.call(c,a))}),(n=this.crystalViz)==null||n.getCanvas().addEventListener("click",s=>{var o,c,l;const a=(o=this.crystalViz)==null?void 0:o.pickPassageId(s.clientX,s.clientY);a&&((l=(c=this.config).onPassageSelect)==null||l.call(c,a))}),(i=this.timelineContainer.querySelector("#timeline-content"))==null||i.addEventListener("click",s=>{var l,h;const a=s.target.closest(".timeline-event");if(!a)return;const o=Number(a.dataset.index),c=this.timelineEvents[o];c&&((h=(l=this.config).onTimelineSelect)==null||h.call(l,c))}),this.root.querySelectorAll(".view-btn").forEach(s=>{s.style.cssText=`
        background: rgba(44, 60, 90, 0.8); border: 1px solid #2c3c5a; color: #a9b7cf;
        padding: 3px 10px; border-radius: 4px; cursor: pointer; font-size: 0.72rem;
      `,s.addEventListener("click",()=>{var o,c,l;const a=s.dataset.view;a==="crystal"?(this.setActiveView("crystal"),(o=this.crystalViz)==null||o.setAngle("outside")):a==="rotate"?(this.rotating=!this.rotating,(c=this.crystalViz)==null||c.setAutoRotate(this.rotating),s.style.color=this.rotating?"#a9b7cf":"#fbbf24"):(a==="landscape"||a==="path"||a==="dimension")&&(this.setActiveView("landscape"),(l=this.landscapeViz)==null||l.setView(a))})}),this.setActiveView(this.activeView)}escapeHtml(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;")}resize(e,t){var n;(n=this.landscapeViz)==null||n.resize(e,t)}dispose(){var e;(e=this.landscapeViz)==null||e.dispose(),this.root.remove()}}function xg(r){return new vg(r)}const Zr=r=>Number.isFinite(r)?r:0,Xc=(r,e,t)=>Number.isFinite(t)?Math.max(-4,Math.min(4,(Zr(r??0)-e)/t)):0;function yg(r,e=3,t=60){if(r.length<2)return null;const n=Math.max(...r.map(h=>h.length)),i=new Array(n).fill(0);for(const h of r)for(let u=0;u<n;u++)i[u]+=Zr(h[u]??0)/r.length;const s=new Array(n).fill(0);for(const h of r)for(let u=0;u<n;u++)s[u]+=(Zr(h[u]??0)-i[u])**2/r.length;for(let h=0;h<n;h++){const u=Math.sqrt(s[h]);s[h]=u>1e-9*(Math.abs(i[h])+1)?u:1/0}const a=r.map(h=>Array.from({length:n},(u,d)=>Xc(h[d],i[d],s[d]))),o=[];for(let h=0;h<e;h++){let u=Array.from({length:n},(d,f)=>Math.sin(1+f*(h+1.37)));for(let d=0;d<t;d++){const f=new Array(n).fill(0);for(const _ of a){let m=0;for(let p=0;p<n;p++)m+=_[p]*u[p];for(let p=0;p<n;p++)f[p]+=m*_[p]}for(const _ of o){let m=0;for(let p=0;p<n;p++)m+=f[p]*_[p];for(let p=0;p<n;p++)f[p]-=m*_[p]}const g=Math.sqrt(f.reduce((_,m)=>_+m*m,0))||1;u=f.map(_=>_/g)}o.push(u)}const c={mean:i,scale:s,axes:o,extent:new Array(e).fill(1)},l=r.map(h=>$c(c,h,!1));return c.extent=o.map((h,u)=>Math.max(1e-9,...l.map(d=>Math.abs(d[u])))),c}function $c(r,e,t=!0){return r.axes.map((n,i)=>{let s=0;for(let a=0;a<n.length;a++)s+=n[a]*Xc(e[a],r.mean[a],r.scale[a]);return t?Math.max(-1,Math.min(1,s/r.extent[i])):s})}const Mg=[0,1,2,3,4,5],Jr={center:0,halfRange:1,min:-1,max:1};function jc(r,e){const t=e.find(n=>r>=n.start&&r<n.end);return(t==null?void 0:t.channelId)??"unassigned"}function Sg(r,e=[]){if(r.length===0)return[];const t=r.reduce((a,o)=>Math.max(a,o.length),0);if(t===0)return[];const n=new Array(t).fill(0);for(const a of r)for(let o=0;o<t;o++)n[o]+=a[o]??0;for(let a=0;a<t;a++)n[a]/=r.length;const i=new Array(t).fill(0);for(const a of r)for(let o=0;o<t;o++){const c=(a[o]??0)-n[o];i[o]+=c*c}const s=[];for(let a=0;a<t;a++){const o=i[a]/r.length;s.push({index:a,variance:o,standardDeviation:Math.sqrt(o),channelId:jc(a,e),score:o})}return s.sort((a,o)=>o.score-a.score||a.index-o.index)}function bg(r,e,t){if(r.length<3)return 0;let n=0,i=0;for(const c of r)n+=c[e]??0,i+=c[t]??0;n/=r.length,i/=r.length;let s=0,a=0,o=0;for(const c of r){const l=(c[e]??0)-n,h=(c[t]??0)-i;s+=l*h,a+=l*l,o+=h*h}return a<=1e-12||o<=1e-12?0:s/Math.sqrt(a*o)}function Eg(r,e=[],t=6){const n=Sg(r,e);if(n.length===0)return[];const i=[],s=[...n];for(;i.length<t&&s.length>0;){let a=0,o=-1/0;for(let c=0;c<s.length;c++){const l=s[c];let h=0;for(const d of i)h=Math.max(h,Math.abs(bg(r,l.index,d.index)));const u=l.score*Math.pow(1-h,2);u>o&&(o=u,a=c)}i.push(s[a]),s.splice(a,1)}return i}function wg(r,e){if(r.length===0)return{...Jr};let t=1/0,n=-1/0;for(const a of r){const o=a[e]??0;o<t&&(t=o),o>n&&(n=o)}if(!Number.isFinite(t)||!Number.isFinite(n))return{...Jr};const i=(t+n)/2,s=Math.max((n-t)/2,1e-6);return{center:i,halfRange:s,min:t,max:n}}function oi(r,e){return`d${r} (${jc(r,e)})`}function Br(r,e=[],t={}){const n=Eg(r,e,6),i=[];for(const a of n)i.push(a.index);for(const a of Mg){if(i.length>=6)break;i.includes(a)||i.push(a)}const s={};for(const a of i)s[a]=wg(r,a);return{x:i[0],z:i[1],height:i[2],value:i[3],hue:i[4],saturation:i[5],scale:t.scale??14,heightScale:t.heightScale??12,scores:n,ranges:s,labels:{x:oi(i[0],e),z:oi(i[1],e),height:oi(i[2],e),value:oi(i[3],e),hue:oi(i[4],e),saturation:oi(i[5],e)}}}function Ni(r,e,t){const n=r.ranges[e]??Jr,i=(t-n.center)/n.halfRange;return Math.max(-1,Math.min(1,i))}function rc(r,e,t){return(Ni(r,e,t)+1)/2}const ac={structure:{depth:0,orderIndex:0,totalSiblings:0,hasParent:!1,hasChildren:!1,childCount:0,positionInDocument:0,isSectionStart:!1,isSectionEnd:!1,sectionLevel:0},surface:{charLength:10,tokenCount:50,wordCount:30,sentenceCount:5,avgSentenceLength:5,avgWordLength:4,tokenRhythmEntropy:.1,punctuationDensity:.05,hasQuestionMark:0,hasExclamationMark:0,hasEllipsis:0,hasQuotes:0,wordRepetitionRate:.01,charRepetitionRate:.005,uppercaseRatio:.1,titleCaseWords:2,allCapsWords:0},lexical:{uniqueWordCount:100,typeTokenRatio:.5,hapaxLegomenaRatio:.1,charBigramEntropy:.1,charTrigramEntropy:.08,wordBigramEntropy:.1,brunetsIndex:50,honoresStatistic:10,nounLikeCount:30,verbLikeCount:25,adjectiveLikeCount:20,functionWordRatio:.3,technicalTermDensity:.05,numberDensity:.01,dateLikePatterns:2,urlLikePatterns:0,localCooccurrenceEntropy:.05},temporal:{documentAge:0,versionNumber:0,sequenceIndex:0,relativePosition:0,changeMagnitude:0,precedesEventCount:0,followsEventCount:0,isEventBoundary:0,temporalExpressionCount:0,hasExplicitDate:0,hasRelativeTime:0,hasDuration:0,tenseDistribution:{past:0,present:0,future:0,visitCount:0,timeSinceLastVisit:0},visitCount:0,timeSinceLastVisit:0},relations:{explicitRelationCount:0,outgoingRelations:[],incomingRelations:[],hasExplicitReference:0,referenceCount:0,entityMentionCount:0,uniqueEntities:[],localClusteringCoefficient:0,avgConfidence:0,minConfidence:0,maxConfidence:0},provenance:{isOriginal:0,editingMarkers:0,revisionNumber:0,speakerConfidence:0,hasPeerReview:0,citationCount:0,sourceReputation:0}},Tg={center:0,halfRange:1},hi=class hi{constructor(e={}){T(this,"config");T(this,"textWorld");T(this,"textProcessors");T(this,"channelRegistry");T(this,"collector");T(this,"profileStore");T(this,"worldMap");T(this,"reader");T(this,"body",null);T(this,"lastSleep",null);T(this,"walked",new Set);T(this,"sleptAt",0);T(this,"passageVectors",new Map);T(this,"crystalBasis",null);T(this,"sleepCount",0);T(this,"projection",null);T(this,"handExecutor");T(this,"resolver");T(this,"retriever");T(this,"renderer");T(this,"mouth",null);T(this,"speaker",null);T(this,"guardEvaluator");T(this,"accessControl");T(this,"traceRecorder",null);T(this,"metricsComputer",null);T(this,"leakageDetector",null);T(this,"reportGenerator",null);T(this,"panelController",null);T(this,"sessionId",null);T(this,"isRunning",!1);T(this,"stepCount",0);T(this,"stepInFlight",null);T(this,"surfaceSamples",[]);T(this,"surfaceSignature","");T(this,"pickState",625341585);this.config={reader:{},seed:Date.now(),enableVisualization:!0,enableSpeech:!1,enableObserver:!0,enableBody:!0,...e},this.textWorld=new rl({linkDocuments:!0}),this.textProcessors=new gl,this.channelRegistry=new _l,vl(this.channelRegistry),this.collector=new xl(this.config.seed),this.profileStore=new yl,this.worldMap=new ea(96,.01),this.reader=new ta({...this.config.reader,seed:this.config.seed}),this.config.enableBody&&(this.body=new Tl(this.config.seed)),this.reader.setTextWorld(this.textWorld),this.reader.setTextProcessors(this.textProcessors),this.reader.setChannelRegistry(this.channelRegistry),this.reader.setCollector(this.collector),this.reader.setProfileStore(this.profileStore),this.reader.setWorldMap(this.worldMap);const t=[],n=this.channelRegistry.getEnabledChannels();for(const o of n){const c=this.channelRegistry.extractVector(ac,o.sensorFamilies);t.push(c)}const i=n.map(o=>({channelId:o.channelId,start:0,end:0})),s=Br(t,i);this.projection=s,this.channelRegistry.freezeNormalization(),this.worldMap.setProjection(s);const a=this.textWorld.getAllPassages().filter(o=>o.level==="paragraph");if(a.length>0){const o=this.perceive(a[0].passageId);o&&this.ensureSurfaceSamples(o.combinedVector)}this.handExecutor=new Cl(this.textWorld),this.resolver=new Rl(this.textWorld),this.retriever=new Pl(this.textWorld),this.renderer=new Ea,this.renderer.setLLMGenerator(new Il),this.guardEvaluator=Fl(this.textWorld),this.accessControl=zl(),this.config.enableObserver&&(this.traceRecorder=Bl({seed:this.config.seed},this.config.seed),this.metricsComputer=Hl(this.traceRecorder),this.leakageDetector=Wl(this.traceRecorder,this.collector),this.reportGenerator=$l(this.traceRecorder,this.metricsComputer,this.leakageDetector)),this.config.enableSpeech&&(this.mouth=Dl(this.reader.getStateManager()),this.mouth.setLLM(new Nl),this.speaker=Ul(this.mouth,this.reader.getStateManager())),this.config.enableVisualization&&this.config.visualizationContainer&&(this.panelController=xg({container:this.config.visualizationContainer,onPassageSelect:o=>this.handlePassageSelect(o),onActionSelect:o=>this.handleActionSelect(o),onTimelineSelect:o=>this.handleTimelineSelect(o),onResumeLive:()=>this.updateVisualization()}))}addDocument(e,t,n={}){this.textWorld.addDocument(e,t,n)}loadDocuments(e){for(const t of e)this.addDocument(t.title,t.content,t.metadata||{})}ensureSurfaceSamples(e){var l;if(!this.projection)return;const t=Ni(this.projection,this.projection.x,e[this.projection.x]),n=Ni(this.projection,this.projection.z,e[this.projection.z]),i=Ni(this.projection,this.projection.height,e[this.projection.height]),s=Ni(this.projection,this.projection.value,e[this.projection.value]),a=rc(this.projection,this.projection.hue,e[this.projection.hue]),o=rc(this.projection,this.projection.saturation,e[this.projection.saturation]);this.surfaceSamples=[{x:t,z:n,height:i,value:s,hue:a,saturation:o}];const c=(l=this.panelController)==null?void 0:l.getLandscapeViz();c&&c.setSurfaceSamples(this.surfaceSamples)}startSession(){if(this.sessionId=`session_${Ye().slice(0,8)}`,this.stepCount=0,this.isRunning=!0,this.traceRecorder){const t=this.traceRecorder.startSession(this.reader.getStateManager().getState().readerId,{seed:this.config.seed,enableSpeech:this.config.enableSpeech,enableVisualization:this.config.enableVisualization});t&&(this.sessionId=t)}this.calibrateSenses();const e=this.textWorld.getAllPassages().filter(t=>t.level==="paragraph");return e.length>0&&this.perceive(e[0].passageId),this.sessionId}calibrateSenses(){const t=this.textWorld.getAllPassages().map(o=>this.textWorld.observe(o.passageId)).filter(o=>!!o).map(o=>({o,bundle:this.textProcessors.process(o)}));if(!t.length)return;this.channelRegistry.resetNormalization();for(const{bundle:o}of t)this.channelRegistry.processBundle(o);this.channelRegistry.freezeNormalization();const n=t.map(({o,bundle:c})=>this.collector.anonymize(this.channelRegistry.processBundle(c),{passageText:o.passage.text,documentTitle:o.documentContext.documentTitle,positionInDocument:o.documentContext.positionInDocument}).combinedVector),i=this.collector.anonymize(this.channelRegistry.processBundle(t[0].bundle),{passageText:"",documentTitle:"",positionInDocument:0});let s=0;const a=i.anonymousChannels.map(o=>{const c={channelId:o.anonChannelId,start:s,end:s+o.dimensionCount};return s+=o.dimensionCount,c});this.passageVectors=new Map(t.map(({o},c)=>[o.passage.passageId,n[c]])),this.crystalBasis=yg(n,3),this.projection=Br(n,a),this.worldMap.setProjection(this.projection),this.ensureSurfaceSamples(n[0])}endSession(){this.isRunning=!1,this.traceRecorder&&this.traceRecorder.endSession(),this.speaker&&this.speaker.endConversation(),this.panelController&&this.updateVisualization()}perceive(e){const t=this.reader.perceive(e);if(t&&this.traceRecorder&&this.traceRecorder.recordPerception(e,t.combinedVector,this.reader.getStateManager().getUncertainty(),{passageId:e}),this.panelController&&t){const n=this.textWorld.getPassage(e);this.panelController.addTimelineEvent({timestamp:Date.now(),type:"perception",label:`Érzékelés: ${n?n.text.slice(0,40):e.slice(0,12)}`,details:{channels:t.anonymousChannels.length,dimensions:t.combinedVector.length,uncertainty:this.reader.getStateManager().getUncertainty().toFixed(3)},passageId:e,replay:this.makeReplay(e)})}return this.panelController&&t&&this.updateVisualization(),t}async step(){if(this.stepInFlight)return this.stepInFlight;const e=this.performStep().finally(()=>{this.stepInFlight=null});return this.stepInFlight=e,e}async performStep(){var u,d,f,g;if(!this.isRunning)return null;const e=this.reader.getCurrentPassageId(),t=this.body?this.chooseWithBody(this.body):this.reader.chooseAction();if(!t)return null;this.traceRecorder&&this.traceRecorder.recordActionChoice(t.choiceId,t.allOptions.length,t.allOptions.findIndex(_=>_.actionId===t.selectedActionId),t.scores,t.entropy),this.panelController&&this.panelController.addTimelineEvent({timestamp:Date.now(),type:"action",label:`Választás: ${t.selectedOption.label}`,details:{actionType:t.selectedOption.type,confidence:t.confidence.toFixed(3),entropy:t.entropy.toFixed(3)},replay:this.makeReplay()});const n={textWorld:this.textWorld,currentPassageId:this.reader.getCurrentPassageId(),visitedPassages:new Set(this.reader.getVisitedPassages()),sessionDuration:Date.now()-(((d=(u=this.traceRecorder)==null?void 0:u.getCurrentSession())==null?void 0:d.startTime)||Date.now()),actionCount:this.stepCount},i=this.handExecutor.execute(t,n);this.traceRecorder&&this.traceRecorder.recordActionExecution(i.requestId,i.status,i.resolvedAnchorId);const s=this.resolver.resolve({requestId:i.requestId,actionId:i.selectedActionId,actionType:t.selectedOption.type,targetAnchorId:i.resolvedAnchorId,readerContext:{currentPassageId:this.reader.getCurrentPassageId(),visitedPassages:this.reader.getVisitedPassages(),pressure:t.pressure,uncertainty:t.uncertainty},timestamp:Date.now()}),a=i.resolvedAnchorId?this.retriever.fetchWithProvenance(i.resolvedAnchorId,{requestId:i.requestId,actionType:t.selectedOption.type,readerState:t.stateVector}):{retrievalId:`ret_${Date.now()}`,status:"not_found",passage:null,errorMessage:"No anchor resolved",provenance:{requestId:i.requestId,reason:"no_anchor"}},o=await this.renderer.render({requestId:`render_${Date.now()}`,passage:a.passage,mode:"verbatim",options:{includeMetadata:!0,includeProvenance:!0},timestamp:Date.now()}),c=i.status==="resolved",l={choiceId:t.choiceId,timestamp:Date.now(),status:i.status,resolvedPassageId:i.resolvedAnchorId,sourceText:((f=a.passage)==null?void 0:f.text)||null,provenance:{handResponse:i,resolution:s,retrieval:a,render:o},technicalSuccess:c,readerSatisfaction:0,newObservation:null};if(this.reader.recordActionOutcome(l),c&&i.resolvedAnchorId&&t.selectedOption.type!=="stop"&&t.selectedOption.type!=="wait"){const _=this.perceive(i.resolvedAnchorId);_&&(l.newObservation=_)}t.selectedOption.type==="stop"&&(this.isRunning=!1);const h=this.reader.getCurrentPassageId();if(e&&h&&e!==h){this.walked.add([e,h].sort().join("|"));const _=this.worldMap.getNodeByPassage(e),m=this.worldMap.getNodeByPassage(h);_&&m&&this.worldMap.recordTraversal(_.nodeId,m.nodeId)}return this.body&&this.feedBody(this.body,t,c),this.traceRecorder&&this.traceRecorder.recordOutcome(t.choiceId,c,0),this.panelController&&this.panelController.addTimelineEvent({timestamp:Date.now(),type:"outcome",label:`Kimenet: ${i.status}`,details:{resolved:i.resolvedAnchorId,success:c,textLength:((g=a.passage)==null?void 0:g.text.length)||0},replay:this.makeReplay(i.resolvedAnchorId||void 0)}),this.stepCount++,this.panelController&&this.updateVisualization(),{choice:t,outcome:l,handResponse:i,resolution:s,retrieval:a,render:o}}async runUntilStopped(e=120){for(;this.isRunning;){const t=this.sleepCount;if(!await this.step()&&!this.body)break;const i=this.sleepCount>t&&e>0?hi.NIGHT_MS:e;i>0&&(await new Promise(s=>setTimeout(s,i)),this.sleepCount>t&&this.updateVisualization())}}chooseWithBody(e){const t=this.reader.getActionSelector(),n=this.reader.getCurrentObservation(),i=this.reader.getCurrentPassageId();if(!t||!n||!i)return null;const s=new Set(this.reader.getVisitedPassages()),a=t.generateOptions(n,i,s),o=Fi.map(m=>m==="rest"?a.filter(p=>p.type==="wait"):a.filter(p=>p.type===m));o[0].length||o[0].push({actionId:`act_wait_${Ye().slice(0,6)}`,type:"wait",targetPassageId:null,label:"Rest",features:[],metadata:{relationType:"wait",confidence:1,distance:0,isVisited:!1}});const c=e.choose(o.map(m=>m.length>0)),l=o[c],h=l.filter(m=>!m.metadata.isVisited),u=h.length?h:l,d=u[Math.floor(this.bodyPick()*u.length)],f={...d,label:c===0?"Pihenés":d.label},g=a.map(m=>m.actionId===d.actionId?1:0),_=this.reader.getSnapshot();return{choiceId:`choice_${Ye().slice(0,8)}`,timestamp:Date.now(),selectedActionId:d.actionId,selectedOption:f,allOptions:a.some(m=>m.actionId===d.actionId)?a:[...a,d],scores:g,normalizedScores:ws(g),entropy:0,confidence:1,stateVector:[..._.stateVector],pressure:_.pressure,uncertainty:_.uncertainty}}bodyPick(){return this.pickState=Math.imul(this.pickState^this.pickState>>>15,739982445)+1831565813>>>0,this.pickState/4294967296}connectedness(e){if(!e)return 0;const t=this.worldMap.getNodeByPassage(e);if(!t)return 0;const n=new Set(this.reader.getVisitedPassages()),i=this.worldMap.getAllEdges(t.nodeId);if(!i.length)return 0;let s=0;for(const a of i){const o=this.worldMap.getNode(a.sourceId===t.nodeId?a.targetId:a.sourceId);o&&n.has(o.passageId)&&s++}return s/i.length}feedBody(e,t,n){const i=t.selectedOption.type,s=i==="wait"?0:Math.max(0,Fi.indexOf(i)),a=this.reader.getCurrentObservation();if(!a)return;const o=s>0&&n,c=s===0?0:i==="explore"||i==="return"?1:.5,l=e.sense(a.combinedVector,o?1:0,c),h={connected:this.connectedness(this.reader.getCurrentPassageId()),failed:s>0&&!n};if(e.live(s,l,h),e.shouldSleep()){const u=e.sleep(l);this.lastSleep=u,this.sleptAt=Date.now(),this.sleepCount++,this.panelController&&this.panelController.addTimelineEvent({timestamp:Date.now(),type:"outcome",label:"Alvás és ébredés",details:{ticks:(u==null?void 0:u.ticks)??De.SLEEP_TICKS,patterns:e.snapshot().patterns,dreamt:u?new Set(u.dreamt).size:0,told:u?new Set(u.report).size:0},replay:this.makeReplay()})}}getBodySnapshot(){return this.body?this.body.snapshot():null}getLastSleep(){return this.lastSleep}updateVisualization(){if(!this.panelController)return;const e=this.reader.getSnapshot(),t=this.reader.getCurrentObservation(),n=this.reader.getCurrentPassageId(),i=n?this.textWorld.getPassage(n)??null:null,s=n?this.worldMap.getNodeByPassage(n):null,a=s?this.projectPosition(s.position):{x:0,y:0,z:0};if(!this.projection){const c=[],l=this.channelRegistry.getEnabledChannels();for(const d of l){const f=this.channelRegistry.extractVector(ac,d.sensorFamilies);c.push(f)}const h=l.map(d=>({channelId:d.channelId,start:0,end:0})),u=Br(c,h);this.projection=u,this.channelRegistry.freezeNormalization(),this.worldMap.setProjection(u)}const o=this.projection?{x:this.projection.labels.x,z:this.projection.labels.z,height:this.projection.labels.height,value:this.projection.labels.value,hue:this.projection.labels.hue,saturation:this.projection.labels.saturation,scale:this.projection.scale,heightScale:this.projection.heightScale}:void 0;if(this.panelController.updateStatePanel({snapshot:e,currentObservation:t,currentPassage:i,readerPosition:a,projection:o,body:this.getBodySnapshot()}),this.panelController.getLandscapeViz()){const c=new Set(this.reader.getVisitedPassages()),l=this.worldMap.getMap().nodes.size>0?Array.from(this.worldMap.getMap().nodes.values()).map(h=>({passageId:h.passageId,position:this.projectPosition(h.position),visited:c.has(h.passageId),current:h.passageId===n})):[];this.panelController.updateLandscape({readerPosition:a,textObjects:l})}this.panelController.updateCrystal(this.buildCrystalFrame(n))}buildCrystalFrame(e){const t=this.crystalBasis,n=u=>{const d=this.passageVectors.get(u);if(!t||!d)return{x:0,y:0,z:0};const[f,g,_]=$c(t,d);return{x:f,y:g,z:_}},i=this.textWorld.getAllDocuments().map(u=>u.documentId),s=new Set(this.reader.getVisitedPassages()),a=this.worldMap.getMap(),o=new Set(Array.from(a.nodes.values()).map(u=>u.passageId)),c=Array.from(this.passageVectors.keys()).map(u=>{const d=this.textWorld.getPassage(u);return{passageId:u,unit:n(u),visited:s.has(u),known:o.has(u),current:u===e,group:Math.max(0,i.indexOf((d==null?void 0:d.documentId)??"")),level:(d==null?void 0:d.level)??"paragraph"}}),l=[];for(const u of a.edges.values()){const d=a.nodes.get(u.sourceId),f=a.nodes.get(u.targetId);!d||!f||l.push({a:d.passageId,b:f.passageId,kind:u.relationTypes.includes("reference")?"reference":"structural",walked:this.walked.has([d.passageId,f.passageId].sort().join("|"))})}const h=this.getBodySnapshot();return{reader:e?n(e):null,nodes:c,links:l,asleep:(h==null?void 0:h.mode)==="asleep"||Date.now()-this.sleptAt<hi.NIGHT_MS,distress:(h==null?void 0:h.distress)??0,groups:this.textWorld.getAllDocuments().map(u=>u.title)}}projectPosition(e){const t=this.projection;if(!t)return{x:0,y:0,z:0};const n=(a,o)=>{const c=t.ranges[a]??Tg,l=(o-c.center)/c.halfRange;return Math.max(-1,Math.min(1,l))},i=t.scale??14,s=t.heightScale??12;return{x:n(t.x,e[t.x]||0)*i,y:n(t.height,e[t.height]||0)*s+2,z:n(t.z,e[t.z]||0)*i}}makeReplay(e){var s;const t=this.reader.getSnapshot(),n=e||this.reader.getCurrentPassageId()||void 0,i=n?this.worldMap.getNodeByPassage(n):null;return{stateVector:[...t.stateVector],uncertainty:t.uncertainty,pressure:t.pressure,observationCount:t.observationCount,actionCount:t.actionCount,visitedCount:t.visitedPassages.length,memoryStrength:((s=t.memoryStats.strongestMemory)==null?void 0:s.strength)??0,position:i?this.projectPosition(i.position):{x:0,y:0,z:0},passageId:n}}replaySnapshot(e){const t=e.replay;if(!t)return null;const n=this.reader.getSnapshot();return{...n,stateVector:[...t.stateVector],uncertainty:t.uncertainty,confidence:1-t.uncertainty,pressure:t.pressure,observationCount:t.observationCount,actionCount:t.actionCount,currentPassageId:t.passageId??null,visitedPassages:n.visitedPassages.slice(0,t.visitedCount),memoryStats:{...n.memoryStats,strongestMemory:n.memoryStats.strongestMemory?{...n.memoryStats.strongestMemory,strength:t.memoryStrength}:null}}}handlePassageSelect(e){var s;const t=this.textWorld.getPassage(e);if(!t||!this.panelController)return;const n=this.worldMap.getNodeByPassage(e),i=n?this.projectPosition(n.position):this.reader.getCurrentPassageId()?this.projectPosition(((s=this.worldMap.getNodeByPassage(this.reader.getCurrentPassageId()))==null?void 0:s.position)??[0,0,0]):void 0;this.panelController.updateStatePanel({snapshot:this.reader.getSnapshot(),currentObservation:null,currentPassage:t,readerPosition:i,notice:{kind:"preview",text:"Kiválasztott szöveg előnézete – az Olvasó állapota nem változott."}})}handleTimelineSelect(e){if(!e.replay||!this.panelController)return;const t=this.replaySnapshot(e);if(!t)return;const n=e.replay.passageId?this.textWorld.getPassage(e.replay.passageId)??null:null;this.panelController.updateStatePanel({snapshot:t,currentObservation:null,currentPassage:n,readerPosition:e.replay.position,notice:{kind:"replay",text:`Visszajátszás: ${new Date(e.timestamp).toLocaleTimeString()} – az akkori szöveg, állapot és koordináta.`}})}handleActionSelect(e){}async speakTurn(){this.speaker&&await this.speaker.takeTurn()}async generateSessionReport(){if(!this.traceRecorder||!this.reportGenerator||!this.sessionId)return null;const e=await this.reportGenerator.generateSessionReport(this.sessionId);return this.reportGenerator.formatSessionReport(e)}async generateExperimentReport(e,t){if(!this.reportGenerator)return null;const n=await this.reportGenerator.generateExperimentReport(e,t,e);return this.reportGenerator.formatExperimentReport(n)}async runLeakageTests(){!this.leakageDetector||!this.sessionId||await this.leakageDetector.runFullLeakageSuite(this.sessionId)}getTextWorld(){return this.textWorld}getReader(){return this.reader}getHandExecutor(){return this.handExecutor}getResolver(){return this.resolver}getRetriever(){return this.retriever}getRenderer(){return this.renderer}getTraceRecorder(){return this.traceRecorder}getPanelController(){return this.panelController}isSessionActive(){return this.isRunning}getSessionId(){return this.sessionId}getStepCount(){return this.stepCount}dispose(){var e;this.endSession(),(e=this.panelController)==null||e.dispose(),this.renderer=new Ea}};T(hi,"HEIGHT_OFFSET",22),T(hi,"NIGHT_MS",2500);let Qr=hi;function Ag(r={}){return new Qr(r)}const Cg=[{title:"Bevezetés a kognitív tudományba",content:`Az emberi gondolkodás tanulmányozása évtizedek óta a tudományok központi kérdése. A kognitív tudomány interdiszciplináris mezőként egyesíti a pszichológiát, a mesterséges intelligenciát, a nyelvészetet, a filozófiát és az idegtudományt.

A kognitív tudomány alapvető feltételezése, hogy az elme információfeldolgozó rendszer. A mintázatok felismerése, a szabályok megtanulása és az absztrakciók kialakítása mind ebben a keretben értelmezhetők.

Amodern kutatások három nagy irányt különülten el: a szimbolikus AI, a kapcsolatista modellek és az embodied cognition. Ezek nem zárják ki egymást, hanem kiegészítik egymást.`,metadata:{author:"Dr. Kovács László",year:2023,domain:"cognitive_science"}},{title:"Neurális hálózatok és mély tanulás",content:`A mesterséges neuronhálózatok biológiai neuronok egyszerűsített modelljei. A perceptrontól a modern transformer architektúrákig tart a fejlődés.

A backpropagation algoritmus lehetővé tette a sokrétegű hálózatok hatékony betanítását. Ez megalapozta a mély tanulás forradalmát.

A transformer architektúra (Vaswani et al., 2017) az attention mechanizmusra épít. Ez lehetővé teszi a párhuzamos feldolgozást és a távolsági függőségek modellezését.

A nagy nyelvi modellek (LLM-ek) milliárdskálájú paraméterekkel rendelkeznek. Ezek a modellek nemcsak szöveget generálnak, de a kontextusukból tanulnak.`,metadata:{author:"Prof. Nagy Andrea",year:2024,domain:"machine_learning"}},{title:"Embodied cognition és a test szerepe",content:`Az embodied cognition elmélet szerint a gondolkodás nem csupán az agyban történik, hanem a test és a környezet interakciójából emerges.

A fogalmi metaforák (Lakoff & Johnson) mutatják, hogy az absztrakt fogalmaink testbeli élményekre épülnek. Pl. "meleg ember", "nehéz döntés", "magas cél".

A kognitív robotika ezt az elvet alkalmazza: a robotok a fizikai interakció során tanulnak meg fogalmakat. A szenzorimotorikus tapasztalatok alapja a magasabb rendű gondolkodásnak.`,metadata:{author:"Dr. Szabó Péter",year:2022,domain:"embodied_cognition"}}],oc=document.getElementById("session-status"),Rg=document.getElementById("step-count"),Pg=document.getElementById("current-passage"),qc=document.getElementById("doc-list"),Li=document.getElementById("log-area"),Ig=document.getElementById("visualization-container"),Yc=document.getElementById("btn-load-sample"),Kc=document.getElementById("btn-start"),ki=document.getElementById("btn-step"),Ui=document.getElementById("btn-auto"),Zc=document.getElementById("btn-stop"),Jc=document.getElementById("btn-report"),Mt=Ag({seed:12345,enableVisualization:!0,enableSpeech:!1,enableObserver:!0,visualizationContainer:Ig});window.__endolexis=Mt;function At(r,e=""){const t=document.createElement("div");t.className=`log-entry ${e}`,t.textContent=`[${new Date().toLocaleTimeString()}] ${r}`,Li.insertBefore(t,Li.firstChild),Li.children.length>100&&Li.removeChild(Li.lastChild)}function Bs(){const r=Mt.getReader();Rg.textContent=`Steps: ${Mt.getStepCount()}`;const e=r.getCurrentPassageId();Pg.textContent=e?e.slice(0,20):"N/A",pa()}function pa(){const r=Mt.getTextWorld().getAllDocuments();qc.innerHTML=r.map(e=>`
        <div class="doc-item" data-id="${e.documentId}">
          <div class="doc-title">${e.title}</div>
          <div class="doc-meta">${e.versions.size} version(s), ${Mt.getTextWorld().getPassagesByDocument(e.documentId).length} passages</div>
        </div>
      `).join("")}function Ys(r){oc.textContent=r?"Running":"Stopped",oc.className=`status-badge ${r?"running":"stopped"}`,Kc.disabled=r,ki.disabled=!r,Ui.disabled=!r,Zc.disabled=!r,Jc.disabled=!Mt.getSessionId(),Yc.disabled=r}Yc.addEventListener("click",()=>{const r=Cg;for(const e of r)Mt.addDocument(e.title,e.content,e.metadata);At("Sample documents loaded","perception"),pa()});Kc.addEventListener("click",()=>{if(Mt.getTextWorld().getAllDocuments().length===0){At("Load documents before starting a session","error");return}Mt.startSession(),Ys(Mt.isSessionActive()),At("Session started","perception"),Bs()});ki.addEventListener("click",async()=>{if(!ki.disabled){ki.disabled=!0;try{const r=await Mt.step();r?(At(`Step ${Mt.getStepCount()}: ${r.choice.selectedOption.label} -> ${r.handResponse.status}`,"action"),r.retrieval.passage&&At(`Retrieved: ${r.retrieval.passage.text.slice(0,80)}...`,"outcome")):At("No action available","action")}catch(r){At(`Step failed: ${r instanceof Error?r.message:String(r)}`,"error")}finally{Ys(Mt.isSessionActive()),Bs()}}});Ui.addEventListener("click",async()=>{Ui.textContent="Running...",Ui.disabled=!0,ki.disabled=!0;const r=setInterval(Bs,500);try{await Mt.runUntilStopped()}catch(e){At(`Auto run failed: ${e instanceof Error?e.message:String(e)}`,"error")}finally{clearInterval(r),Ui.textContent="Auto Run",Ys(Mt.isSessionActive()),Bs()}});Zc.addEventListener("click",()=>{Mt.endSession(),Ys(!1),At("Session ended","outcome")});Jc.addEventListener("click",async()=>{try{const r=await Mt.generateSessionReport();r?(At("=== SESSION REPORT ===","outcome"),At(r,"outcome"),console.log(r)):At("No session report available","error")}catch(r){At(`Report failed: ${r instanceof Error?r.message:String(r)}`,"error")}});qc.addEventListener("click",r=>{const e=r.target.closest(".doc-item");if(e){document.querySelectorAll(".doc-item").forEach(n=>n.classList.remove("active")),e.classList.add("active");const t=e.dataset.id;At(`Selected document: ${t}`,"perception")}});pa();At("Endolexis engine initialized. Load sample docs to begin.");
//# sourceMappingURL=index-CPDeJk0E.js.map
