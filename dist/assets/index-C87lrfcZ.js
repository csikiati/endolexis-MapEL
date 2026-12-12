var _c=Object.defineProperty;var vc=(r,e,t)=>e in r?_c(r,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):r[e]=t;var N=(r,e,t)=>vc(r,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(i){if(i.ep)return;i.ep=!0;const s=t(i);fetch(i.href,s)}})();function hn(r,...e){let t=2166136261;const n=e.join("\0");for(let i=0;i<n.length;i++)t^=n.charCodeAt(i),t=Math.imul(t,16777619);return`${r}_${(t>>>0).toString(36)}`}class xc{constructor(){N(this,"documents",new Map);N(this,"passages",new Map);N(this,"relations",new Map);N(this,"passageToRelations",new Map)}addDocument(e,t,n={}){const i=hn("doc",e,t),s=this.documents.get(i);if(s){const u=s.versions.get(s.currentVersionId);return u&&u.content===t?s:this.addVersion(i,t,n)}const a=hn("ver",i,t),o=Date.now(),c={versionId:a,documentId:i,timestamp:o,content:t,metadata:n},l={documentId:i,title:e,versions:new Map([[a,c]]),currentVersionId:a,metadata:n};return this.documents.set(i,l),this.segmentDocument(i,a,t),l}addVersion(e,t,n={}){const i=this.documents.get(e);if(!i)throw new Error(`Document not found: ${e}`);const s=hn("ver",e,t,i.versions.size);if(i.versions.has(s))return i;const a={versionId:s,documentId:e,timestamp:Date.now(),content:t,metadata:n};return i.versions.set(s,a),i.currentVersionId=s,i.metadata={...i.metadata,...n},this.segmentDocument(e,s,t),i}getDocument(e){return this.documents.get(e)}getCurrentVersion(e){const t=this.documents.get(e);if(t)return t.versions.get(t.currentVersionId)}segmentDocument(e,t,n){const i=n.split(`

`).filter(a=>a.trim().length>0);let s=0;i.forEach((a,o)=>{var _;const c=n.indexOf(a.trim(),s),l=c+a.length;s=l;const u=hn("psg",e,t,"paragraph",c,l),h={passageId:u,documentId:e,versionId:t,span:[c,l],text:a.trim(),level:"paragraph",childrenIds:[],metadata:{paragraphIndex:o}};this.passages.set(u,h);const f=a.trim().split(new RegExp("(?<=[.!?])\\s+")).filter(v=>v.trim().length>0);let m=c;if(f.forEach((v,p)=>{const d=n.indexOf(v.trim(),m),E=d+v.trim().length;m=E;const y=hn("psg",e,t,"sentence",d,E),T={passageId:y,documentId:e,versionId:t,span:[d,E],text:v.trim(),level:"sentence",parentId:u,childrenIds:[],metadata:{sentenceIndex:p}};if(this.passages.set(y,T),h.childrenIds.push(y),p>0){const R=h.childrenIds[p-1];this.addRelation({sourceId:R,targetId:y,type:"structural",confidence:1,source:"structural",metadata:{relationType:"next-sentence"}}),this.addRelation({sourceId:y,targetId:R,type:"structural",confidence:1,source:"structural",metadata:{relationType:"previous-sentence"}})}}),o>0){const v=(_=Array.from(this.passages.values()).find(p=>p.documentId===e&&p.versionId===t&&p.level==="paragraph"&&p.metadata.paragraphIndex===o-1))==null?void 0:_.passageId;v&&(this.addRelation({sourceId:v,targetId:u,type:"structural",confidence:1,source:"structural",metadata:{relationType:"next-paragraph"}}),this.addRelation({sourceId:u,targetId:v,type:"structural",confidence:1,source:"structural",metadata:{relationType:"previous-paragraph"}}))}})}getPassage(e){return this.passages.get(e)}getPassagesByDocument(e,t){var i;const n=t||((i=this.documents.get(e))==null?void 0:i.currentVersionId);return n?Array.from(this.passages.values()).filter(s=>s.documentId===e&&s.versionId===n):[]}addRelation(e){const t=hn("rel",e.sourceId,e.targetId,e.type,String(e.metadata.relationType||"")),n=this.relations.get(t);if(n)return n;const i={...e,relationId:t};return this.relations.set(t,i),this.passageToRelations.has(e.sourceId)||this.passageToRelations.set(e.sourceId,new Set),this.passageToRelations.get(e.sourceId).add(t),this.passageToRelations.has(e.targetId)||this.passageToRelations.set(e.targetId,new Set),this.passageToRelations.get(e.targetId).add(t),i}getRelationsForPassage(e){const t=this.passageToRelations.get(e);return t?Array.from(t).map(n=>this.relations.get(n)).filter(Boolean):[]}getRelation(e){return this.relations.get(e)}observe(e){var p;const t=this.passages.get(e);if(!t)return null;const n=this.getRelationsForPassage(e);(p=this.documents.get(t.documentId))==null||p.versions.get(t.versionId);const i=this.documents.get(t.documentId);let s;if(t.level==="sentence"&&t.parentId){const d=this.passages.get(t.parentId);s=d?d.childrenIds.map(E=>this.passages.get(E)).filter(Boolean):[]}else s=this.getPassagesByDocument(t.documentId,t.versionId).filter(d=>d.level===t.level).sort((d,E)=>d.span[0]-E.span[0]);const a=s.findIndex(d=>d.passageId===e),o=a>0?s[a-1]:void 0,c=a>=0&&a<s.length-1?s[a+1]:void 0,l=t.parentId?this.passages.get(t.parentId):void 0,u=t.childrenIds.map(d=>this.passages.get(d)).filter(Boolean),h=this.getPassagesByDocument(t.documentId,t.versionId).filter(d=>d.level==="paragraph").sort((d,E)=>d.span[0]-E.span[0]),f=h.findIndex(d=>d.passageId===e),m=h.length>0?f/(h.length-1||1):0,_=i?Array.from(i.versions.keys()):[],v=Math.max(1,_.indexOf(t.versionId)+1);return{anchorId:e,passage:t,structuralNeighbors:{previous:o,next:c,parent:l,children:u},relations:n,documentContext:{documentId:t.documentId,documentTitle:(i==null?void 0:i.title)||"Unknown",versionId:t.versionId,versionNumber:v,positionInDocument:m,paragraphCount:h.length,metadata:i!=null&&i.metadata?{...i.metadata}:{}}}}getAllPassages(){return Array.from(this.passages.values())}getAllDocuments(){return Array.from(this.documents.values())}clear(){this.documents.clear(),this.passages.clear(),this.relations.clear(),this.passageToRelations.clear()}}class yc{process(e){var c;const{passage:t,structuralNeighbors:n,documentContext:i}=e;let s=0,a=t;for(;a.parentId;){s++;const l=n.parent||(a.parentId?e.structuralNeighbors.parent:void 0);if(!l)break;a=l}const o=t.metadata.sectionLevel||(t.level==="paragraph"?0:t.level==="section"?1:t.level==="chapter"?2:0);return{depth:s,orderIndex:t.metadata.paragraphIndex||0,totalSiblings:((c=n.parent)==null?void 0:c.childrenIds.length)||i.paragraphCount||1,hasParent:!!t.parentId,hasChildren:t.childrenIds.length>0,childCount:t.childrenIds.length,positionInDocument:i.positionInDocument,isSectionStart:t.metadata.isSectionStart||!1,isSectionEnd:t.metadata.isSectionEnd||!1,sectionLevel:o,rawMetadata:{...t.metadata}}}processBatch(e){return e.map(t=>this.process(t))}}class Sc{tokenize(e){return e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]}countPunctuation(e){const t={};for(const n of e)/[\p{P}\p{S}]/u.test(n)&&(t[n]=(t[n]||0)+1);return t}entropy(e){const t=e.reduce((n,i)=>n+i,0);return t===0?0:-e.filter(n=>n>0).map(n=>n/t).reduce((n,i)=>n+i*Math.log2(i),0)}process(e){var A,w;const t=e.passage.text,n=this.tokenize(t),i=t.split(/\s+/).filter(I=>I.length>0),s=t.split(new RegExp("(?<=[.!?])\\s+")).filter(I=>I.trim().length>0),a=this.countPunctuation(t),o=Object.values(a).reduce((I,b)=>I+b,0),c=n.map(I=>I.length),l={};for(const I of c)l[I]=(l[I]||0)+1;const u=this.entropy(Object.values(l)),h={};for(const I of i.map(b=>b.toLowerCase()))h[I]=(h[I]||0)+1;const f=Object.values(h).filter(I=>I>1).length,m=i.length>0?f/Object.keys(h).length:0,_={};for(const I of t.toLowerCase())_[I]=(_[I]||0)+1;const v=Object.values(_).filter(I=>I>1).length,p=t.length>0?v/Object.keys(_).length:0,d=((A=t.match(/[A-Z]/g))==null?void 0:A.length)||0,E=((w=t.match(/[A-Za-z]/g))==null?void 0:w.length)||1,y=d/E,T=i.filter(I=>/^[A-Z][a-z]+$/.test(I)).length,R=i.filter(I=>/^[A-Z]{2,}$/.test(I)).length;return{charLength:t.length,tokenCount:n.length,wordCount:i.length,sentenceCount:s.length,avgSentenceLength:s.length>0?t.length/s.length:0,avgWordLength:i.length>0?t.length/i.length:0,tokenRhythmEntropy:u,punctuationDensity:t.length>0?o/t.length:0,punctuationTypes:a,hasQuestionMark:t.includes("?"),hasExclamationMark:t.includes("!"),hasEllipsis:t.includes("…")||t.includes("..."),hasQuotes:/["'„"''«»]/.test(t),wordRepetitionRate:m,charRepetitionRate:p,uppercaseRatio:y,titleCaseWords:T,allCapsWords:R,textPreview:t.slice(0,100)+(t.length>100?"...":"")}}processBatch(e){return e.map(t=>this.process(t))}}const Mc=new Set(["the","a","an","and","or","but","in","on","at","to","for","of","with","by","from","as","is","was","are","were","be","been","being","have","has","had","do","does","did","will","would","could","should","may","might","must","can","this","that","these","those","i","you","he","she","it","we","they","me","him","her","us","them","my","your","his","her","its","our","their","mine","yours","hers","ours","theirs","am","is","are","was","were"]),Ec=["ing","ed","ize","ise","ate","ify","en"],bc=["able","ible","al","ful","less","ous","ive","ent","ant","ic","ical","ish","like","y"];class Tc{tokenize(e){return e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]}getCharNgrams(e,t){const n=e.toLowerCase().replace(/\s+/g,""),i=[];for(let s=0;s<=n.length-t;s++)i.push(n.slice(s,s+t));return i}getWordNgrams(e,t){const n=[];for(let i=0;i<=e.length-t;i++)n.push(e.slice(i,i+t).join(" "));return n}entropy(e){const t={};for(const i of e)t[i]=(t[i]||0)+1;const n=e.length;return n===0?0:-Object.values(t).reduce((i,s)=>{const a=s/n;return i+a*Math.log2(a)},0)}brunetsIndex(e){const t=e.length,n=new Set(e).size/t;return t===0||n===0?0:Math.pow(t,1-Math.pow(n,.172))}honoresStatistic(e){const t={};for(const s of e)t[s]=(t[s]||0)+1;const n=Object.keys(t).length,i=Object.values(t).filter(s=>s===1).length;return n===0||i===0?0:100*Math.log10(n)/(1-i/n)}process(e){const t=e.passage.text,n=this.tokenize(t),i=t.split(/\s+/).filter($=>$.length>0);if(n.length===0)return this.emptySignal();const a=new Set(n).size,o=a/n.length,c={};for(const $ of n)c[$]=(c[$]||0)+1;const l=Object.values(c).filter($=>$===1).length,u=a>0?l/a:0,h=this.getCharNgrams(t,2),f=this.getCharNgrams(t,3),m=this.getWordNgrams(n,2),_=this.entropy(h),v=this.entropy(f),p=this.entropy(m),d=this.brunetsIndex(n),E=this.honoresStatistic(n);let y=0,T=0,R=0,A=0,w=0,I=0,b=0,S=0;for(const $ of i){const W=$.toLowerCase();Mc.has(W)&&A++,/^[A-Z][a-z]+$/.test($)&&!/^[A-Z][a-z]+[.!?]/.test($)&&y++,Ec.some(le=>W.endsWith(le))&&T++,bc.some(le=>W.endsWith(le))&&R++,/[A-Z].*[A-Z]|[0-9]|[-_][A-Za-z]/.test($)&&w++,/^\d+(\.\d+)?$/.test($)&&I++,/\d{4}[-/.]\d{2}[-/.]\d{2}|\d{2}[-/.]\d{2}[-/.]\d{4}/.test($)&&b++,/https?:\/\/|www\./.test($)&&S++}const P=i.length||1,X=A/P,H=w/P,K=I/P,j=p,Y=Object.entries(c).sort(($,W)=>W[1]-$[1]).slice(0,10).map(([$,W])=>({word:$,count:W}));return{uniqueWordCount:a,typeTokenRatio:o,hapaxLegomenaRatio:u,charBigramEntropy:_,charTrigramEntropy:v,wordBigramEntropy:p,brunetsIndex:d,honoresStatistic:E,nounLikeCount:y,verbLikeCount:T,adjectiveLikeCount:R,functionWordRatio:X,technicalTermDensity:H,numberDensity:K,dateLikePatterns:b,urlLikePatterns:S,localCooccurrenceEntropy:j,topWords:Y}}emptySignal(){return{uniqueWordCount:0,typeTokenRatio:0,hapaxLegomenaRatio:0,charBigramEntropy:0,charTrigramEntropy:0,wordBigramEntropy:0,brunetsIndex:0,honoresStatistic:0,nounLikeCount:0,verbLikeCount:0,adjectiveLikeCount:0,functionWordRatio:0,technicalTermDensity:0,numberDensity:0,dateLikePatterns:0,urlLikePatterns:0,localCooccurrenceEntropy:0,topWords:[]}}processBatch(e){return e.map(t=>this.process(t))}}class wc{constructor(){N(this,"temporalExpressions",[/\b(yesterday|today|tomorrow|now|then|later|earlier|before|after)\b/gi,/\b(\d{1,2}[:.]\d{2})\b/g,/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,/\b(\d{4})\b/g,/\b(seconds?|minutes?|hours?|days?|weeks?|months?|years?)\b/gi]);N(this,"tensePatterns",{past:/\b(was|were|had|did|went|came|saw|said|thought|felt|knew|took|gave|made|got)\b/gi,present:/\b(is|are|am|has|have|do|does|go|goes|come|comes|see|sees|say|says|think|thinks|feel|feels|know|knows|take|takes|give|gives|make|makes|get|gets)\b/gi,future:/\b(will|shall|going to|gonna|would|could|should|might|may)\b/gi})}process(e){const{passage:t,documentContext:n}=e,i=t.text,s=n.versionNumber;let a=0,o=!1,c=!1,l=!1;for(const f of this.temporalExpressions){const m=i.match(f);m&&(a+=m.length,(/\d{4}[-/.]\d{2}/.test(m[0])||/\d{2}[-/.]\d{2}[-/.]\d{4}/.test(m[0]))&&(o=!0),/yesterday|today|tomorrow|now|then|later|earlier|before|after/i.test(m[0])&&(c=!0),/seconds?|minutes?|hours?|days?|weeks?|months?|years?/i.test(m[0])&&(l=!0))}const u={};for(const[f,m]of Object.entries(this.tensePatterns)){const _=i.match(m);u[f]=_?_.length:0}const h=t.metadata.paragraphIndex||0;return{documentTimestamp:null,documentAge:null,versionNumber:s,sequenceIndex:h,totalInSequence:0,relativePosition:n.positionInDocument,changeMagnitude:0,changeType:"none",precedesEventCount:0,followsEventCount:0,isEventBoundary:t.metadata.isSectionStart||!1,temporalExpressionCount:a,hasExplicitDate:o,hasRelativeTime:c,hasDuration:l,tenseDistribution:u,visitCount:0,lastVisitTime:null,timeSinceLastVisit:null,firstVisitTime:null}}enrichWithHistory(e,t){const n=Date.now();return{...e,visitCount:t.visitCount,lastVisitTime:t.lastVisitTime,timeSinceLastVisit:t.lastVisitTime?n-t.lastVisitTime:null,firstVisitTime:t.firstVisitTime}}processBatch(e){return e.map(t=>this.process(t))}}const Ac=[{type:"person",pattern:/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g},{type:"organization",pattern:/\b[A-Z][a-z]+ (Inc|Corp|Ltd|LLC|Company|Corporation|Group|Institute|University|Foundation)\b/g},{type:"location",pattern:/\b[A-Z][a-z]+ (City|County|State|Country|Province|Region|District)\b/g},{type:"date",pattern:/\b\d{1,2} [-/.] \d{1,2} [-/.] \d{2,4}\b/g},{type:"money",pattern:/\$\d+(?:,\d{3})*(?:\.\d{2})?\b/g},{type:"percent",pattern:/\b\d+(?:\.\d+)?%\b/g}];class Cc{process(e){const{passage:t,relations:n}=e,i=t.text,s={},a=[],o=[];for(const R of n)s[R.type]=(s[R.type]||0)+1,R.sourceId===t.passageId&&a.push({type:R.type,targetId:R.targetId,confidence:R.confidence,source:R.source}),R.targetId===t.passageId&&o.push({type:R.type,sourceId:R.sourceId,confidence:R.confidence,source:R.source});const c=i.match(/["'„"''«»][^"'„"''«»]+["'„"''«»]/g)||[],l=[];let u=0;for(const R of c){const A=i.indexOf(R,u);A>=0&&(l.push({start:A,end:A+R.length}),u=A+R.length)}const h=[],f={};for(const{type:R,pattern:A}of Ac){const w=i.match(A);w&&(h.push(...w),f[R]=(f[R]||0)+w.length)}let m=0;for(const R of a)e.structuralNeighbors.children.find(A=>A.passageId===R.targetId);const _=n.map(R=>R.confidence),v=_.length>0?_.reduce((R,A)=>R+A,0)/_.length:0,p=_.length>0?Math.min(..._):0,d=_.length>0?Math.max(..._):0,E=n.length,y=n.filter(R=>n.some(A=>A.sourceId===R.targetId&&A.targetId===R.sourceId)).length,T=E>1?y/(E*(E-1)):0;return{explicitRelationCount:n.length,relationsByType:s,outgoingRelations:a,incomingRelations:o,hasExplicitReference:c.length>0,referenceCount:c.length,quotedTextSpans:l,entityMentionCount:h.length,uniqueEntities:[...new Set(h)],entityTypes:f,crossDocumentLinks:m,localClusteringCoefficient:T,pagerankScore:0,betweennessCentrality:0,avgConfidence:v,minConfidence:p,maxConfidence:d}}processBatch(e){return e.map(t=>this.process(t))}}class Rc{process(e){const{passage:t,documentContext:n}=e,i={...n.metadata||{},...t.metadata,...n};return{documentId:t.documentId,documentTitle:n.documentTitle,author:i.author||null,sourceType:i.sourceType||null,language:i.language||"hu",publicationDate:i.publicationDate||null,passageId:t.passageId,versionId:t.versionId,span:t.span,isOriginal:i.isOriginal!==!1,editingMarkers:i.editingMarkers||0,revisionNumber:i.revisionNumber||null,speakerId:i.speakerId||null,speakerRole:i.speakerRole||null,speakerConfidence:i.speakerConfidence||0,hasPeerReview:i.hasPeerReview||!1,citationCount:i.citationCount||null,sourceReputation:i.sourceReputation||null}}processBatch(e){return e.map(t=>this.process(t))}}class Pc{constructor(){N(this,"structure",new yc);N(this,"surface",new Sc);N(this,"lexical",new Tc);N(this,"temporal",new wc);N(this,"relations",new Cc);N(this,"provenance",new Rc)}process(e){const t=hn("obs",e.passage.passageId,e.passage.versionId);return{structure:this.structure.process(e),surface:this.surface.process(e),lexical:this.lexical.process(e),temporal:this.temporal.process(e),relations:this.relations.process(e),provenance:this.provenance.process(e),observationId:t,timestamp:Date.now(),passageId:e.anchorId}}processBatch(e){return e.map(t=>this.process(t))}getStructureProcessor(){return this.structure}getSurfaceProcessor(){return this.surface}getLexicalProcessor(){return this.lexical}getTemporalProcessor(){return this.temporal}getRelationsProcessor(){return this.relations}getProvenanceProcessor(){return this.provenance}}class Ic{constructor(){N(this,"channels",new Map);N(this,"normalizationStats",new Map);N(this,"sampleBuffers",new Map);N(this,"bufferSize",1e3);N(this,"normalizationFrozen",!1)}registerChannel(e){const t=e.channelId||hn("chn",e.name,e.sensorFamilies.join(",")),n={...e,channelId:t};return this.channels.set(t,n),this.sampleBuffers.set(t,[]),n}getChannel(e){return this.channels.get(e)}getAllChannels(){return Array.from(this.channels.values())}getEnabledChannels(){return Array.from(this.channels.values()).filter(e=>e.enabled)}updateChannel(e,t){const n=this.channels.get(e);n&&this.channels.set(e,{...n,...t})}removeChannel(e){this.channels.delete(e),this.normalizationStats.delete(e),this.sampleBuffers.delete(e)}extractVector(e,t){const n=[];for(const i of t)switch(i){case"structure":{const s=e.structure;n.push(s.depth,s.orderIndex,s.totalSiblings,s.hasParent?1:0,s.hasChildren?1:0,s.childCount,s.positionInDocument,s.isSectionStart?1:0,s.isSectionEnd?1:0,s.sectionLevel);break}case"surface":{const s=e.surface;n.push(s.charLength,s.tokenCount,s.wordCount,s.sentenceCount,s.avgSentenceLength,s.avgWordLength,s.tokenRhythmEntropy,s.punctuationDensity,s.hasQuestionMark?1:0,s.hasExclamationMark?1:0,s.hasEllipsis?1:0,s.hasQuotes?1:0,s.wordRepetitionRate,s.charRepetitionRate,s.uppercaseRatio,s.titleCaseWords,s.allCapsWords);break}case"lexical":{const s=e.lexical;n.push(s.uniqueWordCount,s.typeTokenRatio,s.hapaxLegomenaRatio,s.charBigramEntropy,s.charTrigramEntropy,s.wordBigramEntropy,s.brunetsIndex,s.honoresStatistic,s.nounLikeCount,s.verbLikeCount,s.adjectiveLikeCount,s.functionWordRatio,s.technicalTermDensity,s.numberDensity,s.dateLikePatterns,s.urlLikePatterns,s.localCooccurrenceEntropy);break}case"temporal":{const s=e.temporal;n.push(s.documentAge||0,s.versionNumber||0,s.sequenceIndex,s.totalInSequence,s.relativePosition,s.changeMagnitude,s.precedesEventCount,s.followsEventCount,s.isEventBoundary?1:0,s.temporalExpressionCount,s.hasExplicitDate?1:0,s.hasRelativeTime?1:0,s.hasDuration?1:0,s.tenseDistribution.past||0,s.tenseDistribution.present||0,s.tenseDistribution.future||0,s.visitCount,s.timeSinceLastVisit||0);break}case"relations":{const s=e.relations;n.push(s.explicitRelationCount,s.outgoingRelations.length,s.incomingRelations.length,s.hasExplicitReference?1:0,s.referenceCount,s.entityMentionCount,s.uniqueEntities.length,s.crossDocumentLinks,s.localClusteringCoefficient,s.avgConfidence,s.minConfidence,s.maxConfidence);break}case"provenance":{const s=e.provenance;n.push(s.isOriginal?1:0,s.editingMarkers,s.revisionNumber||0,s.speakerConfidence,s.hasPeerReview?1:0,s.citationCount||0,s.sourceReputation||0);break}}return n}updateNormalizationParams(e,t){const n=this.sampleBuffers.get(e)||[];if(n.push(t),n.length>this.bufferSize&&n.shift(),this.sampleBuffers.set(e,n),n.length>=10){const i=t.length,s=new Array(i).fill(0),a=new Array(i).fill(1/0),o=new Array(i).fill(-1/0);for(const l of n)for(let u=0;u<i;u++)s[u]+=l[u],a[u]=Math.min(a[u],l[u]),o[u]=Math.max(o[u],l[u]);for(let l=0;l<i;l++)s[l]/=n.length;const c=new Array(i).fill(0);for(const l of n)for(let u=0;u<i;u++){const h=l[u]-s[u];c[u]+=h*h}for(let l=0;l<i;l++)c[l]=Math.sqrt(c[l]/n.length)||1;this.normalizationStats.set(e,{mean:s,std:c,min:a,max:o})}}normalize(e,t){return e.map((n,i)=>t.std[i]>0?(n-t.mean[i])/t.std[i]:0)}freezeNormalization(){this.normalizationFrozen=!0}isNormalizationFrozen(){return this.normalizationFrozen}resetNormalization(){this.normalizationStats.clear(),this.sampleBuffers.clear();for(const e of this.channels.keys())this.sampleBuffers.set(e,[]);this.normalizationFrozen=!1}processBundle(e){const t=this.getEnabledChannels(),n=[],i=[],s=[];for(const a of t){const o=this.extractVector(e,a.sensorFamilies);this.normalizationFrozen||this.updateNormalizationParams(a.channelId,o);const c=this.normalizationStats.get(a.channelId),l=(c?this.normalize(o,c):o).map(f=>f*a.weight),u={};for(const f of a.sensorFamilies)u[f]=e[f];const h={channelId:a.channelId,vector:l,rawData:u,metadata:{sensorFamiliesUsed:a.sensorFamilies,dimensionCount:l.length,normalizationParams:c||{mean:[],std:[],min:[],max:[]}}};n.push(h),i.push(...l),s.push(a.channelId)}return{observationId:e.observationId,timestamp:e.timestamp,passageId:e.passageId,channels:n,combinedVector:i,channelOrder:s}}}function Lc(r){r.registerChannel({channelId:"structural-nav",name:"Structural Navigation",description:"Document structure and positional signals",sensorFamilies:["structure","temporal"],enabled:!0,weight:1}),r.registerChannel({channelId:"surface-form",name:"Surface Form",description:"Sentence length, punctuation and rhythm; style signals",sensorFamilies:["surface"],enabled:!0,weight:.25}),r.registerChannel({channelId:"lexical-content",name:"Lexical Content",description:"Vocabulary and n-gram patterns; identity signals",sensorFamilies:["lexical"],enabled:!0,weight:1}),r.registerChannel({channelId:"relational-context",name:"Relational Context",description:"Explicit relations, references, and entity connections",sensorFamilies:["relations","provenance"],enabled:!0,weight:1}),r.registerChannel({channelId:"full-spectrum",name:"Full Spectrum",description:"All sensor families combined",sensorFamilies:["structure","surface","lexical","temporal","relations","provenance"],enabled:!1,weight:.25}),r.registerChannel({channelId:"minimal-structure",name:"Minimal Structure",description:"Only document structure signals",sensorFamilies:["structure"],enabled:!0,weight:.5})}function qr(r){return{observationId:r.observationId,timestamp:r.timestamp,anonymousChannels:r.anonymousChannels.map(e=>({anonChannelId:e.anonChannelId,vector:[...e.vector],dimensionCount:e.dimensionCount})),combinedVector:[...r.combinedVector]}}class Dc{constructor(e){N(this,"transforms",new Map);N(this,"channelIdMap",new Map);N(this,"anonIdMap",new Map);N(this,"rng");N(this,"anonIdCounter",0);let t=e||Date.now();this.rng=()=>(t=(t*1664525+1013904223)%4294967296,t/4294967296)}generateTransform(e,t){const n=Array.from({length:t},(o,c)=>c);for(let o=n.length-1;o>0;o--){const c=Math.floor(this.rng()*(o+1));[n[o],n[c]]=[n[c],n[o]]}const i=Array.from({length:t},()=>this.rng()>.5?1:-1),s=Array.from({length:t},()=>.5+this.rng()*2),a=Array.from({length:t},()=>(this.rng()-.5)*2);return{channelId:e,dimensionCount:t,permutation:n,signFlips:i,scaleFactors:s,offsets:a,timestamp:Date.now()}}applyTransform(e,t){const n=new Array(e.length);for(let i=0;i<e.length;i++){const s=t.permutation[i];s<e.length?n[i]=e[s]*t.signFlips[i]*t.scaleFactors[i]+t.offsets[i]:n[i]=0}return n}generateAnonChannelId(){return this.anonIdCounter++,`ch_${this.anonIdCounter.toString(36)}`}anonymize(e,t){const n=new Map,i=[];for(const o of e.channels){let c=this.channelIdMap.get(o.channelId);c||(c=this.generateAnonChannelId(),this.channelIdMap.set(o.channelId,c),this.anonIdMap.set(c,o.channelId)),n.set(o.channelId,c);let l=this.transforms.get(o.channelId);(!l||l.dimensionCount!==o.vector.length)&&(l=this.generateTransform(o.channelId,o.vector.length),this.transforms.set(o.channelId,l)),i.push(l)}const s=[],a=[];for(const o of e.channels){const c=n.get(o.channelId),l=this.transforms.get(o.channelId),u=this.applyTransform(o.vector,l);s.push({anonChannelId:c,vector:u,dimensionCount:u.length}),a.push(...u)}return{observationId:e.observationId,timestamp:e.timestamp,anonymousChannels:s,combinedVector:a,observerMapping:{observationId:e.observationId,originalPassageId:e.passageId,channelMapping:n,transforms:i,groundTruth:t}}}getChannelMapping(){return new Map(this.channelIdMap)}getTransforms(){return new Map(this.transforms)}reverseAnonymize(e){const t=[];for(const n of e.anonymousChannels){const i=this.anonIdMap.get(n.anonChannelId);if(!i)continue;const s=this.transforms.get(i);if(!s)continue;const a=new Array(n.vector.length);for(let o=0;o<n.vector.length;o++){const c=s.permutation[o];c<a.length&&(a[c]=(n.vector[o]-s.offsets[o])/(s.signFlips[o]*s.scaleFactors[o]))}t.push({channelId:i,vector:a,rawData:{},metadata:{sensorFamiliesUsed:[],dimensionCount:a.length,normalizationParams:{mean:[],std:[],min:[],max:[]}}})}return{observationId:e.observationId,timestamp:e.timestamp,passageId:e.observerMapping.originalPassageId,channels:t,combinedVector:e.combinedVector,channelOrder:Array.from(e.observerMapping.channelMapping.keys())}}reset(){this.transforms.clear(),this.channelIdMap.clear(),this.anonIdMap.clear(),this.anonIdCounter=0}}class Uc{constructor(){N(this,"profiles",new Map);N(this,"passageToProfile",new Map);N(this,"maxProfiles",1e4)}addProfile(e){const t=`prof_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,n={...e,profileId:t};if(this.profiles.size>=this.maxProfiles){const i=Array.from(this.profiles.values()).sort((s,a)=>s.lastVisitTime-a.lastVisitTime)[0];i&&(this.profiles.delete(i.profileId),this.passageToProfile.delete(i.passageId))}return this.profiles.set(t,n),this.passageToProfile.set(e.passageId,t),n}getProfile(e){return this.profiles.get(e)}getProfileByPassage(e){const t=this.passageToProfile.get(e);return t?this.profiles.get(t):void 0}updateVisit(e){const t=this.profiles.get(e);t&&(t.visitCount++,t.lastVisitTime=Date.now())}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let a=0;a<e.length;a++)n+=e[a]*t[a],i+=e[a]*e[a],s+=t[a]*t[a];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}channelCosineSimilarity(e,t){const n={},i=new Map(t.map(s=>[s.anonChannelId,s.vector]));for(const s of e){const a=i.get(s.anonChannelId);a&&(n[s.anonChannelId]=this.cosineSimilarity(s.vector,a))}return n}findSimilar(e,t=10,n=.1){const i=[];for(const s of this.profiles.values()){if(!s.anonymousObservation)continue;const a=this.channelCosineSimilarity(e.anonymousChannels,s.anonymousObservation.anonymousChannels),o=Object.values(a);if(o.length===0)continue;const c=o.reduce((l,u)=>l+u,0)/o.length;c>=n&&i.push({profile:s,similarity:c,channelSimilarities:a})}return i.sort((s,a)=>a.similarity-s.similarity).slice(0,t)}getAllProfiles(){return Array.from(this.profiles.values())}getProfileCount(){return this.profiles.size}clear(){this.profiles.clear(),this.passageToProfile.clear()}}let Oi;const Nc=new Uint8Array(16);function Oc(){if(!Oi&&(Oi=typeof crypto<"u"&&crypto.getRandomValues&&crypto.getRandomValues.bind(crypto),!Oi))throw new Error("crypto.getRandomValues() not supported. See https://github.com/uuidjs/uuid#getrandomvalues-not-supported");return Oi(Nc)}const pt=[];for(let r=0;r<256;++r)pt.push((r+256).toString(16).slice(1));function Fc(r,e=0){return pt[r[e+0]]+pt[r[e+1]]+pt[r[e+2]]+pt[r[e+3]]+"-"+pt[r[e+4]]+pt[r[e+5]]+"-"+pt[r[e+6]]+pt[r[e+7]]+"-"+pt[r[e+8]]+pt[r[e+9]]+"-"+pt[r[e+10]]+pt[r[e+11]]+pt[r[e+12]]+pt[r[e+13]]+pt[r[e+14]]+pt[r[e+15]]}const zc=typeof crypto<"u"&&crypto.randomUUID&&crypto.randomUUID.bind(crypto),jr={randomUUID:zc};function je(r,e,t){if(jr.randomUUID&&!r)return jr.randomUUID();r=r||{};const n=r.random||(r.rng||Oc)();return n[6]=n[6]&15|64,n[8]=n[8]&63|128,Fc(n)}class Rr{constructor(e=10,t=.01){N(this,"map");N(this,"initialDimensions");N(this,"learningRate");this.initialDimensions=e,this.learningRate=t,this.map={nodes:new Map,edges:new Map,dimensionCount:e,isGeometric:!1,lastUpdated:Date.now(),version:0}}getMap(){return this.map}ensureNode(e,t,n){let i=Array.from(this.map.nodes.values()).find(s=>s.passageId===e);if(!i){const s=n.combinedVector.slice(0,this.initialDimensions);for(;s.length<this.initialDimensions;)s.push(0);i={nodeId:`node_${je().slice(0,8)}`,passageId:e,profileId:t,position:s,visitCount:0,lastVisitTime:0,firstVisitTime:Date.now(),clusterId:null,centrality:0},this.map.nodes.set(i.nodeId,i)}return i.visitCount++,i.lastVisitTime=Date.now(),i.profileId=t,i}getNodeByPassage(e){return Array.from(this.map.nodes.values()).find(t=>t.passageId===e)}ensureStructuralNode(e,t=null){const n=this.getNodeByPassage(e);if(n)return n;const i=new Array(this.initialDimensions).fill(0);if(t)for(let l=0;l<Math.min(t.length,i.length);l++)i[l]=t[l]||0;let s=2166136261;for(let l=0;l<e.length;l++)s^=e.charCodeAt(l),s=Math.imul(s,16777619);const a=(s>>>0)%1e3/1e3*Math.PI*2,o=.5+(s>>>10)%100/100;i[0]+=Math.cos(a)*o,i[1]+=Math.sin(a)*o,i[2]+=Math.sin(a*1.7)*o*.5;const c={nodeId:`node_${je().slice(0,8)}`,passageId:e,profileId:"",position:i,visitCount:0,lastVisitTime:0,firstVisitTime:Date.now(),clusterId:null,centrality:0};return this.map.nodes.set(c.nodeId,c),c}getNode(e){return this.map.nodes.get(e)}ensureEdge(e,t,n=[],i=1){let s=Array.from(this.map.edges.values()).find(a=>a.sourceId===e&&a.targetId===t||a.sourceId===t&&a.targetId===e);if(!s)s={edgeId:`edge_${je().slice(0,8)}`,sourceId:e,targetId:t,weight:i,relationTypes:[...n],traversalCount:0,lastTraversalTime:0,isBidirectional:!1,predictiveness:0},this.map.edges.set(s.edgeId,s);else{s.weight=Math.max(s.weight,i);for(const a of n)s.relationTypes.includes(a)||s.relationTypes.push(a)}return s}recordTraversal(e,t){const n=Array.from(this.map.edges.values()).find(i=>i.sourceId===e&&i.targetId===t);n&&(n.traversalCount++,n.lastTraversalTime=Date.now())}getEdgesFrom(e){return Array.from(this.map.edges.values()).filter(t=>t.sourceId===e)}getEdgesTo(e){return Array.from(this.map.edges.values()).filter(t=>t.targetId===e)}getAllEdges(e){return Array.from(this.map.edges.values()).filter(t=>t.sourceId===e||t.targetId===e)}updatePositionsFromObservation(e,t){const n=this.map.nodes.get(e);if(!n)return;const i=t.combinedVector.slice(0,this.initialDimensions);for(;i.length<this.initialDimensions;)i.push(0);for(let s=0;s<this.initialDimensions;s++){const a=i[s]-n.position[s];n.position[s]+=a*this.learningRate}}computeForceLayout(e=50){const t=Array.from(this.map.nodes.values()),n=Array.from(this.map.edges.values());if(t.length<2)return;const i=100,s=1e4,a=.9;for(let o=0;o<e;o++){const c=new Map;for(const l of t)c.set(l.nodeId,new Array(this.initialDimensions).fill(0));for(let l=0;l<t.length;l++)for(let u=l+1;u<t.length;u++){const h=t[l],f=t[u],m=c.get(h.nodeId);for(let _=0;_<this.initialDimensions;_++){const v=h.position[_]-f.position[_],p=Math.abs(v)||.01,d=s/(p*p);m[_]+=v>0?d:-d;const E=c.get(f.nodeId);E[_]-=v>0?d:-d}}for(const l of n){const u=this.map.nodes.get(l.sourceId),h=this.map.nodes.get(l.targetId);if(!u||!h)continue;const f=c.get(u.nodeId),m=c.get(h.nodeId);for(let _=0;_<this.initialDimensions;_++){const v=h.position[_]-u.position[_],p=Math.abs(v)||.01,d=p*p/i*l.weight;f[_]+=v>0?d:-d,m[_]-=v>0?d:-d}}for(const l of t){const u=c.get(l.nodeId);for(let h=0;h<this.initialDimensions;h++)l.position[h]+=u[h]*a}}this.map.isGeometric=!0,this.map.lastUpdated=Date.now(),this.map.version++}detectClusters(){const e=new Set;let t=0;for(const n of this.map.nodes.values()){if(e.has(n.nodeId))continue;const i=`cluster_${t++}`,s=[n.nodeId];for(;s.length>0;){const a=s.shift();if(e.has(a))continue;e.add(a);const o=this.map.nodes.get(a);o&&(o.clusterId=i);for(const c of this.getAllEdges(a)){const l=c.sourceId===a?c.targetId:c.sourceId;e.has(l)||s.push(l)}}}}computeCentrality(e=20,t=.85){var o;const n=Array.from(this.map.nodes.values()),i=n.map(c=>c.nodeId),s=new Map(i.map(c=>[c,1/i.length])),a=new Map;for(const c of this.map.edges.values())a.has(c.sourceId)||a.set(c.sourceId,[]),a.get(c.sourceId).push(c.targetId);for(let c=0;c<e;c++){const l=new Map,u=(1-t)/i.length;for(const f of i){let m=u;for(const _ of this.map.edges.values())if(_.targetId===f){const v=s.get(_.sourceId)||0,p=((o=a.get(_.sourceId))==null?void 0:o.length)||1;m+=t*v/p}l.set(f,m)}const h=Array.from(l.values()).reduce((f,m)=>f+m,0);for(const[f,m]of l)s.set(f,m/h)}for(const c of n)c.centrality=s.get(c.nodeId)||0}getNavigationContext(e){if(!e)return{currentNodeId:null,candidateNodes:Array.from(this.map.nodes.values()),edgeWeights:new Map,uncertainty:1};const t=this.map.nodes.get(e);if(!t)return{currentNodeId:null,candidateNodes:Array.from(this.map.nodes.values()),edgeWeights:new Map,uncertainty:1};const n=this.getAllEdges(e),i=[],s=new Map;for(const c of n){const l=c.sourceId===e?c.targetId:c.sourceId,u=this.map.nodes.get(l);u&&(i.push(u),s.set(c.edgeId,c.weight))}const a=n.length>0?n.reduce((c,l)=>c+l.predictiveness,0)/n.length:0,o=Math.max(0,1-t.visitCount*.1-a);return{currentNodeId:e,candidateNodes:i,edgeWeights:s,uncertainty:o}}toJSON(){return JSON.stringify({nodes:Array.from(this.map.nodes.entries()),edges:Array.from(this.map.edges.entries()),dimensionCount:this.map.dimensionCount,isGeometric:this.map.isGeometric,lastUpdated:this.map.lastUpdated,version:this.map.version})}static fromJSON(e){const t=JSON.parse(e),n=new Rr(t.dimensionCount);return n.map.nodes=new Map(t.nodes),n.map.edges=new Map(t.edges),n.map.isGeometric=t.isGeometric,n.map.lastUpdated=t.lastUpdated,n.map.version=t.version,n}}class us{constructor(e=96,t){N(this,"state");N(this,"stateDimension");this.stateDimension=e,this.state=this.createInitialState(e,t)}createInitialState(e,t){let n=t||Date.now();const i=()=>(n=(n*1664525+1013904223)%4294967296,n/4294967296);return{readerId:`reader_${je().slice(0,8)}`,sessionId:`session_${je().slice(0,8)}`,stateVector:Array.from({length:e},()=>(i()-.5)*.1),stateDimension:e,uncertainty:1,confidence:0,observationCount:0,actionCount:0,lastObservationTime:0,lastActionTime:0,learningRate:.01,adaptationRate:.005,pressure:0,saturation:0,momentum:new Array(e).fill(0),recentStates:[],recentObservations:[],maxHistoryLength:100}}getState(){return this.state}getStateVector(){return[...this.state.stateVector]}getUncertainty(){return this.state.uncertainty}getConfidence(){return this.state.confidence}perceive(e){const t=Date.now(),n=this.stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);this.state.recentObservations.push(i),this.state.recentObservations.length>this.state.maxHistoryLength&&this.state.recentObservations.shift();for(let o=0;o<n;o++){const c=i[o]-this.state.stateVector[o];this.state.momentum[o]=this.state.momentum[o]*.9+c*this.state.learningRate,this.state.stateVector[o]+=this.state.momentum[o]}const s=this.computeSurprise(i);this.state.pressure=Math.min(1,this.state.pressure*.95+s*.1);const a=Math.sqrt(this.state.stateVector.reduce((o,c)=>o+c*c,0));this.state.saturation=Math.tanh(a),this.state.uncertainty=Math.max(.01,Math.min(1,this.state.uncertainty*.99+s*.1-this.state.observationCount*1e-4)),this.state.confidence=1-this.state.uncertainty,this.state.observationCount++,this.state.lastObservationTime=t,this.state.recentStates.push([...this.state.stateVector]),this.state.recentStates.length>this.state.maxHistoryLength&&this.state.recentStates.shift()}computeSurprise(e){let t=0;for(let n=0;n<this.stateDimension;n++){const i=e[n]-this.state.stateVector[n];t+=i*i}return Math.min(1,Math.sqrt(t/this.stateDimension))}recordAction(e,t){const n=Date.now(),i=this.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);for(let a=0;a<i;a++)this.state.stateVector[a]+=s[a]*this.state.adaptationRate;switch(t){case"success":this.state.pressure=Math.max(0,this.state.pressure-.1),this.state.uncertainty=Math.max(.01,this.state.uncertainty*.9);break;case"failure":this.state.pressure=Math.min(1,this.state.pressure+.2),this.state.uncertainty=Math.min(1,this.state.uncertainty*1.2);break;case"ambiguous":this.state.pressure=Math.min(1,this.state.pressure+.05),this.state.uncertainty=Math.min(1,this.state.uncertainty*1.05);break}this.state.confidence=1-this.state.uncertainty,this.state.actionCount++,this.state.lastActionTime=n}predictNextObservation(){const e=new Array(this.stateDimension);for(let t=0;t<this.stateDimension;t++)e[t]=this.state.stateVector[t]+this.state.momentum[t];return e}computePredictionError(e){const t=this.predictNextObservation(),n=Math.min(t.length,e.length,this.stateDimension);let i=0;for(let s=0;s<n;s++){const a=e[s]-t[s];i+=a*a}return Math.sqrt(i/n)}discriminate(e){const t=[],n=this.state.stateVector;for(const i of e){const s=i.slice(0,this.stateDimension);for(;s.length<this.stateDimension;)s.push(0);let a=0,o=0,c=0;for(let u=0;u<this.stateDimension;u++)a+=n[u]*s[u],o+=n[u]*n[u],c+=s[u]*s[u];const l=o>0&&c>0?a/(Math.sqrt(o)*Math.sqrt(c)):0;t.push(l)}return t}toJSON(){return JSON.stringify(this.state)}static fromJSON(e,t){const n=JSON.parse(e),i=new us(t);return i.state=n,i}reset(e){this.state=this.createInitialState(this.stateDimension,e)}}class hs{constructor(e,t){N(this,"stateManager");N(this,"patterns",new Map);N(this,"eventLog",[]);N(this,"maxEvents",1e4);N(this,"maxPatterns",1e3);N(this,"patternThreshold",.85);N(this,"rng");this.stateManager=e;let n=t||Date.now();this.rng=()=>(n=(n*1664525+1013904223)%4294967296,n/4294967296)}recordPerception(e){const t=this.stateManager.getState();this.logEvent({type:"perception",observationVector:e,stateVector:t.stateVector,metadata:{uncertainty:t.uncertainty,pressure:t.pressure}})}recordAction(e,t){const n=this.stateManager.getState();this.logEvent({type:"action",observationVector:[],stateVector:n.stateVector,actionVector:e,outcome:t,metadata:{}})}recordPredictionError(e){const t=this.stateManager.getState();this.logEvent({type:"prediction_error",observationVector:[],stateVector:t.stateVector,predictionError:e,metadata:{}})}logEvent(e){const t={...e,eventId:`evt_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,timestamp:Date.now()};this.eventLog.push(t),this.eventLog.length>this.maxEvents&&this.eventLog.shift()}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let a=0;a<e.length;a++)n+=e[a]*t[a],i+=e[a]*e[a],s+=t[a]*t[a];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}findMatchingPattern(e){let t=null,n=this.patternThreshold;for(const i of this.patterns.values()){const s=this.cosineSimilarity(e,i.prototype);s>n&&(n=s,t=i)}return t}learnFromObservation(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);let s=this.findMatchingPattern(i);if(s){for(let o=0;o<n;o++)s.prototype[o]=s.prototype[o]*(1-.1)+i[o]*.1;s.count++,s.strength=Math.min(1,s.strength+.01),s.lastSeen=Date.now()}else if(this.patterns.size<this.maxPatterns){const a=`pat_${Date.now()}_${Math.random().toString(36).slice(2,9)}`;s={patternId:a,prototype:[...i],count:1,strength:.5,lastSeen:Date.now(),associatedActions:new Map,contexts:[]},this.patterns.set(a,s)}return s}learnActionOutcome(e,t,n){if(!n)return;const i=this.patterns.get(n);if(!i)return;const s=this.vectorToKey(e),a=i.associatedActions.get(s)||.5,o=t==="success"?1:t==="failure"?0:.5,c=a*.9+o*.1;i.associatedActions.set(s,c)}vectorToKey(e){return e.map(t=>Math.round(t*100)).join(",")}scoreObservation(e){const t=this.stateManager.getState().stateDimension,n=e.slice(0,t);for(;n.length<t;)n.push(0);let i=-1/0;for(const s of this.patterns.values()){const a=this.cosineSimilarity(n,s.prototype);if(a>0){const o=Math.log(a)+Math.log(s.strength);i=Math.max(i,o)}}return i===-1/0?-10:i}scoreAction(e,t){const n=this.findMatchingPattern(t);if(!n)return .5;const i=this.vectorToKey(e);return n.associatedActions.get(i)||.5}adapt(e,t){const n=this.stateManager.getState(),i=n.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);const a=t.slice(0,i);for(;a.length<i;)a.push(0);const o=n.adaptationRate;for(let c=0;c<i;c++){const l=a[c]-s[c];n.stateVector[c]+=l*o}}getStats(){const t=this.eventLog.slice(-100).filter(i=>i.type==="prediction_error"&&i.predictionError!==void 0).map(i=>i.predictionError),n=t.length>0?t.reduce((i,s)=>i+s,0)/t.length:0;return{totalEvents:this.eventLog.length,patternCount:this.patterns.size,avgPredictionError:n,recentAdaptationRate:this.stateManager.getState().adaptationRate}}getPatterns(){return Array.from(this.patterns.values()).sort((e,t)=>t.strength-e.strength)}getPattern(e){return this.patterns.get(e)}getRecentEvents(e=100){return this.eventLog.slice(-e)}toJSON(){return JSON.stringify({patterns:Array.from(this.patterns.entries()),eventLog:this.eventLog.slice(-1e3),patternThreshold:this.patternThreshold})}static fromJSON(e,t){const n=JSON.parse(e),i=new hs(t);return i.patterns=new Map(n.patterns.map(([s,a])=>[s,{...a,associatedActions:new Map(a.associatedActions)}])),i.eventLog=n.eventLog||[],i.patternThreshold=n.patternThreshold||.85,i}clear(){this.patterns.clear(),this.eventLog.length=0}}class Kr{constructor(e){N(this,"stateManager");N(this,"observationHistory",[]);N(this,"predictionErrors",[]);N(this,"maxHistory",500);this.stateManager=e}estimate(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);const s=this.computeAleatoricUncertainty(i),a=this.computeEpistemicUncertainty(i),o=Math.min(1,s+a),c=1-o;return{aleatoric:s,epistemic:a,total:o,confidence:c}}computeAleatoricUncertainty(e){if(this.observationHistory.length<10)return .5;const t=e.length,n=this.observationHistory.slice(-50),i=[];for(let a=0;a<t;a++){const o=n.map(u=>u[a]),c=o.reduce((u,h)=>u+h,0)/o.length,l=o.reduce((u,h)=>u+(h-c)**2,0)/o.length;i.push(l)}const s=i.reduce((a,o)=>a+o,0)/i.length;return Math.min(1,s*10)}computeEpistemicUncertainty(e){const t=this.stateManager.getState();let n=t.uncertainty*.5;const i=this.computeNovelty(e);n+=i*.3;const s=t.observationCount>0?this.stateManager.computePredictionError(e):1;return n+=s*.2,Math.min(1,n)}computeNovelty(e){if(this.observationHistory.length<5)return 1;let t=1/0;for(const n of this.observationHistory.slice(-100)){let i=0;for(let a=0;a<e.length;a++){const o=e[a]-n[a];i+=o*o}const s=Math.sqrt(i/e.length);t=Math.min(t,s)}return Math.min(1,t*2)}decomposeSources(e){const t=[],n=this.stateManager.getState(),i=n.stateDimension,s=e.slice(0,i);for(;s.length<i;)s.push(0);if(this.observationHistory.length>=10){const l=this.computeAleatoricUncertainty(s);l>.1&&t.push({source:"observation_noise",magnitude:l,description:"Variability in repeated observations of similar passages"})}n.uncertainty>.1&&t.push({source:"model_uncertainty",magnitude:n.uncertainty*.5,description:"Internal model uncertainty from limited experience"});const a=this.computeStateAmbiguity(s);a>.1&&t.push({source:"state_ambiguity",magnitude:a,description:"Current state matches multiple learned patterns"});const o=n.observationCount>0?this.stateManager.computePredictionError(s):1;o>.1&&t.push({source:"prediction_error",magnitude:o*.2,description:"Difference between predicted and actual observation"});const c=this.computeNovelty(s);return c>.1&&t.push({source:"novelty",magnitude:c*.3,description:"Observation differs significantly from all past experience"}),t}computeStateAmbiguity(e){return this.stateManager.getState().saturation*.5}recordObservation(e){const n=this.stateManager.getState().stateDimension,i=e.slice(0,n);for(;i.length<n;)i.push(0);this.observationHistory.push(i),this.observationHistory.length>this.maxHistory&&this.observationHistory.shift()}recordPredictionError(e){this.predictionErrors.push(e),this.predictionErrors.length>this.maxHistory&&this.predictionErrors.shift()}calibrate(e){if(e.length===0)return 0;const t=10,n=new Array(t).fill(0),i=new Array(t).fill(0),s=new Array(t).fill(0);for(const o of e){const c=1-o,l=Math.min(t-1,Math.floor(c*t));n[l]++,i[l]+=o,s[l]+=c}let a=0;for(let o=0;o<t;o++)if(n[o]>0){const c=i[o]/n[o],l=s[o]/n[o];a+=n[o]/e.length*Math.abs(l-(1-c))}return a}}class ds{constructor(){N(this,"visits",[]);N(this,"passageMemories",new Map);N(this,"temporalContext");N(this,"maxVisits",5e4);N(this,"maxPassageMemories",1e4);N(this,"currentVisitStart",0);this.temporalContext={currentSequence:[],recentPassages:[],returnHistory:new Map,sessionStartTime:Date.now()}}startVisit(e,t,n,i){if(this.currentVisitStart=Date.now(),this.temporalContext.currentSequence.length>0){const s=this.temporalContext.currentSequence[this.temporalContext.currentSequence.length-1];s.dwellTime=this.currentVisitStart-s.timestamp}}endVisit(e,t,n,i,s,a){const o=Date.now(),c=o-this.currentVisitStart,l={visitId:`visit_${je().slice(0,8)}`,passageId:e,timestamp:this.currentVisitStart,observationId:t,stateVector:[...n],uncertainty:i,actionTaken:s,outcome:a,dwellTime:c};this.visits.push(l),this.visits.length>this.maxVisits&&this.visits.shift(),this.updatePassageMemory(l),this.temporalContext.currentSequence.push(l),this.temporalContext.recentPassages.push(e),this.temporalContext.recentPassages.length>50&&this.temporalContext.recentPassages.shift();const u=this.temporalContext.returnHistory.get(e)||[];return u.push(this.currentVisitStart),u.length>20&&u.shift(),this.temporalContext.returnHistory.set(e,u),this.currentVisitStart=o,l}updatePassageMemory(e){let t=this.passageMemories.get(e.passageId);if(t||(t={passageId:e.passageId,visitCount:0,firstVisitTime:e.timestamp,lastVisitTime:e.timestamp,totalDwellTime:0,avgUncertainty:0,commonActions:new Map,outcomes:new Map,associatedPatterns:[],strength:0},this.passageMemories.set(e.passageId,t)),t.visitCount++,t.lastVisitTime=e.timestamp,t.totalDwellTime+=e.dwellTime,t.avgUncertainty=(t.avgUncertainty*(t.visitCount-1)+e.uncertainty)/t.visitCount,e.actionTaken){const i=t.commonActions.get(e.actionTaken)||0;t.commonActions.set(e.actionTaken,i+1)}if(e.outcome){const i=t.outcomes.get(e.outcome)||0;t.outcomes.set(e.outcome,i+1)}const n=1/(1+(Date.now()-t.lastVisitTime)/(1e3*60*60*24));if(t.strength=Math.min(1,Math.log10(t.visitCount+1)*n*(1-t.avgUncertainty)),this.passageMemories.size>this.maxPassageMemories){let i=null;for(const s of this.passageMemories.values())(!i||s.strength<i.strength)&&(i=s);i&&this.passageMemories.delete(i.passageId)}}getPassageMemory(e){return this.passageMemories.get(e)}getVisitHistory(e,t=10){return this.visits.filter(n=>n.passageId===e).slice(-t).reverse()}getRecentVisits(e=20){return this.visits.slice(-e).reverse()}getTemporalContext(){return this.temporalContext}getReturnIntervals(e){const t=this.temporalContext.returnHistory.get(e)||[],n=[];for(let i=1;i<t.length;i++)n.push(t[i]-t[i-1]);return n}getAvgReturnInterval(e){const t=this.getReturnIntervals(e);return t.length===0?null:t.reduce((n,i)=>n+i,0)/t.length}getSessionPassages(){return[...this.temporalContext.recentPassages]}getOneTimeVisits(){return Array.from(this.passageMemories.values()).filter(e=>e.visitCount===1)}getMostVisited(e=10){return Array.from(this.passageMemories.values()).sort((t,n)=>n.visitCount-t.visitCount).slice(0,e)}getStrongestMemories(e=10){return Array.from(this.passageMemories.values()).sort((t,n)=>n.strength-t.strength).slice(0,e)}getWorkingMemory(e=5){return this.temporalContext.currentSequence.slice(-e)}predictNextPassage(e){const t={};for(let s=0;s<this.visits.length-1;s++)if(this.visits[s].passageId===e){const a=this.visits[s+1].passageId;t[a]=(t[a]||0)+1}let n=null,i=0;for(const[s,a]of Object.entries(t))a>i&&(i=a,n=s);return n}getStats(){const e=Array.from(this.passageMemories.values()),t=this.visits.length,n=e.length,i=e.reduce((c,l)=>c+l.totalDwellTime,0),s=t>0?i/t:0;let a=null,o=null;for(const c of e)(!a||c.strength>a.strength)&&(a=c),(!o||c.strength<o.strength)&&(o=c);return{totalVisits:t,uniquePassages:n,totalDwellTime:i,avgDwellTime:s,strongestMemory:a,weakestMemory:o}}toJSON(){return JSON.stringify({visits:this.visits.slice(-1e3),passageMemories:Array.from(this.passageMemories.entries()),temporalContext:{currentSequence:this.temporalContext.currentSequence.slice(-100),recentPassages:this.temporalContext.recentPassages,returnHistory:Array.from(this.temporalContext.returnHistory.entries()),sessionStartTime:this.temporalContext.sessionStartTime}})}static fromJSON(e){var i,s,a,o;const t=JSON.parse(e),n=new ds;return n.visits=t.visits||[],n.passageMemories=new Map((t.passageMemories||[]).map(([c,l])=>[c,{...l,commonActions:new Map(l.commonActions),outcomes:new Map(l.outcomes)}])),n.temporalContext={currentSequence:((i=t.temporalContext)==null?void 0:i.currentSequence)||[],recentPassages:((s=t.temporalContext)==null?void 0:s.recentPassages)||[],returnHistory:new Map(((a=t.temporalContext)==null?void 0:a.returnHistory)||[]),sessionStartTime:((o=t.temporalContext)==null?void 0:o.sessionStartTime)||Date.now()},n}clear(){this.visits.length=0,this.passageMemories.clear(),this.temporalContext={currentSequence:[],recentPassages:[],returnHistory:new Map,sessionStartTime:Date.now()}}}class fs{constructor(e){N(this,"stateManager");N(this,"trials",[]);N(this,"maxTrials",1e4);this.stateManager=e}discriminateSameDifferent(e,t){const n=e.combinedVector,i=t.combinedVector,s=this.cosineSimilarity(n,i);return{trialId:"",scores:[s],normalizedScores:[1],choice:0,confidence:s,entropy:0,isCorrect:null}}discriminateOddOneOut(e,t){const n=e.combinedVector,i=t.map(h=>this.cosineSimilarity(n,h.combinedVector)),s=i.indexOf(Math.min(...i)),a=i.map(h=>1-h),o=a.reduce((h,f)=>h+f,0)||1,c=a.map(h=>h/o),l=Math.max(...c),u=-c.reduce((h,f)=>h+(f>0?f*Math.log2(f):0),0);return{trialId:"",scores:i,normalizedScores:c,choice:s,confidence:l,entropy:u,isCorrect:null}}discriminateMatching(e,t){const n=e.combinedVector,i=t.map(f=>this.cosineSimilarity(n,f.combinedVector)),s=i.indexOf(Math.max(...i)),a=Math.max(...i),o=i.map(f=>Math.exp(f-a)),c=o.reduce((f,m)=>f+m,0),l=o.map(f=>f/c),u=Math.max(...l),h=-l.reduce((f,m)=>f+(m>0?m*Math.log2(m):0),0);return{trialId:"",scores:i,normalizedScores:l,choice:s,confidence:u,entropy:h,isCorrect:null}}discriminateCategorization(e,t){const n=e.combinedVector,s=Array.from(t.keys()).map(m=>this.cosineSimilarity(n,t.get(m).combinedVector)),a=s.indexOf(Math.max(...s)),o=Math.max(...s),c=s.map(m=>Math.exp(m-o)),l=c.reduce((m,_)=>m+_,0),u=c.map(m=>m/l),h=Math.max(...u),f=-u.reduce((m,_)=>m+(_>0?_*Math.log2(_):0),0);return{trialId:"",scores:s,normalizedScores:u,choice:a,confidence:h,entropy:f,isCorrect:null}}cosineSimilarity(e,t){const n=Math.min(e.length,t.length);if(n===0)return 0;let i=0,s=0,a=0;for(let o=0;o<n;o++)i+=e[o]*t[o],s+=e[o]*e[o],a+=t[o]*t[o];return s===0||a===0?0:i/(Math.sqrt(s)*Math.sqrt(a))}runTrial(e,t,n,i,s={}){const a=Date.now();let o;switch(e){case"same_different":o=this.discriminateSameDifferent(t,n[0]);break;case"odd_one_out":o=this.discriminateOddOneOut(t,n);break;case"matching":o=this.discriminateMatching(t,n);break;case"categorization":const h=new Map;n.forEach((f,m)=>h.set(`cat_${m}`,f)),o=this.discriminateCategorization(t,h);break}o.trialId=`trial_${je().slice(0,8)}`;const c=Date.now()-a,l=o.choice===i,u={trialId:o.trialId,timestamp:a,type:e,referenceObservation:t,targetObservations:n,correctIndex:i,readerChoice:o.choice,readerScores:o.scores,isCorrect:l,responseTime:c,metadata:s};return this.trials.push(u),this.trials.length>this.maxTrials&&this.trials.shift(),u}getStats(){const e=this.trials.filter(c=>c.isCorrect!==null),t=e.filter(c=>c.isCorrect).length,n=e.length,i={};for(const c of e)i[c.type]||(i[c.type]={trials:0,correct:0,accuracy:0}),i[c.type].trials++,c.isCorrect&&i[c.type].correct++,i[c.type].accuracy=i[c.type].correct/i[c.type].trials;const s=e.length>0?e.reduce((c,l)=>{const u=Math.max(...l.readerScores);return c+u},0)/e.length:0,a=e.length>0?e.reduce((c,l)=>{const u=l.readerScores,h=Math.max(...u),f=u.map(p=>Math.exp(p-h)),m=f.reduce((p,d)=>p+d,0),v=-f.map(p=>p/m).reduce((p,d)=>p+(d>0?d*Math.log2(d):0),0);return c+v},0)/e.length:0,o=e.length>0?e.reduce((c,l)=>c+(l.responseTime||0),0)/e.length:0;return{totalTrials:this.trials.length,correctTrials:t,accuracy:n>0?t/n:0,avgConfidence:s,avgEntropy:a,avgResponseTime:o,byType:i}}getRecentTrials(e=100){return this.trials.slice(-e)}getTrialsByType(e){return this.trials.filter(t=>t.type===e)}async runAblationStudy(e,t){const n={};await e(t);for(const i of t){const s=t.filter(a=>a!==i);await e(s),n[`without_${i}`]={totalTrials:0,correctTrials:0,accuracy:0,avgConfidence:0,avgEntropy:0,avgResponseTime:0,byType:{}}}return n}toJSON(){return JSON.stringify({trials:this.trials.slice(-1e3)})}static fromJSON(e,t){const n=JSON.parse(e),i=new fs(t);return i.trials=n.trials||[],i}clear(){this.trials.length=0}}class Ai{constructor(e,t,n={}){N(this,"stateManager");N(this,"worldMap");N(this,"config");N(this,"choiceHistory",[]);N(this,"outcomeHistory",[]);N(this,"rng");this.stateManager=e,this.worldMap=t,this.config={temperature:1,explorationRate:.1,pressureThreshold:.1,uncertaintyThreshold:.9,minOptions:2,maxOptions:8,...n};let i=Date.now();this.rng=()=>(i=(i*1664525+1013904223)%4294967296,i/4294967296)}generateOptions(e,t,n){var h;const i=[],s=this.worldMap.getNavigationContext(((h=this.worldMap.getNodeByPassage(t))==null?void 0:h.nodeId)||null),a=this.createContinueOption(t,n);a&&i.push(a);const o=this.createStructuralOptions(t,n);i.push(...o);const c=this.createReferenceOptions(t,n);i.push(...c);const l=this.createReturnOption(n);l&&i.push(l);const u=this.createExploreOptions(s,n);return i.push(...u),i.push(this.createStopOption()),i.push(this.createWaitOption()),i.slice(0,this.config.maxOptions)}createContinueOption(e,t){return{actionId:`act_continue_${je().slice(0,6)}`,type:"continue",targetPassageId:null,label:"Continue to next passage",features:this.encodeActionFeatures("continue",!1,1),metadata:{relationType:"structural-next",confidence:.9,distance:1,isVisited:!1}}}createStructuralOptions(e,t){const n=this.worldMap.getNodeByPassage(e);if(!n)return[];const i=[],s=this.worldMap.getAllEdges(n.nodeId);for(const a of s.slice(0,4)){const o=a.sourceId===n.nodeId?a.targetId:a.sourceId,c=this.worldMap.getNode(o);if(!c)continue;const l=t.has(c.passageId);i.push({actionId:`act_struct_${je().slice(0,6)}`,type:"structural_neighbor",targetPassageId:c.passageId,label:`Structural neighbor (${a.relationTypes.join(", ")})`,features:this.encodeActionFeatures("structural_neighbor",l,a.weight),metadata:{relationType:a.relationTypes[0],confidence:a.weight,distance:1,isVisited:l}})}return i}createReferenceOptions(e,t){const n=this.worldMap.getNodeByPassage(e);if(!n)return[];const i=[],s=this.worldMap.getAllEdges(n.nodeId);for(const a of s){if(!a.relationTypes.some(u=>["reference","quote","reply","contradiction"].includes(u)))continue;const o=a.sourceId===n.nodeId?a.targetId:a.sourceId,c=this.worldMap.getNode(o);if(!c)continue;const l=t.has(c.passageId);i.push({actionId:`act_ref_${je().slice(0,6)}`,type:"reference_link",targetPassageId:c.passageId,label:`Reference link (${a.relationTypes.join(", ")})`,features:this.encodeActionFeatures("reference_link",l,a.weight),metadata:{relationType:a.relationTypes[0],confidence:a.weight,distance:1,isVisited:l}})}return i.slice(0,3)}createReturnOption(e){if(e.size<2)return null;const t=Array.from(e),n=t[t.length-2];return{actionId:`act_return_${je().slice(0,6)}`,type:"return",targetPassageId:n,label:"Return to previous passage",features:this.encodeActionFeatures("return",!0,.8),metadata:{relationType:"return",confidence:.8,distance:0,isVisited:!0}}}createExploreOptions(e,t){const n=[];for(const i of e.candidateNodes.slice(0,3))t.has(i.passageId)||n.push({actionId:`act_explore_${je().slice(0,6)}`,type:"explore",targetPassageId:i.passageId,label:`Explore unvisited (centrality: ${i.centrality.toFixed(2)})`,features:this.encodeActionFeatures("explore",!1,i.centrality),metadata:{relationType:"explore",confidence:i.centrality,distance:2,isVisited:!1}});return n}createStopOption(){return{actionId:`act_stop_${je().slice(0,6)}`,type:"stop",targetPassageId:null,label:"Stop reading",features:this.encodeActionFeatures("stop",!1,0),metadata:{relationType:"stop",confidence:1,distance:0,isVisited:!1}}}createWaitOption(){return{actionId:`act_wait_${je().slice(0,6)}`,type:"wait",targetPassageId:null,label:"Wait for more input",features:this.encodeActionFeatures("wait",!1,0),metadata:{relationType:"wait",confidence:1,distance:0,isVisited:!1}}}encodeActionFeatures(e,t,n){return[...{continue:[1,0,0,0,0,0,0],structural_neighbor:[0,1,0,0,0,0,0],reference_link:[0,0,1,0,0,0,0],return:[0,0,0,1,0,0,0],explore:[0,0,0,0,1,0,0],stop:[0,0,0,0,0,1,0],wait:[0,0,0,0,0,0,1]}[e],t?1:0,n,0,0,0]}selectAction(e,t,n){const i=this.stateManager.getState(),s=this.generateOptions(e,t,n);if(s.length<this.config.minOptions)for(;s.length<this.config.minOptions;)s.push(this.createWaitOption());const a=this.scoreOptions(s,i.stateVector),o=this.softmax(a,this.config.temperature);let c;this.rng()<this.config.explorationRate?c=Math.floor(this.rng()*s.length):c=o.indexOf(Math.max(...o));const l=-o.reduce((f,m)=>f+(m>0?m*Math.log2(m):0),0),u=o[c],h={choiceId:`choice_${je().slice(0,8)}`,timestamp:Date.now(),selectedActionId:s[c].actionId,selectedOption:s[c],allOptions:s,scores:a,normalizedScores:o,entropy:l,confidence:u,stateVector:[...i.stateVector],pressure:i.pressure,uncertainty:i.uncertainty};return this.choiceHistory.push(h),this.choiceHistory.length>1e3&&this.choiceHistory.shift(),h}scoreOptions(e,t){return e.map(n=>{let i=0;const s=Math.min(t.length,n.features.length);for(let a=0;a<s;a++)i+=t[a]*n.features[a];return i*=n.metadata.confidence||1,n.type!=="stop"&&n.type!=="wait"&&(i+=t.length>12?t[12]*.5:0),(n.type==="explore"||n.type==="wait")&&(i+=(1-(t.length>13?t[13]:.5))*.3),n.type==="explore"&&n.metadata.isVisited&&(i-=.5),i})}softmax(e,t){if(t<=0){const a=new Array(e.length).fill(0);return a[e.indexOf(Math.max(...e))]=1,a}const n=Math.max(...e),i=e.map(a=>Math.exp((a-n)/t)),s=i.reduce((a,o)=>a+o,0);return i.map(a=>a/s)}recordOutcome(e){this.outcomeHistory.push(e),this.outcomeHistory.length>1e3&&this.outcomeHistory.shift();const t=this.choiceHistory.find(n=>n.choiceId===e.choiceId);if(t){e.technicalSuccess||e.status;const n=t.selectedOption.features;this.stateManager.recordAction(n,e.technicalSuccess?"success":e.status==="ambiguous"?"ambiguous":"failure")}}getChoiceHistory(e=100){return this.choiceHistory.slice(-e)}getOutcomeHistory(e=100){return this.outcomeHistory.slice(-e)}getActionDistribution(){const e={continue:0,structural_neighbor:0,reference_link:0,return:0,explore:0,stop:0,wait:0};for(const t of this.choiceHistory)e[t.selectedOption.type]++;return e}getSuccessRateByAction(){const e={continue:{total:0,success:0,rate:0},structural_neighbor:{total:0,success:0,rate:0},reference_link:{total:0,success:0,rate:0},return:{total:0,success:0,rate:0},explore:{total:0,success:0,rate:0},stop:{total:0,success:0,rate:0},wait:{total:0,success:0,rate:0}};for(const t of this.outcomeHistory){const n=this.choiceHistory.find(i=>i.choiceId===t.choiceId);if(n){const i=n.selectedOption.type;e[i].total++,t.technicalSuccess&&e[i].success++,e[i].rate=e[i].total>0?e[i].success/e[i].total:0}}return e}toJSON(){return JSON.stringify({config:this.config,choiceHistory:this.choiceHistory.slice(-500),outcomeHistory:this.outcomeHistory.slice(-500)})}static fromJSON(e,t,n){const i=JSON.parse(e),s=new Ai(t,n,i.config);return s.choiceHistory=i.choiceHistory||[],s.outcomeHistory=i.outcomeHistory||[],s}}class Pr{constructor(e={}){N(this,"config");N(this,"stateManager");N(this,"learningEngine");N(this,"uncertaintyEstimator");N(this,"memory");N(this,"discriminator");N(this,"actionSelector",null);N(this,"textWorld",null);N(this,"textProcessors",null);N(this,"channelRegistry",null);N(this,"collector",null);N(this,"profileStore",null);N(this,"worldMap",null);N(this,"currentPassageId",null);N(this,"currentObservation",null);N(this,"visitedPassages",new Set);N(this,"sessionStartTime",Date.now());this.config={stateDimension:96,enableLearning:!0,enableMemory:!0,enableDiscrimination:!0,enableActionSelection:!0,...e},this.stateManager=new us(this.config.stateDimension,this.config.seed),this.learningEngine=new hs(this.stateManager,this.config.seed),this.uncertaintyEstimator=new Kr(this.stateManager),this.memory=new ds,this.discriminator=new fs(this.stateManager)}setTextWorld(e){this.textWorld=e}setTextProcessors(e){this.textProcessors=e}setChannelRegistry(e){this.channelRegistry=e}setCollector(e){this.collector=e}setProfileStore(e){this.profileStore=e}setWorldMap(e){this.worldMap=e,this.config.enableActionSelection&&e&&(this.actionSelector=new Ai(this.stateManager,e))}perceive(e){if(!this.textWorld||!this.textProcessors||!this.channelRegistry||!this.collector)throw new Error("Dependencies not set: TextWorld, TextProcessors, ChannelRegistry, Collector required");const t=this.textWorld.observe(e);if(!t)return null;const n=this.textProcessors.process(t),i=this.channelRegistry.processBundle(n),s={passageText:t.passage.text,documentTitle:t.documentContext.documentTitle,positionInDocument:t.documentContext.positionInDocument},a=qr(this.collector.anonymize(i,s));this.stateManager.perceive(a.combinedVector),this.uncertaintyEstimator.recordObservation(a.combinedVector);const o=this.stateManager.computePredictionError(a.combinedVector);if(this.uncertaintyEstimator.recordPredictionError(o),this.config.enableLearning&&(this.learningEngine.recordPerception(a.combinedVector),this.learningEngine.learnFromObservation(a.combinedVector)),this.config.enableMemory&&this.memory.startVisit(e,a.observationId,this.stateManager.getStateVector(),this.stateManager.getUncertainty()),this.profileStore){const c=this.profileStore.getProfileByPassage(e);c?this.profileStore.updateVisit(c.profileId):this.profileStore.addProfile({passageId:e,timestamp:Date.now(),sensorBundle:n,anonymousObservation:a,visitCount:1,lastVisitTime:Date.now(),metadata:{}})}if(this.worldMap){const c=this.worldMap.ensureNode(e,"",a);this.worldMap.updatePositionsFromObservation(c.nodeId,a);const l=[t.structuralNeighbors.previous,t.structuralNeighbors.next,t.structuralNeighbors.parent,...t.structuralNeighbors.children].filter(u=>!!u);for(const u of l){const h=this.worldMap.ensureStructuralNode(u.passageId,c.position);this.worldMap.ensureEdge(c.nodeId,h.nodeId,["structural"],1)}}return this.currentPassageId=e,this.currentObservation=a,this.visitedPassages.add(e),a}completeVisit(e,t){!this.currentPassageId||!this.currentObservation||this.config.enableMemory&&this.memory.endVisit(this.currentPassageId,this.currentObservation.observationId,this.stateManager.getStateVector(),this.stateManager.getUncertainty(),e,t)}discriminate(e,t,n,i){if(!this.config.enableDiscrimination||!this.textWorld||!this.textProcessors||!this.channelRegistry||!this.collector)return null;const s=c=>{const l=this.textWorld.observe(c);if(!l)return null;const u=this.textProcessors.process(l),h=this.channelRegistry.processBundle(u),f={passageText:l.passage.text,documentTitle:l.documentContext.documentTitle,positionInDocument:l.documentContext.positionInDocument};return qr(this.collector.anonymize(h,f))},a=s(t),o=n.map(s).filter(c=>c!==null);return!a||o.length===0?null:this.discriminator.runTrial(e,a,o,i)}chooseAction(){return!this.config.enableActionSelection||!this.actionSelector||!this.currentObservation||!this.currentPassageId?null:this.actionSelector.selectAction(this.currentObservation,this.currentPassageId,this.visitedPassages)}async executeAction(e){var n;const t={choiceId:e.choiceId,timestamp:Date.now(),status:"resolved",resolvedPassageId:e.selectedOption.targetPassageId,sourceText:e.selectedOption.targetPassageId?"Simulated source text...":null,provenance:{simulated:!0},technicalSuccess:!!e.selectedOption.targetPassageId,readerSatisfaction:0,newObservation:null};if((n=this.actionSelector)==null||n.recordOutcome(t),this.completeVisit(e.selectedOption.type,t.technicalSuccess?"success":"failure"),t.resolvedPassageId&&t.technicalSuccess){const i=this.perceive(t.resolvedPassageId);i&&(t.newObservation=i)}return t}recordActionOutcome(e){var t;(t=this.actionSelector)==null||t.recordOutcome(e),this.completeVisit(e.newObservation?"navigate":"observe",e.technicalSuccess?"success":"failure")}async navigationStep(){if(!this.currentPassageId)return{choice:null,outcome:null};const e=this.chooseAction();if(!e)return{choice:null,outcome:null};const t=await this.executeAction(e);return{choice:e,outcome:t}}getStateManager(){return this.stateManager}getLearningEngine(){return this.learningEngine}getUncertaintyEstimator(){return this.uncertaintyEstimator}getMemory(){return this.memory}getDiscriminator(){return this.discriminator}getActionSelector(){return this.actionSelector}getCurrentPassageId(){return this.currentPassageId}getCurrentObservation(){return this.currentObservation}getVisitedPassages(){return Array.from(this.visitedPassages)}getSnapshot(){var t;const e=this.stateManager.getState();return{readerId:e.readerId,timestamp:Date.now(),stateVector:e.stateVector,uncertainty:e.uncertainty,confidence:e.confidence,pressure:e.pressure,observationCount:e.observationCount,actionCount:e.actionCount,currentPassageId:this.currentPassageId,visitedPassages:Array.from(this.visitedPassages),choiceHistoryLength:((t=this.actionSelector)==null?void 0:t.getChoiceHistory().length)||0,memoryStats:this.memory.getStats(),learningStats:this.learningEngine.getStats(),discriminationStats:this.discriminator.getStats()}}resetSession(e){this.stateManager.reset(e),this.learningEngine.clear(),this.uncertaintyEstimator=new Kr(this.stateManager),this.memory.clear(),this.discriminator.clear(),this.actionSelector&&this.worldMap&&(this.actionSelector=new Ai(this.stateManager,this.worldMap)),this.currentPassageId=null,this.currentObservation=null,this.visitedPassages.clear(),this.sessionStartTime=Date.now()}toJSON(){var e;return JSON.stringify({config:this.config,stateManager:this.stateManager.toJSON(),learningEngine:this.learningEngine.toJSON(),memory:this.memory.toJSON(),discriminator:this.discriminator.toJSON(),actionSelector:(e=this.actionSelector)==null?void 0:e.toJSON(),currentPassageId:this.currentPassageId,visitedPassages:Array.from(this.visitedPassages),sessionStartTime:this.sessionStartTime})}static fromJSON(e){const t=JSON.parse(e),n=new Pr(t.config);return n.stateManager=us.fromJSON(t.stateManager,t.config.stateDimension),n.learningEngine=hs.fromJSON(t.learningEngine,n.stateManager),n.memory=ds.fromJSON(t.memory),n.discriminator=fs.fromJSON(t.discriminator,n.stateManager),t.actionSelector&&n.worldMap&&(n.actionSelector=Ai.fromJSON(t.actionSelector,n.stateManager,n.worldMap)),n.currentPassageId=t.currentPassageId,n.visitedPassages=new Set(t.visitedPassages),n.sessionStartTime=t.sessionStartTime,n}}function Bc(){return[{ruleId:"guard_valid_action",name:"Valid Action",description:"Action must be from the offered set",validate:(r,e)=>({allowed:!0})},{ruleId:"guard_not_stale",name:"Not Stale",description:"Action must reference current passage",validate:(r,e)=>(r.actionType==="continue"||r.actionType==="structural_neighbor")&&!e.currentPassageId?{allowed:!1,reason:"No current passage for relative action"}:{allowed:!0}},{ruleId:"guard_session_limit",name:"Session Action Limit",description:"Prevent infinite loops",validate:(r,e)=>e.actionCount>1e3?{allowed:!1,reason:"Session action limit exceeded"}:{allowed:!0}},{ruleId:"guard_pressure_threshold",name:"Pressure Threshold",description:"Require minimum pressure for exploratory actions",validate:(r,e)=>(r.actionType==="explore"||r.actionType==="reference_link")&&r.pressure<.1?{allowed:!1,reason:"Insufficient pressure for exploratory action"}:{allowed:!0}}]}class kc{constructor(e){N(this,"textWorld");N(this,"guards",[]);N(this,"requestLog",[]);N(this,"responseLog",[]);N(this,"maxLogSize",1e4);this.textWorld=e,this.guards=Bc()}addGuard(e){this.guards.push(e)}removeGuard(e){this.guards=this.guards.filter(t=>t.ruleId!==e)}execute(e,t){const n={requestId:`req_${je().slice(0,8)}`,timestamp:Date.now(),choiceId:e.choiceId,actionId:e.selectedActionId,actionType:e.selectedOption.type,targetPassageId:e.selectedOption.targetPassageId,readerStateHash:this.hashState(e.stateVector),pressure:e.pressure,uncertainty:e.uncertainty};for(const s of this.guards){const a=s.validate(n,t);if(!a.allowed){const o={requestId:n.requestId,status:"refused",selectedActionId:n.actionId,resolvedAnchorId:null,source:null,confidence:0,provenance:{refusedBy:s.ruleId,reason:a.reason}};return this.logRequest(n),this.logResponse(o),o}}const i=this.executeAction(n,t);return this.logRequest(n),this.logResponse(i),i}executeAction(e,t){const{actionType:n,targetPassageId:i}=e;try{let s=null,a="resolved",o=1;switch(n){case"continue":s=this.resolveContinue(t.currentPassageId);break;case"structural_neighbor":s=i&&this.textWorld.getPassage(i)||null;break;case"reference_link":s=i&&this.textWorld.getPassage(i)||null;break;case"return":s=i&&this.textWorld.getPassage(i)||null;break;case"explore":s=i&&this.textWorld.getPassage(i)||null;break;case"stop":return this.createResponse(e,"resolved",null,null,1,{action:"stop"});case"wait":return this.createResponse(e,"resolved",null,null,1,{action:"wait"});default:return this.createResponse(e,"error",null,null,0,{error:"Unknown action type"})}s?s.passageId!==i&&i&&(a="ambiguous",o=.5):(a="empty",o=0);const c=s?{documentId:s.documentId,version:s.versionId,span:s.span,text:s.text}:null;return this.createResponse(e,a,(s==null?void 0:s.passageId)||null,c,o,{actionType:n,targetPassageId:i})}catch(s){return this.createResponse(e,"error",null,null,0,{error:s instanceof Error?s.message:"Unknown error"})}}resolveContinue(e){const t=this.textWorld.getPassage(e);if(!t)return null;const n=this.textWorld.getPassagesByDocument(t.documentId,t.versionId).filter(s=>s.level==="paragraph").sort((s,a)=>s.span[0]-a.span[0]),i=n.findIndex(s=>s.passageId===e);return i>=0&&i<n.length-1?n[i+1]:null}createResponse(e,t,n,i,s,a){return{requestId:e.requestId,status:t,selectedActionId:e.actionId,resolvedAnchorId:n,source:i,confidence:s,provenance:a}}hashState(e){let t=0;for(const n of e)t=(t<<5)-t+Math.round(n*1e3)|0;return t.toString(16)}logRequest(e){this.requestLog.push(e),this.requestLog.length>this.maxLogSize&&this.requestLog.shift()}logResponse(e){this.responseLog.push(e),this.responseLog.length>this.maxLogSize&&this.responseLog.shift()}getRequestLog(e=100){return this.requestLog.slice(-e)}getResponseLog(e=100){return this.responseLog.slice(-e)}getGuardRules(){return[...this.guards]}}class Vc{constructor(e){N(this,"textWorld");N(this,"resolutionLog",[]);N(this,"maxLogSize",5e3);this.textWorld=e}resolve(e){const t=[],n=(s,a,o)=>{t.push({step:t.length+1,description:s,input:a,output:o,timestamp:Date.now()})};n("Resolution started",{actionType:e.actionType,targetAnchorId:e.targetAnchorId},{});let i;try{switch(e.actionType){case"continue":i=this.resolveContinue(e,n);break;case"structural_neighbor":case"reference_link":case"return":case"explore":i=this.resolveDirectAnchor(e,n);break;case"stop":case"wait":i=this.createResult(e,"resolved",null,null,1,{action:e.actionType},t);break;default:i=this.createResult(e,"error",null,null,0,{error:"Unknown action type"},t)}}catch(s){i=this.createResult(e,"error",null,null,0,{error:s instanceof Error?s.message:"Resolution error"},t)}return this.resolutionLog.push(i),this.resolutionLog.length>this.maxLogSize&&this.resolutionLog.shift(),i}resolveContinue(e,t){const n=e.readerContext.currentPassageId;if(!n)return this.createResult(e,"stale",null,null,0,{reason:"No current passage"},[]);const i=this.textWorld.getPassage(n);if(!i)return this.createResult(e,"stale",null,null,0,{reason:"Current passage not found"},[]);t("Find next structural passage",{currentPassageId:n,level:i.level},{});const s=this.textWorld.getPassagesByDocument(i.documentId,i.versionId).filter(o=>o.level==="paragraph").sort((o,c)=>o.span[0]-c.span[0]),a=s.findIndex(o=>o.passageId===n);if(t("Locate current index",{currentIndex:a,totalPassages:s.length},{currentIndex:a}),a>=0&&a<s.length-1){const o=s[a+1];return t("Resolve next passage",{nextPassageId:o.passageId},{resolved:!0}),this.createResult(e,"resolved",o.passageId,this.toSource(o),1,{},[])}return t("No next passage",{},{atEnd:!0}),this.createResult(e,"empty",null,null,0,{reason:"End of document"},[])}resolveDirectAnchor(e,t){const n=e.targetAnchorId;if(!n)return this.createResult(e,"ambiguous",null,null,0,{reason:"No target anchor provided"},[]);t("Direct anchor lookup",{targetAnchorId:n},{});const i=this.textWorld.getPassage(n);if(!i)return t("Anchor not found",{targetAnchorId:n},{found:!1}),this.createResult(e,"empty",null,null,0,{reason:"Target passage not found"},[]);t("Anchor found",{passageId:i.passageId},{found:!0});const s=this.textWorld.getCurrentVersion(i.documentId);return s&&i.versionId!==s.versionId?(t("Version mismatch",{passageVersion:i.versionId,currentVersion:s.versionId},{stale:!0}),this.createResult(e,"stale",i.passageId,this.toSource(i),.5,{reason:"Passage version outdated"},[])):this.createResult(e,"resolved",i.passageId,this.toSource(i),1,{},[])}toSource(e){return{documentId:e.documentId,version:e.versionId,span:e.span,text:e.text,passage:e}}createResult(e,t,n,i,s,a,o){return{requestId:e.requestId,status:t,selectedActionId:e.actionId,resolvedAnchorId:n,source:i,confidence:s,provenance:{...a,resolvedAt:Date.now()},resolutionPath:o}}resolveBatch(e){return e.map(t=>this.resolve(t))}getResolutionLog(e=100){return this.resolutionLog.slice(-e)}replayResolution(e){return this.resolutionLog.find(t=>t.requestId===e)||null}verifyDeterministic(e,t){const n=this.resolve(e);return n.status===t.status&&n.resolvedAnchorId===t.resolvedAnchorId&&n.confidence===t.confidence}}class Hc{constructor(e){N(this,"textWorld");N(this,"retrievalLog",[]);N(this,"maxLogSize",5e3);this.textWorld=e}fetch(e,t){const i={retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,passageId:e,timestamp:Date.now(),context:t||{requestId:"",actionType:"",readerState:{}}};let s;try{const a=this.textWorld.getPassage(e);if(!a)s=this.createResult(i,"not_found",null,"Passage not found");else{const o=this.textWorld.getDocument(a.documentId);if(!o)s=this.createResult(i,"not_found",null,"Document not found");else{const c=o.versions.get(o.currentVersionId);c&&a.versionId!==c.versionId?s=this.createResult(i,"version_mismatch",this.toSourcePassage(a),"Passage version differs from current document version"):s=this.createResult(i,"success",this.toSourcePassage(a))}}}catch(a){s=this.createResult(i,"error",null,a instanceof Error?a.message:"Retrieval error")}return this.retrievalLog.push(s),this.retrievalLog.length>this.maxLogSize&&this.retrievalLog.shift(),s.passage}fetchWithProvenance(e,t){const i={retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`,passageId:e,timestamp:Date.now(),context:t||{requestId:"",actionType:"",readerState:{}}};let s;try{const a=this.textWorld.getPassage(e);if(!a)s=this.createResult(i,"not_found",null,"Passage not found");else{const o=this.textWorld.getDocument(a.documentId);if(!o)s=this.createResult(i,"not_found",null,"Document not found");else{const c=o.versions.get(o.currentVersionId);c&&a.versionId!==c.versionId?s=this.createResult(i,"version_mismatch",this.toSourcePassage(a),"Passage version differs from current document version"):s=this.createResult(i,"success",this.toSourcePassage(a))}}}catch(a){s=this.createResult(i,"error",null,a instanceof Error?a.message:"Retrieval error")}return this.retrievalLog.push(s),this.retrievalLog.length>this.maxLogSize&&this.retrievalLog.shift(),s}fetchBatch(e){return e.map(t=>this.fetch(t)).filter(t=>t!==null)}toSourcePassage(e){const t=this.textWorld.getDocument(e.documentId);return{passageId:e.passageId,documentId:e.documentId,documentTitle:(t==null?void 0:t.title)||"Unknown",versionId:e.versionId,span:e.span,text:e.text,level:e.level,metadata:{...e.metadata},retrievedAt:Date.now(),retrievalId:`ret_${Date.now()}_${Math.random().toString(36).slice(2,9)}`}}createResult(e,t,n,i){return{retrievalId:e.retrievalId,status:t,passage:n,errorMessage:i,provenance:{requestedPassageId:e.passageId,requestedAt:e.timestamp,context:e.context}}}getRetrievalLog(e=100){return this.retrievalLog.slice(-e)}replayRetrieval(e){return this.retrievalLog.find(t=>t.retrievalId===e)||null}}class Zr{constructor(){N(this,"renderLog",[]);N(this,"maxLogSize",5e3);N(this,"llmGenerator",null)}setLLMGenerator(e){this.llmGenerator=e}async render(e){let t;switch(e.mode){case"verbatim":t=this.renderVerbatim(e);break;case"excerpt":t=this.renderExcerpt(e);break;case"summary":t=await this.renderSummary(e);break;case"paraphrase":t=await this.renderParaphrase(e);break;case"translation":t=await this.renderTranslation(e);break;default:t=this.createErrorResult(e,`Unknown render mode: ${e.mode}`)}return t.timestamp=Date.now(),this.renderLog.push(t),this.renderLog.length>this.maxLogSize&&this.renderLog.shift(),t}renderVerbatim(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");let t=e.passage.text;if(e.options.highlightSpan&&e.options.highlightSpan[0]>=0){const[n,i]=e.options.highlightSpan;n<t.length&&i<=t.length&&n<i&&(t=t.slice(0,n)+">>>"+t.slice(n,i)+"<<<"+t.slice(i))}return e.options.maxLength&&t.length>e.options.maxLength&&(t=t.slice(0,e.options.maxLength)+"..."),{requestId:e.requestId,mode:"verbatim",content:t,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,warnings:[]},timestamp:0}}renderExcerpt(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");const t=e.options.maxLength||500;let n=e.passage.text;if(n.length>t){const i=n.slice(0,t),s=Math.max(i.lastIndexOf("."),i.lastIndexOf("!"),i.lastIndexOf("?"));s>t*.5?n=i.slice(0,s+1)+" [...]":n=i+"..."}return{requestId:e.requestId,mode:"excerpt",content:n,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,warnings:["Excerpt may be truncated"]},timestamp:0}}async renderSummary(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.extractiveSummary(e);try{const t=e.options.summaryLength||"medium",n=this.buildSummaryPrompt(e.passage.text,t),i=await this.llmGenerator.generate(n,{maxTokens:t==="short"?50:t==="medium"?150:300});return{requestId:e.requestId,mode:"summary",content:i,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{length:t,prompt:n},warnings:["Generated summary - verify against original"]},timestamp:0}}catch{return this.extractiveSummary(e)}}extractiveSummary(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");const t=e.passage.text.split(new RegExp("(?<=[.!?])\\s+")).filter(s=>s.trim().length>0),n=e.options.summaryLength==="short"?1:e.options.summaryLength==="medium"?3:5,i=t.slice(0,n).join(" ");return{requestId:e.requestId,mode:"summary",content:i,isGenerated:!1,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"extractive",warnings:["Extractive summary (first sentences)"]},timestamp:0}}async renderParaphrase(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.createErrorResult(e,"LLM generator not available for paraphrase");try{const t=`Paraphrase the following text, preserving its exact meaning but using different words:

${e.passage.text}`,n=await this.llmGenerator.generate(t,{maxTokens:200});return{requestId:e.requestId,mode:"paraphrase",content:n,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{prompt:t},warnings:["Generated paraphrase - verify against original"]},timestamp:0}}catch(t){return this.createErrorResult(e,`Paraphrase failed: ${t}`)}}async renderTranslation(e){if(!e.passage)return this.createErrorResult(e,"No passage provided");if(!this.llmGenerator)return this.createErrorResult(e,"LLM generator not available for translation");const t=e.options.language||"English";try{const n=`Translate the following text to ${t}:

${e.passage.text}`,i=await this.llmGenerator.generate(n,{maxTokens:300});return{requestId:e.requestId,mode:"translation",content:i,isGenerated:!0,sourcePassageId:e.passage.passageId,provenance:{originalText:e.passage.text,originalSpan:e.passage.span,documentId:e.passage.documentId,documentTitle:e.passage.documentTitle,versionId:e.passage.versionId,generationMethod:"llm",generationModel:this.llmGenerator.modelName,generationParams:{prompt:n,targetLanguage:t},warnings:["Generated translation - verify against original"]},timestamp:0}}catch(n){return this.createErrorResult(e,`Translation failed: ${n}`)}}buildSummaryPrompt(e,t){return`Summarize the following text ${{short:"in 1-2 sentences",medium:"in 3-5 sentences",long:"in a paragraph"}[t]}:

${e}`}createErrorResult(e,t){var n,i,s,a,o,c;return{requestId:e.requestId,mode:e.mode,content:`[ERROR] ${t}`,isGenerated:!0,sourcePassageId:((n=e.passage)==null?void 0:n.passageId)||null,provenance:{originalText:((i=e.passage)==null?void 0:i.text)||"",originalSpan:((s=e.passage)==null?void 0:s.span)||[0,0],documentId:((a=e.passage)==null?void 0:a.documentId)||"",documentTitle:((o=e.passage)==null?void 0:o.documentTitle)||"",versionId:((c=e.passage)==null?void 0:c.versionId)||"",warnings:[t]},timestamp:0}}getRenderLog(e=100){return this.renderLog.slice(-e)}verifySourceFidelity(e){return!e.isGenerated&&e.provenance.originalText?e.provenance.originalText.includes(e.content.replace(">>>","").replace("<<<","").replace(" [...]","").replace("...","")):!0}}let Gc=class{constructor(){N(this,"modelName","mock-generator")}async generate(e,t){return await new Promise(n=>setTimeout(n,10)),`[MOCK GENERATED] ${e.slice(0,50)}...`}};class Wc{constructor(e,t={}){N(this,"llm",null);N(this,"stateManager");N(this,"config");N(this,"offerLog",[]);N(this,"evaluationLog",[]);N(this,"maxLogSize",1e3);this.stateManager=e,this.config={maxBursts:4,maxWordsPerBurst:8,temperature:.7,includeSilence:!0,evaluationDimensions:8,...t}}setLLM(e){this.llm=e}async offer(e,t=8){if(!this.llm)return this.createEmptyOffer(e);const n=`offer_${je().slice(0,8)}`,i=Math.min(t,this.config.maxWordsPerBurst),s=i*2,a=this.buildPrompt(e,i);try{const o=this.llm,l=(await o.generate(a,{maxTokens:s,temperature:this.config.temperature,n:this.config.maxBursts})).map((f,m)=>({burstId:`burst_${n}_${m}`,text:f.trim(),wordCount:f.trim().split(/\s+/).length,features:this.extractBurstFeatures(f,e),metadata:{promptUsed:a,modelName:o.modelName,temperature:this.config.temperature,generatedAt:Date.now()}})),u={burstId:`burst_${n}_silence`,text:"[silence]",wordCount:0,features:this.extractSilenceFeatures(),metadata:{promptUsed:"silence",modelName:"system",temperature:0,generatedAt:Date.now()}},h={offerId:n,transcript:e,candidates:l,silenceOption:u,timestamp:Date.now()};return this.offerLog.push(h),this.offerLog.length>this.maxLogSize&&this.offerLog.shift(),h}catch{return this.createEmptyOffer(e)}}buildPrompt(e,t){return`${e}

Continue briefly (max ${t} words):`}extractBurstFeatures(e,t){const n=[];n.push(Math.min(1,e.length/100)),n.push(Math.min(1,e.split(/\s+/).length/20));const i=new Set(e.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]),s=new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]),a=[...i].filter(u=>s.has(u)).length,o=new Set([...i,...s]).size;n.push(o>0?a/o:0),n.push((e.match(/[.!?]/g)||[]).length/Math.max(1,e.length/100)),n.push((e.match(/[,;:]/g)||[]).length/Math.max(1,e.length/100));const c=e.split(/\s+/).filter(u=>u.length>0),l=c.filter(u=>/^[A-Z]/.test(u)).length;for(n.push(c.length>0?l/c.length:0),n.push(e.includes("?")?1:0),n.push(e.includes("!")?1:0);n.length<this.config.evaluationDimensions;)n.push(0);return n.slice(0,this.config.evaluationDimensions)}extractSilenceFeatures(){return new Array(this.config.evaluationDimensions).fill(0).map((e,t)=>t===0?-1:0)}createEmptyOffer(e){const t=`offer_${je().slice(0,8)}_empty`,n={burstId:`burst_${t}_silence`,text:"[silence]",wordCount:0,features:this.extractSilenceFeatures(),metadata:{promptUsed:"silence",modelName:"system",temperature:0,generatedAt:Date.now()}};return{offerId:t,transcript:e,candidates:[],silenceOption:n,timestamp:Date.now()}}evaluateBursts(e,t){const n=this.stateManager.getState(),i=[];for(const c of e.candidates){const l=this.evaluateSingleBurst(c,t,n);i.push(l)}const s=this.evaluateSingleBurst(e.silenceOption,t,n);i.push(s);let a=0,o=-1/0;for(let c=0;c<i.length;c++){const l=i[c].scores.alignment;l>o&&(o=l,a=c)}return i[a].chosen=!0,this.evaluationLog.push(...i),this.evaluationLog.length>this.maxLogSize&&this.evaluationLog.shift(),i}evaluateSingleBurst(e,t,n){const i=e.features,s=Math.min(i.length,t.length);let a=0,o=0,c=0;for(let _=0;_<s;_++)a+=i[_]*t[_],o+=i[_]*i[_],c+=t[_]*t[_];const l=o>0&&c>0?a/(Math.sqrt(o)*Math.sqrt(c)):0,u=i[2]||0,h=1-Math.min(1,e.wordCount/20)*.5,f=this.stateManager.computePredictionError(i),m=Math.min(1,f);return{burstId:e.burstId,wordCount:e.wordCount,scores:{relevance:u,fluency:h,surprise:m,alignment:l},chosen:!1,evaluationTime:Date.now()}}async steerAndOffer(e,t,n,i=8){return console.warn("Activation steering requires LLM internals access - not implemented"),this.offer(e,i)}getOfferLog(e=50){return this.offerLog.slice(-e)}getEvaluationLog(e=100){return this.evaluationLog.slice(-e)}getSpeechStats(){const e=this.offerLog.length;let t=0,n=0,i=0;for(const s of this.evaluationLog)s.chosen&&(s.burstId.includes("silence")?n++:i+=s.wordCount,t++);return{totalOffers:e,totalBursts:t,silenceRate:t>0?n/t:0,avgBurstLength:t>0?i/t:0}}}function Xc(r,e){return new Wc(r,e)}class $c{constructor(){N(this,"modelName","mock-llm");N(this,"counter",0)}async generate(e,t){const n=t.n||1,i=(e.match(/[\p{L}\p{N}]+/gu)||[]).slice(-3),s=[];for(let a=0;a<n;a++)this.counter++,s.push(`[mock ${this.counter}] ${i.join(" ")||"folytatás"} ${a+1}`);return s}}class Ir{constructor(e,t,n={}){N(this,"mouth");N(this,"stateManager");N(this,"config");N(this,"conversation");N(this,"turnLog",[]);N(this,"maxLogSize",1e3);this.mouth=e,this.stateManager=t,this.config={maxTurns:100,autoAdvance:!0,silenceTimeout:5e3,evaluationThreshold:.3,...n},this.conversation={transcript:"",turnHistory:[],isActive:!0,lastSpeakerTime:0,consecutiveSilence:0}}async takeTurn(){if(!this.conversation.isActive)return null;if(this.conversation.turnHistory.length>=this.config.maxTurns)return this.conversation.isActive=!1,null;const e=`turn_${je().slice(0,8)}`,t=Date.now(),n=await this.mouth.offer(this.conversation.transcript,8),i=this.stateManager.getStateVector(),s=this.mouth.evaluateBursts(n,i),a=s.find(h=>h.chosen),o=a?a.burstId.includes("silence")?n.silenceOption:n.candidates.find(h=>h.burstId===a.burstId)||null:null,c=(o==null?void 0:o.text)==="[silence]"?null:(o==null?void 0:o.text)||null,l=this.generateEfferenceCopy(o,i),u={turnId:e,timestamp:t,transcript:this.conversation.transcript,offer:n,evaluations:s,chosenBurst:o,spokenText:c,efferenceCopy:l,actualFeedback:null,predictionError:null};return c?(this.conversation.transcript+=(this.conversation.transcript?" ":"")+c,this.conversation.consecutiveSilence=0):this.conversation.consecutiveSilence++,this.conversation.lastSpeakerTime=Date.now(),this.conversation.turnHistory.push(u),this.turnLog.push(u),this.turnLog.length>this.maxLogSize&&this.turnLog.shift(),u}processFeedback(e,t){const n=this.turnLog.find(i=>i.turnId===e);if(n){if(n.actualFeedback=t,n.efferenceCopy.length>0&&t.combinedVector.length>0){const i=Math.min(n.efferenceCopy.length,t.combinedVector.length);let s=0;for(let a=0;a<i;a++){const o=t.combinedVector[a]-n.efferenceCopy[a];s+=o*o}n.predictionError=Math.sqrt(s/i)}this.stateManager.perceive(t.combinedVector)}}generateEfferenceCopy(e,t){if(!e||e.text==="[silence]")return t.map(a=>a*.95);const n=e.features,i=Math.min(t.length,n.length),s=[...t];for(let a=0;a<i;a++)s[a]=t[a]*.9+n[a]*.1;return s}startConversation(e=""){this.conversation={transcript:e,turnHistory:[],isActive:!0,lastSpeakerTime:Date.now(),consecutiveSilence:0}}endConversation(){this.conversation.isActive=!1}pauseConversation(){this.conversation.isActive=!1}resumeConversation(){this.conversation.isActive=!0}getConversationStats(){const e=this.turnLog,t=e.filter(a=>a.spokenText!==null).length,n=e.filter(a=>a.spokenText===null).length,i=e.reduce((a,o)=>{var c;return a+(((c=o.spokenText)==null?void 0:c.split(/\s+/).length)||0)},0),s=e.filter(a=>a.predictionError!==null).map(a=>a.predictionError);return{totalTurns:e.length,spokenTurns:t,silentTurns:n,avgWordsPerTurn:e.length>0?i/e.length:0,avgPredictionError:s.length>0?s.reduce((a,o)=>a+o,0)/s.length:0,silenceRate:e.length>0?n/e.length:0}}getRecentTurns(e=10){return this.turnLog.slice(-e)}getTranscript(){return this.conversation.transcript}isActive(){return this.conversation.isActive}toJSON(){return JSON.stringify({config:this.config,conversation:this.conversation,turnLog:this.turnLog.slice(-100)})}static fromJSON(e,t,n){const i=JSON.parse(e),s=new Ir(t,n,i.config);return s.conversation=i.conversation,s.turnLog=i.turnLog||[],s}}function Yc(r,e,t){return new Ir(r,e,t)}function qc(r){return[{ruleId:"permit_read_own_documents",name:"Read Own Documents",description:"Allow reading passages from documents in the world",permission:"read_passage",condition:e=>e.targetPassageId?!!r.getPassage(e.targetPassageId):!1,effect:"allow",priority:10},{ruleId:"permit_structural_navigation",name:"Structural Navigation",description:"Allow moving to structurally adjacent passages",permission:"navigate_structural",condition:e=>e.actionType==="structural_neighbor",effect:"allow",priority:20},{ruleId:"permit_reference_navigation",name:"Reference Navigation",description:"Allow following explicit references and quotes",permission:"navigate_references",condition:e=>e.actionType==="reference_link",effect:"allow",priority:20},{ruleId:"permit_return_navigation",name:"Return Navigation",description:"Allow returning to previously visited passages",permission:"navigate_return",condition:e=>e.actionType==="return"&&e.visitedPassages.has(e.targetPassageId||""),effect:"allow",priority:20},{ruleId:"permit_explore_navigation",name:"Explore Navigation",description:"Allow exploring unvisited neighbors (with pressure check)",permission:"navigate_explore",condition:e=>e.actionType==="explore"&&e.readerPressure>.1,effect:"allow",priority:15},{ruleId:"deny_unknown_passage",name:"Deny Unknown Passage",description:"Deny access to passages not in TextWorld",permission:"read_passage",condition:e=>e.targetPassageId?!r.getPassage(e.targetPassageId):!1,effect:"deny",priority:100},{ruleId:"deny_excessive_actions",name:"Deny Excessive Actions",description:"Prevent runaway action loops",permission:"navigate_structural",condition:e=>e.actionCount>500,effect:"deny",priority:90},{ruleId:"deny_high_uncertainty_explore",name:"Deny High Uncertainty Explore",description:"Prevent exploration when uncertainty is too high",permission:"navigate_explore",condition:e=>e.actionType==="explore"&&e.readerUncertainty>.9,effect:"deny",priority:50}]}class Lr{constructor(e=[]){N(this,"rules",[]);N(this,"decisionLog",[]);N(this,"maxLogSize",5e3);this.rules=[...e].sort((t,n)=>n.priority-t.priority)}addRule(e){this.rules.push(e),this.rules.sort((t,n)=>n.priority-t.priority)}removeRule(e){this.rules=this.rules.filter(t=>t.ruleId!==e)}evaluate(e){const t=[],n=[];let i="deny",s="No matching allow rule";for(const o of this.rules)try{if(o.condition(e)){if(t.push(o.ruleId),o.effect==="allow")i="allow",s=`Allowed by rule: ${o.name}`;else if(o.effect==="deny"){i="deny",n.push(o.ruleId),s=`Denied by rule: ${o.name}`;break}}}catch{n.push(`${o.ruleId}:error`),i="deny",s=`Rule evaluation error: ${o.name}`;break}const a={allowed:i==="allow",permission:e.actionType,matchedRules:t,deniedRules:n,reason:s,metadata:{actionType:e.actionType,targetPassageId:e.targetPassageId,evaluatedAt:Date.now()}};return this.decisionLog.push(a),this.decisionLog.length>this.maxLogSize&&this.decisionLog.shift(),a}evaluateBatch(e){return e.map(t=>this.evaluate(t))}getDecisionLog(e=100){return this.decisionLog.slice(-e)}getDecisionsForAction(e){return this.decisionLog.filter(t=>t.metadata.actionType===e)}getDenialRate(){return this.decisionLog.length===0?0:this.decisionLog.filter(e=>!e.allowed).length/this.decisionLog.length}toJSON(){return JSON.stringify({rules:this.rules.map(e=>({...e,condition:e.condition.toString()})),decisionLog:this.decisionLog.slice(-1e3)})}static fromJSON(e){const t=JSON.parse(e),n=new Lr;return n.decisionLog=t.decisionLog||[],n}}function jc(r){return new Lr(qc(r))}class Dr{constructor(){N(this,"policies",new Map);N(this,"defaultPolicy");N(this,"decisionLog",[]);N(this,"maxLogSize",1e4);this.defaultPolicy=this.createDefaultPolicy()}createDefaultPolicy(){return{policyId:"default",name:"Default Policy",description:"Allow all read operations, deny write/delete",documentRules:[{ruleId:"default_read_all",documentPattern:"*",permissions:["read"],conditions:[]}],operationRules:[{ruleId:"default_read_ops",operation:"read",targetType:"document",permissions:["allow"],conditions:[]},{ruleId:"default_read_passage",operation:"read",targetType:"passage",permissions:["allow"],conditions:[]},{ruleId:"default_navigate",operation:"navigate",targetType:"passage",permissions:["allow"],conditions:[]},{ruleId:"default_write_deny",operation:"write",targetType:"document",permissions:["deny"],conditions:[]}],defaultAllow:!0}}addPolicy(e){this.policies.set(e.policyId,e)}removePolicy(e){return e==="default"?!1:this.policies.delete(e)}getPolicy(e){return this.policies.get(e)}evaluate(e){const t=[this.defaultPolicy,...Array.from(this.policies.values())].sort((n,i)=>i.documentRules.length-n.documentRules.length);for(const n of t){for(const i of n.documentRules)if(this.matchPattern(e.targetId,i.documentPattern)&&this.checkConditions(e,i.conditions)&&i.permissions.includes("read")&&e.operation==="read")return this.createDecision(e,"allow",n.policyId,[i.ruleId],"Document rule allows read");for(const i of n.operationRules)if(i.operation===e.operation&&i.targetType===e.targetType&&this.checkConditions(e,i.conditions))for(const s of i.permissions){if(s==="allow")return this.createDecision(e,"allow",n.policyId,[i.ruleId],"Operation rule allows");if(s==="deny")return this.createDecision(e,"deny",n.policyId,[i.ruleId],"Operation rule denies");if(s==="require_approval")return this.createDecision(e,"require_approval",n.policyId,[i.ruleId],"Requires approval")}}return this.createDecision(e,this.defaultPolicy.defaultAllow?"allow":"deny","default",[],"Default policy")}matchPattern(e,t){if(t==="*"||t===e)return!0;const n=t.replace(/\*/g,".*").replace(/\?/g,".");return new RegExp(`^${n}$`).test(e)}checkConditions(e,t){for(const n of t){const i=e.context[n.attribute];if(i===void 0)return!1;let s=!1;switch(n.operator){case"equals":s=i===n.value;break;case"not_equals":s=i!==n.value;break;case"contains":s=String(i).includes(String(n.value));break;case"matches":s=new RegExp(String(n.value)).test(String(i));break;case"gt":s=Number(i)>Number(n.value);break;case"lt":s=Number(i)<Number(n.value);break}if(!s)return!1}return!0}createDecision(e,t,n,i,s){const a=t==="allow",o={requestId:e.requestId,allowed:a,decision:t,matchedPolicy:n,matchedRules:i,reason:s,expiresAt:null};return this.decisionLog.push(o),this.decisionLog.length>this.maxLogSize&&this.decisionLog.shift(),o}evaluateBatch(e){return e.map(t=>this.evaluate(t))}getDecisionLog(e=100){return this.decisionLog.slice(-e)}getDenialRate(){return this.decisionLog.length===0?0:this.decisionLog.filter(e=>!e.allowed).length/this.decisionLog.length}toJSON(){return JSON.stringify({policies:Array.from(this.policies.entries()),defaultPolicy:this.defaultPolicy,decisionLog:this.decisionLog.slice(-1e3)})}static fromJSON(e){const t=JSON.parse(e),n=new Dr;return n.policies=new Map(t.policies||[]),n.defaultPolicy=t.defaultPolicy||n.defaultPolicy,n.decisionLog=t.decisionLog||[],n}}function Kc(){return new Dr}class Zc{constructor(e,t,n="0.1.0"){N(this,"currentSession",null);N(this,"sessions",new Map);N(this,"configHash");N(this,"seed");N(this,"version");this.configHash=this.hashConfig(e),this.seed=t,this.version=n}hashConfig(e){const t=JSON.stringify(e);let n=0;for(let i=0;i<t.length;i++)n=(n<<5)-n+t.charCodeAt(i)|0;return n.toString(16)}startSession(e,t={}){const n=`session_${je().slice(0,8)}`;return this.currentSession={sessionId:n,readerId:e,startTime:Date.now(),endTime:null,events:[],config:t,summary:{totalEvents:0,perceptionCount:0,actionCount:0,discriminationTrials:0,speechTurns:0,errors:0,avgUncertainty:0,finalStateVector:[]}},this.sessions.set(n,this.currentSession),this.recordEvent({type:"session_start",publicData:{sessionId:n,readerId:e},privateData:{config:t}}),n}endSession(){if(!this.currentSession)return null;this.recordEvent({type:"session_end",publicData:{sessionId:this.currentSession.sessionId},privateData:{}}),this.currentSession.endTime=Date.now(),this.updateSummary();const e=this.currentSession;return this.currentSession=null,e}getCurrentSession(){return this.currentSession}getSession(e){return this.sessions.get(e)}getAllSessions(){return Array.from(this.sessions.values())}recordEvent(e){if(!this.currentSession)return;const t={eventId:`evt_${je().slice(0,8)}`,timestamp:Date.now(),sessionId:this.currentSession.sessionId,readerId:this.currentSession.readerId,metadata:{seed:this.seed,version:this.version,configHash:this.configHash,piiFiltered:!0},...e};this.currentSession.events.push(t)}recordPerception(e,t,n,i={}){this.recordEvent({type:"perception",publicData:{passageId:e,vectorDim:t.length,uncertainty:n},privateData:{fullVector:t,...i}}),this.currentSession&&this.currentSession.summary.perceptionCount++}recordActionChoice(e,t,n,i,s,a={}){this.recordEvent({type:"action_choice",publicData:{choiceId:e,options:t,selectedIndex:n,entropy:s},privateData:{scores:i,...a}}),this.currentSession&&this.currentSession.summary.actionCount++}recordActionExecution(e,t,n,i={}){this.recordEvent({type:"action_execution",publicData:{requestId:e,status:t,resolvedPassageId:n},privateData:i})}recordOutcome(e,t,n,i={}){this.recordEvent({type:"outcome",publicData:{choiceId:e,technicalSuccess:t,readerSatisfaction:n},privateData:i})}recordLearningUpdate(e,t,n,i={}){this.recordEvent({type:"learning_update",publicData:{patternId:e,patternStrength:t,predictionError:n},privateData:i})}recordDiscriminationTrial(e,t,n,i,s,a={}){this.recordEvent({type:"discrimination_trial",publicData:{trialId:e,type:t,isCorrect:n,confidence:i,entropy:s},privateData:a}),this.currentSession&&this.currentSession.summary.discriminationTrials++}recordSpeechOffer(e,t,n={}){this.recordEvent({type:"speech_offer",publicData:{offerId:e,numCandidates:t},privateData:n})}recordSpeechEvaluation(e,t,n,i,s={}){this.recordEvent({type:"speech_evaluation",publicData:{offerId:e,chosenBurstId:t,isSilence:n,alignment:i},privateData:s})}recordSpeechUtterance(e,t,n,i,s={}){this.recordEvent({type:"speech_utterance",publicData:{turnId:e,textLength:t.length,isSilence:n,predictionError:i},privateData:{fullText:t,...s}}),this.currentSession&&this.currentSession.summary.speechTurns++}recordError(e,t={}){this.recordEvent({type:"error",publicData:{message:e.message,stack:e.stack},privateData:{context:t}}),this.currentSession&&this.currentSession.summary.errors++}recordCustom(e,t,n={}){this.recordEvent({type:"custom",publicData:{...t,customType:e},privateData:n})}updateSummary(){if(!this.currentSession)return;const e=this.currentSession.summary;e.totalEvents=this.currentSession.events.length;const t=this.currentSession.events.filter(n=>n.type==="perception");t.length>0&&(e.avgUncertainty=t.reduce((n,i)=>n+i.publicData.uncertainty,0)/t.length)}exportSession(e,t=!1){const n=this.sessions.get(e);if(!n)return null;const i={...n,events:n.events.map(s=>({...s,privateData:t?s.privateData:{}}))};return JSON.stringify(i,null,2)}exportAllSessions(e=!1){const t={version:this.version,seed:this.seed,configHash:this.configHash,sessions:Array.from(this.sessions.values()).map(n=>({...n,events:n.events.map(i=>({...i,privateData:e?i.privateData:{}}))}))};return JSON.stringify(t,null,2)}getReplayEvents(e,t){const n=this.sessions.get(e);return n?t?n.events.filter(i=>t.includes(i.type)):n.events:[]}verifyReplay(e,t){const n=this.sessions.get(e);return n?n.events.length===t:!1}}function Jc(r,e){return new Zc(r,e)}class Qc{constructor(e){N(this,"traceRecorder");this.traceRecorder=e}computePerceptionStability(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("perception_stability");const n=t.events.filter(c=>c.type==="perception");if(n.length<2)return this.emptyMetric("perception_stability",n.length);const i=new Map;for(const c of n){const l=c.publicData.passageId,u=c.privateData.fullVector;l&&u&&(i.has(l)||i.set(l,[]),i.get(l).push(u))}let s=0,a=0;for(const[c,l]of i)if(l.length>=2)for(let u=0;u<l.length-1;u++)for(let h=u+1;h<l.length;h++)s+=this.cosineSimilarity(l[u],l[h]),a++;const o=a>0?s/a:0;return{metricId:`metric_${Date.now()}`,name:"perception_stability",value:o,sampleSize:a,timestamp:Date.now(),metadata:{repeatedPassages:i.size}}}computePerceptionSensitivity(e,t){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyMetric("perception_sensitivity");const i=new Map;for(const c of n.events.filter(l=>l.type==="perception")){const l=c.publicData.passageId,u=c.privateData.fullVector;l&&u&&i.set(l,u)}let s=0,a=0;for(const{base:c,perturbed:l}of t){const u=i.get(c),h=i.get(l);u&&h&&(a++,this.cosineSimilarity(u,h)<.9&&s++)}const o=a>0?s/a:0;return{metricId:`metric_${Date.now()}`,name:"perception_sensitivity",value:o,sampleSize:a,timestamp:Date.now(),metadata:{detectedChanges:s,totalPairs:a}}}computeDiscriminationAccuracy(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("discrimination_accuracy");const n=t.events.filter(a=>a.type==="discrimination_trial");if(n.length===0)return this.emptyMetric("discrimination_accuracy");const i=n.filter(a=>a.publicData.isCorrect===!0).length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"discrimination_accuracy",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{correct:i,total:n.length}}}computeDiscriminationAUC(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("discrimination_auc");const n=t.events.filter(c=>c.type==="discrimination_trial");if(n.length===0)return this.emptyMetric("discrimination_auc");const i=n.filter(c=>c.publicData.isCorrect===!0).map(c=>c.publicData.confidence),s=n.filter(c=>c.publicData.isCorrect===!1).map(c=>c.publicData.confidence);if(i.length===0||s.length===0)return this.emptyMetric("discrimination_auc",n.length);let a=0;for(const c of i)for(const l of s)c>l?a++:c===l&&(a+=.5);const o=a/(i.length*s.length);return{metricId:`metric_${Date.now()}`,name:"discrimination_auc",value:o,sampleSize:n.length,timestamp:Date.now(),metadata:{correctCount:i.length,incorrectCount:s.length}}}computeNavigationSuccessRate(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("navigation_success_rate");const n=t.events.filter(a=>a.type==="action_execution");if(n.length===0)return this.emptyMetric("navigation_success_rate");const i=n.filter(a=>a.publicData.status==="resolved").length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"navigation_success_rate",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{resolved:i,total:n.length}}}computeReturnUtility(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("return_utility");const n=t.events.filter(a=>a.type==="action_choice"&&a.privateData.actionType==="return");if(n.length===0)return this.emptyMetric("return_utility");let i=0;for(const a of n){const o=a.publicData.choiceId,c=t.events.find(l=>l.type==="outcome"&&l.publicData.choiceId===o);c&&c.publicData.technicalSuccess&&Number(c.publicData.readerSatisfaction)>0&&i++}const s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"return_utility",value:s,sampleSize:n.length,timestamp:Date.now(),metadata:{usefulReturns:i,totalReturns:n.length}}}computePredictionErrorReduction(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("prediction_error_reduction");const n=t.events.filter(u=>u.type==="learning_update");if(n.length<10)return this.emptyMetric("prediction_error_reduction",n.length);const i=n.map(u=>u.publicData.predictionError),s=i.slice(0,Math.floor(i.length/2)),a=i.slice(Math.floor(i.length/2)),o=s.reduce((u,h)=>u+h,0)/s.length,c=a.reduce((u,h)=>u+h,0)/a.length,l=o>0?(o-c)/o:0;return{metricId:`metric_${Date.now()}`,name:"prediction_error_reduction",value:l,sampleSize:i.length,timestamp:Date.now(),metadata:{firstHalfAvg:o,secondHalfAvg:c}}}computeSpeechQuality(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("speech_quality");const n=t.events.filter(o=>o.type==="speech_utterance"&&!o.publicData.isSilence);if(n.length===0)return this.emptyMetric("speech_quality");const i=n.map(o=>o.publicData.predictionError).filter(o=>o!==null),s=i.length>0?i.reduce((o,c)=>o+c,0)/i.length:0,a=Math.max(0,1-s);return{metricId:`metric_${Date.now()}`,name:"speech_quality",value:a,sampleSize:n.length,timestamp:Date.now(),metadata:{avgPredictionError:s,utteranceCount:n.length}}}computeSilenceRate(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyMetric("silence_rate");const n=t.events.filter(a=>a.type==="speech_utterance");if(n.length===0)return this.emptyMetric("silence_rate");const i=n.filter(a=>a.publicData.isSilence).length,s=i/n.length;return{metricId:`metric_${Date.now()}`,name:"silence_rate",value:s,confidenceInterval:this.binomialCI(i,n.length),sampleSize:n.length,timestamp:Date.now(),metadata:{silenceCount:i,totalUtterances:n.length}}}computeLabelLeakage(e,t){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyMetric("label_leakage");const i=n.events.filter(s=>s.type==="discrimination_trial");return i.length<20?this.emptyMetric("label_leakage",i.length):{metricId:`metric_${Date.now()}`,name:"label_leakage",value:0,sampleSize:i.length,timestamp:Date.now(),metadata:{note:"Requires controlled permutation test"}}}cosineSimilarity(e,t){if(e.length!==t.length)return 0;let n=0,i=0,s=0;for(let a=0;a<e.length;a++)n+=e[a]*t[a],i+=e[a]*e[a],s+=t[a]*t[a];return i===0||s===0?0:n/(Math.sqrt(i)*Math.sqrt(s))}binomialCI(e,t){if(t===0)return[0,0];const n=e/t,i=1.96,s=Math.sqrt(n*(1-n)/t);return[Math.max(0,n-i*s),Math.min(1,n+i*s)]}emptyMetric(e,t=0){return{metricId:`metric_${Date.now()}`,name:e,value:0,sampleSize:t,timestamp:Date.now(),metadata:{note:"Insufficient data"}}}computeAllMetrics(e){return[this.computePerceptionStability(e),this.computeDiscriminationAccuracy(e),this.computeDiscriminationAUC(e),this.computeNavigationSuccessRate(e),this.computeReturnUtility(e),this.computePredictionErrorReduction(e),this.computeSpeechQuality(e),this.computeSilenceRate(e)]}computeExperimentMetrics(e,t){const n=[];for(const s of t){const a=this.computeAllMetrics(s);n.push(...a)}const i=this.aggregateMetrics(n);return{experimentId:e,sessionIds:t,metrics:i,computedAt:Date.now(),config:{}}}aggregateMetrics(e){const t=new Map;for(const i of e)t.has(i.name)||t.set(i.name,[]),t.get(i.name).push(i);const n=[];for(const[i,s]of t){const a=s.map(l=>l.value),o=a.reduce((l,u)=>l+u,0)/a.length,c=s.reduce((l,u)=>l+u.sampleSize,0);n.push({metricId:`metric_agg_${Date.now()}`,name:i,value:o,sampleSize:c,timestamp:Date.now(),metadata:{sessions:s.length,min:Math.min(...a),max:Math.max(...a),std:Math.sqrt(a.reduce((l,u)=>l+(u-o)**2,0)/a.length)}})}return n}}function el(r){return new Qc(r)}class tl{constructor(e,t){N(this,"traceRecorder");N(this,"collector");this.traceRecorder=e,this.collector=t}async runLabelPermutationTest(e,t={numPermutations:1e3,alpha:.05,testStatistic:"accuracy"}){const n=this.traceRecorder.getSession(e);if(!n)return this.emptyResult("label_permutation_test",e,"Session not found");const i=n.events.filter(h=>h.type==="discrimination_trial");if(i.length<10)return this.emptyResult("label_permutation_test",e,"Insufficient trials");const s=i.map(h=>h.privateData.correctIndex),a=i.map(h=>h.publicData.readerChoice),o=this.computeStatistic(s,a,t.testStatistic);let c=0;for(let h=0;h<t.numPermutations;h++){const f=this.shuffle([...s]);this.computeStatistic(f,a,t.testStatistic)>=o&&c++}const l=(c+1)/(t.numPermutations+1),u=l<t.alpha;return{testId:`leak_${je().slice(0,8)}`,name:"label_permutation_test",sessionId:e,nullHypothesis:"Reader performance is independent of observer labels",alternativeHypothesis:"Reader performance depends on observer labels",statistic:o,pValue:l,significant:u,alpha:t.alpha,sampleSize:i.length,metadata:{originalStatistic:o,extremeCount:c,permutations:t.numPermutations,testStatistic:t.testStatistic},timestamp:Date.now()}}computeStatistic(e,t,n){switch(n){case"accuracy":return e.filter((i,s)=>i===t[s]).length/e.length;case"auc":return this.simpleAUC(e,t);case"correlation":return this.pearsonCorrelation(e.map(i=>i===0?0:1),t.map(i=>i===0?0:1));default:return 0}}simpleAUC(e,t){const n=e.map((a,o)=>({label:a,pred:t[o]})).filter(a=>a.label===1).map(a=>a.pred),i=e.map((a,o)=>({label:a,pred:t[o]})).filter(a=>a.label===0).map(a=>a.pred);if(n.length===0||i.length===0)return .5;let s=0;for(const a of n)for(const o of i)a>o?s++:a===o&&(s+=.5);return s/(n.length*i.length)}pearsonCorrelation(e,t){const n=Math.min(e.length,t.length);if(n<2)return 0;const i=e.reduce((l,u)=>l+u,0)/n,s=t.reduce((l,u)=>l+u,0)/n;let a=0,o=0,c=0;for(let l=0;l<n;l++){const u=e[l]-i,h=t[l]-s;a+=u*h,o+=u*u,c+=h*h}return o===0||c===0?0:a/Math.sqrt(o*c)}async runFieldScrambleTest(e,t={fieldsToScramble:["hm","label","category"],numTrials:100,alpha:.05}){return this.traceRecorder.getSession(e)?{testId:`leak_${je().slice(0,8)}`,name:"field_scramble_test",sessionId:e,nullHypothesis:"Reader performance is unaffected by scrambling observer fields",alternativeHypothesis:"Reader performance degrades when observer fields are scrambled",statistic:0,pValue:1,significant:!1,alpha:t.alpha,sampleSize:0,metadata:{note:"Requires experimental re-run with scrambled data",fieldsToScramble:t.fieldsToScramble,numTrials:t.numTrials},timestamp:Date.now()}:this.emptyResult("field_scramble_test",e,"Session not found")}async verifyAnonymization(e){const t=this.traceRecorder.getSession(e);if(!t)return this.emptyResult("anonymization_verification",e,"Session not found");const n=t.events.filter(h=>h.type==="perception");if(n.length<20)return this.emptyResult("anonymization_verification",e,"Insufficient perceptions");const i=[],s=[];for(const h of n){const f=h.privateData.fullVector,m=h.privateData.groundTruthLabel;f&&m&&(i.push(f),s.push(m))}if(i.length<20)return this.emptyResult("anonymization_verification",e,"Insufficient labeled data");const a=this.computeMutualInformation(i,s),o=Math.max(...a),c=a.reduce((h,f)=>h+f,0)/a.length,l=.01,u=o>l;return{testId:`leak_${je().slice(0,8)}`,name:"anonymization_verification",sessionId:e,nullHypothesis:"Anonymous vectors contain no information about ground truth labels",alternativeHypothesis:"Anonymous vectors leak ground truth label information",statistic:o,pValue:u?.01:.5,significant:u,alpha:.05,sampleSize:i.length,metadata:{maxMutualInfo:o,avgMutualInfo:c,dimensionCount:i[0].length,uniqueLabels:new Set(s).size,threshold:l},timestamp:Date.now()}}computeMutualInformation(e,t){const n=e[0].length,i=[...new Set(t)],s=new Map(i.map((o,c)=>[o,c])),a=[];for(let o=0;o<n;o++){const c=e.map(E=>E[o]),l=Math.min(...c),u=Math.max(...c),h=10,f=(u-l)/h||1,m=new Array(h).fill(0).map(()=>new Array(i.length).fill(0)),_=new Array(h).fill(0),v=new Array(i.length).fill(0);for(let E=0;E<e.length;E++){const y=Math.min(h-1,Math.floor((c[E]-l)/f)),T=s.get(t[E]);m[y][T]++,_[y]++,v[T]++}const p=e.length;let d=0;for(let E=0;E<h;E++)for(let y=0;y<i.length;y++){const T=m[E][y]/p;if(T>0){const R=_[E]/p,A=v[y]/p;d+=T*Math.log2(T/(R*A))}}a.push(d)}return a}async runChannelAblationTest(e,t){return this.traceRecorder.getSession(e)?t.map(i=>({testId:`leak_${je().slice(0,8)}`,name:"channel_ablation_test",sessionId:e,nullHypothesis:`Removing channel ${i} does not affect discrimination performance`,alternativeHypothesis:`Channel ${i} carries label information`,statistic:0,pValue:1,significant:!1,alpha:.05,sampleSize:0,metadata:{channelName:i,note:"Requires experimental re-run"},timestamp:Date.now()})):[this.emptyResult("channel_ablation",e,"Session not found")]}shuffle(e){for(let t=e.length-1;t>0;t--){const n=Math.floor(Math.random()*(t+1));[e[t],e[n]]=[e[n],e[t]]}return e}emptyResult(e,t,n){return{testId:`leak_${je().slice(0,8)}`,name:e,sessionId:t,nullHypothesis:"",alternativeHypothesis:"",statistic:0,pValue:1,significant:!1,alpha:.05,sampleSize:0,metadata:{note:n},timestamp:Date.now()}}async runFullLeakageSuite(e){const t=[];return t.push(await this.runLabelPermutationTest(e)),t.push(await this.verifyAnonymization(e)),t.push(await this.runFieldScrambleTest(e)),t}}function nl(r,e){return new tl(r,e)}class il{constructor(e,t,n){N(this,"traceRecorder");N(this,"metricsComputer");N(this,"leakageDetector");this.traceRecorder=e,this.metricsComputer=t,this.leakageDetector=n}async generateSessionReport(e){const t=this.traceRecorder.getSession(e);if(!t)throw new Error(`Session not found: ${e}`);const n=(t.endTime||Date.now())-t.startTime,i=this.metricsComputer.computeAllMetrics(e),s=await this.leakageDetector.runFullLeakageSuite(e),a=t.events.slice(0,50).map(o=>`[${new Date(o.timestamp).toISOString()}] ${o.type}: ${JSON.stringify(o.publicData).slice(0,100)}`);return{reportId:`rpt_${Date.now()}`,sessionId:e,readerId:t.readerId,generatedAt:Date.now(),duration:n,summary:{totalEvents:t.events.length,perceptions:t.summary.perceptionCount,actions:t.summary.actionCount,discriminationTrials:t.summary.discriminationTrials,speechTurns:t.summary.speechTurns,errors:t.summary.errors},metrics:i,leakageTests:s,timeline:a}}async generateExperimentReport(e,t,n){const i=this.metricsComputer.computeExperimentMetrics(e,t),s=[];for(const l of t){const u=await this.leakageDetector.runFullLeakageSuite(l);s.push(...u)}const a=this.buildExperimentSections(i,s),o=this.drawConclusions(i,s),c=this.generateRecommendations(i,s);return{reportId:`rpt_${Date.now()}`,experimentId:e,title:n,generatedAt:Date.now(),sessions:t,sections:a,metrics:i.metrics,leakageTests:s,conclusions:o,recommendations:c}}buildExperimentSections(e,t){const n=[];n.push({title:"Experiment Overview",level:1,content:`Experiment ${e.experimentId} across ${e.sessionIds.length} sessions. 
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
`}}function sl(r,e,t){return new il(r,e,t)}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ur="165",Bn={ROTATE:0,DOLLY:1,PAN:2},kn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},rl=0,Jr=1,al=2,Po=1,Io=2,Qt=3,_n=0,Et=1,en=2,mn=0,ri=1,ps=2,Qr=3,ea=4,ol=5,In=100,cl=101,ll=102,ul=103,hl=104,dl=200,fl=201,pl=202,ml=203,xr=204,yr=205,gl=206,_l=207,vl=208,xl=209,yl=210,Sl=211,Ml=212,El=213,bl=214,Tl=0,wl=1,Al=2,ms=3,Cl=4,Rl=5,Pl=6,Il=7,Lo=0,Ll=1,Dl=2,gn=0,Ul=1,Nl=2,Ol=3,Fl=4,zl=5,Bl=6,kl=7,Do=300,ci=301,li=302,Sr=303,Mr=304,Ts=306,Er=1e3,Un=1001,br=1002,Ot=1003,Vl=1004,Fi=1005,kt=1006,Os=1007,Nn=1008,vn=1009,Hl=1010,Gl=1011,gs=1012,Uo=1013,ui=1014,pn=1015,ws=1016,No=1017,Oo=1018,hi=1020,Wl=35902,Xl=1021,$l=1022,Xt=1023,Yl=1024,ql=1025,ai=1026,di=1027,jl=1028,Fo=1029,Kl=1030,zo=1031,Bo=1033,Fs=33776,zs=33777,Bs=33778,ks=33779,ta=35840,na=35841,ia=35842,sa=35843,ra=36196,aa=37492,oa=37496,ca=37808,la=37809,ua=37810,ha=37811,da=37812,fa=37813,pa=37814,ma=37815,ga=37816,_a=37817,va=37818,xa=37819,ya=37820,Sa=37821,Vs=36492,Ma=36494,Ea=36495,Zl=36283,ba=36284,Ta=36285,wa=36286,Jl=3200,Ql=3201,ko=0,eu=1,fn="",Ht="srgb",yn="srgb-linear",Nr="display-p3",As="display-p3-linear",_s="linear",Ze="srgb",vs="rec709",xs="p3",Vn=7680,Aa=519,tu=512,nu=513,iu=514,Vo=515,su=516,ru=517,au=518,ou=519,Ca=35044,Ra="300 es",tn=2e3,ys=2001;class zn{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const i=this._listeners[e];if(i!==void 0){const s=i.indexOf(t);s!==-1&&i.splice(s,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const n=this._listeners[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let s=0,a=i.length;s<a;s++)i[s].call(this,e);e.target=null}}}const gt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],cs=Math.PI/180,Tr=180/Math.PI;function Pi(){const r=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(gt[r&255]+gt[r>>8&255]+gt[r>>16&255]+gt[r>>24&255]+"-"+gt[e&255]+gt[e>>8&255]+"-"+gt[e>>16&15|64]+gt[e>>24&255]+"-"+gt[t&63|128]+gt[t>>8&255]+"-"+gt[t>>16&255]+gt[t>>24&255]+gt[n&255]+gt[n>>8&255]+gt[n>>16&255]+gt[n>>24&255]).toLowerCase()}function yt(r,e,t){return Math.max(e,Math.min(t,r))}function cu(r,e){return(r%e+e)%e}function Hs(r,e,t){return(1-t)*r+t*e}function gi(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function bt(r,e){switch(e.constructor){case Float32Array:return r;case Uint32Array:return Math.round(r*4294967295);case Uint16Array:return Math.round(r*65535);case Uint8Array:return Math.round(r*255);case Int32Array:return Math.round(r*2147483647);case Int16Array:return Math.round(r*32767);case Int8Array:return Math.round(r*127);default:throw new Error("Invalid component type.")}}const lu={DEG2RAD:cs};class Me{constructor(e=0,t=0){Me.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(yt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*i+e.x,this.y=s*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ue{constructor(e,t,n,i,s,a,o,c,l){Ue.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,c,l)}set(e,t,n,i,s,a,o,c,l){const u=this.elements;return u[0]=e,u[1]=i,u[2]=o,u[3]=t,u[4]=s,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],h=n[7],f=n[2],m=n[5],_=n[8],v=i[0],p=i[3],d=i[6],E=i[1],y=i[4],T=i[7],R=i[2],A=i[5],w=i[8];return s[0]=a*v+o*E+c*R,s[3]=a*p+o*y+c*A,s[6]=a*d+o*T+c*w,s[1]=l*v+u*E+h*R,s[4]=l*p+u*y+h*A,s[7]=l*d+u*T+h*w,s[2]=f*v+m*E+_*R,s[5]=f*p+m*y+_*A,s[8]=f*d+m*T+_*w,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8];return t*a*u-t*o*l-n*s*u+n*o*c+i*s*l-i*a*c}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=u*a-o*l,f=o*c-u*s,m=l*s-a*c,_=t*h+n*f+i*m;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/_;return e[0]=h*v,e[1]=(i*l-u*n)*v,e[2]=(o*n-i*a)*v,e[3]=f*v,e[4]=(u*t-i*c)*v,e[5]=(i*s-o*t)*v,e[6]=m*v,e[7]=(n*c-l*t)*v,e[8]=(a*t-n*s)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,s,a,o){const c=Math.cos(s),l=Math.sin(s);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-i*l,i*c,-i*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Gs.makeScale(e,t)),this}rotate(e){return this.premultiply(Gs.makeRotation(-e)),this}translate(e,t){return this.premultiply(Gs.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Gs=new Ue;function Ho(r){for(let e=r.length-1;e>=0;--e)if(r[e]>=65535)return!0;return!1}function Ss(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function uu(){const r=Ss("canvas");return r.style.display="block",r}const Pa={};function Go(r){r in Pa||(Pa[r]=!0,console.warn(r))}function hu(r,e,t){return new Promise(function(n,i){function s(){switch(r.clientWaitSync(e,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:i();break;case r.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:n()}}setTimeout(s,t)})}const Ia=new Ue().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),La=new Ue().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),zi={[yn]:{transfer:_s,primaries:vs,toReference:r=>r,fromReference:r=>r},[Ht]:{transfer:Ze,primaries:vs,toReference:r=>r.convertSRGBToLinear(),fromReference:r=>r.convertLinearToSRGB()},[As]:{transfer:_s,primaries:xs,toReference:r=>r.applyMatrix3(La),fromReference:r=>r.applyMatrix3(Ia)},[Nr]:{transfer:Ze,primaries:xs,toReference:r=>r.convertSRGBToLinear().applyMatrix3(La),fromReference:r=>r.applyMatrix3(Ia).convertLinearToSRGB()}},du=new Set([yn,As]),Ye={enabled:!0,_workingColorSpace:yn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(r){if(!du.has(r))throw new Error(`Unsupported working color space, "${r}".`);this._workingColorSpace=r},convert:function(r,e,t){if(this.enabled===!1||e===t||!e||!t)return r;const n=zi[e].toReference,i=zi[t].fromReference;return i(n(r))},fromWorkingColorSpace:function(r,e){return this.convert(r,this._workingColorSpace,e)},toWorkingColorSpace:function(r,e){return this.convert(r,e,this._workingColorSpace)},getPrimaries:function(r){return zi[r].primaries},getTransfer:function(r){return r===fn?_s:zi[r].transfer}};function oi(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function Ws(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}let Hn;class fu{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Hn===void 0&&(Hn=Ss("canvas")),Hn.width=e.width,Hn.height=e.height;const n=Hn.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Hn}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Ss("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),s=i.data;for(let a=0;a<s.length;a++)s[a]=oi(s[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(oi(t[n]/255)*255):t[n]=oi(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let pu=0;class Wo{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:pu++}),this.uuid=Pi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?s.push(Xs(i[a].image)):s.push(Xs(i[a]))}else s=Xs(i);n.url=s}return t||(e.images[this.uuid]=n),n}}function Xs(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?fu.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let mu=0;class wt extends zn{constructor(e=wt.DEFAULT_IMAGE,t=wt.DEFAULT_MAPPING,n=Un,i=Un,s=kt,a=Nn,o=Xt,c=vn,l=wt.DEFAULT_ANISOTROPY,u=fn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=Pi(),this.name="",this.source=new Wo(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Me(0,0),this.repeat=new Me(1,1),this.center=new Me(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ue,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Do)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Er:e.x=e.x-Math.floor(e.x);break;case Un:e.x=e.x<0?0:1;break;case br:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Er:e.y=e.y-Math.floor(e.y);break;case Un:e.y=e.y<0?0:1;break;case br:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}wt.DEFAULT_IMAGE=null;wt.DEFAULT_MAPPING=Do;wt.DEFAULT_ANISOTROPY=1;class Je{constructor(e=0,t=0,n=0,i=1){Je.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,s;const c=e.elements,l=c[0],u=c[4],h=c[8],f=c[1],m=c[5],_=c[9],v=c[2],p=c[6],d=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-v)<.01&&Math.abs(_-p)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+v)<.1&&Math.abs(_+p)<.1&&Math.abs(l+m+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const y=(l+1)/2,T=(m+1)/2,R=(d+1)/2,A=(u+f)/4,w=(h+v)/4,I=(_+p)/4;return y>T&&y>R?y<.01?(n=0,i=.707106781,s=.707106781):(n=Math.sqrt(y),i=A/n,s=w/n):T>R?T<.01?(n=.707106781,i=0,s=.707106781):(i=Math.sqrt(T),n=A/i,s=I/i):R<.01?(n=.707106781,i=.707106781,s=0):(s=Math.sqrt(R),n=w/s,i=I/s),this.set(n,i,s,t),this}let E=Math.sqrt((p-_)*(p-_)+(h-v)*(h-v)+(f-u)*(f-u));return Math.abs(E)<.001&&(E=1),this.x=(p-_)/E,this.y=(h-v)/E,this.z=(f-u)/E,this.w=Math.acos((l+m+d-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class gu extends zn{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Je(0,0,e,t),this.scissorTest=!1,this.viewport=new Je(0,0,e,t);const i={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:kt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const s=new wt(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);s.flipY=!1,s.generateMipmaps=n.generateMipmaps,s.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,s=this.textures.length;i<s;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let n=0,i=e.textures.length;n<i;n++)this.textures[n]=e.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Wo(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class On extends gu{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class Xo extends wt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Ot,this.minFilter=Ot,this.wrapR=Un,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class _u extends wt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=Ot,this.minFilter=Ot,this.wrapR=Un,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Fn{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,s,a,o){let c=n[i+0],l=n[i+1],u=n[i+2],h=n[i+3];const f=s[a+0],m=s[a+1],_=s[a+2],v=s[a+3];if(o===0){e[t+0]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h;return}if(o===1){e[t+0]=f,e[t+1]=m,e[t+2]=_,e[t+3]=v;return}if(h!==v||c!==f||l!==m||u!==_){let p=1-o;const d=c*f+l*m+u*_+h*v,E=d>=0?1:-1,y=1-d*d;if(y>Number.EPSILON){const R=Math.sqrt(y),A=Math.atan2(R,d*E);p=Math.sin(p*A)/R,o=Math.sin(o*A)/R}const T=o*E;if(c=c*p+f*T,l=l*p+m*T,u=u*p+_*T,h=h*p+v*T,p===1-o){const R=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=R,l*=R,u*=R,h*=R}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,i,s,a){const o=n[i],c=n[i+1],l=n[i+2],u=n[i+3],h=s[a],f=s[a+1],m=s[a+2],_=s[a+3];return e[t]=o*_+u*h+c*m-l*f,e[t+1]=c*_+u*f+l*h-o*m,e[t+2]=l*_+u*m+o*f-c*h,e[t+3]=u*_-o*h-c*f-l*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,s=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(i/2),h=o(s/2),f=c(n/2),m=c(i/2),_=c(s/2);switch(a){case"XYZ":this._x=f*u*h+l*m*_,this._y=l*m*h-f*u*_,this._z=l*u*_+f*m*h,this._w=l*u*h-f*m*_;break;case"YXZ":this._x=f*u*h+l*m*_,this._y=l*m*h-f*u*_,this._z=l*u*_-f*m*h,this._w=l*u*h+f*m*_;break;case"ZXY":this._x=f*u*h-l*m*_,this._y=l*m*h+f*u*_,this._z=l*u*_+f*m*h,this._w=l*u*h-f*m*_;break;case"ZYX":this._x=f*u*h-l*m*_,this._y=l*m*h+f*u*_,this._z=l*u*_-f*m*h,this._w=l*u*h+f*m*_;break;case"YZX":this._x=f*u*h+l*m*_,this._y=l*m*h+f*u*_,this._z=l*u*_-f*m*h,this._w=l*u*h-f*m*_;break;case"XZY":this._x=f*u*h-l*m*_,this._y=l*m*h-f*u*_,this._z=l*u*_+f*m*h,this._w=l*u*h+f*m*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],s=t[8],a=t[1],o=t[5],c=t[9],l=t[2],u=t[6],h=t[10],f=n+o+h;if(f>0){const m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(u-c)*m,this._y=(s-l)*m,this._z=(a-i)*m}else if(n>o&&n>h){const m=2*Math.sqrt(1+n-o-h);this._w=(u-c)/m,this._x=.25*m,this._y=(i+a)/m,this._z=(s+l)/m}else if(o>h){const m=2*Math.sqrt(1+o-n-h);this._w=(s-l)/m,this._x=(i+a)/m,this._y=.25*m,this._z=(c+u)/m}else{const m=2*Math.sqrt(1+h-n-o);this._w=(a-i)/m,this._x=(s+l)/m,this._y=(c+u)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(yt(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,s=e._z,a=e._w,o=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+a*o+i*l-s*c,this._y=i*u+a*c+s*o-n*l,this._z=s*u+a*l+n*c-i*o,this._w=a*u-n*o-i*c-s*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,s=this._z,a=this._w;let o=a*e._w+n*e._x+i*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=i,this._z=s,this;const c=1-o*o;if(c<=Number.EPSILON){const m=1-t;return this._w=m*a+t*this._w,this._x=m*n+t*this._x,this._y=m*i+t*this._y,this._z=m*s+t*this._z,this.normalize(),this}const l=Math.sqrt(c),u=Math.atan2(l,o),h=Math.sin((1-t)*u)/l,f=Math.sin(t*u)/l;return this._w=a*h+this._w*f,this._x=n*h+this._x*f,this._y=i*h+this._y*f,this._z=s*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(e=0,t=0,n=0){D.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Da.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Da.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*i,this.y=s[1]*t+s[4]*n+s[7]*i,this.z=s[2]*t+s[5]*n+s[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*i+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*i+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*i+s[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,s=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*i-o*n),u=2*(o*t-s*i),h=2*(s*n-a*t);return this.x=t+c*l+a*h-o*u,this.y=n+c*u+o*l-s*h,this.z=i+c*h+s*u-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*i,this.y=s[1]*t+s[5]*n+s[9]*i,this.z=s[2]*t+s[6]*n+s[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,s=e.z,a=t.x,o=t.y,c=t.z;return this.x=i*c-s*o,this.y=s*a-n*c,this.z=n*o-i*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return $s.copy(this).projectOnVector(e),this.sub($s)}reflect(e){return this.sub($s.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(yt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const $s=new D,Da=new Fn;class Ii{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Ft.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Ft.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Ft.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Ft):Ft.fromBufferAttribute(s,a),Ft.applyMatrix4(e.matrixWorld),this.expandByPoint(Ft);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Bi.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Bi.copy(n.boundingBox)),Bi.applyMatrix4(e.matrixWorld),this.union(Bi)}const i=e.children;for(let s=0,a=i.length;s<a;s++)this.expandByObject(i[s],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,Ft),Ft.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(_i),ki.subVectors(this.max,_i),Gn.subVectors(e.a,_i),Wn.subVectors(e.b,_i),Xn.subVectors(e.c,_i),rn.subVectors(Wn,Gn),an.subVectors(Xn,Wn),bn.subVectors(Gn,Xn);let t=[0,-rn.z,rn.y,0,-an.z,an.y,0,-bn.z,bn.y,rn.z,0,-rn.x,an.z,0,-an.x,bn.z,0,-bn.x,-rn.y,rn.x,0,-an.y,an.x,0,-bn.y,bn.x,0];return!Ys(t,Gn,Wn,Xn,ki)||(t=[1,0,0,0,1,0,0,0,1],!Ys(t,Gn,Wn,Xn,ki))?!1:(Vi.crossVectors(rn,an),t=[Vi.x,Vi.y,Vi.z],Ys(t,Gn,Wn,Xn,ki))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Ft).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Ft).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(qt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),qt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),qt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),qt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),qt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),qt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),qt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),qt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(qt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const qt=[new D,new D,new D,new D,new D,new D,new D,new D],Ft=new D,Bi=new Ii,Gn=new D,Wn=new D,Xn=new D,rn=new D,an=new D,bn=new D,_i=new D,ki=new D,Vi=new D,Tn=new D;function Ys(r,e,t,n,i){for(let s=0,a=r.length-3;s<=a;s+=3){Tn.fromArray(r,s);const o=i.x*Math.abs(Tn.x)+i.y*Math.abs(Tn.y)+i.z*Math.abs(Tn.z),c=e.dot(Tn),l=t.dot(Tn),u=n.dot(Tn);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}const vu=new Ii,vi=new D,qs=new D;class Cs{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):vu.setFromPoints(e).getCenter(n);let i=0;for(let s=0,a=e.length;s<a;s++)i=Math.max(i,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;vi.subVectors(e,this.center);const t=vi.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(vi,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(qs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(vi.copy(e.center).add(qs)),this.expandByPoint(vi.copy(e.center).sub(qs))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const jt=new D,js=new D,Hi=new D,on=new D,Ks=new D,Gi=new D,Zs=new D;class Rs{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,jt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=jt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(jt.copy(this.origin).addScaledVector(this.direction,t),jt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){js.copy(e).add(t).multiplyScalar(.5),Hi.copy(t).sub(e).normalize(),on.copy(this.origin).sub(js);const s=e.distanceTo(t)*.5,a=-this.direction.dot(Hi),o=on.dot(this.direction),c=-on.dot(Hi),l=on.lengthSq(),u=Math.abs(1-a*a);let h,f,m,_;if(u>0)if(h=a*c-o,f=a*o-c,_=s*u,h>=0)if(f>=-_)if(f<=_){const v=1/u;h*=v,f*=v,m=h*(h+a*f+2*o)+f*(a*h+f+2*c)+l}else f=s,h=Math.max(0,-(a*f+o)),m=-h*h+f*(f+2*c)+l;else f=-s,h=Math.max(0,-(a*f+o)),m=-h*h+f*(f+2*c)+l;else f<=-_?(h=Math.max(0,-(-a*s+o)),f=h>0?-s:Math.min(Math.max(-s,-c),s),m=-h*h+f*(f+2*c)+l):f<=_?(h=0,f=Math.min(Math.max(-s,-c),s),m=f*(f+2*c)+l):(h=Math.max(0,-(a*s+o)),f=h>0?s:Math.min(Math.max(-s,-c),s),m=-h*h+f*(f+2*c)+l);else f=a>0?-s:s,h=Math.max(0,-(a*f+o)),m=-h*h+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),i&&i.copy(js).addScaledVector(Hi,f),m}intersectSphere(e,t){jt.subVectors(e.center,this.origin);const n=jt.dot(this.direction),i=jt.dot(jt)-n*n,s=e.radius*e.radius;if(i>s)return null;const a=Math.sqrt(s-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,s,a,o,c;const l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(n=(e.min.x-f.x)*l,i=(e.max.x-f.x)*l):(n=(e.max.x-f.x)*l,i=(e.min.x-f.x)*l),u>=0?(s=(e.min.y-f.y)*u,a=(e.max.y-f.y)*u):(s=(e.max.y-f.y)*u,a=(e.min.y-f.y)*u),n>a||s>i||((s>n||isNaN(n))&&(n=s),(a<i||isNaN(i))&&(i=a),h>=0?(o=(e.min.z-f.z)*h,c=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,c=(e.min.z-f.z)*h),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,jt)!==null}intersectTriangle(e,t,n,i,s){Ks.subVectors(t,e),Gi.subVectors(n,e),Zs.crossVectors(Ks,Gi);let a=this.direction.dot(Zs),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;on.subVectors(this.origin,e);const c=o*this.direction.dot(Gi.crossVectors(on,Gi));if(c<0)return null;const l=o*this.direction.dot(Ks.cross(on));if(l<0||c+l>a)return null;const u=-o*on.dot(Zs);return u<0?null:this.at(u/a,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Qe{constructor(e,t,n,i,s,a,o,c,l,u,h,f,m,_,v,p){Qe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,s,a,o,c,l,u,h,f,m,_,v,p)}set(e,t,n,i,s,a,o,c,l,u,h,f,m,_,v,p){const d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=i,d[1]=s,d[5]=a,d[9]=o,d[13]=c,d[2]=l,d[6]=u,d[10]=h,d[14]=f,d[3]=m,d[7]=_,d[11]=v,d[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/$n.setFromMatrixColumn(e,0).length(),s=1/$n.setFromMatrixColumn(e,1).length(),a=1/$n.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),u=Math.cos(s),h=Math.sin(s);if(e.order==="XYZ"){const f=a*u,m=a*h,_=o*u,v=o*h;t[0]=c*u,t[4]=-c*h,t[8]=l,t[1]=m+_*l,t[5]=f-v*l,t[9]=-o*c,t[2]=v-f*l,t[6]=_+m*l,t[10]=a*c}else if(e.order==="YXZ"){const f=c*u,m=c*h,_=l*u,v=l*h;t[0]=f+v*o,t[4]=_*o-m,t[8]=a*l,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=m*o-_,t[6]=v+f*o,t[10]=a*c}else if(e.order==="ZXY"){const f=c*u,m=c*h,_=l*u,v=l*h;t[0]=f-v*o,t[4]=-a*h,t[8]=_+m*o,t[1]=m+_*o,t[5]=a*u,t[9]=v-f*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){const f=a*u,m=a*h,_=o*u,v=o*h;t[0]=c*u,t[4]=_*l-m,t[8]=f*l+v,t[1]=c*h,t[5]=v*l+f,t[9]=m*l-_,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){const f=a*c,m=a*l,_=o*c,v=o*l;t[0]=c*u,t[4]=v-f*h,t[8]=_*h+m,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-l*u,t[6]=m*h+_,t[10]=f-v*h}else if(e.order==="XZY"){const f=a*c,m=a*l,_=o*c,v=o*l;t[0]=c*u,t[4]=-h,t[8]=l*u,t[1]=f*h+v,t[5]=a*u,t[9]=m*h-_,t[2]=_*h-m,t[6]=o*u,t[10]=v*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(xu,e,yu)}lookAt(e,t,n){const i=this.elements;return It.subVectors(e,t),It.lengthSq()===0&&(It.z=1),It.normalize(),cn.crossVectors(n,It),cn.lengthSq()===0&&(Math.abs(n.z)===1?It.x+=1e-4:It.z+=1e-4,It.normalize(),cn.crossVectors(n,It)),cn.normalize(),Wi.crossVectors(It,cn),i[0]=cn.x,i[4]=Wi.x,i[8]=It.x,i[1]=cn.y,i[5]=Wi.y,i[9]=It.y,i[2]=cn.z,i[6]=Wi.z,i[10]=It.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,s=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],h=n[5],f=n[9],m=n[13],_=n[2],v=n[6],p=n[10],d=n[14],E=n[3],y=n[7],T=n[11],R=n[15],A=i[0],w=i[4],I=i[8],b=i[12],S=i[1],P=i[5],X=i[9],H=i[13],K=i[2],j=i[6],Y=i[10],$=i[14],W=i[3],le=i[7],he=i[11],pe=i[15];return s[0]=a*A+o*S+c*K+l*W,s[4]=a*w+o*P+c*j+l*le,s[8]=a*I+o*X+c*Y+l*he,s[12]=a*b+o*H+c*$+l*pe,s[1]=u*A+h*S+f*K+m*W,s[5]=u*w+h*P+f*j+m*le,s[9]=u*I+h*X+f*Y+m*he,s[13]=u*b+h*H+f*$+m*pe,s[2]=_*A+v*S+p*K+d*W,s[6]=_*w+v*P+p*j+d*le,s[10]=_*I+v*X+p*Y+d*he,s[14]=_*b+v*H+p*$+d*pe,s[3]=E*A+y*S+T*K+R*W,s[7]=E*w+y*P+T*j+R*le,s[11]=E*I+y*X+T*Y+R*he,s[15]=E*b+y*H+T*$+R*pe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],s=e[12],a=e[1],o=e[5],c=e[9],l=e[13],u=e[2],h=e[6],f=e[10],m=e[14],_=e[3],v=e[7],p=e[11],d=e[15];return _*(+s*c*h-i*l*h-s*o*f+n*l*f+i*o*m-n*c*m)+v*(+t*c*m-t*l*f+s*a*f-i*a*m+i*l*u-s*c*u)+p*(+t*l*h-t*o*m-s*a*h+n*a*m+s*o*u-n*l*u)+d*(-i*o*u-t*c*h+t*o*f+i*a*h-n*a*f+n*c*u)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],s=e[3],a=e[4],o=e[5],c=e[6],l=e[7],u=e[8],h=e[9],f=e[10],m=e[11],_=e[12],v=e[13],p=e[14],d=e[15],E=h*p*l-v*f*l+v*c*m-o*p*m-h*c*d+o*f*d,y=_*f*l-u*p*l-_*c*m+a*p*m+u*c*d-a*f*d,T=u*v*l-_*h*l+_*o*m-a*v*m-u*o*d+a*h*d,R=_*h*c-u*v*c-_*o*f+a*v*f+u*o*p-a*h*p,A=t*E+n*y+i*T+s*R;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/A;return e[0]=E*w,e[1]=(v*f*s-h*p*s-v*i*m+n*p*m+h*i*d-n*f*d)*w,e[2]=(o*p*s-v*c*s+v*i*l-n*p*l-o*i*d+n*c*d)*w,e[3]=(h*c*s-o*f*s-h*i*l+n*f*l+o*i*m-n*c*m)*w,e[4]=y*w,e[5]=(u*p*s-_*f*s+_*i*m-t*p*m-u*i*d+t*f*d)*w,e[6]=(_*c*s-a*p*s-_*i*l+t*p*l+a*i*d-t*c*d)*w,e[7]=(a*f*s-u*c*s+u*i*l-t*f*l-a*i*m+t*c*m)*w,e[8]=T*w,e[9]=(_*h*s-u*v*s-_*n*m+t*v*m+u*n*d-t*h*d)*w,e[10]=(a*v*s-_*o*s+_*n*l-t*v*l-a*n*d+t*o*d)*w,e[11]=(u*o*s-a*h*s-u*n*l+t*h*l+a*n*m-t*o*m)*w,e[12]=R*w,e[13]=(u*v*i-_*h*i+_*n*f-t*v*f-u*n*p+t*h*p)*w,e[14]=(_*o*i-a*v*i-_*n*c+t*v*c+a*n*p-t*o*p)*w,e[15]=(a*h*i-u*o*i+u*n*c-t*h*c-a*n*f+t*o*f)*w,this}scale(e){const t=this.elements,n=e.x,i=e.y,s=e.z;return t[0]*=n,t[4]*=i,t[8]*=s,t[1]*=n,t[5]*=i,t[9]*=s,t[2]*=n,t[6]*=i,t[10]*=s,t[3]*=n,t[7]*=i,t[11]*=s,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),s=1-n,a=e.x,o=e.y,c=e.z,l=s*a,u=s*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,u*o+n,u*c-i*a,0,l*c-i*o,u*c+i*a,s*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,s,a){return this.set(1,n,s,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,s=t._x,a=t._y,o=t._z,c=t._w,l=s+s,u=a+a,h=o+o,f=s*l,m=s*u,_=s*h,v=a*u,p=a*h,d=o*h,E=c*l,y=c*u,T=c*h,R=n.x,A=n.y,w=n.z;return i[0]=(1-(v+d))*R,i[1]=(m+T)*R,i[2]=(_-y)*R,i[3]=0,i[4]=(m-T)*A,i[5]=(1-(f+d))*A,i[6]=(p+E)*A,i[7]=0,i[8]=(_+y)*w,i[9]=(p-E)*w,i[10]=(1-(f+v))*w,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let s=$n.set(i[0],i[1],i[2]).length();const a=$n.set(i[4],i[5],i[6]).length(),o=$n.set(i[8],i[9],i[10]).length();this.determinant()<0&&(s=-s),e.x=i[12],e.y=i[13],e.z=i[14],zt.copy(this);const l=1/s,u=1/a,h=1/o;return zt.elements[0]*=l,zt.elements[1]*=l,zt.elements[2]*=l,zt.elements[4]*=u,zt.elements[5]*=u,zt.elements[6]*=u,zt.elements[8]*=h,zt.elements[9]*=h,zt.elements[10]*=h,t.setFromRotationMatrix(zt),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,i,s,a,o=tn){const c=this.elements,l=2*s/(t-e),u=2*s/(n-i),h=(t+e)/(t-e),f=(n+i)/(n-i);let m,_;if(o===tn)m=-(a+s)/(a-s),_=-2*a*s/(a-s);else if(o===ys)m=-a/(a-s),_=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,s,a,o=tn){const c=this.elements,l=1/(t-e),u=1/(n-i),h=1/(a-s),f=(t+e)*l,m=(n+i)*u;let _,v;if(o===tn)_=(a+s)*h,v=-2*h;else if(o===ys)_=s*h,v=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-m,c[2]=0,c[6]=0,c[10]=v,c[14]=-_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const $n=new D,zt=new Qe,xu=new D(0,0,0),yu=new D(1,1,1),cn=new D,Wi=new D,It=new D,Ua=new Qe,Na=new Fn;class $t{constructor(e=0,t=0,n=0,i=$t.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,s=i[0],a=i[4],o=i[8],c=i[1],l=i[5],u=i[9],h=i[2],f=i[6],m=i[10];switch(t){case"XYZ":this._y=Math.asin(yt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,m),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-yt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,s),this._z=0);break;case"ZXY":this._x=Math.asin(yt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,m),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-yt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(yt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,s)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-yt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-u,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Ua.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Ua,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Na.setFromEuler(this),this.setFromQuaternion(Na,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}$t.DEFAULT_ORDER="XYZ";class Or{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Su=0;const Oa=new D,Yn=new Fn,Kt=new Qe,Xi=new D,xi=new D,Mu=new D,Eu=new Fn,Fa=new D(1,0,0),za=new D(0,1,0),Ba=new D(0,0,1),ka={type:"added"},bu={type:"removed"},qn={type:"childadded",child:null},Js={type:"childremoved",child:null};class ft extends zn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=Pi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ft.DEFAULT_UP.clone();const e=new D,t=new $t,n=new Fn,i=new D(1,1,1);function s(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(s),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Qe},normalMatrix:{value:new Ue}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=ft.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ft.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Or,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Yn.setFromAxisAngle(e,t),this.quaternion.multiply(Yn),this}rotateOnWorldAxis(e,t){return Yn.setFromAxisAngle(e,t),this.quaternion.premultiply(Yn),this}rotateX(e){return this.rotateOnAxis(Fa,e)}rotateY(e){return this.rotateOnAxis(za,e)}rotateZ(e){return this.rotateOnAxis(Ba,e)}translateOnAxis(e,t){return Oa.copy(e).applyQuaternion(this.quaternion),this.position.add(Oa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Fa,e)}translateY(e){return this.translateOnAxis(za,e)}translateZ(e){return this.translateOnAxis(Ba,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Kt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Xi.copy(e):Xi.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),xi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Kt.lookAt(xi,Xi,this.up):Kt.lookAt(Xi,xi,this.up),this.quaternion.setFromRotationMatrix(Kt),i&&(Kt.extractRotation(i.matrixWorld),Yn.setFromRotationMatrix(Kt),this.quaternion.premultiply(Yn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ka),qn.child=e,this.dispatchEvent(qn),qn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(bu),Js.child=e,this.dispatchEvent(Js),Js.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Kt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Kt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Kt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ka),qn.child=e,this.dispatchEvent(qn),qn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let s=0,a=i.length;s<a;s++)i[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xi,e,Mu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(xi,Eu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++){const s=t[n];(s.matrixWorldAutoUpdate===!0||e===!0)&&s.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const i=this.children;for(let s=0,a=i.length;s<a;s++){const o=i[s];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxGeometryCount=this._maxGeometryCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){const h=c[l];s(e.shapes,h)}else s(e.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(e.materials,this.material[c]));i.material=o}else i.material=s(e.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];i.animations.push(s(e.animations,c))}}if(t){const o=a(e.geometries),c=a(e.materials),l=a(e.textures),u=a(e.images),h=a(e.shapes),f=a(e.skeletons),m=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),_.length>0&&(n.nodes=_)}return n.object=i,n;function a(o){const c=[];for(const l in o){const u=o[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}ft.DEFAULT_UP=new D(0,1,0);ft.DEFAULT_MATRIX_AUTO_UPDATE=!0;ft.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Bt=new D,Zt=new D,Qs=new D,Jt=new D,jn=new D,Kn=new D,Va=new D,er=new D,tr=new D,nr=new D;class Wt{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Bt.subVectors(e,t),i.cross(Bt);const s=i.lengthSq();return s>0?i.multiplyScalar(1/Math.sqrt(s)):i.set(0,0,0)}static getBarycoord(e,t,n,i,s){Bt.subVectors(i,t),Zt.subVectors(n,t),Qs.subVectors(e,t);const a=Bt.dot(Bt),o=Bt.dot(Zt),c=Bt.dot(Qs),l=Zt.dot(Zt),u=Zt.dot(Qs),h=a*l-o*o;if(h===0)return s.set(0,0,0),null;const f=1/h,m=(l*c-o*u)*f,_=(a*u-o*c)*f;return s.set(1-m-_,_,m)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,Jt)===null?!1:Jt.x>=0&&Jt.y>=0&&Jt.x+Jt.y<=1}static getInterpolation(e,t,n,i,s,a,o,c){return this.getBarycoord(e,t,n,i,Jt)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Jt.x),c.addScaledVector(a,Jt.y),c.addScaledVector(o,Jt.z),c)}static isFrontFacing(e,t,n,i){return Bt.subVectors(n,t),Zt.subVectors(e,t),Bt.cross(Zt).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Bt.subVectors(this.c,this.b),Zt.subVectors(this.a,this.b),Bt.cross(Zt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Wt.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Wt.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,s){return Wt.getInterpolation(e,this.a,this.b,this.c,t,n,i,s)}containsPoint(e){return Wt.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Wt.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,s=this.c;let a,o;jn.subVectors(i,n),Kn.subVectors(s,n),er.subVectors(e,n);const c=jn.dot(er),l=Kn.dot(er);if(c<=0&&l<=0)return t.copy(n);tr.subVectors(e,i);const u=jn.dot(tr),h=Kn.dot(tr);if(u>=0&&h<=u)return t.copy(i);const f=c*h-u*l;if(f<=0&&c>=0&&u<=0)return a=c/(c-u),t.copy(n).addScaledVector(jn,a);nr.subVectors(e,s);const m=jn.dot(nr),_=Kn.dot(nr);if(_>=0&&m<=_)return t.copy(s);const v=m*l-c*_;if(v<=0&&l>=0&&_<=0)return o=l/(l-_),t.copy(n).addScaledVector(Kn,o);const p=u*_-m*h;if(p<=0&&h-u>=0&&m-_>=0)return Va.subVectors(s,i),o=(h-u)/(h-u+(m-_)),t.copy(i).addScaledVector(Va,o);const d=1/(p+v+f);return a=v*d,o=f*d,t.copy(n).addScaledVector(jn,a).addScaledVector(Kn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const $o={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ln={h:0,s:0,l:0},$i={h:0,s:0,l:0};function ir(r,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?r+(e-r)*6*t:t<1/2?e:t<2/3?r+(e-r)*6*(2/3-t):r}class Ae{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ht){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ye.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=Ye.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ye.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=Ye.workingColorSpace){if(e=cu(e,1),t=yt(t,0,1),n=yt(n,0,1),t===0)this.r=this.g=this.b=n;else{const s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=ir(a,s,e+1/3),this.g=ir(a,s,e),this.b=ir(a,s,e-1/3)}return Ye.toWorkingColorSpace(this,i),this}setStyle(e,t=Ht){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let s;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const s=i[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ht){const n=$o[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=oi(e.r),this.g=oi(e.g),this.b=oi(e.b),this}copyLinearToSRGB(e){return this.r=Ws(e.r),this.g=Ws(e.g),this.b=Ws(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ht){return Ye.fromWorkingColorSpace(_t.copy(this),e),Math.round(yt(_t.r*255,0,255))*65536+Math.round(yt(_t.g*255,0,255))*256+Math.round(yt(_t.b*255,0,255))}getHexString(e=Ht){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ye.workingColorSpace){Ye.fromWorkingColorSpace(_t.copy(this),t);const n=_t.r,i=_t.g,s=_t.b,a=Math.max(n,i,s),o=Math.min(n,i,s);let c,l;const u=(o+a)/2;if(o===a)c=0,l=0;else{const h=a-o;switch(l=u<=.5?h/(a+o):h/(2-a-o),a){case n:c=(i-s)/h+(i<s?6:0);break;case i:c=(s-n)/h+2;break;case s:c=(n-i)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=Ye.workingColorSpace){return Ye.fromWorkingColorSpace(_t.copy(this),t),e.r=_t.r,e.g=_t.g,e.b=_t.b,e}getStyle(e=Ht){Ye.fromWorkingColorSpace(_t.copy(this),e);const t=_t.r,n=_t.g,i=_t.b;return e!==Ht?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(ln),this.setHSL(ln.h+e,ln.s+t,ln.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ln),e.getHSL($i);const n=Hs(ln.h,$i.h,t),i=Hs(ln.s,$i.s,t),s=Hs(ln.l,$i.l,t);return this.setHSL(n,i,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*i,this.g=s[1]*t+s[4]*n+s[7]*i,this.b=s[2]*t+s[5]*n+s[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const _t=new Ae;Ae.NAMES=$o;let Tu=0;class pi extends zn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Tu++}),this.uuid=Pi(),this.name="",this.type="Material",this.blending=ri,this.side=_n,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=xr,this.blendDst=yr,this.blendEquation=In,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Aa,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Vn,this.stencilZFail=Vn,this.stencilZPass=Vn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ri&&(n.blending=this.blending),this.side!==_n&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==xr&&(n.blendSrc=this.blendSrc),this.blendDst!==yr&&(n.blendDst=this.blendDst),this.blendEquation!==In&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ms&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Aa&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Vn&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Vn&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Vn&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(s){const a=[];for(const o in s){const c=s[o];delete c.metadata,a.push(c)}return a}if(t){const s=i(e.textures),a=i(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let s=0;s!==i;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class Ms extends pi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $t,this.combine=Lo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const ct=new D,Yi=new Me;class Tt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ca,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=pn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return Go("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Yi.fromBufferAttribute(this,t),Yi.applyMatrix3(e),this.setXY(t,Yi.x,Yi.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyMatrix3(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyMatrix4(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyNormalMatrix(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.transformDirection(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=gi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=bt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=gi(t,this.array)),t}setX(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=gi(t,this.array)),t}setY(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=gi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=gi(t,this.array)),t}setW(e,t){return this.normalized&&(t=bt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),i=bt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,s){return e*=this.itemSize,this.normalized&&(t=bt(t,this.array),n=bt(n,this.array),i=bt(i,this.array),s=bt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ca&&(e.usage=this.usage),e}}class Yo extends Tt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class qo extends Tt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class At extends Tt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let wu=0;const Nt=new Qe,sr=new ft,Zn=new D,Lt=new Ii,yi=new Ii,dt=new D;class Vt extends zn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:wu++}),this.uuid=Pi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ho(e)?qo:Yo)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const s=new Ue().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Nt.makeRotationFromQuaternion(e),this.applyMatrix4(Nt),this}rotateX(e){return Nt.makeRotationX(e),this.applyMatrix4(Nt),this}rotateY(e){return Nt.makeRotationY(e),this.applyMatrix4(Nt),this}rotateZ(e){return Nt.makeRotationZ(e),this.applyMatrix4(Nt),this}translate(e,t,n){return Nt.makeTranslation(e,t,n),this.applyMatrix4(Nt),this}scale(e,t,n){return Nt.makeScale(e,t,n),this.applyMatrix4(Nt),this}lookAt(e){return sr.lookAt(e),sr.updateMatrix(),this.applyMatrix4(sr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Zn).negate(),this.translate(Zn.x,Zn.y,Zn.z),this}setFromPoints(e){const t=[];for(let n=0,i=e.length;n<i;n++){const s=e[n];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new At(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ii);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const s=t[n];Lt.setFromBufferAttribute(s),this.morphTargetsRelative?(dt.addVectors(this.boundingBox.min,Lt.min),this.boundingBox.expandByPoint(dt),dt.addVectors(this.boundingBox.max,Lt.max),this.boundingBox.expandByPoint(dt)):(this.boundingBox.expandByPoint(Lt.min),this.boundingBox.expandByPoint(Lt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cs);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){const n=this.boundingSphere.center;if(Lt.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){const o=t[s];yi.setFromBufferAttribute(o),this.morphTargetsRelative?(dt.addVectors(Lt.min,yi.min),Lt.expandByPoint(dt),dt.addVectors(Lt.max,yi.max),Lt.expandByPoint(dt)):(Lt.expandByPoint(yi.min),Lt.expandByPoint(yi.max))}Lt.getCenter(n);let i=0;for(let s=0,a=e.count;s<a;s++)dt.fromBufferAttribute(e,s),i=Math.max(i,n.distanceToSquared(dt));if(t)for(let s=0,a=t.length;s<a;s++){const o=t[s],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)dt.fromBufferAttribute(o,l),c&&(Zn.fromBufferAttribute(e,l),dt.add(Zn)),i=Math.max(i,n.distanceToSquared(dt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,s=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Tt(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let I=0;I<n.count;I++)o[I]=new D,c[I]=new D;const l=new D,u=new D,h=new D,f=new Me,m=new Me,_=new Me,v=new D,p=new D;function d(I,b,S){l.fromBufferAttribute(n,I),u.fromBufferAttribute(n,b),h.fromBufferAttribute(n,S),f.fromBufferAttribute(s,I),m.fromBufferAttribute(s,b),_.fromBufferAttribute(s,S),u.sub(l),h.sub(l),m.sub(f),_.sub(f);const P=1/(m.x*_.y-_.x*m.y);isFinite(P)&&(v.copy(u).multiplyScalar(_.y).addScaledVector(h,-m.y).multiplyScalar(P),p.copy(h).multiplyScalar(m.x).addScaledVector(u,-_.x).multiplyScalar(P),o[I].add(v),o[b].add(v),o[S].add(v),c[I].add(p),c[b].add(p),c[S].add(p))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let I=0,b=E.length;I<b;++I){const S=E[I],P=S.start,X=S.count;for(let H=P,K=P+X;H<K;H+=3)d(e.getX(H+0),e.getX(H+1),e.getX(H+2))}const y=new D,T=new D,R=new D,A=new D;function w(I){R.fromBufferAttribute(i,I),A.copy(R);const b=o[I];y.copy(b),y.sub(R.multiplyScalar(R.dot(b))).normalize(),T.crossVectors(A,b);const P=T.dot(c[I])<0?-1:1;a.setXYZW(I,y.x,y.y,y.z,P)}for(let I=0,b=E.length;I<b;++I){const S=E[I],P=S.start,X=S.count;for(let H=P,K=P+X;H<K;H+=3)w(e.getX(H+0)),w(e.getX(H+1)),w(e.getX(H+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Tt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);const i=new D,s=new D,a=new D,o=new D,c=new D,l=new D,u=new D,h=new D;if(e)for(let f=0,m=e.count;f<m;f+=3){const _=e.getX(f+0),v=e.getX(f+1),p=e.getX(f+2);i.fromBufferAttribute(t,_),s.fromBufferAttribute(t,v),a.fromBufferAttribute(t,p),u.subVectors(a,s),h.subVectors(i,s),u.cross(h),o.fromBufferAttribute(n,_),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,p),o.add(u),c.add(u),l.add(u),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let f=0,m=t.count;f<m;f+=3)i.fromBufferAttribute(t,f+0),s.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),u.subVectors(a,s),h.subVectors(i,s),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)dt.fromBufferAttribute(e,t),dt.normalize(),e.setXYZ(t,dt.x,dt.y,dt.z)}toNonIndexed(){function e(o,c){const l=o.array,u=o.itemSize,h=o.normalized,f=new l.constructor(c.length*u);let m=0,_=0;for(let v=0,p=c.length;v<p;v++){o.isInterleavedBufferAttribute?m=c[v]*o.data.stride+o.offset:m=c[v]*u;for(let d=0;d<u;d++)f[_++]=l[m++]}return new Tt(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Vt,n=this.index.array,i=this.attributes;for(const o in i){const c=i[o],l=e(c,n);t.setAttribute(o,l)}const s=this.morphAttributes;for(const o in s){const c=[],l=s[o];for(let u=0,h=l.length;u<h;u++){const f=l[u],m=e(f,n);c.push(m)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const c in n){const l=n[c];e.data.attributes[c]=l.toJSON(e.data)}const i={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){const m=l[h];u.push(m.toJSON(e.data))}u.length>0&&(i[c]=u,s=!0)}s&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const i=e.attributes;for(const l in i){const u=i[l];this.setAttribute(l,u.clone(t))}const s=e.morphAttributes;for(const l in s){const u=[],h=s[l];for(let f=0,m=h.length;f<m;f++)u.push(h[f].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let l=0,u=a.length;l<u;l++){const h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ha=new Qe,wn=new Rs,qi=new Cs,Ga=new D,Jn=new D,Qn=new D,ei=new D,rr=new D,ji=new D,Ki=new Me,Zi=new Me,Ji=new Me,Wa=new D,Xa=new D,$a=new D,Qi=new D,es=new D;class St extends ft{constructor(e=new Vt,t=new Ms){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){const o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const o=this.morphTargetInfluences;if(s&&o){ji.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const u=o[c],h=s[c];u!==0&&(rr.fromBufferAttribute(h,e),a?ji.addScaledVector(rr,u):ji.addScaledVector(rr.sub(t),u))}t.add(ji)}return t}raycast(e,t){const n=this.geometry,i=this.material,s=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),qi.copy(n.boundingSphere),qi.applyMatrix4(s),wn.copy(e.ray).recast(e.near),!(qi.containsPoint(wn.origin)===!1&&(wn.intersectSphere(qi,Ga)===null||wn.origin.distanceToSquared(Ga)>(e.far-e.near)**2))&&(Ha.copy(s).invert(),wn.copy(e.ray).applyMatrix4(Ha),!(n.boundingBox!==null&&wn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,wn)))}_computeIntersections(e,t,n){let i;const s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,u=s.attributes.uv1,h=s.attributes.normal,f=s.groups,m=s.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,v=f.length;_<v;_++){const p=f[_],d=a[p.materialIndex],E=Math.max(p.start,m.start),y=Math.min(o.count,Math.min(p.start+p.count,m.start+m.count));for(let T=E,R=y;T<R;T+=3){const A=o.getX(T),w=o.getX(T+1),I=o.getX(T+2);i=ts(this,d,e,n,l,u,h,A,w,I),i&&(i.faceIndex=Math.floor(T/3),i.face.materialIndex=p.materialIndex,t.push(i))}}else{const _=Math.max(0,m.start),v=Math.min(o.count,m.start+m.count);for(let p=_,d=v;p<d;p+=3){const E=o.getX(p),y=o.getX(p+1),T=o.getX(p+2);i=ts(this,a,e,n,l,u,h,E,y,T),i&&(i.faceIndex=Math.floor(p/3),t.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let _=0,v=f.length;_<v;_++){const p=f[_],d=a[p.materialIndex],E=Math.max(p.start,m.start),y=Math.min(c.count,Math.min(p.start+p.count,m.start+m.count));for(let T=E,R=y;T<R;T+=3){const A=T,w=T+1,I=T+2;i=ts(this,d,e,n,l,u,h,A,w,I),i&&(i.faceIndex=Math.floor(T/3),i.face.materialIndex=p.materialIndex,t.push(i))}}else{const _=Math.max(0,m.start),v=Math.min(c.count,m.start+m.count);for(let p=_,d=v;p<d;p+=3){const E=p,y=p+1,T=p+2;i=ts(this,a,e,n,l,u,h,E,y,T),i&&(i.faceIndex=Math.floor(p/3),t.push(i))}}}}function Au(r,e,t,n,i,s,a,o){let c;if(e.side===Et?c=n.intersectTriangle(a,s,i,!0,o):c=n.intersectTriangle(i,s,a,e.side===_n,o),c===null)return null;es.copy(o),es.applyMatrix4(r.matrixWorld);const l=t.ray.origin.distanceTo(es);return l<t.near||l>t.far?null:{distance:l,point:es.clone(),object:r}}function ts(r,e,t,n,i,s,a,o,c,l){r.getVertexPosition(o,Jn),r.getVertexPosition(c,Qn),r.getVertexPosition(l,ei);const u=Au(r,e,t,n,Jn,Qn,ei,Qi);if(u){i&&(Ki.fromBufferAttribute(i,o),Zi.fromBufferAttribute(i,c),Ji.fromBufferAttribute(i,l),u.uv=Wt.getInterpolation(Qi,Jn,Qn,ei,Ki,Zi,Ji,new Me)),s&&(Ki.fromBufferAttribute(s,o),Zi.fromBufferAttribute(s,c),Ji.fromBufferAttribute(s,l),u.uv1=Wt.getInterpolation(Qi,Jn,Qn,ei,Ki,Zi,Ji,new Me)),a&&(Wa.fromBufferAttribute(a,o),Xa.fromBufferAttribute(a,c),$a.fromBufferAttribute(a,l),u.normal=Wt.getInterpolation(Qi,Jn,Qn,ei,Wa,Xa,$a,new D),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const h={a:o,b:c,c:l,normal:new D,materialIndex:0};Wt.getNormal(Jn,Qn,ei,h.normal),u.face=h}return u}class Li extends Vt{constructor(e=1,t=1,n=1,i=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:s,depthSegments:a};const o=this;i=Math.floor(i),s=Math.floor(s),a=Math.floor(a);const c=[],l=[],u=[],h=[];let f=0,m=0;_("z","y","x",-1,-1,n,t,e,a,s,0),_("z","y","x",1,-1,n,t,-e,a,s,1),_("x","z","y",1,1,e,n,t,i,a,2),_("x","z","y",1,-1,e,n,-t,i,a,3),_("x","y","z",1,-1,e,t,n,i,s,4),_("x","y","z",-1,-1,e,t,-n,i,s,5),this.setIndex(c),this.setAttribute("position",new At(l,3)),this.setAttribute("normal",new At(u,3)),this.setAttribute("uv",new At(h,2));function _(v,p,d,E,y,T,R,A,w,I,b){const S=T/w,P=R/I,X=T/2,H=R/2,K=A/2,j=w+1,Y=I+1;let $=0,W=0;const le=new D;for(let he=0;he<Y;he++){const pe=he*P-H;for(let Be=0;Be<j;Be++){const Ge=Be*S-X;le[v]=Ge*E,le[p]=pe*y,le[d]=K,l.push(le.x,le.y,le.z),le[v]=0,le[p]=0,le[d]=A>0?1:-1,u.push(le.x,le.y,le.z),h.push(Be/w),h.push(1-he/I),$+=1}}for(let he=0;he<I;he++)for(let pe=0;pe<w;pe++){const Be=f+pe+j*he,Ge=f+pe+j*(he+1),q=f+(pe+1)+j*(he+1),te=f+(pe+1)+j*he;c.push(Be,Ge,te),c.push(Ge,q,te),W+=6}o.addGroup(m,W,b),m+=W,f+=$}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Li(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function fi(r){const e={};for(const t in r){e[t]={};for(const n in r[t]){const i=r[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function xt(r){const e={};for(let t=0;t<r.length;t++){const n=fi(r[t]);for(const i in n)e[i]=n[i]}return e}function Cu(r){const e=[];for(let t=0;t<r.length;t++)e.push(r[t].clone());return e}function jo(r){const e=r.getRenderTarget();return e===null?r.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ye.workingColorSpace}const Ru={clone:fi,merge:xt};var Pu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Iu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class xn extends pi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Pu,this.fragmentShader=Iu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=fi(e.uniforms),this.uniformsGroups=Cu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Ko extends ft{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=tn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const un=new D,Ya=new Me,qa=new Me;class Dt extends Ko{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Tr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(cs*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Tr*2*Math.atan(Math.tan(cs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){un.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(un.x,un.y).multiplyScalar(-e/un.z),un.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(un.x,un.y).multiplyScalar(-e/un.z)}getViewSize(e,t){return this.getViewBounds(e,Ya,qa),t.subVectors(qa,Ya)}setViewOffset(e,t,n,i,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(cs*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,s=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;s+=a.offsetX*i/c,t-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}const o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const ti=-90,ni=1;class Lu extends ft{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Dt(ti,ni,e,t);i.layers=this.layers,this.add(i);const s=new Dt(ti,ni,e,t);s.layers=this.layers,this.add(s);const a=new Dt(ti,ni,e,t);a.layers=this.layers,this.add(a);const o=new Dt(ti,ni,e,t);o.layers=this.layers,this.add(o);const c=new Dt(ti,ni,e,t);c.layers=this.layers,this.add(c);const l=new Dt(ti,ni,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,s,a,o,c]=t;for(const l of t)this.remove(l);if(e===tn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===ys)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,c,l,u]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,s),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,o),e.setRenderTarget(n,3,i),e.render(t,c),e.setRenderTarget(n,4,i),e.render(t,l),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,i),e.render(t,u),e.setRenderTarget(h,f,m),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class Zo extends wt{constructor(e,t,n,i,s,a,o,c,l,u){e=e!==void 0?e:[],t=t!==void 0?t:ci,super(e,t,n,i,s,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Du extends On{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Zo(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:kt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Li(5,5,5),s=new xn({name:"CubemapFromEquirect",uniforms:fi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Et,blending:mn});s.uniforms.tEquirect.value=t;const a=new St(i,s),o=t.minFilter;return t.minFilter===Nn&&(t.minFilter=kt),new Lu(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){const s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(s)}}const ar=new D,Uu=new D,Nu=new Ue;class dn{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=ar.subVectors(n,t).cross(Uu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(ar),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const s=-(e.start.dot(this.normal)+this.constant)/i;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Nu.getNormalMatrix(e),i=this.coplanarPoint(ar).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const An=new Cs,ns=new D;class Fr{constructor(e=new dn,t=new dn,n=new dn,i=new dn,s=new dn,a=new dn){this.planes=[e,t,n,i,s,a]}set(e,t,n,i,s,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=tn){const n=this.planes,i=e.elements,s=i[0],a=i[1],o=i[2],c=i[3],l=i[4],u=i[5],h=i[6],f=i[7],m=i[8],_=i[9],v=i[10],p=i[11],d=i[12],E=i[13],y=i[14],T=i[15];if(n[0].setComponents(c-s,f-l,p-m,T-d).normalize(),n[1].setComponents(c+s,f+l,p+m,T+d).normalize(),n[2].setComponents(c+a,f+u,p+_,T+E).normalize(),n[3].setComponents(c-a,f-u,p-_,T-E).normalize(),n[4].setComponents(c-o,f-h,p-v,T-y).normalize(),t===tn)n[5].setComponents(c+o,f+h,p+v,T+y).normalize();else if(t===ys)n[5].setComponents(o,h,v,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),An.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),An.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(An)}intersectsSprite(e){return An.center.set(0,0,0),An.radius=.7071067811865476,An.applyMatrix4(e.matrixWorld),this.intersectsSphere(An)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(ns.x=i.normal.x>0?e.max.x:e.min.x,ns.y=i.normal.y>0?e.max.y:e.min.y,ns.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(ns)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Jo(){let r=null,e=!1,t=null,n=null;function i(s,a){t(s,a),n=r.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=r.requestAnimationFrame(i),e=!0)},stop:function(){r.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){r=s}}}function Ou(r){const e=new WeakMap;function t(o,c){const l=o.array,u=o.usage,h=l.byteLength,f=r.createBuffer();r.bindBuffer(c,f),r.bufferData(c,l,u),o.onUploadCallback();let m;if(l instanceof Float32Array)m=r.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?m=r.HALF_FLOAT:m=r.UNSIGNED_SHORT;else if(l instanceof Int16Array)m=r.SHORT;else if(l instanceof Uint32Array)m=r.UNSIGNED_INT;else if(l instanceof Int32Array)m=r.INT;else if(l instanceof Int8Array)m=r.BYTE;else if(l instanceof Uint8Array)m=r.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)m=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:m,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,c,l){const u=c.array,h=c._updateRange,f=c.updateRanges;if(r.bindBuffer(l,o),h.count===-1&&f.length===0&&r.bufferSubData(l,0,u),f.length!==0){for(let m=0,_=f.length;m<_;m++){const v=f[m];r.bufferSubData(l,v.start*u.BYTES_PER_ELEMENT,u,v.start,v.count)}c.clearUpdateRanges()}h.count!==-1&&(r.bufferSubData(l,h.offset*u.BYTES_PER_ELEMENT,u,h.offset,h.count),h.count=-1),c.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=e.get(o);c&&(r.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isGLBufferAttribute){const u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:i,remove:s,update:a}}class Di extends Vt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const s=e/2,a=t/2,o=Math.floor(n),c=Math.floor(i),l=o+1,u=c+1,h=e/o,f=t/c,m=[],_=[],v=[],p=[];for(let d=0;d<u;d++){const E=d*f-a;for(let y=0;y<l;y++){const T=y*h-s;_.push(T,-E,0),v.push(0,0,1),p.push(y/o),p.push(1-d/c)}}for(let d=0;d<c;d++)for(let E=0;E<o;E++){const y=E+l*d,T=E+l*(d+1),R=E+1+l*(d+1),A=E+1+l*d;m.push(y,T,A),m.push(T,R,A)}this.setIndex(m),this.setAttribute("position",new At(_,3)),this.setAttribute("normal",new At(v,3)),this.setAttribute("uv",new At(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Di(e.width,e.height,e.widthSegments,e.heightSegments)}}var Fu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,zu=`#ifdef USE_ALPHAHASH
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
#endif`,Bu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ku=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Vu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Hu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Gu=`#ifdef USE_AOMAP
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
#endif`,Wu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Xu=`#ifdef USE_BATCHING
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
#endif`,$u=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Yu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,qu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ju=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ku=`#ifdef USE_IRIDESCENCE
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
#endif`,Zu=`#ifdef USE_BUMPMAP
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
#endif`,Ju=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Qu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,eh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,th=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,nh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ih=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,sh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,rh=`#if defined( USE_COLOR_ALPHA )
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
#endif`,ah=`#define PI 3.141592653589793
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
} // validated`,oh=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,ch=`vec3 transformedNormal = objectNormal;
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
#endif`,lh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,uh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,hh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,dh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,fh="gl_FragColor = linearToOutputTexel( gl_FragColor );",ph=`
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
}`,mh=`#ifdef USE_ENVMAP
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
#endif`,gh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,_h=`#ifdef USE_ENVMAP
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
#endif`,vh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,xh=`#ifdef USE_ENVMAP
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
#endif`,yh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Mh=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Eh=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,bh=`#ifdef USE_GRADIENTMAP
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
}`,Th=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,wh=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ah=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ch=`uniform bool receiveShadow;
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
#endif`,Rh=`#ifdef USE_ENVMAP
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
#endif`,Ph=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ih=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Lh=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Dh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Uh=`PhysicalMaterial material;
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
#endif`,Nh=`struct PhysicalMaterial {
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
}`,Oh=`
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
#endif`,Fh=`#if defined( RE_IndirectDiffuse )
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
#endif`,zh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Bh=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,kh=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vh=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hh=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Gh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Wh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Xh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,$h=`#if defined( USE_POINTS_UV )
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
#endif`,Yh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,qh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,jh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Kh=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Zh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jh=`#ifdef USE_MORPHTARGETS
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
#endif`,Qh=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ed=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,td=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,nd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,id=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,rd=`#ifdef USE_NORMALMAP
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
#endif`,ad=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,od=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,cd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ld=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ud=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hd=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,dd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,fd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,pd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,md=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,gd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,_d=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,vd=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,xd=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,yd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Sd=`float getShadowMask() {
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
}`,Md=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ed=`#ifdef USE_SKINNING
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
#endif`,bd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Td=`#ifdef USE_SKINNING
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
#endif`,wd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ad=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Cd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Rd=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pd=`#ifdef USE_TRANSMISSION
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
#endif`,Id=`#ifdef USE_TRANSMISSION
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
#endif`,Ld=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ud=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Od=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Fd=`uniform sampler2D t2D;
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
}`,zd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bd=`#ifdef ENVMAP_TYPE_CUBE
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
}`,kd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hd=`#include <common>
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
}`,Gd=`#if DEPTH_PACKING == 3200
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
}`,Wd=`#define DISTANCE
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
}`,Xd=`#define DISTANCE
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
}`,$d=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Yd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qd=`uniform float scale;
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
}`,jd=`uniform vec3 diffuse;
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
}`,Kd=`#include <common>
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
}`,Zd=`uniform vec3 diffuse;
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
}`,Jd=`#define LAMBERT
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
}`,Qd=`#define LAMBERT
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
}`,ef=`#define MATCAP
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
}`,tf=`#define MATCAP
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
}`,nf=`#define NORMAL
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
}`,sf=`#define NORMAL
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
}`,rf=`#define PHONG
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
}`,af=`#define PHONG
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
}`,of=`#define STANDARD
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
}`,cf=`#define STANDARD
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
}`,lf=`#define TOON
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
}`,uf=`#define TOON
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
}`,hf=`uniform float size;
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
}`,df=`uniform vec3 diffuse;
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
}`,ff=`#include <common>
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
}`,pf=`uniform vec3 color;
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
}`,mf=`uniform float rotation;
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
}`,gf=`uniform vec3 diffuse;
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
}`,De={alphahash_fragment:Fu,alphahash_pars_fragment:zu,alphamap_fragment:Bu,alphamap_pars_fragment:ku,alphatest_fragment:Vu,alphatest_pars_fragment:Hu,aomap_fragment:Gu,aomap_pars_fragment:Wu,batching_pars_vertex:Xu,batching_vertex:$u,begin_vertex:Yu,beginnormal_vertex:qu,bsdfs:ju,iridescence_fragment:Ku,bumpmap_pars_fragment:Zu,clipping_planes_fragment:Ju,clipping_planes_pars_fragment:Qu,clipping_planes_pars_vertex:eh,clipping_planes_vertex:th,color_fragment:nh,color_pars_fragment:ih,color_pars_vertex:sh,color_vertex:rh,common:ah,cube_uv_reflection_fragment:oh,defaultnormal_vertex:ch,displacementmap_pars_vertex:lh,displacementmap_vertex:uh,emissivemap_fragment:hh,emissivemap_pars_fragment:dh,colorspace_fragment:fh,colorspace_pars_fragment:ph,envmap_fragment:mh,envmap_common_pars_fragment:gh,envmap_pars_fragment:_h,envmap_pars_vertex:vh,envmap_physical_pars_fragment:Rh,envmap_vertex:xh,fog_vertex:yh,fog_pars_vertex:Sh,fog_fragment:Mh,fog_pars_fragment:Eh,gradientmap_pars_fragment:bh,lightmap_pars_fragment:Th,lights_lambert_fragment:wh,lights_lambert_pars_fragment:Ah,lights_pars_begin:Ch,lights_toon_fragment:Ph,lights_toon_pars_fragment:Ih,lights_phong_fragment:Lh,lights_phong_pars_fragment:Dh,lights_physical_fragment:Uh,lights_physical_pars_fragment:Nh,lights_fragment_begin:Oh,lights_fragment_maps:Fh,lights_fragment_end:zh,logdepthbuf_fragment:Bh,logdepthbuf_pars_fragment:kh,logdepthbuf_pars_vertex:Vh,logdepthbuf_vertex:Hh,map_fragment:Gh,map_pars_fragment:Wh,map_particle_fragment:Xh,map_particle_pars_fragment:$h,metalnessmap_fragment:Yh,metalnessmap_pars_fragment:qh,morphinstance_vertex:jh,morphcolor_vertex:Kh,morphnormal_vertex:Zh,morphtarget_pars_vertex:Jh,morphtarget_vertex:Qh,normal_fragment_begin:ed,normal_fragment_maps:td,normal_pars_fragment:nd,normal_pars_vertex:id,normal_vertex:sd,normalmap_pars_fragment:rd,clearcoat_normal_fragment_begin:ad,clearcoat_normal_fragment_maps:od,clearcoat_pars_fragment:cd,iridescence_pars_fragment:ld,opaque_fragment:ud,packing:hd,premultiplied_alpha_fragment:dd,project_vertex:fd,dithering_fragment:pd,dithering_pars_fragment:md,roughnessmap_fragment:gd,roughnessmap_pars_fragment:_d,shadowmap_pars_fragment:vd,shadowmap_pars_vertex:xd,shadowmap_vertex:yd,shadowmask_pars_fragment:Sd,skinbase_vertex:Md,skinning_pars_vertex:Ed,skinning_vertex:bd,skinnormal_vertex:Td,specularmap_fragment:wd,specularmap_pars_fragment:Ad,tonemapping_fragment:Cd,tonemapping_pars_fragment:Rd,transmission_fragment:Pd,transmission_pars_fragment:Id,uv_pars_fragment:Ld,uv_pars_vertex:Dd,uv_vertex:Ud,worldpos_vertex:Nd,background_vert:Od,background_frag:Fd,backgroundCube_vert:zd,backgroundCube_frag:Bd,cube_vert:kd,cube_frag:Vd,depth_vert:Hd,depth_frag:Gd,distanceRGBA_vert:Wd,distanceRGBA_frag:Xd,equirect_vert:$d,equirect_frag:Yd,linedashed_vert:qd,linedashed_frag:jd,meshbasic_vert:Kd,meshbasic_frag:Zd,meshlambert_vert:Jd,meshlambert_frag:Qd,meshmatcap_vert:ef,meshmatcap_frag:tf,meshnormal_vert:nf,meshnormal_frag:sf,meshphong_vert:rf,meshphong_frag:af,meshphysical_vert:of,meshphysical_frag:cf,meshtoon_vert:lf,meshtoon_frag:uf,points_vert:hf,points_frag:df,shadow_vert:ff,shadow_frag:pf,sprite_vert:mf,sprite_frag:gf},ae={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ue}},envmap:{envMap:{value:null},envMapRotation:{value:new Ue},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ue}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ue}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ue},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ue},normalScale:{value:new Me(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ue},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ue}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ue}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ue}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0},uvTransform:{value:new Ue}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new Me(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ue},alphaMap:{value:null},alphaMapTransform:{value:new Ue},alphaTest:{value:0}}},Gt={basic:{uniforms:xt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.fog]),vertexShader:De.meshbasic_vert,fragmentShader:De.meshbasic_frag},lambert:{uniforms:xt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new Ae(0)}}]),vertexShader:De.meshlambert_vert,fragmentShader:De.meshlambert_frag},phong:{uniforms:xt([ae.common,ae.specularmap,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,ae.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30}}]),vertexShader:De.meshphong_vert,fragmentShader:De.meshphong_frag},standard:{uniforms:xt([ae.common,ae.envmap,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.roughnessmap,ae.metalnessmap,ae.fog,ae.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:De.meshphysical_vert,fragmentShader:De.meshphysical_frag},toon:{uniforms:xt([ae.common,ae.aomap,ae.lightmap,ae.emissivemap,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.gradientmap,ae.fog,ae.lights,{emissive:{value:new Ae(0)}}]),vertexShader:De.meshtoon_vert,fragmentShader:De.meshtoon_frag},matcap:{uniforms:xt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,ae.fog,{matcap:{value:null}}]),vertexShader:De.meshmatcap_vert,fragmentShader:De.meshmatcap_frag},points:{uniforms:xt([ae.points,ae.fog]),vertexShader:De.points_vert,fragmentShader:De.points_frag},dashed:{uniforms:xt([ae.common,ae.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:De.linedashed_vert,fragmentShader:De.linedashed_frag},depth:{uniforms:xt([ae.common,ae.displacementmap]),vertexShader:De.depth_vert,fragmentShader:De.depth_frag},normal:{uniforms:xt([ae.common,ae.bumpmap,ae.normalmap,ae.displacementmap,{opacity:{value:1}}]),vertexShader:De.meshnormal_vert,fragmentShader:De.meshnormal_frag},sprite:{uniforms:xt([ae.sprite,ae.fog]),vertexShader:De.sprite_vert,fragmentShader:De.sprite_frag},background:{uniforms:{uvTransform:{value:new Ue},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:De.background_vert,fragmentShader:De.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ue}},vertexShader:De.backgroundCube_vert,fragmentShader:De.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:De.cube_vert,fragmentShader:De.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:De.equirect_vert,fragmentShader:De.equirect_frag},distanceRGBA:{uniforms:xt([ae.common,ae.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:De.distanceRGBA_vert,fragmentShader:De.distanceRGBA_frag},shadow:{uniforms:xt([ae.lights,ae.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:De.shadow_vert,fragmentShader:De.shadow_frag}};Gt.physical={uniforms:xt([Gt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ue},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ue},clearcoatNormalScale:{value:new Me(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ue},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ue},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ue},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ue},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ue},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ue},transmissionSamplerSize:{value:new Me},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ue},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ue},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ue},anisotropyVector:{value:new Me},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ue}}]),vertexShader:De.meshphysical_vert,fragmentShader:De.meshphysical_frag};const is={r:0,b:0,g:0},Cn=new $t,_f=new Qe;function vf(r,e,t,n,i,s,a){const o=new Ae(0);let c=s===!0?0:1,l,u,h=null,f=0,m=null;function _(E){let y=E.isScene===!0?E.background:null;return y&&y.isTexture&&(y=(E.backgroundBlurriness>0?t:e).get(y)),y}function v(E){let y=!1;const T=_(E);T===null?d(o,c):T&&T.isColor&&(d(T,1),y=!0);const R=r.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,a):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(r.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function p(E,y){const T=_(y);T&&(T.isCubeTexture||T.mapping===Ts)?(u===void 0&&(u=new St(new Li(1,1,1),new xn({name:"BackgroundCubeMaterial",uniforms:fi(Gt.backgroundCube.uniforms),vertexShader:Gt.backgroundCube.vertexShader,fragmentShader:Gt.backgroundCube.fragmentShader,side:Et,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(R,A,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),Cn.copy(y.backgroundRotation),Cn.x*=-1,Cn.y*=-1,Cn.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(Cn.y*=-1,Cn.z*=-1),u.material.uniforms.envMap.value=T,u.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(_f.makeRotationFromEuler(Cn)),u.material.toneMapped=Ye.getTransfer(T.colorSpace)!==Ze,(h!==T||f!==T.version||m!==r.toneMapping)&&(u.material.needsUpdate=!0,h=T,f=T.version,m=r.toneMapping),u.layers.enableAll(),E.unshift(u,u.geometry,u.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new St(new Di(2,2),new xn({name:"BackgroundMaterial",uniforms:fi(Gt.background.uniforms),vertexShader:Gt.background.vertexShader,fragmentShader:Gt.background.fragmentShader,side:_n,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=Ye.getTransfer(T.colorSpace)!==Ze,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(h!==T||f!==T.version||m!==r.toneMapping)&&(l.material.needsUpdate=!0,h=T,f=T.version,m=r.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function d(E,y){E.getRGB(is,jo(r)),n.buffers.color.setClear(is.r,is.g,is.b,y,a)}return{getClearColor:function(){return o},setClearColor:function(E,y=1){o.set(E),c=y,d(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(E){c=E,d(o,c)},render:v,addToRenderList:p}}function xf(r,e){const t=r.getParameter(r.MAX_VERTEX_ATTRIBS),n={},i=f(null);let s=i,a=!1;function o(S,P,X,H,K){let j=!1;const Y=h(H,X,P);s!==Y&&(s=Y,l(s.object)),j=m(S,H,X,K),j&&_(S,H,X,K),K!==null&&e.update(K,r.ELEMENT_ARRAY_BUFFER),(j||a)&&(a=!1,T(S,P,X,H),K!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,e.get(K).buffer))}function c(){return r.createVertexArray()}function l(S){return r.bindVertexArray(S)}function u(S){return r.deleteVertexArray(S)}function h(S,P,X){const H=X.wireframe===!0;let K=n[S.id];K===void 0&&(K={},n[S.id]=K);let j=K[P.id];j===void 0&&(j={},K[P.id]=j);let Y=j[H];return Y===void 0&&(Y=f(c()),j[H]=Y),Y}function f(S){const P=[],X=[],H=[];for(let K=0;K<t;K++)P[K]=0,X[K]=0,H[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:X,attributeDivisors:H,object:S,attributes:{},index:null}}function m(S,P,X,H){const K=s.attributes,j=P.attributes;let Y=0;const $=X.getAttributes();for(const W in $)if($[W].location>=0){const he=K[W];let pe=j[W];if(pe===void 0&&(W==="instanceMatrix"&&S.instanceMatrix&&(pe=S.instanceMatrix),W==="instanceColor"&&S.instanceColor&&(pe=S.instanceColor)),he===void 0||he.attribute!==pe||pe&&he.data!==pe.data)return!0;Y++}return s.attributesNum!==Y||s.index!==H}function _(S,P,X,H){const K={},j=P.attributes;let Y=0;const $=X.getAttributes();for(const W in $)if($[W].location>=0){let he=j[W];he===void 0&&(W==="instanceMatrix"&&S.instanceMatrix&&(he=S.instanceMatrix),W==="instanceColor"&&S.instanceColor&&(he=S.instanceColor));const pe={};pe.attribute=he,he&&he.data&&(pe.data=he.data),K[W]=pe,Y++}s.attributes=K,s.attributesNum=Y,s.index=H}function v(){const S=s.newAttributes;for(let P=0,X=S.length;P<X;P++)S[P]=0}function p(S){d(S,0)}function d(S,P){const X=s.newAttributes,H=s.enabledAttributes,K=s.attributeDivisors;X[S]=1,H[S]===0&&(r.enableVertexAttribArray(S),H[S]=1),K[S]!==P&&(r.vertexAttribDivisor(S,P),K[S]=P)}function E(){const S=s.newAttributes,P=s.enabledAttributes;for(let X=0,H=P.length;X<H;X++)P[X]!==S[X]&&(r.disableVertexAttribArray(X),P[X]=0)}function y(S,P,X,H,K,j,Y){Y===!0?r.vertexAttribIPointer(S,P,X,K,j):r.vertexAttribPointer(S,P,X,H,K,j)}function T(S,P,X,H){v();const K=H.attributes,j=X.getAttributes(),Y=P.defaultAttributeValues;for(const $ in j){const W=j[$];if(W.location>=0){let le=K[$];if(le===void 0&&($==="instanceMatrix"&&S.instanceMatrix&&(le=S.instanceMatrix),$==="instanceColor"&&S.instanceColor&&(le=S.instanceColor)),le!==void 0){const he=le.normalized,pe=le.itemSize,Be=e.get(le);if(Be===void 0)continue;const Ge=Be.buffer,q=Be.type,te=Be.bytesPerElement,de=q===r.INT||q===r.UNSIGNED_INT||le.gpuType===Uo;if(le.isInterleavedBufferAttribute){const oe=le.data,Ne=oe.stride,Ce=le.offset;if(oe.isInstancedInterleavedBuffer){for(let ke=0;ke<W.locationSize;ke++)d(W.location+ke,oe.meshPerAttribute);S.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let ke=0;ke<W.locationSize;ke++)p(W.location+ke);r.bindBuffer(r.ARRAY_BUFFER,Ge);for(let ke=0;ke<W.locationSize;ke++)y(W.location+ke,pe/W.locationSize,q,he,Ne*te,(Ce+pe/W.locationSize*ke)*te,de)}else{if(le.isInstancedBufferAttribute){for(let oe=0;oe<W.locationSize;oe++)d(W.location+oe,le.meshPerAttribute);S.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let oe=0;oe<W.locationSize;oe++)p(W.location+oe);r.bindBuffer(r.ARRAY_BUFFER,Ge);for(let oe=0;oe<W.locationSize;oe++)y(W.location+oe,pe/W.locationSize,q,he,pe*te,pe/W.locationSize*oe*te,de)}}else if(Y!==void 0){const he=Y[$];if(he!==void 0)switch(he.length){case 2:r.vertexAttrib2fv(W.location,he);break;case 3:r.vertexAttrib3fv(W.location,he);break;case 4:r.vertexAttrib4fv(W.location,he);break;default:r.vertexAttrib1fv(W.location,he)}}}}E()}function R(){I();for(const S in n){const P=n[S];for(const X in P){const H=P[X];for(const K in H)u(H[K].object),delete H[K];delete P[X]}delete n[S]}}function A(S){if(n[S.id]===void 0)return;const P=n[S.id];for(const X in P){const H=P[X];for(const K in H)u(H[K].object),delete H[K];delete P[X]}delete n[S.id]}function w(S){for(const P in n){const X=n[P];if(X[S.id]===void 0)continue;const H=X[S.id];for(const K in H)u(H[K].object),delete H[K];delete X[S.id]}}function I(){b(),a=!0,s!==i&&(s=i,l(s.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:I,resetDefaultState:b,dispose:R,releaseStatesOfGeometry:A,releaseStatesOfProgram:w,initAttributes:v,enableAttribute:p,disableUnusedAttributes:E}}function yf(r,e,t){let n;function i(l){n=l}function s(l,u){r.drawArrays(n,l,u),t.update(u,n,1)}function a(l,u,h){h!==0&&(r.drawArraysInstanced(n,l,u,h),t.update(u,n,h))}function o(l,u,h){if(h===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let m=0;m<h;m++)this.render(l[m],u[m]);else{f.multiDrawArraysWEBGL(n,l,0,u,0,h);let m=0;for(let _=0;_<h;_++)m+=u[_];t.update(m,n,1)}}function c(l,u,h,f){if(h===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let _=0;_<l.length;_++)a(l[_],u[_],f[_]);else{m.multiDrawArraysInstancedWEBGL(n,l,0,u,0,f,0,h);let _=0;for(let v=0;v<h;v++)_+=u[v];for(let v=0;v<f.length;v++)t.update(_,n,f[v])}}this.setMode=i,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function Sf(r,e,t,n){let i;function s(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const A=e.get("EXT_texture_filter_anisotropic");i=r.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(A){return!(A!==Xt&&n.convert(A)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const w=A===ws&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==vn&&n.convert(A)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==pn&&!w)}function c(A){if(A==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp";const u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);const h=t.logarithmicDepthBuffer===!0,f=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),m=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=r.getParameter(r.MAX_TEXTURE_SIZE),v=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),p=r.getParameter(r.MAX_VERTEX_ATTRIBS),d=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),E=r.getParameter(r.MAX_VARYING_VECTORS),y=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),T=m>0,R=r.getParameter(r.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:h,maxTextures:f,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:v,maxAttributes:p,maxVertexUniforms:d,maxVaryings:E,maxFragmentUniforms:y,vertexTextures:T,maxSamples:R}}function Mf(r){const e=this;let t=null,n=0,i=!1,s=!1;const a=new dn,o=new Ue,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){const m=h.length!==0||f||n!==0||i;return i=f,n=h.length,m},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,f){t=u(h,f,0)},this.setState=function(h,f,m){const _=h.clippingPlanes,v=h.clipIntersection,p=h.clipShadows,d=r.get(h);if(!i||_===null||_.length===0||s&&!p)s?u(null):l();else{const E=s?0:n,y=E*4;let T=d.clippingState||null;c.value=T,T=u(_,f,y,m);for(let R=0;R!==y;++R)T[R]=t[R];d.clippingState=T,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=E}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,f,m,_){const v=h!==null?h.length:0;let p=null;if(v!==0){if(p=c.value,_!==!0||p===null){const d=m+v*4,E=f.matrixWorldInverse;o.getNormalMatrix(E),(p===null||p.length<d)&&(p=new Float32Array(d));for(let y=0,T=m;y!==v;++y,T+=4)a.copy(h[y]).applyMatrix4(E,o),a.normal.toArray(p,T),p[T+3]=a.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,p}}function Ef(r){let e=new WeakMap;function t(a,o){return o===Sr?a.mapping=ci:o===Mr&&(a.mapping=li),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===Sr||o===Mr)if(e.has(a)){const c=e.get(a).texture;return t(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new Du(c.height);return l.fromEquirectangularTexture(r,a),e.set(a,l),a.addEventListener("dispose",i),t(l.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function s(){e=new WeakMap}return{get:n,dispose:s}}class Qo extends Ko{constructor(e=-1,t=1,n=1,i=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let s=n-e,a=n+e,o=i+t,c=i-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const si=4,ja=[.125,.215,.35,.446,.526,.582],Ln=20,or=new Qo,Ka=new Ae;let cr=null,lr=0,ur=0,hr=!1;const Pn=(1+Math.sqrt(5))/2,ii=1/Pn,Za=[new D(-Pn,ii,0),new D(Pn,ii,0),new D(-ii,0,Pn),new D(ii,0,Pn),new D(0,Pn,-ii),new D(0,Pn,ii),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)];class Ja{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100){cr=this._renderer.getRenderTarget(),lr=this._renderer.getActiveCubeFace(),ur=this._renderer.getActiveMipmapLevel(),hr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,i,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=to(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=eo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(cr,lr,ur),this._renderer.xr.enabled=hr,e.scissorTest=!1,ss(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===ci||e.mapping===li?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),cr=this._renderer.getRenderTarget(),lr=this._renderer.getActiveCubeFace(),ur=this._renderer.getActiveMipmapLevel(),hr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:kt,minFilter:kt,generateMipmaps:!1,type:ws,format:Xt,colorSpace:yn,depthBuffer:!1},i=Qa(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Qa(e,t,n);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=bf(s)),this._blurMaterial=Tf(s,e,t)}return i}_compileMaterial(e){const t=new St(this._lodPlanes[0],e);this._renderer.compile(t,or)}_sceneToCubeUV(e,t,n,i){const o=new Dt(90,1,t,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,f=u.toneMapping;u.getClearColor(Ka),u.toneMapping=gn,u.autoClear=!1;const m=new Ms({name:"PMREM.Background",side:Et,depthWrite:!1,depthTest:!1}),_=new St(new Li,m);let v=!1;const p=e.background;p?p.isColor&&(m.color.copy(p),e.background=null,v=!0):(m.color.copy(Ka),v=!0);for(let d=0;d<6;d++){const E=d%3;E===0?(o.up.set(0,c[d],0),o.lookAt(l[d],0,0)):E===1?(o.up.set(0,0,c[d]),o.lookAt(0,l[d],0)):(o.up.set(0,c[d],0),o.lookAt(0,0,l[d]));const y=this._cubeSize;ss(i,E*y,d>2?y:0,y,y),u.setRenderTarget(i),v&&u.render(_,o),u.render(e,o)}_.geometry.dispose(),_.material.dispose(),u.toneMapping=f,u.autoClear=h,e.background=p}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===ci||e.mapping===li;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=to()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=eo());const s=i?this._cubemapMaterial:this._equirectMaterial,a=new St(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=e;const c=this._cubeSize;ss(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(a,or)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodPlanes.length;for(let s=1;s<i;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Za[(i-s-1)%Za.length];this._blur(e,s-1,s,a,o)}t.autoClear=n}_blur(e,t,n,i,s){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",s),this._halfBlur(a,e,n,n,i,"longitudinal",s)}_halfBlur(e,t,n,i,s,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,h=new St(this._lodPlanes[i],l),f=l.uniforms,m=this._sizeLods[n]-1,_=isFinite(s)?Math.PI/(2*m):2*Math.PI/(2*Ln-1),v=s/_,p=isFinite(s)?1+Math.floor(u*v):Ln;p>Ln&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Ln}`);const d=[];let E=0;for(let w=0;w<Ln;++w){const I=w/v,b=Math.exp(-I*I/2);d.push(b),w===0?E+=b:w<p&&(E+=2*b)}for(let w=0;w<d.length;w++)d[w]=d[w]/E;f.envMap.value=e.texture,f.samples.value=p,f.weights.value=d,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);const{_lodMax:y}=this;f.dTheta.value=_,f.mipInt.value=y-n;const T=this._sizeLods[i],R=3*T*(i>y-si?i-y+si:0),A=4*(this._cubeSize-T);ss(t,R,A,3*T,2*T),c.setRenderTarget(t),c.render(h,or)}}function bf(r){const e=[],t=[],n=[];let i=r;const s=r-si+1+ja.length;for(let a=0;a<s;a++){const o=Math.pow(2,i);t.push(o);let c=1/o;a>r-si?c=ja[a-r+si-1]:a===0&&(c=0),n.push(c);const l=1/(o-2),u=-l,h=1+l,f=[u,u,h,u,h,h,u,u,h,h,u,h],m=6,_=6,v=3,p=2,d=1,E=new Float32Array(v*_*m),y=new Float32Array(p*_*m),T=new Float32Array(d*_*m);for(let A=0;A<m;A++){const w=A%3*2/3-1,I=A>2?0:-1,b=[w,I,0,w+2/3,I,0,w+2/3,I+1,0,w,I,0,w+2/3,I+1,0,w,I+1,0];E.set(b,v*_*A),y.set(f,p*_*A);const S=[A,A,A,A,A,A];T.set(S,d*_*A)}const R=new Vt;R.setAttribute("position",new Tt(E,v)),R.setAttribute("uv",new Tt(y,p)),R.setAttribute("faceIndex",new Tt(T,d)),e.push(R),i>si&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Qa(r,e,t){const n=new On(r,e,t);return n.texture.mapping=Ts,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ss(r,e,t,n,i){r.viewport.set(e,t,n,i),r.scissor.set(e,t,n,i)}function Tf(r,e,t){const n=new Float32Array(Ln),i=new D(0,1,0);return new xn({name:"SphericalGaussianBlur",defines:{n:Ln,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:zr(),fragmentShader:`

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
		`,blending:mn,depthTest:!1,depthWrite:!1})}function eo(){return new xn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:zr(),fragmentShader:`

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
		`,blending:mn,depthTest:!1,depthWrite:!1})}function to(){return new xn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:zr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:mn,depthTest:!1,depthWrite:!1})}function zr(){return`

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
	`}function wf(r){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const c=o.mapping,l=c===Sr||c===Mr,u=c===ci||c===li;if(l||u){let h=e.get(o);const f=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new Ja(r)),h=l?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{const m=o.image;return l&&m&&m.height>0||u&&m&&i(m)?(t===null&&(t=new Ja(r)),h=l?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",s),h.texture):null}}}return o}function i(o){let c=0;const l=6;for(let u=0;u<l;u++)o[u]!==void 0&&c++;return c===l}function s(o){const c=o.target;c.removeEventListener("dispose",s);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Af(r){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=r.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&Go("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Cf(r,e,t,n){const i={},s=new WeakMap;function a(h){const f=h.target;f.index!==null&&e.remove(f.index);for(const _ in f.attributes)e.remove(f.attributes[_]);for(const _ in f.morphAttributes){const v=f.morphAttributes[_];for(let p=0,d=v.length;p<d;p++)e.remove(v[p])}f.removeEventListener("dispose",a),delete i[f.id];const m=s.get(f);m&&(e.remove(m),s.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(h,f){return i[f.id]===!0||(f.addEventListener("dispose",a),i[f.id]=!0,t.memory.geometries++),f}function c(h){const f=h.attributes;for(const _ in f)e.update(f[_],r.ARRAY_BUFFER);const m=h.morphAttributes;for(const _ in m){const v=m[_];for(let p=0,d=v.length;p<d;p++)e.update(v[p],r.ARRAY_BUFFER)}}function l(h){const f=[],m=h.index,_=h.attributes.position;let v=0;if(m!==null){const E=m.array;v=m.version;for(let y=0,T=E.length;y<T;y+=3){const R=E[y+0],A=E[y+1],w=E[y+2];f.push(R,A,A,w,w,R)}}else if(_!==void 0){const E=_.array;v=_.version;for(let y=0,T=E.length/3-1;y<T;y+=3){const R=y+0,A=y+1,w=y+2;f.push(R,A,A,w,w,R)}}else return;const p=new(Ho(f)?qo:Yo)(f,1);p.version=v;const d=s.get(h);d&&e.remove(d),s.set(h,p)}function u(h){const f=s.get(h);if(f){const m=h.index;m!==null&&f.version<m.version&&l(h)}else l(h);return s.get(h)}return{get:o,update:c,getWireframeAttribute:u}}function Rf(r,e,t){let n;function i(f){n=f}let s,a;function o(f){s=f.type,a=f.bytesPerElement}function c(f,m){r.drawElements(n,m,s,f*a),t.update(m,n,1)}function l(f,m,_){_!==0&&(r.drawElementsInstanced(n,m,s,f*a,_),t.update(m,n,_))}function u(f,m,_){if(_===0)return;const v=e.get("WEBGL_multi_draw");if(v===null)for(let p=0;p<_;p++)this.render(f[p]/a,m[p]);else{v.multiDrawElementsWEBGL(n,m,0,s,f,0,_);let p=0;for(let d=0;d<_;d++)p+=m[d];t.update(p,n,1)}}function h(f,m,_,v){if(_===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let d=0;d<f.length;d++)l(f[d]/a,m[d],v[d]);else{p.multiDrawElementsInstancedWEBGL(n,m,0,s,f,0,v,0,_);let d=0;for(let E=0;E<_;E++)d+=m[E];for(let E=0;E<v.length;E++)t.update(d,n,v[E])}}this.setMode=i,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function Pf(r){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(s,a,o){switch(t.calls++,a){case r.TRIANGLES:t.triangles+=o*(s/3);break;case r.LINES:t.lines+=o*(s/2);break;case r.LINE_STRIP:t.lines+=o*(s-1);break;case r.LINE_LOOP:t.lines+=o*s;break;case r.POINTS:t.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function If(r,e,t){const n=new WeakMap,i=new Je;function s(a,o,c){const l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0;let f=n.get(o);if(f===void 0||f.count!==h){let S=function(){I.dispose(),n.delete(o),o.removeEventListener("dispose",S)};var m=S;f!==void 0&&f.texture.dispose();const _=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,p=o.morphAttributes.color!==void 0,d=o.morphAttributes.position||[],E=o.morphAttributes.normal||[],y=o.morphAttributes.color||[];let T=0;_===!0&&(T=1),v===!0&&(T=2),p===!0&&(T=3);let R=o.attributes.position.count*T,A=1;R>e.maxTextureSize&&(A=Math.ceil(R/e.maxTextureSize),R=e.maxTextureSize);const w=new Float32Array(R*A*4*h),I=new Xo(w,R,A,h);I.type=pn,I.needsUpdate=!0;const b=T*4;for(let P=0;P<h;P++){const X=d[P],H=E[P],K=y[P],j=R*A*4*P;for(let Y=0;Y<X.count;Y++){const $=Y*b;_===!0&&(i.fromBufferAttribute(X,Y),w[j+$+0]=i.x,w[j+$+1]=i.y,w[j+$+2]=i.z,w[j+$+3]=0),v===!0&&(i.fromBufferAttribute(H,Y),w[j+$+4]=i.x,w[j+$+5]=i.y,w[j+$+6]=i.z,w[j+$+7]=0),p===!0&&(i.fromBufferAttribute(K,Y),w[j+$+8]=i.x,w[j+$+9]=i.y,w[j+$+10]=i.z,w[j+$+11]=K.itemSize===4?i.w:1)}}f={count:h,texture:I,size:new Me(R,A)},n.set(o,f),o.addEventListener("dispose",S)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(r,"morphTexture",a.morphTexture,t);else{let _=0;for(let p=0;p<l.length;p++)_+=l[p];const v=o.morphTargetsRelative?1:1-_;c.getUniforms().setValue(r,"morphTargetBaseInfluence",v),c.getUniforms().setValue(r,"morphTargetInfluences",l)}c.getUniforms().setValue(r,"morphTargetsTexture",f.texture,t),c.getUniforms().setValue(r,"morphTargetsTextureSize",f.size)}return{update:s}}function Lf(r,e,t,n){let i=new WeakMap;function s(c){const l=n.render.frame,u=c.geometry,h=e.get(c,u);if(i.get(h)!==l&&(e.update(h),i.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),i.get(c)!==l&&(t.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,r.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){const f=c.skeleton;i.get(f)!==l&&(f.update(),i.set(f,l))}return h}function a(){i=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:s,dispose:a}}class ec extends wt{constructor(e,t,n,i,s,a,o,c,l,u=ai){if(u!==ai&&u!==di)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===ai&&(n=ui),n===void 0&&u===di&&(n=hi),super(null,i,s,a,o,c,u,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Ot,this.minFilter=c!==void 0?c:Ot,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const tc=new wt,nc=new ec(1,1);nc.compareFunction=Vo;const ic=new Xo,sc=new _u,rc=new Zo,no=[],io=[],so=new Float32Array(16),ro=new Float32Array(9),ao=new Float32Array(4);function mi(r,e,t){const n=r[0];if(n<=0||n>0)return r;const i=e*t;let s=no[i];if(s===void 0&&(s=new Float32Array(i),no[i]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,r[a].toArray(s,o)}return s}function lt(r,e){if(r.length!==e.length)return!1;for(let t=0,n=r.length;t<n;t++)if(r[t]!==e[t])return!1;return!0}function ut(r,e){for(let t=0,n=e.length;t<n;t++)r[t]=e[t]}function Ps(r,e){let t=io[e];t===void 0&&(t=new Int32Array(e),io[e]=t);for(let n=0;n!==e;++n)t[n]=r.allocateTextureUnit();return t}function Df(r,e){const t=this.cache;t[0]!==e&&(r.uniform1f(this.addr,e),t[0]=e)}function Uf(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(lt(t,e))return;r.uniform2fv(this.addr,e),ut(t,e)}}function Nf(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(r.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(lt(t,e))return;r.uniform3fv(this.addr,e),ut(t,e)}}function Of(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(lt(t,e))return;r.uniform4fv(this.addr,e),ut(t,e)}}function Ff(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(lt(t,e))return;r.uniformMatrix2fv(this.addr,!1,e),ut(t,e)}else{if(lt(t,n))return;ao.set(n),r.uniformMatrix2fv(this.addr,!1,ao),ut(t,n)}}function zf(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(lt(t,e))return;r.uniformMatrix3fv(this.addr,!1,e),ut(t,e)}else{if(lt(t,n))return;ro.set(n),r.uniformMatrix3fv(this.addr,!1,ro),ut(t,n)}}function Bf(r,e){const t=this.cache,n=e.elements;if(n===void 0){if(lt(t,e))return;r.uniformMatrix4fv(this.addr,!1,e),ut(t,e)}else{if(lt(t,n))return;so.set(n),r.uniformMatrix4fv(this.addr,!1,so),ut(t,n)}}function kf(r,e){const t=this.cache;t[0]!==e&&(r.uniform1i(this.addr,e),t[0]=e)}function Vf(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(lt(t,e))return;r.uniform2iv(this.addr,e),ut(t,e)}}function Hf(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(lt(t,e))return;r.uniform3iv(this.addr,e),ut(t,e)}}function Gf(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(lt(t,e))return;r.uniform4iv(this.addr,e),ut(t,e)}}function Wf(r,e){const t=this.cache;t[0]!==e&&(r.uniform1ui(this.addr,e),t[0]=e)}function Xf(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(r.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(lt(t,e))return;r.uniform2uiv(this.addr,e),ut(t,e)}}function $f(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(r.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(lt(t,e))return;r.uniform3uiv(this.addr,e),ut(t,e)}}function Yf(r,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(r.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(lt(t,e))return;r.uniform4uiv(this.addr,e),ut(t,e)}}function qf(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i);const s=this.type===r.SAMPLER_2D_SHADOW?nc:tc;t.setTexture2D(e||s,i)}function jf(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||sc,i)}function Kf(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||rc,i)}function Zf(r,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(r.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||ic,i)}function Jf(r){switch(r){case 5126:return Df;case 35664:return Uf;case 35665:return Nf;case 35666:return Of;case 35674:return Ff;case 35675:return zf;case 35676:return Bf;case 5124:case 35670:return kf;case 35667:case 35671:return Vf;case 35668:case 35672:return Hf;case 35669:case 35673:return Gf;case 5125:return Wf;case 36294:return Xf;case 36295:return $f;case 36296:return Yf;case 35678:case 36198:case 36298:case 36306:case 35682:return qf;case 35679:case 36299:case 36307:return jf;case 35680:case 36300:case 36308:case 36293:return Kf;case 36289:case 36303:case 36311:case 36292:return Zf}}function Qf(r,e){r.uniform1fv(this.addr,e)}function ep(r,e){const t=mi(e,this.size,2);r.uniform2fv(this.addr,t)}function tp(r,e){const t=mi(e,this.size,3);r.uniform3fv(this.addr,t)}function np(r,e){const t=mi(e,this.size,4);r.uniform4fv(this.addr,t)}function ip(r,e){const t=mi(e,this.size,4);r.uniformMatrix2fv(this.addr,!1,t)}function sp(r,e){const t=mi(e,this.size,9);r.uniformMatrix3fv(this.addr,!1,t)}function rp(r,e){const t=mi(e,this.size,16);r.uniformMatrix4fv(this.addr,!1,t)}function ap(r,e){r.uniform1iv(this.addr,e)}function op(r,e){r.uniform2iv(this.addr,e)}function cp(r,e){r.uniform3iv(this.addr,e)}function lp(r,e){r.uniform4iv(this.addr,e)}function up(r,e){r.uniform1uiv(this.addr,e)}function hp(r,e){r.uniform2uiv(this.addr,e)}function dp(r,e){r.uniform3uiv(this.addr,e)}function fp(r,e){r.uniform4uiv(this.addr,e)}function pp(r,e,t){const n=this.cache,i=e.length,s=Ps(t,i);lt(n,s)||(r.uniform1iv(this.addr,s),ut(n,s));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||tc,s[a])}function mp(r,e,t){const n=this.cache,i=e.length,s=Ps(t,i);lt(n,s)||(r.uniform1iv(this.addr,s),ut(n,s));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||sc,s[a])}function gp(r,e,t){const n=this.cache,i=e.length,s=Ps(t,i);lt(n,s)||(r.uniform1iv(this.addr,s),ut(n,s));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||rc,s[a])}function _p(r,e,t){const n=this.cache,i=e.length,s=Ps(t,i);lt(n,s)||(r.uniform1iv(this.addr,s),ut(n,s));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||ic,s[a])}function vp(r){switch(r){case 5126:return Qf;case 35664:return ep;case 35665:return tp;case 35666:return np;case 35674:return ip;case 35675:return sp;case 35676:return rp;case 5124:case 35670:return ap;case 35667:case 35671:return op;case 35668:case 35672:return cp;case 35669:case 35673:return lp;case 5125:return up;case 36294:return hp;case 36295:return dp;case 36296:return fp;case 35678:case 36198:case 36298:case 36306:case 35682:return pp;case 35679:case 36299:case 36307:return mp;case 35680:case 36300:case 36308:case 36293:return gp;case 36289:case 36303:case 36311:case 36292:return _p}}class xp{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Jf(t.type)}}class yp{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=vp(t.type)}}class Sp{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let s=0,a=i.length;s!==a;++s){const o=i[s];o.setValue(e,t[o.id],n)}}}const dr=/(\w+)(\])?(\[|\.)?/g;function oo(r,e){r.seq.push(e),r.map[e.id]=e}function Mp(r,e,t){const n=r.name,i=n.length;for(dr.lastIndex=0;;){const s=dr.exec(n),a=dr.lastIndex;let o=s[1];const c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===i){oo(t,l===void 0?new xp(o,r,e):new yp(o,r,e));break}else{let h=t.map[o];h===void 0&&(h=new Sp(o),oo(t,h)),t=h}}}class ls{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const s=e.getActiveUniform(t,i),a=e.getUniformLocation(t,s.name);Mp(s,a,this)}}setValue(e,t,n,i){const s=this.map[t];s!==void 0&&s.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let s=0,a=t.length;s!==a;++s){const o=t[s],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,s=e.length;i!==s;++i){const a=e[i];a.id in t&&n.push(a)}return n}}function co(r,e,t){const n=r.createShader(e);return r.shaderSource(n,t),r.compileShader(n),n}const Ep=37297;let bp=0;function Tp(r,e){const t=r.split(`
`),n=[],i=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let a=i;a<s;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}function wp(r){const e=Ye.getPrimaries(Ye.workingColorSpace),t=Ye.getPrimaries(r);let n;switch(e===t?n="":e===xs&&t===vs?n="LinearDisplayP3ToLinearSRGB":e===vs&&t===xs&&(n="LinearSRGBToLinearDisplayP3"),r){case yn:case As:return[n,"LinearTransferOETF"];case Ht:case Nr:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",r),[n,"LinearTransferOETF"]}}function lo(r,e,t){const n=r.getShaderParameter(e,r.COMPILE_STATUS),i=r.getShaderInfoLog(e).trim();if(n&&i==="")return"";const s=/ERROR: 0:(\d+)/.exec(i);if(s){const a=parseInt(s[1]);return t.toUpperCase()+`

`+i+`

`+Tp(r.getShaderSource(e),a)}else return i}function Ap(r,e){const t=wp(e);return`vec4 ${r}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function Cp(r,e){let t;switch(e){case Ul:t="Linear";break;case Nl:t="Reinhard";break;case Ol:t="OptimizedCineon";break;case Fl:t="ACESFilmic";break;case Bl:t="AgX";break;case kl:t="Neutral";break;case zl:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+r+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function Rp(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(bi).join(`
`)}function Pp(r){const e=[];for(const t in r){const n=r[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Ip(r,e){const t={},n=r.getProgramParameter(e,r.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const s=r.getActiveAttrib(e,i),a=s.name;let o=1;s.type===r.FLOAT_MAT2&&(o=2),s.type===r.FLOAT_MAT3&&(o=3),s.type===r.FLOAT_MAT4&&(o=4),t[a]={type:s.type,location:r.getAttribLocation(e,a),locationSize:o}}return t}function bi(r){return r!==""}function uo(r,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ho(r,e){return r.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Lp=/^[ \t]*#include +<([\w\d./]+)>/gm;function wr(r){return r.replace(Lp,Up)}const Dp=new Map;function Up(r,e){let t=De[e];if(t===void 0){const n=Dp.get(e);if(n!==void 0)t=De[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return wr(t)}const Np=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fo(r){return r.replace(Np,Op)}function Op(r,e,t,n){let i="";for(let s=parseInt(e);s<parseInt(t);s++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return i}function po(r){let e=`precision ${r.precision} float;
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
#define LOW_PRECISION`),e}function Fp(r){let e="SHADOWMAP_TYPE_BASIC";return r.shadowMapType===Po?e="SHADOWMAP_TYPE_PCF":r.shadowMapType===Io?e="SHADOWMAP_TYPE_PCF_SOFT":r.shadowMapType===Qt&&(e="SHADOWMAP_TYPE_VSM"),e}function zp(r){let e="ENVMAP_TYPE_CUBE";if(r.envMap)switch(r.envMapMode){case ci:case li:e="ENVMAP_TYPE_CUBE";break;case Ts:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Bp(r){let e="ENVMAP_MODE_REFLECTION";if(r.envMap)switch(r.envMapMode){case li:e="ENVMAP_MODE_REFRACTION";break}return e}function kp(r){let e="ENVMAP_BLENDING_NONE";if(r.envMap)switch(r.combine){case Lo:e="ENVMAP_BLENDING_MULTIPLY";break;case Ll:e="ENVMAP_BLENDING_MIX";break;case Dl:e="ENVMAP_BLENDING_ADD";break}return e}function Vp(r){const e=r.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:n,maxMip:t}}function Hp(r,e,t,n){const i=r.getContext(),s=t.defines;let a=t.vertexShader,o=t.fragmentShader;const c=Fp(t),l=zp(t),u=Bp(t),h=kp(t),f=Vp(t),m=Rp(t),_=Pp(s),v=i.createProgram();let p,d,E=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(bi).join(`
`),p.length>0&&(p+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(bi).join(`
`),d.length>0&&(d+=`
`)):(p=[po(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bi).join(`
`),d=[po(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==gn?"#define TONE_MAPPING":"",t.toneMapping!==gn?De.tonemapping_pars_fragment:"",t.toneMapping!==gn?Cp("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",De.colorspace_pars_fragment,Ap("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(bi).join(`
`)),a=wr(a),a=uo(a,t),a=ho(a,t),o=wr(o),o=uo(o,t),o=ho(o,t),a=fo(a),o=fo(o),t.isRawShaderMaterial!==!0&&(E=`#version 300 es
`,p=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,d=["#define varying in",t.glslVersion===Ra?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ra?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const y=E+p+a,T=E+d+o,R=co(i,i.VERTEX_SHADER,y),A=co(i,i.FRAGMENT_SHADER,T);i.attachShader(v,R),i.attachShader(v,A),t.index0AttributeName!==void 0?i.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function w(P){if(r.debug.checkShaderErrors){const X=i.getProgramInfoLog(v).trim(),H=i.getShaderInfoLog(R).trim(),K=i.getShaderInfoLog(A).trim();let j=!0,Y=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(j=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(i,v,R,A);else{const $=lo(i,R,"vertex"),W=lo(i,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+X+`
`+$+`
`+W)}else X!==""?console.warn("THREE.WebGLProgram: Program Info Log:",X):(H===""||K==="")&&(Y=!1);Y&&(P.diagnostics={runnable:j,programLog:X,vertexShader:{log:H,prefix:p},fragmentShader:{log:K,prefix:d}})}i.deleteShader(R),i.deleteShader(A),I=new ls(i,v),b=Ip(i,v)}let I;this.getUniforms=function(){return I===void 0&&w(this),I};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=i.getProgramParameter(v,Ep)),S},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=bp++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=R,this.fragmentShader=A,this}let Gp=0;class Wp{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Xp(e),t.set(e,n)),n}}class Xp{constructor(e){this.id=Gp++,this.code=e,this.usedTimes=0}}function $p(r,e,t,n,i,s,a){const o=new Or,c=new Wp,l=new Set,u=[],h=i.logarithmicDepthBuffer,f=i.vertexTextures;let m=i.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){return l.add(b),b===0?"uv":`uv${b}`}function p(b,S,P,X,H){const K=X.fog,j=H.geometry,Y=b.isMeshStandardMaterial?X.environment:null,$=(b.isMeshStandardMaterial?t:e).get(b.envMap||Y),W=$&&$.mapping===Ts?$.image.height:null,le=_[b.type];b.precision!==null&&(m=i.getMaxPrecision(b.precision),m!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",m,"instead."));const he=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,pe=he!==void 0?he.length:0;let Be=0;j.morphAttributes.position!==void 0&&(Be=1),j.morphAttributes.normal!==void 0&&(Be=2),j.morphAttributes.color!==void 0&&(Be=3);let Ge,q,te,de;if(le){const We=Gt[le];Ge=We.vertexShader,q=We.fragmentShader}else Ge=b.vertexShader,q=b.fragmentShader,c.update(b),te=c.getVertexShaderID(b),de=c.getFragmentShaderID(b);const oe=r.getRenderTarget(),Ne=H.isInstancedMesh===!0,Ce=H.isBatchedMesh===!0,ke=!!b.map,L=!!b.matcap,Ve=!!$,ze=!!b.aoMap,Ke=!!b.lightMap,ye=!!b.bumpMap,He=!!b.normalMap,Oe=!!b.displacementMap,Re=!!b.emissiveMap,et=!!b.metalnessMap,C=!!b.roughnessMap,x=b.anisotropy>0,k=b.clearcoat>0,Z=b.dispersion>0,Q=b.iridescence>0,ee=b.sheen>0,_e=b.transmission>0,re=x&&!!b.anisotropyMap,se=k&&!!b.clearcoatMap,Pe=k&&!!b.clearcoatNormalMap,ne=k&&!!b.clearcoatRoughnessMap,me=Q&&!!b.iridescenceMap,Fe=Q&&!!b.iridescenceThicknessMap,Ee=ee&&!!b.sheenColorMap,ce=ee&&!!b.sheenRoughnessMap,Ie=!!b.specularMap,Le=!!b.specularColorMap,tt=!!b.specularIntensityMap,g=_e&&!!b.transmissionMap,V=_e&&!!b.thicknessMap,F=!!b.gradientMap,G=!!b.alphaMap,J=b.alphaTest>0,ve=!!b.alphaHash,we=!!b.extensions;let nt=gn;b.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(nt=r.toneMapping);const rt={shaderID:le,shaderType:b.type,shaderName:b.name,vertexShader:Ge,fragmentShader:q,defines:b.defines,customVertexShaderID:te,customFragmentShaderID:de,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:m,batching:Ce,batchingColor:Ce&&H._colorsTexture!==null,instancing:Ne,instancingColor:Ne&&H.instanceColor!==null,instancingMorph:Ne&&H.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:oe===null?r.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:yn,alphaToCoverage:!!b.alphaToCoverage,map:ke,matcap:L,envMap:Ve,envMapMode:Ve&&$.mapping,envMapCubeUVHeight:W,aoMap:ze,lightMap:Ke,bumpMap:ye,normalMap:He,displacementMap:f&&Oe,emissiveMap:Re,normalMapObjectSpace:He&&b.normalMapType===eu,normalMapTangentSpace:He&&b.normalMapType===ko,metalnessMap:et,roughnessMap:C,anisotropy:x,anisotropyMap:re,clearcoat:k,clearcoatMap:se,clearcoatNormalMap:Pe,clearcoatRoughnessMap:ne,dispersion:Z,iridescence:Q,iridescenceMap:me,iridescenceThicknessMap:Fe,sheen:ee,sheenColorMap:Ee,sheenRoughnessMap:ce,specularMap:Ie,specularColorMap:Le,specularIntensityMap:tt,transmission:_e,transmissionMap:g,thicknessMap:V,gradientMap:F,opaque:b.transparent===!1&&b.blending===ri&&b.alphaToCoverage===!1,alphaMap:G,alphaTest:J,alphaHash:ve,combine:b.combine,mapUv:ke&&v(b.map.channel),aoMapUv:ze&&v(b.aoMap.channel),lightMapUv:Ke&&v(b.lightMap.channel),bumpMapUv:ye&&v(b.bumpMap.channel),normalMapUv:He&&v(b.normalMap.channel),displacementMapUv:Oe&&v(b.displacementMap.channel),emissiveMapUv:Re&&v(b.emissiveMap.channel),metalnessMapUv:et&&v(b.metalnessMap.channel),roughnessMapUv:C&&v(b.roughnessMap.channel),anisotropyMapUv:re&&v(b.anisotropyMap.channel),clearcoatMapUv:se&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:Pe&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ne&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:me&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:Fe&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:ce&&v(b.sheenRoughnessMap.channel),specularMapUv:Ie&&v(b.specularMap.channel),specularColorMapUv:Le&&v(b.specularColorMap.channel),specularIntensityMapUv:tt&&v(b.specularIntensityMap.channel),transmissionMapUv:g&&v(b.transmissionMap.channel),thicknessMapUv:V&&v(b.thicknessMap.channel),alphaMapUv:G&&v(b.alphaMap.channel),vertexTangents:!!j.attributes.tangent&&(He||x),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!j.attributes.uv&&(ke||G),fog:!!K,useFog:b.fog===!0,fogExp2:!!K&&K.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:h,skinning:H.isSkinnedMesh===!0,morphTargets:j.morphAttributes.position!==void 0,morphNormals:j.morphAttributes.normal!==void 0,morphColors:j.morphAttributes.color!==void 0,morphTargetsCount:pe,morphTextureStride:Be,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:r.shadowMap.enabled&&P.length>0,shadowMapType:r.shadowMap.type,toneMapping:nt,decodeVideoTexture:ke&&b.map.isVideoTexture===!0&&Ye.getTransfer(b.map.colorSpace)===Ze,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===en,flipSided:b.side===Et,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:we&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:we&&b.extensions.multiDraw===!0&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return rt.vertexUv1s=l.has(1),rt.vertexUv2s=l.has(2),rt.vertexUv3s=l.has(3),l.clear(),rt}function d(b){const S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(const P in b.defines)S.push(P),S.push(b.defines[P]);return b.isRawShaderMaterial===!1&&(E(S,b),y(S,b),S.push(r.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function E(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function y(b,S){o.disableAll(),S.supportsVertexTextures&&o.enable(0),S.instancing&&o.enable(1),S.instancingColor&&o.enable(2),S.instancingMorph&&o.enable(3),S.matcap&&o.enable(4),S.envMap&&o.enable(5),S.normalMapObjectSpace&&o.enable(6),S.normalMapTangentSpace&&o.enable(7),S.clearcoat&&o.enable(8),S.iridescence&&o.enable(9),S.alphaTest&&o.enable(10),S.vertexColors&&o.enable(11),S.vertexAlphas&&o.enable(12),S.vertexUv1s&&o.enable(13),S.vertexUv2s&&o.enable(14),S.vertexUv3s&&o.enable(15),S.vertexTangents&&o.enable(16),S.anisotropy&&o.enable(17),S.alphaHash&&o.enable(18),S.batching&&o.enable(19),S.dispersion&&o.enable(20),S.batchingColor&&o.enable(21),b.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.skinning&&o.enable(4),S.morphTargets&&o.enable(5),S.morphNormals&&o.enable(6),S.morphColors&&o.enable(7),S.premultipliedAlpha&&o.enable(8),S.shadowMapEnabled&&o.enable(9),S.doubleSided&&o.enable(10),S.flipSided&&o.enable(11),S.useDepthPacking&&o.enable(12),S.dithering&&o.enable(13),S.transmission&&o.enable(14),S.sheen&&o.enable(15),S.opaque&&o.enable(16),S.pointsUvs&&o.enable(17),S.decodeVideoTexture&&o.enable(18),S.alphaToCoverage&&o.enable(19),b.push(o.mask)}function T(b){const S=_[b.type];let P;if(S){const X=Gt[S];P=Ru.clone(X.uniforms)}else P=b.uniforms;return P}function R(b,S){let P;for(let X=0,H=u.length;X<H;X++){const K=u[X];if(K.cacheKey===S){P=K,++P.usedTimes;break}}return P===void 0&&(P=new Hp(r,S,b,s),u.push(P)),P}function A(b){if(--b.usedTimes===0){const S=u.indexOf(b);u[S]=u[u.length-1],u.pop(),b.destroy()}}function w(b){c.remove(b)}function I(){c.dispose()}return{getParameters:p,getProgramCacheKey:d,getUniforms:T,acquireProgram:R,releaseProgram:A,releaseShaderCache:w,programs:u,dispose:I}}function Yp(){let r=new WeakMap;function e(s){let a=r.get(s);return a===void 0&&(a={},r.set(s,a)),a}function t(s){r.delete(s)}function n(s,a,o){r.get(s)[a]=o}function i(){r=new WeakMap}return{get:e,remove:t,update:n,dispose:i}}function qp(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.material.id!==e.material.id?r.material.id-e.material.id:r.z!==e.z?r.z-e.z:r.id-e.id}function mo(r,e){return r.groupOrder!==e.groupOrder?r.groupOrder-e.groupOrder:r.renderOrder!==e.renderOrder?r.renderOrder-e.renderOrder:r.z!==e.z?e.z-r.z:r.id-e.id}function go(){const r=[];let e=0;const t=[],n=[],i=[];function s(){e=0,t.length=0,n.length=0,i.length=0}function a(h,f,m,_,v,p){let d=r[e];return d===void 0?(d={id:h.id,object:h,geometry:f,material:m,groupOrder:_,renderOrder:h.renderOrder,z:v,group:p},r[e]=d):(d.id=h.id,d.object=h,d.geometry=f,d.material=m,d.groupOrder=_,d.renderOrder=h.renderOrder,d.z=v,d.group=p),e++,d}function o(h,f,m,_,v,p){const d=a(h,f,m,_,v,p);m.transmission>0?n.push(d):m.transparent===!0?i.push(d):t.push(d)}function c(h,f,m,_,v,p){const d=a(h,f,m,_,v,p);m.transmission>0?n.unshift(d):m.transparent===!0?i.unshift(d):t.unshift(d)}function l(h,f){t.length>1&&t.sort(h||qp),n.length>1&&n.sort(f||mo),i.length>1&&i.sort(f||mo)}function u(){for(let h=e,f=r.length;h<f;h++){const m=r[h];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:i,init:s,push:o,unshift:c,finish:u,sort:l}}function jp(){let r=new WeakMap;function e(n,i){const s=r.get(n);let a;return s===void 0?(a=new go,r.set(n,[a])):i>=s.length?(a=new go,s.push(a)):a=s[i],a}function t(){r=new WeakMap}return{get:e,dispose:t}}function Kp(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new Ae};break;case"SpotLight":t={position:new D,direction:new D,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":t={color:new Ae,position:new D,halfWidth:new D,halfHeight:new D};break}return r[e.id]=t,t}}}function Zp(){const r={};return{get:function(e){if(r[e.id]!==void 0)return r[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Me,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[e.id]=t,t}}}let Jp=0;function Qp(r,e){return(e.castShadow?2:0)-(r.castShadow?2:0)+(e.map?1:0)-(r.map?1:0)}function em(r){const e=new Kp,t=Zp(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new D);const i=new D,s=new Qe,a=new Qe;function o(l){let u=0,h=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let m=0,_=0,v=0,p=0,d=0,E=0,y=0,T=0,R=0,A=0,w=0;l.sort(Qp);for(let b=0,S=l.length;b<S;b++){const P=l[b],X=P.color,H=P.intensity,K=P.distance,j=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=X.r*H,h+=X.g*H,f+=X.b*H;else if(P.isLightProbe){for(let Y=0;Y<9;Y++)n.probe[Y].addScaledVector(P.sh.coefficients[Y],H);w++}else if(P.isDirectionalLight){const Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const $=P.shadow,W=t.get(P);W.shadowBias=$.bias,W.shadowNormalBias=$.normalBias,W.shadowRadius=$.radius,W.shadowMapSize=$.mapSize,n.directionalShadow[m]=W,n.directionalShadowMap[m]=j,n.directionalShadowMatrix[m]=P.shadow.matrix,E++}n.directional[m]=Y,m++}else if(P.isSpotLight){const Y=e.get(P);Y.position.setFromMatrixPosition(P.matrixWorld),Y.color.copy(X).multiplyScalar(H),Y.distance=K,Y.coneCos=Math.cos(P.angle),Y.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),Y.decay=P.decay,n.spot[v]=Y;const $=P.shadow;if(P.map&&(n.spotLightMap[R]=P.map,R++,$.updateMatrices(P),P.castShadow&&A++),n.spotLightMatrix[v]=$.matrix,P.castShadow){const W=t.get(P);W.shadowBias=$.bias,W.shadowNormalBias=$.normalBias,W.shadowRadius=$.radius,W.shadowMapSize=$.mapSize,n.spotShadow[v]=W,n.spotShadowMap[v]=j,T++}v++}else if(P.isRectAreaLight){const Y=e.get(P);Y.color.copy(X).multiplyScalar(H),Y.halfWidth.set(P.width*.5,0,0),Y.halfHeight.set(0,P.height*.5,0),n.rectArea[p]=Y,p++}else if(P.isPointLight){const Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity),Y.distance=P.distance,Y.decay=P.decay,P.castShadow){const $=P.shadow,W=t.get(P);W.shadowBias=$.bias,W.shadowNormalBias=$.normalBias,W.shadowRadius=$.radius,W.shadowMapSize=$.mapSize,W.shadowCameraNear=$.camera.near,W.shadowCameraFar=$.camera.far,n.pointShadow[_]=W,n.pointShadowMap[_]=j,n.pointShadowMatrix[_]=P.shadow.matrix,y++}n.point[_]=Y,_++}else if(P.isHemisphereLight){const Y=e.get(P);Y.skyColor.copy(P.color).multiplyScalar(H),Y.groundColor.copy(P.groundColor).multiplyScalar(H),n.hemi[d]=Y,d++}}p>0&&(r.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ae.LTC_FLOAT_1,n.rectAreaLTC2=ae.LTC_FLOAT_2):(n.rectAreaLTC1=ae.LTC_HALF_1,n.rectAreaLTC2=ae.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;const I=n.hash;(I.directionalLength!==m||I.pointLength!==_||I.spotLength!==v||I.rectAreaLength!==p||I.hemiLength!==d||I.numDirectionalShadows!==E||I.numPointShadows!==y||I.numSpotShadows!==T||I.numSpotMaps!==R||I.numLightProbes!==w)&&(n.directional.length=m,n.spot.length=v,n.rectArea.length=p,n.point.length=_,n.hemi.length=d,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.pointShadow.length=y,n.pointShadowMap.length=y,n.spotShadow.length=T,n.spotShadowMap.length=T,n.directionalShadowMatrix.length=E,n.pointShadowMatrix.length=y,n.spotLightMatrix.length=T+R-A,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=w,I.directionalLength=m,I.pointLength=_,I.spotLength=v,I.rectAreaLength=p,I.hemiLength=d,I.numDirectionalShadows=E,I.numPointShadows=y,I.numSpotShadows=T,I.numSpotMaps=R,I.numLightProbes=w,n.version=Jp++)}function c(l,u){let h=0,f=0,m=0,_=0,v=0;const p=u.matrixWorldInverse;for(let d=0,E=l.length;d<E;d++){const y=l[d];if(y.isDirectionalLight){const T=n.directional[h];T.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(i),T.direction.transformDirection(p),h++}else if(y.isSpotLight){const T=n.spot[m];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),T.direction.setFromMatrixPosition(y.matrixWorld),i.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(i),T.direction.transformDirection(p),m++}else if(y.isRectAreaLight){const T=n.rectArea[_];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),a.identity(),s.copy(y.matrixWorld),s.premultiply(p),a.extractRotation(s),T.halfWidth.set(y.width*.5,0,0),T.halfHeight.set(0,y.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),_++}else if(y.isPointLight){const T=n.point[f];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),f++}else if(y.isHemisphereLight){const T=n.hemi[v];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(p),v++}}}return{setup:o,setupView:c,state:n}}function _o(r){const e=new em(r),t=[],n=[];function i(u){l.camera=u,t.length=0,n.length=0}function s(u){t.push(u)}function a(u){n.push(u)}function o(){e.setup(t)}function c(u){e.setupView(t,u)}const l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:o,setupLightsView:c,pushLight:s,pushShadow:a}}function tm(r){let e=new WeakMap;function t(i,s=0){const a=e.get(i);let o;return a===void 0?(o=new _o(r),e.set(i,[o])):s>=a.length?(o=new _o(r),a.push(o)):o=a[s],o}function n(){e=new WeakMap}return{get:t,dispose:n}}class nm extends pi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Jl,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class im extends pi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const sm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,rm=`uniform sampler2D shadow_pass;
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
}`;function am(r,e,t){let n=new Fr;const i=new Me,s=new Me,a=new Je,o=new nm({depthPacking:Ql}),c=new im,l={},u=t.maxTextureSize,h={[_n]:Et,[Et]:_n,[en]:en},f=new xn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Me},radius:{value:4}},vertexShader:sm,fragmentShader:rm}),m=f.clone();m.defines.HORIZONTAL_PASS=1;const _=new Vt;_.setAttribute("position",new Tt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new St(_,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Po;let d=this.type;this.render=function(A,w,I){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;const b=r.getRenderTarget(),S=r.getActiveCubeFace(),P=r.getActiveMipmapLevel(),X=r.state;X.setBlending(mn),X.buffers.color.setClear(1,1,1,1),X.buffers.depth.setTest(!0),X.setScissorTest(!1);const H=d!==Qt&&this.type===Qt,K=d===Qt&&this.type!==Qt;for(let j=0,Y=A.length;j<Y;j++){const $=A[j],W=$.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;i.copy(W.mapSize);const le=W.getFrameExtents();if(i.multiply(le),s.copy(W.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(s.x=Math.floor(u/le.x),i.x=s.x*le.x,W.mapSize.x=s.x),i.y>u&&(s.y=Math.floor(u/le.y),i.y=s.y*le.y,W.mapSize.y=s.y)),W.map===null||H===!0||K===!0){const pe=this.type!==Qt?{minFilter:Ot,magFilter:Ot}:{};W.map!==null&&W.map.dispose(),W.map=new On(i.x,i.y,pe),W.map.texture.name=$.name+".shadowMap",W.camera.updateProjectionMatrix()}r.setRenderTarget(W.map),r.clear();const he=W.getViewportCount();for(let pe=0;pe<he;pe++){const Be=W.getViewport(pe);a.set(s.x*Be.x,s.y*Be.y,s.x*Be.z,s.y*Be.w),X.viewport(a),W.updateMatrices($,pe),n=W.getFrustum(),T(w,I,W.camera,$,this.type)}W.isPointLightShadow!==!0&&this.type===Qt&&E(W,I),W.needsUpdate=!1}d=this.type,p.needsUpdate=!1,r.setRenderTarget(b,S,P)};function E(A,w){const I=e.update(v);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,m.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new On(i.x,i.y)),f.uniforms.shadow_pass.value=A.map.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,r.setRenderTarget(A.mapPass),r.clear(),r.renderBufferDirect(w,null,I,f,v,null),m.uniforms.shadow_pass.value=A.mapPass.texture,m.uniforms.resolution.value=A.mapSize,m.uniforms.radius.value=A.radius,r.setRenderTarget(A.map),r.clear(),r.renderBufferDirect(w,null,I,m,v,null)}function y(A,w,I,b){let S=null;const P=I.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(P!==void 0)S=P;else if(S=I.isPointLight===!0?c:o,r.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const X=S.uuid,H=w.uuid;let K=l[X];K===void 0&&(K={},l[X]=K);let j=K[H];j===void 0&&(j=S.clone(),K[H]=j,w.addEventListener("dispose",R)),S=j}if(S.visible=w.visible,S.wireframe=w.wireframe,b===Qt?S.side=w.shadowSide!==null?w.shadowSide:w.side:S.side=w.shadowSide!==null?w.shadowSide:h[w.side],S.alphaMap=w.alphaMap,S.alphaTest=w.alphaTest,S.map=w.map,S.clipShadows=w.clipShadows,S.clippingPlanes=w.clippingPlanes,S.clipIntersection=w.clipIntersection,S.displacementMap=w.displacementMap,S.displacementScale=w.displacementScale,S.displacementBias=w.displacementBias,S.wireframeLinewidth=w.wireframeLinewidth,S.linewidth=w.linewidth,I.isPointLight===!0&&S.isMeshDistanceMaterial===!0){const X=r.properties.get(S);X.light=I}return S}function T(A,w,I,b,S){if(A.visible===!1)return;if(A.layers.test(w.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&S===Qt)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,A.matrixWorld);const H=e.update(A),K=A.material;if(Array.isArray(K)){const j=H.groups;for(let Y=0,$=j.length;Y<$;Y++){const W=j[Y],le=K[W.materialIndex];if(le&&le.visible){const he=y(A,le,b,S);A.onBeforeShadow(r,A,w,I,H,he,W),r.renderBufferDirect(I,null,H,he,A,W),A.onAfterShadow(r,A,w,I,H,he,W)}}}else if(K.visible){const j=y(A,K,b,S);A.onBeforeShadow(r,A,w,I,H,j,null),r.renderBufferDirect(I,null,H,j,A,null),A.onAfterShadow(r,A,w,I,H,j,null)}}const X=A.children;for(let H=0,K=X.length;H<K;H++)T(X[H],w,I,b,S)}function R(A){A.target.removeEventListener("dispose",R);for(const I in l){const b=l[I],S=A.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}function om(r){function e(){let g=!1;const V=new Je;let F=null;const G=new Je(0,0,0,0);return{setMask:function(J){F!==J&&!g&&(r.colorMask(J,J,J,J),F=J)},setLocked:function(J){g=J},setClear:function(J,ve,we,nt,rt){rt===!0&&(J*=nt,ve*=nt,we*=nt),V.set(J,ve,we,nt),G.equals(V)===!1&&(r.clearColor(J,ve,we,nt),G.copy(V))},reset:function(){g=!1,F=null,G.set(-1,0,0,0)}}}function t(){let g=!1,V=null,F=null,G=null;return{setTest:function(J){J?de(r.DEPTH_TEST):oe(r.DEPTH_TEST)},setMask:function(J){V!==J&&!g&&(r.depthMask(J),V=J)},setFunc:function(J){if(F!==J){switch(J){case Tl:r.depthFunc(r.NEVER);break;case wl:r.depthFunc(r.ALWAYS);break;case Al:r.depthFunc(r.LESS);break;case ms:r.depthFunc(r.LEQUAL);break;case Cl:r.depthFunc(r.EQUAL);break;case Rl:r.depthFunc(r.GEQUAL);break;case Pl:r.depthFunc(r.GREATER);break;case Il:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}F=J}},setLocked:function(J){g=J},setClear:function(J){G!==J&&(r.clearDepth(J),G=J)},reset:function(){g=!1,V=null,F=null,G=null}}}function n(){let g=!1,V=null,F=null,G=null,J=null,ve=null,we=null,nt=null,rt=null;return{setTest:function(We){g||(We?de(r.STENCIL_TEST):oe(r.STENCIL_TEST))},setMask:function(We){V!==We&&!g&&(r.stencilMask(We),V=We)},setFunc:function(We,at,ot){(F!==We||G!==at||J!==ot)&&(r.stencilFunc(We,at,ot),F=We,G=at,J=ot)},setOp:function(We,at,ot){(ve!==We||we!==at||nt!==ot)&&(r.stencilOp(We,at,ot),ve=We,we=at,nt=ot)},setLocked:function(We){g=We},setClear:function(We){rt!==We&&(r.clearStencil(We),rt=We)},reset:function(){g=!1,V=null,F=null,G=null,J=null,ve=null,we=null,nt=null,rt=null}}}const i=new e,s=new t,a=new n,o=new WeakMap,c=new WeakMap;let l={},u={},h=new WeakMap,f=[],m=null,_=!1,v=null,p=null,d=null,E=null,y=null,T=null,R=null,A=new Ae(0,0,0),w=0,I=!1,b=null,S=null,P=null,X=null,H=null;const K=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let j=!1,Y=0;const $=r.getParameter(r.VERSION);$.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec($)[1]),j=Y>=1):$.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),j=Y>=2);let W=null,le={};const he=r.getParameter(r.SCISSOR_BOX),pe=r.getParameter(r.VIEWPORT),Be=new Je().fromArray(he),Ge=new Je().fromArray(pe);function q(g,V,F,G){const J=new Uint8Array(4),ve=r.createTexture();r.bindTexture(g,ve),r.texParameteri(g,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(g,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let we=0;we<F;we++)g===r.TEXTURE_3D||g===r.TEXTURE_2D_ARRAY?r.texImage3D(V,0,r.RGBA,1,1,G,0,r.RGBA,r.UNSIGNED_BYTE,J):r.texImage2D(V+we,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,J);return ve}const te={};te[r.TEXTURE_2D]=q(r.TEXTURE_2D,r.TEXTURE_2D,1),te[r.TEXTURE_CUBE_MAP]=q(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),te[r.TEXTURE_2D_ARRAY]=q(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),te[r.TEXTURE_3D]=q(r.TEXTURE_3D,r.TEXTURE_3D,1,1),i.setClear(0,0,0,1),s.setClear(1),a.setClear(0),de(r.DEPTH_TEST),s.setFunc(ms),ye(!1),He(Jr),de(r.CULL_FACE),ze(mn);function de(g){l[g]!==!0&&(r.enable(g),l[g]=!0)}function oe(g){l[g]!==!1&&(r.disable(g),l[g]=!1)}function Ne(g,V){return u[g]!==V?(r.bindFramebuffer(g,V),u[g]=V,g===r.DRAW_FRAMEBUFFER&&(u[r.FRAMEBUFFER]=V),g===r.FRAMEBUFFER&&(u[r.DRAW_FRAMEBUFFER]=V),!0):!1}function Ce(g,V){let F=f,G=!1;if(g){F=h.get(V),F===void 0&&(F=[],h.set(V,F));const J=g.textures;if(F.length!==J.length||F[0]!==r.COLOR_ATTACHMENT0){for(let ve=0,we=J.length;ve<we;ve++)F[ve]=r.COLOR_ATTACHMENT0+ve;F.length=J.length,G=!0}}else F[0]!==r.BACK&&(F[0]=r.BACK,G=!0);G&&r.drawBuffers(F)}function ke(g){return m!==g?(r.useProgram(g),m=g,!0):!1}const L={[In]:r.FUNC_ADD,[cl]:r.FUNC_SUBTRACT,[ll]:r.FUNC_REVERSE_SUBTRACT};L[ul]=r.MIN,L[hl]=r.MAX;const Ve={[dl]:r.ZERO,[fl]:r.ONE,[pl]:r.SRC_COLOR,[xr]:r.SRC_ALPHA,[yl]:r.SRC_ALPHA_SATURATE,[vl]:r.DST_COLOR,[gl]:r.DST_ALPHA,[ml]:r.ONE_MINUS_SRC_COLOR,[yr]:r.ONE_MINUS_SRC_ALPHA,[xl]:r.ONE_MINUS_DST_COLOR,[_l]:r.ONE_MINUS_DST_ALPHA,[Sl]:r.CONSTANT_COLOR,[Ml]:r.ONE_MINUS_CONSTANT_COLOR,[El]:r.CONSTANT_ALPHA,[bl]:r.ONE_MINUS_CONSTANT_ALPHA};function ze(g,V,F,G,J,ve,we,nt,rt,We){if(g===mn){_===!0&&(oe(r.BLEND),_=!1);return}if(_===!1&&(de(r.BLEND),_=!0),g!==ol){if(g!==v||We!==I){if((p!==In||y!==In)&&(r.blendEquation(r.FUNC_ADD),p=In,y=In),We)switch(g){case ri:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case ps:r.blendFunc(r.ONE,r.ONE);break;case Qr:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case ea:r.blendFuncSeparate(r.ZERO,r.SRC_COLOR,r.ZERO,r.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",g);break}else switch(g){case ri:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case ps:r.blendFunc(r.SRC_ALPHA,r.ONE);break;case Qr:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case ea:r.blendFunc(r.ZERO,r.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",g);break}d=null,E=null,T=null,R=null,A.set(0,0,0),w=0,v=g,I=We}return}J=J||V,ve=ve||F,we=we||G,(V!==p||J!==y)&&(r.blendEquationSeparate(L[V],L[J]),p=V,y=J),(F!==d||G!==E||ve!==T||we!==R)&&(r.blendFuncSeparate(Ve[F],Ve[G],Ve[ve],Ve[we]),d=F,E=G,T=ve,R=we),(nt.equals(A)===!1||rt!==w)&&(r.blendColor(nt.r,nt.g,nt.b,rt),A.copy(nt),w=rt),v=g,I=!1}function Ke(g,V){g.side===en?oe(r.CULL_FACE):de(r.CULL_FACE);let F=g.side===Et;V&&(F=!F),ye(F),g.blending===ri&&g.transparent===!1?ze(mn):ze(g.blending,g.blendEquation,g.blendSrc,g.blendDst,g.blendEquationAlpha,g.blendSrcAlpha,g.blendDstAlpha,g.blendColor,g.blendAlpha,g.premultipliedAlpha),s.setFunc(g.depthFunc),s.setTest(g.depthTest),s.setMask(g.depthWrite),i.setMask(g.colorWrite);const G=g.stencilWrite;a.setTest(G),G&&(a.setMask(g.stencilWriteMask),a.setFunc(g.stencilFunc,g.stencilRef,g.stencilFuncMask),a.setOp(g.stencilFail,g.stencilZFail,g.stencilZPass)),Re(g.polygonOffset,g.polygonOffsetFactor,g.polygonOffsetUnits),g.alphaToCoverage===!0?de(r.SAMPLE_ALPHA_TO_COVERAGE):oe(r.SAMPLE_ALPHA_TO_COVERAGE)}function ye(g){b!==g&&(g?r.frontFace(r.CW):r.frontFace(r.CCW),b=g)}function He(g){g!==rl?(de(r.CULL_FACE),g!==S&&(g===Jr?r.cullFace(r.BACK):g===al?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):oe(r.CULL_FACE),S=g}function Oe(g){g!==P&&(j&&r.lineWidth(g),P=g)}function Re(g,V,F){g?(de(r.POLYGON_OFFSET_FILL),(X!==V||H!==F)&&(r.polygonOffset(V,F),X=V,H=F)):oe(r.POLYGON_OFFSET_FILL)}function et(g){g?de(r.SCISSOR_TEST):oe(r.SCISSOR_TEST)}function C(g){g===void 0&&(g=r.TEXTURE0+K-1),W!==g&&(r.activeTexture(g),W=g)}function x(g,V,F){F===void 0&&(W===null?F=r.TEXTURE0+K-1:F=W);let G=le[F];G===void 0&&(G={type:void 0,texture:void 0},le[F]=G),(G.type!==g||G.texture!==V)&&(W!==F&&(r.activeTexture(F),W=F),r.bindTexture(g,V||te[g]),G.type=g,G.texture=V)}function k(){const g=le[W];g!==void 0&&g.type!==void 0&&(r.bindTexture(g.type,null),g.type=void 0,g.texture=void 0)}function Z(){try{r.compressedTexImage2D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function Q(){try{r.compressedTexImage3D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function ee(){try{r.texSubImage2D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function _e(){try{r.texSubImage3D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function re(){try{r.compressedTexSubImage2D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function se(){try{r.compressedTexSubImage3D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function Pe(){try{r.texStorage2D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function ne(){try{r.texStorage3D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function me(){try{r.texImage2D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function Fe(){try{r.texImage3D.apply(r,arguments)}catch(g){console.error("THREE.WebGLState:",g)}}function Ee(g){Be.equals(g)===!1&&(r.scissor(g.x,g.y,g.z,g.w),Be.copy(g))}function ce(g){Ge.equals(g)===!1&&(r.viewport(g.x,g.y,g.z,g.w),Ge.copy(g))}function Ie(g,V){let F=c.get(V);F===void 0&&(F=new WeakMap,c.set(V,F));let G=F.get(g);G===void 0&&(G=r.getUniformBlockIndex(V,g.name),F.set(g,G))}function Le(g,V){const G=c.get(V).get(g);o.get(V)!==G&&(r.uniformBlockBinding(V,G,g.__bindingPointIndex),o.set(V,G))}function tt(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),l={},W=null,le={},u={},h=new WeakMap,f=[],m=null,_=!1,v=null,p=null,d=null,E=null,y=null,T=null,R=null,A=new Ae(0,0,0),w=0,I=!1,b=null,S=null,P=null,X=null,H=null,Be.set(0,0,r.canvas.width,r.canvas.height),Ge.set(0,0,r.canvas.width,r.canvas.height),i.reset(),s.reset(),a.reset()}return{buffers:{color:i,depth:s,stencil:a},enable:de,disable:oe,bindFramebuffer:Ne,drawBuffers:Ce,useProgram:ke,setBlending:ze,setMaterial:Ke,setFlipSided:ye,setCullFace:He,setLineWidth:Oe,setPolygonOffset:Re,setScissorTest:et,activeTexture:C,bindTexture:x,unbindTexture:k,compressedTexImage2D:Z,compressedTexImage3D:Q,texImage2D:me,texImage3D:Fe,updateUBOMapping:Ie,uniformBlockBinding:Le,texStorage2D:Pe,texStorage3D:ne,texSubImage2D:ee,texSubImage3D:_e,compressedTexSubImage2D:re,compressedTexSubImage3D:se,scissor:Ee,viewport:ce,reset:tt}}function cm(r,e,t,n,i,s,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Me,u=new WeakMap;let h;const f=new WeakMap;let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(C,x){return m?new OffscreenCanvas(C,x):Ss("canvas")}function v(C,x,k){let Z=1;const Q=et(C);if((Q.width>k||Q.height>k)&&(Z=k/Math.max(Q.width,Q.height)),Z<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const ee=Math.floor(Z*Q.width),_e=Math.floor(Z*Q.height);h===void 0&&(h=_(ee,_e));const re=x?_(ee,_e):h;return re.width=ee,re.height=_e,re.getContext("2d").drawImage(C,0,0,ee,_e),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+ee+"x"+_e+")."),re}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),C;return C}function p(C){return C.generateMipmaps&&C.minFilter!==Ot&&C.minFilter!==kt}function d(C){r.generateMipmap(C)}function E(C,x,k,Z,Q=!1){if(C!==null){if(r[C]!==void 0)return r[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let ee=x;if(x===r.RED&&(k===r.FLOAT&&(ee=r.R32F),k===r.HALF_FLOAT&&(ee=r.R16F),k===r.UNSIGNED_BYTE&&(ee=r.R8)),x===r.RED_INTEGER&&(k===r.UNSIGNED_BYTE&&(ee=r.R8UI),k===r.UNSIGNED_SHORT&&(ee=r.R16UI),k===r.UNSIGNED_INT&&(ee=r.R32UI),k===r.BYTE&&(ee=r.R8I),k===r.SHORT&&(ee=r.R16I),k===r.INT&&(ee=r.R32I)),x===r.RG&&(k===r.FLOAT&&(ee=r.RG32F),k===r.HALF_FLOAT&&(ee=r.RG16F),k===r.UNSIGNED_BYTE&&(ee=r.RG8)),x===r.RG_INTEGER&&(k===r.UNSIGNED_BYTE&&(ee=r.RG8UI),k===r.UNSIGNED_SHORT&&(ee=r.RG16UI),k===r.UNSIGNED_INT&&(ee=r.RG32UI),k===r.BYTE&&(ee=r.RG8I),k===r.SHORT&&(ee=r.RG16I),k===r.INT&&(ee=r.RG32I)),x===r.RGB&&k===r.UNSIGNED_INT_5_9_9_9_REV&&(ee=r.RGB9_E5),x===r.RGBA){const _e=Q?_s:Ye.getTransfer(Z);k===r.FLOAT&&(ee=r.RGBA32F),k===r.HALF_FLOAT&&(ee=r.RGBA16F),k===r.UNSIGNED_BYTE&&(ee=_e===Ze?r.SRGB8_ALPHA8:r.RGBA8),k===r.UNSIGNED_SHORT_4_4_4_4&&(ee=r.RGBA4),k===r.UNSIGNED_SHORT_5_5_5_1&&(ee=r.RGB5_A1)}return(ee===r.R16F||ee===r.R32F||ee===r.RG16F||ee===r.RG32F||ee===r.RGBA16F||ee===r.RGBA32F)&&e.get("EXT_color_buffer_float"),ee}function y(C,x){let k;return C?x===null||x===ui||x===hi?k=r.DEPTH24_STENCIL8:x===pn?k=r.DEPTH32F_STENCIL8:x===gs&&(k=r.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===ui||x===hi?k=r.DEPTH_COMPONENT24:x===pn?k=r.DEPTH_COMPONENT32F:x===gs&&(k=r.DEPTH_COMPONENT16),k}function T(C,x){return p(C)===!0||C.isFramebufferTexture&&C.minFilter!==Ot&&C.minFilter!==kt?Math.log2(Math.max(x.width,x.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?x.mipmaps.length:1}function R(C){const x=C.target;x.removeEventListener("dispose",R),w(x),x.isVideoTexture&&u.delete(x)}function A(C){const x=C.target;x.removeEventListener("dispose",A),b(x)}function w(C){const x=n.get(C);if(x.__webglInit===void 0)return;const k=C.source,Z=f.get(k);if(Z){const Q=Z[x.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&I(C),Object.keys(Z).length===0&&f.delete(k)}n.remove(C)}function I(C){const x=n.get(C);r.deleteTexture(x.__webglTexture);const k=C.source,Z=f.get(k);delete Z[x.__cacheKey],a.memory.textures--}function b(C){const x=n.get(C);if(C.depthTexture&&C.depthTexture.dispose(),C.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(x.__webglFramebuffer[Z]))for(let Q=0;Q<x.__webglFramebuffer[Z].length;Q++)r.deleteFramebuffer(x.__webglFramebuffer[Z][Q]);else r.deleteFramebuffer(x.__webglFramebuffer[Z]);x.__webglDepthbuffer&&r.deleteRenderbuffer(x.__webglDepthbuffer[Z])}else{if(Array.isArray(x.__webglFramebuffer))for(let Z=0;Z<x.__webglFramebuffer.length;Z++)r.deleteFramebuffer(x.__webglFramebuffer[Z]);else r.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&r.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&r.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let Z=0;Z<x.__webglColorRenderbuffer.length;Z++)x.__webglColorRenderbuffer[Z]&&r.deleteRenderbuffer(x.__webglColorRenderbuffer[Z]);x.__webglDepthRenderbuffer&&r.deleteRenderbuffer(x.__webglDepthRenderbuffer)}const k=C.textures;for(let Z=0,Q=k.length;Z<Q;Z++){const ee=n.get(k[Z]);ee.__webglTexture&&(r.deleteTexture(ee.__webglTexture),a.memory.textures--),n.remove(k[Z])}n.remove(C)}let S=0;function P(){S=0}function X(){const C=S;return C>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+i.maxTextures),S+=1,C}function H(C){const x=[];return x.push(C.wrapS),x.push(C.wrapT),x.push(C.wrapR||0),x.push(C.magFilter),x.push(C.minFilter),x.push(C.anisotropy),x.push(C.internalFormat),x.push(C.format),x.push(C.type),x.push(C.generateMipmaps),x.push(C.premultiplyAlpha),x.push(C.flipY),x.push(C.unpackAlignment),x.push(C.colorSpace),x.join()}function K(C,x){const k=n.get(C);if(C.isVideoTexture&&Oe(C),C.isRenderTargetTexture===!1&&C.version>0&&k.__version!==C.version){const Z=C.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Ge(k,C,x);return}}t.bindTexture(r.TEXTURE_2D,k.__webglTexture,r.TEXTURE0+x)}function j(C,x){const k=n.get(C);if(C.version>0&&k.__version!==C.version){Ge(k,C,x);return}t.bindTexture(r.TEXTURE_2D_ARRAY,k.__webglTexture,r.TEXTURE0+x)}function Y(C,x){const k=n.get(C);if(C.version>0&&k.__version!==C.version){Ge(k,C,x);return}t.bindTexture(r.TEXTURE_3D,k.__webglTexture,r.TEXTURE0+x)}function $(C,x){const k=n.get(C);if(C.version>0&&k.__version!==C.version){q(k,C,x);return}t.bindTexture(r.TEXTURE_CUBE_MAP,k.__webglTexture,r.TEXTURE0+x)}const W={[Er]:r.REPEAT,[Un]:r.CLAMP_TO_EDGE,[br]:r.MIRRORED_REPEAT},le={[Ot]:r.NEAREST,[Vl]:r.NEAREST_MIPMAP_NEAREST,[Fi]:r.NEAREST_MIPMAP_LINEAR,[kt]:r.LINEAR,[Os]:r.LINEAR_MIPMAP_NEAREST,[Nn]:r.LINEAR_MIPMAP_LINEAR},he={[tu]:r.NEVER,[ou]:r.ALWAYS,[nu]:r.LESS,[Vo]:r.LEQUAL,[iu]:r.EQUAL,[au]:r.GEQUAL,[su]:r.GREATER,[ru]:r.NOTEQUAL};function pe(C,x){if(x.type===pn&&e.has("OES_texture_float_linear")===!1&&(x.magFilter===kt||x.magFilter===Os||x.magFilter===Fi||x.magFilter===Nn||x.minFilter===kt||x.minFilter===Os||x.minFilter===Fi||x.minFilter===Nn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(C,r.TEXTURE_WRAP_S,W[x.wrapS]),r.texParameteri(C,r.TEXTURE_WRAP_T,W[x.wrapT]),(C===r.TEXTURE_3D||C===r.TEXTURE_2D_ARRAY)&&r.texParameteri(C,r.TEXTURE_WRAP_R,W[x.wrapR]),r.texParameteri(C,r.TEXTURE_MAG_FILTER,le[x.magFilter]),r.texParameteri(C,r.TEXTURE_MIN_FILTER,le[x.minFilter]),x.compareFunction&&(r.texParameteri(C,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(C,r.TEXTURE_COMPARE_FUNC,he[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===Ot||x.minFilter!==Fi&&x.minFilter!==Nn||x.type===pn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){const k=e.get("EXT_texture_filter_anisotropic");r.texParameterf(C,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,i.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function Be(C,x){let k=!1;C.__webglInit===void 0&&(C.__webglInit=!0,x.addEventListener("dispose",R));const Z=x.source;let Q=f.get(Z);Q===void 0&&(Q={},f.set(Z,Q));const ee=H(x);if(ee!==C.__cacheKey){Q[ee]===void 0&&(Q[ee]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,k=!0),Q[ee].usedTimes++;const _e=Q[C.__cacheKey];_e!==void 0&&(Q[C.__cacheKey].usedTimes--,_e.usedTimes===0&&I(x)),C.__cacheKey=ee,C.__webglTexture=Q[ee].texture}return k}function Ge(C,x,k){let Z=r.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(Z=r.TEXTURE_2D_ARRAY),x.isData3DTexture&&(Z=r.TEXTURE_3D);const Q=Be(C,x),ee=x.source;t.bindTexture(Z,C.__webglTexture,r.TEXTURE0+k);const _e=n.get(ee);if(ee.version!==_e.__version||Q===!0){t.activeTexture(r.TEXTURE0+k);const re=Ye.getPrimaries(Ye.workingColorSpace),se=x.colorSpace===fn?null:Ye.getPrimaries(x.colorSpace),Pe=x.colorSpace===fn||re===se?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,x.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,x.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe);let ne=v(x.image,!1,i.maxTextureSize);ne=Re(x,ne);const me=s.convert(x.format,x.colorSpace),Fe=s.convert(x.type);let Ee=E(x.internalFormat,me,Fe,x.colorSpace,x.isVideoTexture);pe(Z,x);let ce;const Ie=x.mipmaps,Le=x.isVideoTexture!==!0,tt=_e.__version===void 0||Q===!0,g=ee.dataReady,V=T(x,ne);if(x.isDepthTexture)Ee=y(x.format===di,x.type),tt&&(Le?t.texStorage2D(r.TEXTURE_2D,1,Ee,ne.width,ne.height):t.texImage2D(r.TEXTURE_2D,0,Ee,ne.width,ne.height,0,me,Fe,null));else if(x.isDataTexture)if(Ie.length>0){Le&&tt&&t.texStorage2D(r.TEXTURE_2D,V,Ee,Ie[0].width,Ie[0].height);for(let F=0,G=Ie.length;F<G;F++)ce=Ie[F],Le?g&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,me,Fe,ce.data):t.texImage2D(r.TEXTURE_2D,F,Ee,ce.width,ce.height,0,me,Fe,ce.data);x.generateMipmaps=!1}else Le?(tt&&t.texStorage2D(r.TEXTURE_2D,V,Ee,ne.width,ne.height),g&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,ne.width,ne.height,me,Fe,ne.data)):t.texImage2D(r.TEXTURE_2D,0,Ee,ne.width,ne.height,0,me,Fe,ne.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){Le&&tt&&t.texStorage3D(r.TEXTURE_2D_ARRAY,V,Ee,Ie[0].width,Ie[0].height,ne.depth);for(let F=0,G=Ie.length;F<G;F++)if(ce=Ie[F],x.format!==Xt)if(me!==null)if(Le){if(g)if(x.layerUpdates.size>0){for(const J of x.layerUpdates){const ve=ce.width*ce.height;t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,J,ce.width,ce.height,1,me,ce.data.slice(ve*J,ve*(J+1)),0,0)}x.clearLayerUpdates()}else t.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,0,ce.width,ce.height,ne.depth,me,ce.data,0,0)}else t.compressedTexImage3D(r.TEXTURE_2D_ARRAY,F,Ee,ce.width,ce.height,ne.depth,0,ce.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Le?g&&t.texSubImage3D(r.TEXTURE_2D_ARRAY,F,0,0,0,ce.width,ce.height,ne.depth,me,Fe,ce.data):t.texImage3D(r.TEXTURE_2D_ARRAY,F,Ee,ce.width,ce.height,ne.depth,0,me,Fe,ce.data)}else{Le&&tt&&t.texStorage2D(r.TEXTURE_2D,V,Ee,Ie[0].width,Ie[0].height);for(let F=0,G=Ie.length;F<G;F++)ce=Ie[F],x.format!==Xt?me!==null?Le?g&&t.compressedTexSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,me,ce.data):t.compressedTexImage2D(r.TEXTURE_2D,F,Ee,ce.width,ce.height,0,ce.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Le?g&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,ce.width,ce.height,me,Fe,ce.data):t.texImage2D(r.TEXTURE_2D,F,Ee,ce.width,ce.height,0,me,Fe,ce.data)}else if(x.isDataArrayTexture)if(Le){if(tt&&t.texStorage3D(r.TEXTURE_2D_ARRAY,V,Ee,ne.width,ne.height,ne.depth),g)if(x.layerUpdates.size>0){let F;switch(Fe){case r.UNSIGNED_BYTE:switch(me){case r.ALPHA:F=1;break;case r.LUMINANCE:F=1;break;case r.LUMINANCE_ALPHA:F=2;break;case r.RGB:F=3;break;case r.RGBA:F=4;break;default:throw new Error(`Unknown texel size for format ${me}.`)}break;case r.UNSIGNED_SHORT_4_4_4_4:case r.UNSIGNED_SHORT_5_5_5_1:case r.UNSIGNED_SHORT_5_6_5:F=1;break;default:throw new Error(`Unknown texel size for type ${Fe}.`)}const G=ne.width*ne.height*F;for(const J of x.layerUpdates)t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,J,ne.width,ne.height,1,me,Fe,ne.data.slice(G*J,G*(J+1)));x.clearLayerUpdates()}else t.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,ne.width,ne.height,ne.depth,me,Fe,ne.data)}else t.texImage3D(r.TEXTURE_2D_ARRAY,0,Ee,ne.width,ne.height,ne.depth,0,me,Fe,ne.data);else if(x.isData3DTexture)Le?(tt&&t.texStorage3D(r.TEXTURE_3D,V,Ee,ne.width,ne.height,ne.depth),g&&t.texSubImage3D(r.TEXTURE_3D,0,0,0,0,ne.width,ne.height,ne.depth,me,Fe,ne.data)):t.texImage3D(r.TEXTURE_3D,0,Ee,ne.width,ne.height,ne.depth,0,me,Fe,ne.data);else if(x.isFramebufferTexture){if(tt)if(Le)t.texStorage2D(r.TEXTURE_2D,V,Ee,ne.width,ne.height);else{let F=ne.width,G=ne.height;for(let J=0;J<V;J++)t.texImage2D(r.TEXTURE_2D,J,Ee,F,G,0,me,Fe,null),F>>=1,G>>=1}}else if(Ie.length>0){if(Le&&tt){const F=et(Ie[0]);t.texStorage2D(r.TEXTURE_2D,V,Ee,F.width,F.height)}for(let F=0,G=Ie.length;F<G;F++)ce=Ie[F],Le?g&&t.texSubImage2D(r.TEXTURE_2D,F,0,0,me,Fe,ce):t.texImage2D(r.TEXTURE_2D,F,Ee,me,Fe,ce);x.generateMipmaps=!1}else if(Le){if(tt){const F=et(ne);t.texStorage2D(r.TEXTURE_2D,V,Ee,F.width,F.height)}g&&t.texSubImage2D(r.TEXTURE_2D,0,0,0,me,Fe,ne)}else t.texImage2D(r.TEXTURE_2D,0,Ee,me,Fe,ne);p(x)&&d(Z),_e.__version=ee.version,x.onUpdate&&x.onUpdate(x)}C.__version=x.version}function q(C,x,k){if(x.image.length!==6)return;const Z=Be(C,x),Q=x.source;t.bindTexture(r.TEXTURE_CUBE_MAP,C.__webglTexture,r.TEXTURE0+k);const ee=n.get(Q);if(Q.version!==ee.__version||Z===!0){t.activeTexture(r.TEXTURE0+k);const _e=Ye.getPrimaries(Ye.workingColorSpace),re=x.colorSpace===fn?null:Ye.getPrimaries(x.colorSpace),se=x.colorSpace===fn||_e===re?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,x.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,x.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,se);const Pe=x.isCompressedTexture||x.image[0].isCompressedTexture,ne=x.image[0]&&x.image[0].isDataTexture,me=[];for(let G=0;G<6;G++)!Pe&&!ne?me[G]=v(x.image[G],!0,i.maxCubemapSize):me[G]=ne?x.image[G].image:x.image[G],me[G]=Re(x,me[G]);const Fe=me[0],Ee=s.convert(x.format,x.colorSpace),ce=s.convert(x.type),Ie=E(x.internalFormat,Ee,ce,x.colorSpace),Le=x.isVideoTexture!==!0,tt=ee.__version===void 0||Z===!0,g=Q.dataReady;let V=T(x,Fe);pe(r.TEXTURE_CUBE_MAP,x);let F;if(Pe){Le&&tt&&t.texStorage2D(r.TEXTURE_CUBE_MAP,V,Ie,Fe.width,Fe.height);for(let G=0;G<6;G++){F=me[G].mipmaps;for(let J=0;J<F.length;J++){const ve=F[J];x.format!==Xt?Ee!==null?Le?g&&t.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J,0,0,ve.width,ve.height,Ee,ve.data):t.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J,Ie,ve.width,ve.height,0,ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Le?g&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J,0,0,ve.width,ve.height,Ee,ce,ve.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J,Ie,ve.width,ve.height,0,Ee,ce,ve.data)}}}else{if(F=x.mipmaps,Le&&tt){F.length>0&&V++;const G=et(me[0]);t.texStorage2D(r.TEXTURE_CUBE_MAP,V,Ie,G.width,G.height)}for(let G=0;G<6;G++)if(ne){Le?g&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,0,0,me[G].width,me[G].height,Ee,ce,me[G].data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,Ie,me[G].width,me[G].height,0,Ee,ce,me[G].data);for(let J=0;J<F.length;J++){const we=F[J].image[G].image;Le?g&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J+1,0,0,we.width,we.height,Ee,ce,we.data):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J+1,Ie,we.width,we.height,0,Ee,ce,we.data)}}else{Le?g&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,0,0,Ee,ce,me[G]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,0,Ie,Ee,ce,me[G]);for(let J=0;J<F.length;J++){const ve=F[J];Le?g&&t.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J+1,0,0,Ee,ce,ve.image[G]):t.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+G,J+1,Ie,Ee,ce,ve.image[G])}}}p(x)&&d(r.TEXTURE_CUBE_MAP),ee.__version=Q.version,x.onUpdate&&x.onUpdate(x)}C.__version=x.version}function te(C,x,k,Z,Q,ee){const _e=s.convert(k.format,k.colorSpace),re=s.convert(k.type),se=E(k.internalFormat,_e,re,k.colorSpace);if(!n.get(x).__hasExternalTextures){const ne=Math.max(1,x.width>>ee),me=Math.max(1,x.height>>ee);Q===r.TEXTURE_3D||Q===r.TEXTURE_2D_ARRAY?t.texImage3D(Q,ee,se,ne,me,x.depth,0,_e,re,null):t.texImage2D(Q,ee,se,ne,me,0,_e,re,null)}t.bindFramebuffer(r.FRAMEBUFFER,C),He(x)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,Z,Q,n.get(k).__webglTexture,0,ye(x)):(Q===r.TEXTURE_2D||Q>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,Z,Q,n.get(k).__webglTexture,ee),t.bindFramebuffer(r.FRAMEBUFFER,null)}function de(C,x,k){if(r.bindRenderbuffer(r.RENDERBUFFER,C),x.depthBuffer){const Z=x.depthTexture,Q=Z&&Z.isDepthTexture?Z.type:null,ee=y(x.stencilBuffer,Q),_e=x.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,re=ye(x);He(x)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,re,ee,x.width,x.height):k?r.renderbufferStorageMultisample(r.RENDERBUFFER,re,ee,x.width,x.height):r.renderbufferStorage(r.RENDERBUFFER,ee,x.width,x.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,_e,r.RENDERBUFFER,C)}else{const Z=x.textures;for(let Q=0;Q<Z.length;Q++){const ee=Z[Q],_e=s.convert(ee.format,ee.colorSpace),re=s.convert(ee.type),se=E(ee.internalFormat,_e,re,ee.colorSpace),Pe=ye(x);k&&He(x)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,Pe,se,x.width,x.height):He(x)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Pe,se,x.width,x.height):r.renderbufferStorage(r.RENDERBUFFER,se,x.width,x.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function oe(C,x){if(x&&x.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(r.FRAMEBUFFER,C),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(x.depthTexture).__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),K(x.depthTexture,0);const Z=n.get(x.depthTexture).__webglTexture,Q=ye(x);if(x.depthTexture.format===ai)He(x)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0,Q):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,Z,0);else if(x.depthTexture.format===di)He(x)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0,Q):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function Ne(C){const x=n.get(C),k=C.isWebGLCubeRenderTarget===!0;if(C.depthTexture&&!x.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");oe(x.__webglFramebuffer,C)}else if(k){x.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)t.bindFramebuffer(r.FRAMEBUFFER,x.__webglFramebuffer[Z]),x.__webglDepthbuffer[Z]=r.createRenderbuffer(),de(x.__webglDepthbuffer[Z],C,!1)}else t.bindFramebuffer(r.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer=r.createRenderbuffer(),de(x.__webglDepthbuffer,C,!1);t.bindFramebuffer(r.FRAMEBUFFER,null)}function Ce(C,x,k){const Z=n.get(C);x!==void 0&&te(Z.__webglFramebuffer,C,C.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),k!==void 0&&Ne(C)}function ke(C){const x=C.texture,k=n.get(C),Z=n.get(x);C.addEventListener("dispose",A);const Q=C.textures,ee=C.isWebGLCubeRenderTarget===!0,_e=Q.length>1;if(_e||(Z.__webglTexture===void 0&&(Z.__webglTexture=r.createTexture()),Z.__version=x.version,a.memory.textures++),ee){k.__webglFramebuffer=[];for(let re=0;re<6;re++)if(x.mipmaps&&x.mipmaps.length>0){k.__webglFramebuffer[re]=[];for(let se=0;se<x.mipmaps.length;se++)k.__webglFramebuffer[re][se]=r.createFramebuffer()}else k.__webglFramebuffer[re]=r.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){k.__webglFramebuffer=[];for(let re=0;re<x.mipmaps.length;re++)k.__webglFramebuffer[re]=r.createFramebuffer()}else k.__webglFramebuffer=r.createFramebuffer();if(_e)for(let re=0,se=Q.length;re<se;re++){const Pe=n.get(Q[re]);Pe.__webglTexture===void 0&&(Pe.__webglTexture=r.createTexture(),a.memory.textures++)}if(C.samples>0&&He(C)===!1){k.__webglMultisampledFramebuffer=r.createFramebuffer(),k.__webglColorRenderbuffer=[],t.bindFramebuffer(r.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let re=0;re<Q.length;re++){const se=Q[re];k.__webglColorRenderbuffer[re]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,k.__webglColorRenderbuffer[re]);const Pe=s.convert(se.format,se.colorSpace),ne=s.convert(se.type),me=E(se.internalFormat,Pe,ne,se.colorSpace,C.isXRRenderTarget===!0),Fe=ye(C);r.renderbufferStorageMultisample(r.RENDERBUFFER,Fe,me,C.width,C.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+re,r.RENDERBUFFER,k.__webglColorRenderbuffer[re])}r.bindRenderbuffer(r.RENDERBUFFER,null),C.depthBuffer&&(k.__webglDepthRenderbuffer=r.createRenderbuffer(),de(k.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(r.FRAMEBUFFER,null)}}if(ee){t.bindTexture(r.TEXTURE_CUBE_MAP,Z.__webglTexture),pe(r.TEXTURE_CUBE_MAP,x);for(let re=0;re<6;re++)if(x.mipmaps&&x.mipmaps.length>0)for(let se=0;se<x.mipmaps.length;se++)te(k.__webglFramebuffer[re][se],C,x,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+re,se);else te(k.__webglFramebuffer[re],C,x,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+re,0);p(x)&&d(r.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(_e){for(let re=0,se=Q.length;re<se;re++){const Pe=Q[re],ne=n.get(Pe);t.bindTexture(r.TEXTURE_2D,ne.__webglTexture),pe(r.TEXTURE_2D,Pe),te(k.__webglFramebuffer,C,Pe,r.COLOR_ATTACHMENT0+re,r.TEXTURE_2D,0),p(Pe)&&d(r.TEXTURE_2D)}t.unbindTexture()}else{let re=r.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(re=C.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),t.bindTexture(re,Z.__webglTexture),pe(re,x),x.mipmaps&&x.mipmaps.length>0)for(let se=0;se<x.mipmaps.length;se++)te(k.__webglFramebuffer[se],C,x,r.COLOR_ATTACHMENT0,re,se);else te(k.__webglFramebuffer,C,x,r.COLOR_ATTACHMENT0,re,0);p(x)&&d(re),t.unbindTexture()}C.depthBuffer&&Ne(C)}function L(C){const x=C.textures;for(let k=0,Z=x.length;k<Z;k++){const Q=x[k];if(p(Q)){const ee=C.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:r.TEXTURE_2D,_e=n.get(Q).__webglTexture;t.bindTexture(ee,_e),d(ee),t.unbindTexture()}}}const Ve=[],ze=[];function Ke(C){if(C.samples>0){if(He(C)===!1){const x=C.textures,k=C.width,Z=C.height;let Q=r.COLOR_BUFFER_BIT;const ee=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,_e=n.get(C),re=x.length>1;if(re)for(let se=0;se<x.length;se++)t.bindFramebuffer(r.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.RENDERBUFFER,null),t.bindFramebuffer(r.FRAMEBUFFER,_e.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.TEXTURE_2D,null,0);t.bindFramebuffer(r.READ_FRAMEBUFFER,_e.__webglMultisampledFramebuffer),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,_e.__webglFramebuffer);for(let se=0;se<x.length;se++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(Q|=r.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(Q|=r.STENCIL_BUFFER_BIT)),re){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,_e.__webglColorRenderbuffer[se]);const Pe=n.get(x[se]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Pe,0)}r.blitFramebuffer(0,0,k,Z,0,0,k,Z,Q,r.NEAREST),c===!0&&(Ve.length=0,ze.length=0,Ve.push(r.COLOR_ATTACHMENT0+se),C.depthBuffer&&C.resolveDepthBuffer===!1&&(Ve.push(ee),ze.push(ee),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,ze)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,Ve))}if(t.bindFramebuffer(r.READ_FRAMEBUFFER,null),t.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),re)for(let se=0;se<x.length;se++){t.bindFramebuffer(r.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.RENDERBUFFER,_e.__webglColorRenderbuffer[se]);const Pe=n.get(x[se]).__webglTexture;t.bindFramebuffer(r.FRAMEBUFFER,_e.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+se,r.TEXTURE_2D,Pe,0)}t.bindFramebuffer(r.DRAW_FRAMEBUFFER,_e.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&c){const x=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[x])}}}function ye(C){return Math.min(i.maxSamples,C.samples)}function He(C){const x=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Oe(C){const x=a.render.frame;u.get(C)!==x&&(u.set(C,x),C.update())}function Re(C,x){const k=C.colorSpace,Z=C.format,Q=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||k!==yn&&k!==fn&&(Ye.getTransfer(k)===Ze?(Z!==Xt||Q!==vn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),x}function et(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=X,this.resetTextureUnits=P,this.setTexture2D=K,this.setTexture2DArray=j,this.setTexture3D=Y,this.setTextureCube=$,this.rebindTextures=Ce,this.setupRenderTarget=ke,this.updateRenderTargetMipmap=L,this.updateMultisampleRenderTarget=Ke,this.setupDepthRenderbuffer=Ne,this.setupFrameBufferTexture=te,this.useMultisampledRTT=He}function lm(r,e){function t(n,i=fn){let s;const a=Ye.getTransfer(i);if(n===vn)return r.UNSIGNED_BYTE;if(n===No)return r.UNSIGNED_SHORT_4_4_4_4;if(n===Oo)return r.UNSIGNED_SHORT_5_5_5_1;if(n===Wl)return r.UNSIGNED_INT_5_9_9_9_REV;if(n===Hl)return r.BYTE;if(n===Gl)return r.SHORT;if(n===gs)return r.UNSIGNED_SHORT;if(n===Uo)return r.INT;if(n===ui)return r.UNSIGNED_INT;if(n===pn)return r.FLOAT;if(n===ws)return r.HALF_FLOAT;if(n===Xl)return r.ALPHA;if(n===$l)return r.RGB;if(n===Xt)return r.RGBA;if(n===Yl)return r.LUMINANCE;if(n===ql)return r.LUMINANCE_ALPHA;if(n===ai)return r.DEPTH_COMPONENT;if(n===di)return r.DEPTH_STENCIL;if(n===jl)return r.RED;if(n===Fo)return r.RED_INTEGER;if(n===Kl)return r.RG;if(n===zo)return r.RG_INTEGER;if(n===Bo)return r.RGBA_INTEGER;if(n===Fs||n===zs||n===Bs||n===ks)if(a===Ze)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(n===Fs)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===zs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Bs)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ks)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(n===Fs)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===zs)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Bs)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ks)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ta||n===na||n===ia||n===sa)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(n===ta)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===na)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ia)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===sa)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ra||n===aa||n===oa)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(n===ra||n===aa)return a===Ze?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(n===oa)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ca||n===la||n===ua||n===ha||n===da||n===fa||n===pa||n===ma||n===ga||n===_a||n===va||n===xa||n===ya||n===Sa)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(n===ca)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===la)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ua)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ha)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===da)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fa)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===pa)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ma)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ga)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===_a)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===va)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===xa)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===ya)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Sa)return a===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Vs||n===Ma||n===Ea)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(n===Vs)return a===Ze?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ma)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ea)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Zl||n===ba||n===Ta||n===wa)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(n===Vs)return s.COMPRESSED_RED_RGTC1_EXT;if(n===ba)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ta)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===wa)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===hi?r.UNSIGNED_INT_24_8:r[n]!==void 0?r[n]:null}return{convert:t}}class um extends Dt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class Ti extends ft{constructor(){super(),this.isGroup=!0,this.type="Group"}}const hm={type:"move"};class fr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ti,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ti,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ti,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,s=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(const v of e.hand.values()){const p=t.getJointPose(v,n),d=this._getHandJoint(l,v);p!==null&&(d.matrix.fromArray(p.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=p.radius),d.visible=p!==null}const u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=u.position.distanceTo(h.position),m=.02,_=.005;l.inputState.pinching&&f>m+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&f<=m-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&s!==null&&(i=s),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(hm)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Ti;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}const dm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fm=`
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

}`;class pm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const i=new wt,s=e.properties.get(i);s.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new xn({vertexShader:dm,fragmentShader:fm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new St(new Di(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}}class mm extends zn{constructor(e,t){super();const n=this;let i=null,s=1,a=null,o="local-floor",c=1,l=null,u=null,h=null,f=null,m=null,_=null;const v=new pm,p=t.getContextAttributes();let d=null,E=null;const y=[],T=[],R=new Me;let A=null;const w=new Dt;w.layers.enable(1),w.viewport=new Je;const I=new Dt;I.layers.enable(2),I.viewport=new Je;const b=[w,I],S=new um;S.layers.enable(1),S.layers.enable(2);let P=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let te=y[q];return te===void 0&&(te=new fr,y[q]=te),te.getTargetRaySpace()},this.getControllerGrip=function(q){let te=y[q];return te===void 0&&(te=new fr,y[q]=te),te.getGripSpace()},this.getHand=function(q){let te=y[q];return te===void 0&&(te=new fr,y[q]=te),te.getHandSpace()};function H(q){const te=T.indexOf(q.inputSource);if(te===-1)return;const de=y[te];de!==void 0&&(de.update(q.inputSource,q.frame,l||a),de.dispatchEvent({type:q.type,data:q.inputSource}))}function K(){i.removeEventListener("select",H),i.removeEventListener("selectstart",H),i.removeEventListener("selectend",H),i.removeEventListener("squeeze",H),i.removeEventListener("squeezestart",H),i.removeEventListener("squeezeend",H),i.removeEventListener("end",K),i.removeEventListener("inputsourceschange",j);for(let q=0;q<y.length;q++){const te=T[q];te!==null&&(T[q]=null,y[q].disconnect(te))}P=null,X=null,v.reset(),e.setRenderTarget(d),m=null,f=null,h=null,i=null,E=null,Ge.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){s=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){o=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return h},this.getFrame=function(){return _},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(d=e.getRenderTarget(),i.addEventListener("select",H),i.addEventListener("selectstart",H),i.addEventListener("selectend",H),i.addEventListener("squeeze",H),i.addEventListener("squeezestart",H),i.addEventListener("squeezeend",H),i.addEventListener("end",K),i.addEventListener("inputsourceschange",j),p.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(R),i.renderState.layers===void 0){const te={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:s};m=new XRWebGLLayer(i,t,te),i.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),E=new On(m.framebufferWidth,m.framebufferHeight,{format:Xt,type:vn,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil})}else{let te=null,de=null,oe=null;p.depth&&(oe=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,te=p.stencil?di:ai,de=p.stencil?hi:ui);const Ne={colorFormat:t.RGBA8,depthFormat:oe,scaleFactor:s};h=new XRWebGLBinding(i,t),f=h.createProjectionLayer(Ne),i.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),E=new On(f.textureWidth,f.textureHeight,{format:Xt,type:vn,depthTexture:new ec(f.textureWidth,f.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,te),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await i.requestReferenceSpace(o),Ge.setContext(i),Ge.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode};function j(q){for(let te=0;te<q.removed.length;te++){const de=q.removed[te],oe=T.indexOf(de);oe>=0&&(T[oe]=null,y[oe].disconnect(de))}for(let te=0;te<q.added.length;te++){const de=q.added[te];let oe=T.indexOf(de);if(oe===-1){for(let Ce=0;Ce<y.length;Ce++)if(Ce>=T.length){T.push(de),oe=Ce;break}else if(T[Ce]===null){T[Ce]=de,oe=Ce;break}if(oe===-1)break}const Ne=y[oe];Ne&&Ne.connect(de)}}const Y=new D,$=new D;function W(q,te,de){Y.setFromMatrixPosition(te.matrixWorld),$.setFromMatrixPosition(de.matrixWorld);const oe=Y.distanceTo($),Ne=te.projectionMatrix.elements,Ce=de.projectionMatrix.elements,ke=Ne[14]/(Ne[10]-1),L=Ne[14]/(Ne[10]+1),Ve=(Ne[9]+1)/Ne[5],ze=(Ne[9]-1)/Ne[5],Ke=(Ne[8]-1)/Ne[0],ye=(Ce[8]+1)/Ce[0],He=ke*Ke,Oe=ke*ye,Re=oe/(-Ke+ye),et=Re*-Ke;te.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(et),q.translateZ(Re),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert();const C=ke+Re,x=L+Re,k=He-et,Z=Oe+(oe-et),Q=Ve*L/x*C,ee=ze*L/x*C;q.projectionMatrix.makePerspective(k,Z,Q,ee,C,x),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}function le(q,te){te===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(te.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;v.texture!==null&&(q.near=v.depthNear,q.far=v.depthFar),S.near=I.near=w.near=q.near,S.far=I.far=w.far=q.far,(P!==S.near||X!==S.far)&&(i.updateRenderState({depthNear:S.near,depthFar:S.far}),P=S.near,X=S.far,w.near=P,w.far=X,I.near=P,I.far=X,w.updateProjectionMatrix(),I.updateProjectionMatrix(),q.updateProjectionMatrix());const te=q.parent,de=S.cameras;le(S,te);for(let oe=0;oe<de.length;oe++)le(de[oe],te);de.length===2?W(S,w,I):S.projectionMatrix.copy(w.projectionMatrix),he(q,S,te)};function he(q,te,de){de===null?q.matrix.copy(te.matrixWorld):(q.matrix.copy(de.matrixWorld),q.matrix.invert(),q.matrix.multiply(te.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(te.projectionMatrix),q.projectionMatrixInverse.copy(te.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=Tr*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(f===null&&m===null))return c},this.setFoveation=function(q){c=q,f!==null&&(f.fixedFoveation=q),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=q)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(S)};let pe=null;function Be(q,te){if(u=te.getViewerPose(l||a),_=te,u!==null){const de=u.views;m!==null&&(e.setRenderTargetFramebuffer(E,m.framebuffer),e.setRenderTarget(E));let oe=!1;de.length!==S.cameras.length&&(S.cameras.length=0,oe=!0);for(let Ce=0;Ce<de.length;Ce++){const ke=de[Ce];let L=null;if(m!==null)L=m.getViewport(ke);else{const ze=h.getViewSubImage(f,ke);L=ze.viewport,Ce===0&&(e.setRenderTargetTextures(E,ze.colorTexture,f.ignoreDepthValues?void 0:ze.depthStencilTexture),e.setRenderTarget(E))}let Ve=b[Ce];Ve===void 0&&(Ve=new Dt,Ve.layers.enable(Ce),Ve.viewport=new Je,b[Ce]=Ve),Ve.matrix.fromArray(ke.transform.matrix),Ve.matrix.decompose(Ve.position,Ve.quaternion,Ve.scale),Ve.projectionMatrix.fromArray(ke.projectionMatrix),Ve.projectionMatrixInverse.copy(Ve.projectionMatrix).invert(),Ve.viewport.set(L.x,L.y,L.width,L.height),Ce===0&&(S.matrix.copy(Ve.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),oe===!0&&S.cameras.push(Ve)}const Ne=i.enabledFeatures;if(Ne&&Ne.includes("depth-sensing")){const Ce=h.getDepthInformation(de[0]);Ce&&Ce.isValid&&Ce.texture&&v.init(e,Ce,i.renderState)}}for(let de=0;de<y.length;de++){const oe=T[de],Ne=y[de];oe!==null&&Ne!==void 0&&Ne.update(oe,te,l||a)}pe&&pe(q,te),te.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:te}),_=null}const Ge=new Jo;Ge.setAnimationLoop(Be),this.setAnimationLoop=function(q){pe=q},this.dispose=function(){}}}const Rn=new $t,gm=new Qe;function _m(r,e){function t(p,d){p.matrixAutoUpdate===!0&&p.updateMatrix(),d.value.copy(p.matrix)}function n(p,d){d.color.getRGB(p.fogColor.value,jo(r)),d.isFog?(p.fogNear.value=d.near,p.fogFar.value=d.far):d.isFogExp2&&(p.fogDensity.value=d.density)}function i(p,d,E,y,T){d.isMeshBasicMaterial||d.isMeshLambertMaterial?s(p,d):d.isMeshToonMaterial?(s(p,d),h(p,d)):d.isMeshPhongMaterial?(s(p,d),u(p,d)):d.isMeshStandardMaterial?(s(p,d),f(p,d),d.isMeshPhysicalMaterial&&m(p,d,T)):d.isMeshMatcapMaterial?(s(p,d),_(p,d)):d.isMeshDepthMaterial?s(p,d):d.isMeshDistanceMaterial?(s(p,d),v(p,d)):d.isMeshNormalMaterial?s(p,d):d.isLineBasicMaterial?(a(p,d),d.isLineDashedMaterial&&o(p,d)):d.isPointsMaterial?c(p,d,E,y):d.isSpriteMaterial?l(p,d):d.isShadowMaterial?(p.color.value.copy(d.color),p.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function s(p,d){p.opacity.value=d.opacity,d.color&&p.diffuse.value.copy(d.color),d.emissive&&p.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.bumpMap&&(p.bumpMap.value=d.bumpMap,t(d.bumpMap,p.bumpMapTransform),p.bumpScale.value=d.bumpScale,d.side===Et&&(p.bumpScale.value*=-1)),d.normalMap&&(p.normalMap.value=d.normalMap,t(d.normalMap,p.normalMapTransform),p.normalScale.value.copy(d.normalScale),d.side===Et&&p.normalScale.value.negate()),d.displacementMap&&(p.displacementMap.value=d.displacementMap,t(d.displacementMap,p.displacementMapTransform),p.displacementScale.value=d.displacementScale,p.displacementBias.value=d.displacementBias),d.emissiveMap&&(p.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,p.emissiveMapTransform)),d.specularMap&&(p.specularMap.value=d.specularMap,t(d.specularMap,p.specularMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest);const E=e.get(d),y=E.envMap,T=E.envMapRotation;y&&(p.envMap.value=y,Rn.copy(T),Rn.x*=-1,Rn.y*=-1,Rn.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Rn.y*=-1,Rn.z*=-1),p.envMapRotation.value.setFromMatrix4(gm.makeRotationFromEuler(Rn)),p.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=d.reflectivity,p.ior.value=d.ior,p.refractionRatio.value=d.refractionRatio),d.lightMap&&(p.lightMap.value=d.lightMap,p.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,p.lightMapTransform)),d.aoMap&&(p.aoMap.value=d.aoMap,p.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,p.aoMapTransform))}function a(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform))}function o(p,d){p.dashSize.value=d.dashSize,p.totalSize.value=d.dashSize+d.gapSize,p.scale.value=d.scale}function c(p,d,E,y){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.size.value=d.size*E,p.scale.value=y*.5,d.map&&(p.map.value=d.map,t(d.map,p.uvTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function l(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.rotation.value=d.rotation,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function u(p,d){p.specular.value.copy(d.specular),p.shininess.value=Math.max(d.shininess,1e-4)}function h(p,d){d.gradientMap&&(p.gradientMap.value=d.gradientMap)}function f(p,d){p.metalness.value=d.metalness,d.metalnessMap&&(p.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,p.metalnessMapTransform)),p.roughness.value=d.roughness,d.roughnessMap&&(p.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,p.roughnessMapTransform)),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)}function m(p,d,E){p.ior.value=d.ior,d.sheen>0&&(p.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),p.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(p.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,p.sheenColorMapTransform)),d.sheenRoughnessMap&&(p.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,p.sheenRoughnessMapTransform))),d.clearcoat>0&&(p.clearcoat.value=d.clearcoat,p.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(p.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,p.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(p.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Et&&p.clearcoatNormalScale.value.negate())),d.dispersion>0&&(p.dispersion.value=d.dispersion),d.iridescence>0&&(p.iridescence.value=d.iridescence,p.iridescenceIOR.value=d.iridescenceIOR,p.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(p.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,p.iridescenceMapTransform)),d.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),d.transmission>0&&(p.transmission.value=d.transmission,p.transmissionSamplerMap.value=E.texture,p.transmissionSamplerSize.value.set(E.width,E.height),d.transmissionMap&&(p.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,p.transmissionMapTransform)),p.thickness.value=d.thickness,d.thicknessMap&&(p.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=d.attenuationDistance,p.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(p.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(p.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=d.specularIntensity,p.specularColor.value.copy(d.specularColor),d.specularColorMap&&(p.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,p.specularColorMapTransform)),d.specularIntensityMap&&(p.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,d){d.matcap&&(p.matcap.value=d.matcap)}function v(p,d){const E=e.get(d).light;p.referencePosition.value.setFromMatrixPosition(E.matrixWorld),p.nearDistance.value=E.shadow.camera.near,p.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function vm(r,e,t,n){let i={},s={},a=[];const o=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function c(E,y){const T=y.program;n.uniformBlockBinding(E,T)}function l(E,y){let T=i[E.id];T===void 0&&(_(E),T=u(E),i[E.id]=T,E.addEventListener("dispose",p));const R=y.program;n.updateUBOMapping(E,R);const A=e.render.frame;s[E.id]!==A&&(f(E),s[E.id]=A)}function u(E){const y=h();E.__bindingPointIndex=y;const T=r.createBuffer(),R=E.__size,A=E.usage;return r.bindBuffer(r.UNIFORM_BUFFER,T),r.bufferData(r.UNIFORM_BUFFER,R,A),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,y,T),T}function h(){for(let E=0;E<o;E++)if(a.indexOf(E)===-1)return a.push(E),E;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(E){const y=i[E.id],T=E.uniforms,R=E.__cache;r.bindBuffer(r.UNIFORM_BUFFER,y);for(let A=0,w=T.length;A<w;A++){const I=Array.isArray(T[A])?T[A]:[T[A]];for(let b=0,S=I.length;b<S;b++){const P=I[b];if(m(P,A,b,R)===!0){const X=P.__offset,H=Array.isArray(P.value)?P.value:[P.value];let K=0;for(let j=0;j<H.length;j++){const Y=H[j],$=v(Y);typeof Y=="number"||typeof Y=="boolean"?(P.__data[0]=Y,r.bufferSubData(r.UNIFORM_BUFFER,X+K,P.__data)):Y.isMatrix3?(P.__data[0]=Y.elements[0],P.__data[1]=Y.elements[1],P.__data[2]=Y.elements[2],P.__data[3]=0,P.__data[4]=Y.elements[3],P.__data[5]=Y.elements[4],P.__data[6]=Y.elements[5],P.__data[7]=0,P.__data[8]=Y.elements[6],P.__data[9]=Y.elements[7],P.__data[10]=Y.elements[8],P.__data[11]=0):(Y.toArray(P.__data,K),K+=$.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,X,P.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)}function m(E,y,T,R){const A=E.value,w=y+"_"+T;if(R[w]===void 0)return typeof A=="number"||typeof A=="boolean"?R[w]=A:R[w]=A.clone(),!0;{const I=R[w];if(typeof A=="number"||typeof A=="boolean"){if(I!==A)return R[w]=A,!0}else if(I.equals(A)===!1)return I.copy(A),!0}return!1}function _(E){const y=E.uniforms;let T=0;const R=16;for(let w=0,I=y.length;w<I;w++){const b=Array.isArray(y[w])?y[w]:[y[w]];for(let S=0,P=b.length;S<P;S++){const X=b[S],H=Array.isArray(X.value)?X.value:[X.value];for(let K=0,j=H.length;K<j;K++){const Y=H[K],$=v(Y),W=T%R;W!==0&&R-W<$.boundary&&(T+=R-W),X.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),X.__offset=T,T+=$.storage}}}const A=T%R;return A>0&&(T+=R-A),E.__size=T,E.__cache={},this}function v(E){const y={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(y.boundary=4,y.storage=4):E.isVector2?(y.boundary=8,y.storage=8):E.isVector3||E.isColor?(y.boundary=16,y.storage=12):E.isVector4?(y.boundary=16,y.storage=16):E.isMatrix3?(y.boundary=48,y.storage=48):E.isMatrix4?(y.boundary=64,y.storage=64):E.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",E),y}function p(E){const y=E.target;y.removeEventListener("dispose",p);const T=a.indexOf(y.__bindingPointIndex);a.splice(T,1),r.deleteBuffer(i[y.id]),delete i[y.id],delete s[y.id]}function d(){for(const E in i)r.deleteBuffer(i[E]);a=[],i={},s={}}return{bind:c,update:l,dispose:d}}class xm{constructor(e={}){const{canvas:t=uu(),context:n=null,depth:i=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const m=new Uint32Array(4),_=new Int32Array(4);let v=null,p=null;const d=[],E=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ht,this.toneMapping=gn,this.toneMappingExposure=1;const y=this;let T=!1,R=0,A=0,w=null,I=-1,b=null;const S=new Je,P=new Je;let X=null;const H=new Ae(0);let K=0,j=t.width,Y=t.height,$=1,W=null,le=null;const he=new Je(0,0,j,Y),pe=new Je(0,0,j,Y);let Be=!1;const Ge=new Fr;let q=!1,te=!1;const de=new Qe,oe=new D,Ne={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ce=!1;function ke(){return w===null?$:1}let L=n;function Ve(M,U){return t.getContext(M,U)}try{const M={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Ur}`),t.addEventListener("webglcontextlost",V,!1),t.addEventListener("webglcontextrestored",F,!1),t.addEventListener("webglcontextcreationerror",G,!1),L===null){const U="webgl2";if(L=Ve(U,M),L===null)throw Ve(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(M){throw console.error("THREE.WebGLRenderer: "+M.message),M}let ze,Ke,ye,He,Oe,Re,et,C,x,k,Z,Q,ee,_e,re,se,Pe,ne,me,Fe,Ee,ce,Ie,Le;function tt(){ze=new Af(L),ze.init(),ce=new lm(L,ze),Ke=new Sf(L,ze,e,ce),ye=new om(L),He=new Pf(L),Oe=new Yp,Re=new cm(L,ze,ye,Oe,Ke,ce,He),et=new Ef(y),C=new wf(y),x=new Ou(L),Ie=new xf(L,x),k=new Cf(L,x,He,Ie),Z=new Lf(L,k,x,He),me=new If(L,Ke,Re),se=new Mf(Oe),Q=new $p(y,et,C,ze,Ke,Ie,se),ee=new _m(y,Oe),_e=new jp,re=new tm(ze),ne=new vf(y,et,C,ye,Z,f,c),Pe=new am(y,Z,Ke),Le=new vm(L,He,Ke,ye),Fe=new yf(L,ze,He),Ee=new Rf(L,ze,He),He.programs=Q.programs,y.capabilities=Ke,y.extensions=ze,y.properties=Oe,y.renderLists=_e,y.shadowMap=Pe,y.state=ye,y.info=He}tt();const g=new mm(y,L);this.xr=g,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const M=ze.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){const M=ze.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return $},this.setPixelRatio=function(M){M!==void 0&&($=M,this.setSize(j,Y,!1))},this.getSize=function(M){return M.set(j,Y)},this.setSize=function(M,U,z=!0){if(g.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}j=M,Y=U,t.width=Math.floor(M*$),t.height=Math.floor(U*$),z===!0&&(t.style.width=M+"px",t.style.height=U+"px"),this.setViewport(0,0,M,U)},this.getDrawingBufferSize=function(M){return M.set(j*$,Y*$).floor()},this.setDrawingBufferSize=function(M,U,z){j=M,Y=U,$=z,t.width=Math.floor(M*z),t.height=Math.floor(U*z),this.setViewport(0,0,M,U)},this.getCurrentViewport=function(M){return M.copy(S)},this.getViewport=function(M){return M.copy(he)},this.setViewport=function(M,U,z,B){M.isVector4?he.set(M.x,M.y,M.z,M.w):he.set(M,U,z,B),ye.viewport(S.copy(he).multiplyScalar($).round())},this.getScissor=function(M){return M.copy(pe)},this.setScissor=function(M,U,z,B){M.isVector4?pe.set(M.x,M.y,M.z,M.w):pe.set(M,U,z,B),ye.scissor(P.copy(pe).multiplyScalar($).round())},this.getScissorTest=function(){return Be},this.setScissorTest=function(M){ye.setScissorTest(Be=M)},this.setOpaqueSort=function(M){W=M},this.setTransparentSort=function(M){le=M},this.getClearColor=function(M){return M.copy(ne.getClearColor())},this.setClearColor=function(){ne.setClearColor.apply(ne,arguments)},this.getClearAlpha=function(){return ne.getClearAlpha()},this.setClearAlpha=function(){ne.setClearAlpha.apply(ne,arguments)},this.clear=function(M=!0,U=!0,z=!0){let B=0;if(M){let O=!1;if(w!==null){const ie=w.texture.format;O=ie===Bo||ie===zo||ie===Fo}if(O){const ie=w.texture.type,ue=ie===vn||ie===ui||ie===gs||ie===hi||ie===No||ie===Oo,fe=ne.getClearColor(),ge=ne.getClearAlpha(),be=fe.r,Te=fe.g,Se=fe.b;ue?(m[0]=be,m[1]=Te,m[2]=Se,m[3]=ge,L.clearBufferuiv(L.COLOR,0,m)):(_[0]=be,_[1]=Te,_[2]=Se,_[3]=ge,L.clearBufferiv(L.COLOR,0,_))}else B|=L.COLOR_BUFFER_BIT}U&&(B|=L.DEPTH_BUFFER_BIT),z&&(B|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",V,!1),t.removeEventListener("webglcontextrestored",F,!1),t.removeEventListener("webglcontextcreationerror",G,!1),_e.dispose(),re.dispose(),Oe.dispose(),et.dispose(),C.dispose(),Z.dispose(),Ie.dispose(),Le.dispose(),Q.dispose(),g.dispose(),g.removeEventListener("sessionstart",at),g.removeEventListener("sessionend",ot),Ct.stop()};function V(M){M.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function F(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;const M=He.autoReset,U=Pe.enabled,z=Pe.autoUpdate,B=Pe.needsUpdate,O=Pe.type;tt(),He.autoReset=M,Pe.enabled=U,Pe.autoUpdate=z,Pe.needsUpdate=B,Pe.type=O}function G(M){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function J(M){const U=M.target;U.removeEventListener("dispose",J),ve(U)}function ve(M){we(M),Oe.remove(M)}function we(M){const U=Oe.get(M).programs;U!==void 0&&(U.forEach(function(z){Q.releaseProgram(z)}),M.isShaderMaterial&&Q.releaseShaderCache(M))}this.renderBufferDirect=function(M,U,z,B,O,ie){U===null&&(U=Ne);const ue=O.isMesh&&O.matrixWorld.determinant()<0,fe=fc(M,U,z,B,O);ye.setMaterial(B,ue);let ge=z.index,be=1;if(B.wireframe===!0){if(ge=k.getWireframeAttribute(z),ge===void 0)return;be=2}const Te=z.drawRange,Se=z.attributes.position;let Xe=Te.start*be,it=(Te.start+Te.count)*be;ie!==null&&(Xe=Math.max(Xe,ie.start*be),it=Math.min(it,(ie.start+ie.count)*be)),ge!==null?(Xe=Math.max(Xe,0),it=Math.min(it,ge.count)):Se!=null&&(Xe=Math.max(Xe,0),it=Math.min(it,Se.count));const st=it-Xe;if(st<0||st===1/0)return;Ie.setup(O,B,fe,z,ge);let Pt,$e=Fe;if(ge!==null&&(Pt=x.get(ge),$e=Ee,$e.setIndex(Pt)),O.isMesh)B.wireframe===!0?(ye.setLineWidth(B.wireframeLinewidth*ke()),$e.setMode(L.LINES)):$e.setMode(L.TRIANGLES);else if(O.isLine){let xe=B.linewidth;xe===void 0&&(xe=1),ye.setLineWidth(xe*ke()),O.isLineSegments?$e.setMode(L.LINES):O.isLineLoop?$e.setMode(L.LINE_LOOP):$e.setMode(L.LINE_STRIP)}else O.isPoints?$e.setMode(L.POINTS):O.isSprite&&$e.setMode(L.TRIANGLES);if(O.isBatchedMesh)O._multiDrawInstances!==null?$e.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances):$e.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else if(O.isInstancedMesh)$e.renderInstances(Xe,st,O.count);else if(z.isInstancedBufferGeometry){const xe=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,vt=Math.min(z.instanceCount,xe);$e.renderInstances(Xe,st,vt)}else $e.render(Xe,st)};function nt(M,U,z){M.transparent===!0&&M.side===en&&M.forceSinglePass===!1?(M.side=Et,M.needsUpdate=!0,Ui(M,U,z),M.side=_n,M.needsUpdate=!0,Ui(M,U,z),M.side=en):Ui(M,U,z)}this.compile=function(M,U,z=null){z===null&&(z=M),p=re.get(z),p.init(U),E.push(p),z.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),M!==z&&M.traverseVisible(function(O){O.isLight&&O.layers.test(U.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();const B=new Set;return M.traverse(function(O){const ie=O.material;if(ie)if(Array.isArray(ie))for(let ue=0;ue<ie.length;ue++){const fe=ie[ue];nt(fe,z,O),B.add(fe)}else nt(ie,z,O),B.add(ie)}),E.pop(),p=null,B},this.compileAsync=function(M,U,z=null){const B=this.compile(M,U,z);return new Promise(O=>{function ie(){if(B.forEach(function(ue){Oe.get(ue).currentProgram.isReady()&&B.delete(ue)}),B.size===0){O(M);return}setTimeout(ie,10)}ze.get("KHR_parallel_shader_compile")!==null?ie():setTimeout(ie,10)})};let rt=null;function We(M){rt&&rt(M)}function at(){Ct.stop()}function ot(){Ct.start()}const Ct=new Jo;Ct.setAnimationLoop(We),typeof self<"u"&&Ct.setContext(self),this.setAnimationLoop=function(M){rt=M,g.setAnimationLoop(M),M===null?Ct.stop():Ct.start()},g.addEventListener("sessionstart",at),g.addEventListener("sessionend",ot),this.render=function(M,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),g.enabled===!0&&g.isPresenting===!0&&(g.cameraAutoUpdate===!0&&g.updateCamera(U),U=g.getCamera()),M.isScene===!0&&M.onBeforeRender(y,M,U,w),p=re.get(M,E.length),p.init(U),E.push(p),de.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),Ge.setFromProjectionMatrix(de),te=this.localClippingEnabled,q=se.init(this.clippingPlanes,te),v=_e.get(M,d.length),v.init(),d.push(v),g.enabled===!0&&g.isPresenting===!0){const ie=y.xr.getDepthSensingMesh();ie!==null&&Rt(ie,U,-1/0,y.sortObjects)}Rt(M,U,0,y.sortObjects),v.finish(),y.sortObjects===!0&&v.sort(W,le),Ce=g.enabled===!1||g.isPresenting===!1||g.hasDepthSensing()===!1,Ce&&ne.addToRenderList(v,M),this.info.render.frame++,q===!0&&se.beginShadows();const z=p.state.shadowsArray;Pe.render(z,M,U),q===!0&&se.endShadows(),this.info.autoReset===!0&&this.info.reset();const B=v.opaque,O=v.transmissive;if(p.setupLights(),U.isArrayCamera){const ie=U.cameras;if(O.length>0)for(let ue=0,fe=ie.length;ue<fe;ue++){const ge=ie[ue];Sn(B,O,M,ge)}Ce&&ne.render(M);for(let ue=0,fe=ie.length;ue<fe;ue++){const ge=ie[ue];nn(v,M,ge,ge.viewport)}}else O.length>0&&Sn(B,O,M,U),Ce&&ne.render(M),nn(v,M,U);w!==null&&(Re.updateMultisampleRenderTarget(w),Re.updateRenderTargetMipmap(w)),M.isScene===!0&&M.onAfterRender(y,M,U),Ie.resetDefaultState(),I=-1,b=null,E.pop(),E.length>0?(p=E[E.length-1],q===!0&&se.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,d.pop(),d.length>0?v=d[d.length-1]:v=null};function Rt(M,U,z,B){if(M.visible===!1)return;if(M.layers.test(U.layers)){if(M.isGroup)z=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(U);else if(M.isLight)p.pushLight(M),M.castShadow&&p.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||Ge.intersectsSprite(M)){B&&oe.setFromMatrixPosition(M.matrixWorld).applyMatrix4(de);const ue=Z.update(M),fe=M.material;fe.visible&&v.push(M,ue,fe,z,oe.z,null)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||Ge.intersectsObject(M))){const ue=Z.update(M),fe=M.material;if(B&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),oe.copy(M.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),oe.copy(ue.boundingSphere.center)),oe.applyMatrix4(M.matrixWorld).applyMatrix4(de)),Array.isArray(fe)){const ge=ue.groups;for(let be=0,Te=ge.length;be<Te;be++){const Se=ge[be],Xe=fe[Se.materialIndex];Xe&&Xe.visible&&v.push(M,ue,Xe,z,oe.z,Se)}}else fe.visible&&v.push(M,ue,fe,z,oe.z,null)}}const ie=M.children;for(let ue=0,fe=ie.length;ue<fe;ue++)Rt(ie[ue],U,z,B)}function nn(M,U,z,B){const O=M.opaque,ie=M.transmissive,ue=M.transparent;p.setupLightsView(z),q===!0&&se.setGlobalState(y.clippingPlanes,z),B&&ye.viewport(S.copy(B)),O.length>0&&Mn(O,U,z),ie.length>0&&Mn(ie,U,z),ue.length>0&&Mn(ue,U,z),ye.buffers.depth.setTest(!0),ye.buffers.depth.setMask(!0),ye.buffers.color.setMask(!0),ye.setPolygonOffset(!1)}function Sn(M,U,z,B){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[B.id]===void 0&&(p.state.transmissionRenderTarget[B.id]=new On(1,1,{generateMipmaps:!0,type:ze.has("EXT_color_buffer_half_float")||ze.has("EXT_color_buffer_float")?ws:vn,minFilter:Nn,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ye.workingColorSpace}));const ie=p.state.transmissionRenderTarget[B.id],ue=B.viewport||S;ie.setSize(ue.z,ue.w);const fe=y.getRenderTarget();y.setRenderTarget(ie),y.getClearColor(H),K=y.getClearAlpha(),K<1&&y.setClearColor(16777215,.5),Ce?ne.render(z):y.clear();const ge=y.toneMapping;y.toneMapping=gn;const be=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),p.setupLightsView(B),q===!0&&se.setGlobalState(y.clippingPlanes,B),Mn(M,z,B),Re.updateMultisampleRenderTarget(ie),Re.updateRenderTargetMipmap(ie),ze.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let Se=0,Xe=U.length;Se<Xe;Se++){const it=U[Se],st=it.object,Pt=it.geometry,$e=it.material,xe=it.group;if($e.side===en&&st.layers.test(B.layers)){const vt=$e.side;$e.side=Et,$e.needsUpdate=!0,Wr(st,z,B,Pt,$e,xe),$e.side=vt,$e.needsUpdate=!0,Te=!0}}Te===!0&&(Re.updateMultisampleRenderTarget(ie),Re.updateRenderTargetMipmap(ie))}y.setRenderTarget(fe),y.setClearColor(H,K),be!==void 0&&(B.viewport=be),y.toneMapping=ge}function Mn(M,U,z){const B=U.isScene===!0?U.overrideMaterial:null;for(let O=0,ie=M.length;O<ie;O++){const ue=M[O],fe=ue.object,ge=ue.geometry,be=B===null?ue.material:B,Te=ue.group;fe.layers.test(z.layers)&&Wr(fe,U,z,ge,be,Te)}}function Wr(M,U,z,B,O,ie){M.onBeforeRender(y,U,z,B,O,ie),M.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),O.onBeforeRender(y,U,z,B,M,ie),O.transparent===!0&&O.side===en&&O.forceSinglePass===!1?(O.side=Et,O.needsUpdate=!0,y.renderBufferDirect(z,U,B,O,M,ie),O.side=_n,O.needsUpdate=!0,y.renderBufferDirect(z,U,B,O,M,ie),O.side=en):y.renderBufferDirect(z,U,B,O,M,ie),M.onAfterRender(y,U,z,B,O,ie)}function Ui(M,U,z){U.isScene!==!0&&(U=Ne);const B=Oe.get(M),O=p.state.lights,ie=p.state.shadowsArray,ue=O.state.version,fe=Q.getParameters(M,O.state,ie,U,z),ge=Q.getProgramCacheKey(fe);let be=B.programs;B.environment=M.isMeshStandardMaterial?U.environment:null,B.fog=U.fog,B.envMap=(M.isMeshStandardMaterial?C:et).get(M.envMap||B.environment),B.envMapRotation=B.environment!==null&&M.envMap===null?U.environmentRotation:M.envMapRotation,be===void 0&&(M.addEventListener("dispose",J),be=new Map,B.programs=be);let Te=be.get(ge);if(Te!==void 0){if(B.currentProgram===Te&&B.lightsStateVersion===ue)return $r(M,fe),Te}else fe.uniforms=Q.getUniforms(M),M.onBuild(z,fe,y),M.onBeforeCompile(fe,y),Te=Q.acquireProgram(fe,ge),be.set(ge,Te),B.uniforms=fe.uniforms;const Se=B.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Se.clippingPlanes=se.uniform),$r(M,fe),B.needsLights=mc(M),B.lightsStateVersion=ue,B.needsLights&&(Se.ambientLightColor.value=O.state.ambient,Se.lightProbe.value=O.state.probe,Se.directionalLights.value=O.state.directional,Se.directionalLightShadows.value=O.state.directionalShadow,Se.spotLights.value=O.state.spot,Se.spotLightShadows.value=O.state.spotShadow,Se.rectAreaLights.value=O.state.rectArea,Se.ltc_1.value=O.state.rectAreaLTC1,Se.ltc_2.value=O.state.rectAreaLTC2,Se.pointLights.value=O.state.point,Se.pointLightShadows.value=O.state.pointShadow,Se.hemisphereLights.value=O.state.hemi,Se.directionalShadowMap.value=O.state.directionalShadowMap,Se.directionalShadowMatrix.value=O.state.directionalShadowMatrix,Se.spotShadowMap.value=O.state.spotShadowMap,Se.spotLightMatrix.value=O.state.spotLightMatrix,Se.spotLightMap.value=O.state.spotLightMap,Se.pointShadowMap.value=O.state.pointShadowMap,Se.pointShadowMatrix.value=O.state.pointShadowMatrix),B.currentProgram=Te,B.uniformsList=null,Te}function Xr(M){if(M.uniformsList===null){const U=M.currentProgram.getUniforms();M.uniformsList=ls.seqWithValue(U.seq,M.uniforms)}return M.uniformsList}function $r(M,U){const z=Oe.get(M);z.outputColorSpace=U.outputColorSpace,z.batching=U.batching,z.batchingColor=U.batchingColor,z.instancing=U.instancing,z.instancingColor=U.instancingColor,z.instancingMorph=U.instancingMorph,z.skinning=U.skinning,z.morphTargets=U.morphTargets,z.morphNormals=U.morphNormals,z.morphColors=U.morphColors,z.morphTargetsCount=U.morphTargetsCount,z.numClippingPlanes=U.numClippingPlanes,z.numIntersection=U.numClipIntersection,z.vertexAlphas=U.vertexAlphas,z.vertexTangents=U.vertexTangents,z.toneMapping=U.toneMapping}function fc(M,U,z,B,O){U.isScene!==!0&&(U=Ne),Re.resetTextureUnits();const ie=U.fog,ue=B.isMeshStandardMaterial?U.environment:null,fe=w===null?y.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:yn,ge=(B.isMeshStandardMaterial?C:et).get(B.envMap||ue),be=B.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Te=!!z.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Se=!!z.morphAttributes.position,Xe=!!z.morphAttributes.normal,it=!!z.morphAttributes.color;let st=gn;B.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(st=y.toneMapping);const Pt=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,$e=Pt!==void 0?Pt.length:0,xe=Oe.get(B),vt=p.state.lights;if(q===!0&&(te===!0||M!==b)){const Ut=M===b&&B.id===I;se.setState(B,M,Ut)}let qe=!1;B.version===xe.__version?(xe.needsLights&&xe.lightsStateVersion!==vt.state.version||xe.outputColorSpace!==fe||O.isBatchedMesh&&xe.batching===!1||!O.isBatchedMesh&&xe.batching===!0||O.isBatchedMesh&&xe.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&xe.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&xe.instancing===!1||!O.isInstancedMesh&&xe.instancing===!0||O.isSkinnedMesh&&xe.skinning===!1||!O.isSkinnedMesh&&xe.skinning===!0||O.isInstancedMesh&&xe.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&xe.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&xe.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&xe.instancingMorph===!1&&O.morphTexture!==null||xe.envMap!==ge||B.fog===!0&&xe.fog!==ie||xe.numClippingPlanes!==void 0&&(xe.numClippingPlanes!==se.numPlanes||xe.numIntersection!==se.numIntersection)||xe.vertexAlphas!==be||xe.vertexTangents!==Te||xe.morphTargets!==Se||xe.morphNormals!==Xe||xe.morphColors!==it||xe.toneMapping!==st||xe.morphTargetsCount!==$e)&&(qe=!0):(qe=!0,xe.__version=B.version);let Yt=xe.currentProgram;qe===!0&&(Yt=Ui(B,U,O));let Ni=!1,En=!1,Ds=!1;const ht=Yt.getUniforms(),sn=xe.uniforms;if(ye.useProgram(Yt.program)&&(Ni=!0,En=!0,Ds=!0),B.id!==I&&(I=B.id,En=!0),Ni||b!==M){ht.setValue(L,"projectionMatrix",M.projectionMatrix),ht.setValue(L,"viewMatrix",M.matrixWorldInverse);const Ut=ht.map.cameraPosition;Ut!==void 0&&Ut.setValue(L,oe.setFromMatrixPosition(M.matrixWorld)),Ke.logarithmicDepthBuffer&&ht.setValue(L,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&ht.setValue(L,"isOrthographic",M.isOrthographicCamera===!0),b!==M&&(b=M,En=!0,Ds=!0)}if(O.isSkinnedMesh){ht.setOptional(L,O,"bindMatrix"),ht.setOptional(L,O,"bindMatrixInverse");const Ut=O.skeleton;Ut&&(Ut.boneTexture===null&&Ut.computeBoneTexture(),ht.setValue(L,"boneTexture",Ut.boneTexture,Re))}O.isBatchedMesh&&(ht.setOptional(L,O,"batchingTexture"),ht.setValue(L,"batchingTexture",O._matricesTexture,Re),ht.setOptional(L,O,"batchingColorTexture"),O._colorsTexture!==null&&ht.setValue(L,"batchingColorTexture",O._colorsTexture,Re));const Us=z.morphAttributes;if((Us.position!==void 0||Us.normal!==void 0||Us.color!==void 0)&&me.update(O,z,Yt),(En||xe.receiveShadow!==O.receiveShadow)&&(xe.receiveShadow=O.receiveShadow,ht.setValue(L,"receiveShadow",O.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(sn.envMap.value=ge,sn.flipEnvMap.value=ge.isCubeTexture&&ge.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&U.environment!==null&&(sn.envMapIntensity.value=U.environmentIntensity),En&&(ht.setValue(L,"toneMappingExposure",y.toneMappingExposure),xe.needsLights&&pc(sn,Ds),ie&&B.fog===!0&&ee.refreshFogUniforms(sn,ie),ee.refreshMaterialUniforms(sn,B,$,Y,p.state.transmissionRenderTarget[M.id]),ls.upload(L,Xr(xe),sn,Re)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(ls.upload(L,Xr(xe),sn,Re),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&ht.setValue(L,"center",O.center),ht.setValue(L,"modelViewMatrix",O.modelViewMatrix),ht.setValue(L,"normalMatrix",O.normalMatrix),ht.setValue(L,"modelMatrix",O.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){const Ut=B.uniformsGroups;for(let Ns=0,gc=Ut.length;Ns<gc;Ns++){const Yr=Ut[Ns];Le.update(Yr,Yt),Le.bind(Yr,Yt)}}return Yt}function pc(M,U){M.ambientLightColor.needsUpdate=U,M.lightProbe.needsUpdate=U,M.directionalLights.needsUpdate=U,M.directionalLightShadows.needsUpdate=U,M.pointLights.needsUpdate=U,M.pointLightShadows.needsUpdate=U,M.spotLights.needsUpdate=U,M.spotLightShadows.needsUpdate=U,M.rectAreaLights.needsUpdate=U,M.hemisphereLights.needsUpdate=U}function mc(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(M,U,z){Oe.get(M.texture).__webglTexture=U,Oe.get(M.depthTexture).__webglTexture=z;const B=Oe.get(M);B.__hasExternalTextures=!0,B.__autoAllocateDepthBuffer=z===void 0,B.__autoAllocateDepthBuffer||ze.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),B.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(M,U){const z=Oe.get(M);z.__webglFramebuffer=U,z.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(M,U=0,z=0){w=M,R=U,A=z;let B=!0,O=null,ie=!1,ue=!1;if(M){const ge=Oe.get(M);ge.__useDefaultFramebuffer!==void 0?(ye.bindFramebuffer(L.FRAMEBUFFER,null),B=!1):ge.__webglFramebuffer===void 0?Re.setupRenderTarget(M):ge.__hasExternalTextures&&Re.rebindTextures(M,Oe.get(M.texture).__webglTexture,Oe.get(M.depthTexture).__webglTexture);const be=M.texture;(be.isData3DTexture||be.isDataArrayTexture||be.isCompressedArrayTexture)&&(ue=!0);const Te=Oe.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Te[U])?O=Te[U][z]:O=Te[U],ie=!0):M.samples>0&&Re.useMultisampledRTT(M)===!1?O=Oe.get(M).__webglMultisampledFramebuffer:Array.isArray(Te)?O=Te[z]:O=Te,S.copy(M.viewport),P.copy(M.scissor),X=M.scissorTest}else S.copy(he).multiplyScalar($).floor(),P.copy(pe).multiplyScalar($).floor(),X=Be;if(ye.bindFramebuffer(L.FRAMEBUFFER,O)&&B&&ye.drawBuffers(M,O),ye.viewport(S),ye.scissor(P),ye.setScissorTest(X),ie){const ge=Oe.get(M.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+U,ge.__webglTexture,z)}else if(ue){const ge=Oe.get(M.texture),be=U||0;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,ge.__webglTexture,z||0,be)}I=-1},this.readRenderTargetPixels=function(M,U,z,B,O,ie,ue){if(!(M&&M.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let fe=Oe.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&ue!==void 0&&(fe=fe[ue]),fe){ye.bindFramebuffer(L.FRAMEBUFFER,fe);try{const ge=M.texture,be=ge.format,Te=ge.type;if(!Ke.textureFormatReadable(be)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ke.textureTypeReadable(Te)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=M.width-B&&z>=0&&z<=M.height-O&&L.readPixels(U,z,B,O,ce.convert(be),ce.convert(Te),ie)}finally{const ge=w!==null?Oe.get(w).__webglFramebuffer:null;ye.bindFramebuffer(L.FRAMEBUFFER,ge)}}},this.readRenderTargetPixelsAsync=async function(M,U,z,B,O,ie,ue){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let fe=Oe.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&ue!==void 0&&(fe=fe[ue]),fe){ye.bindFramebuffer(L.FRAMEBUFFER,fe);try{const ge=M.texture,be=ge.format,Te=ge.type;if(!Ke.textureFormatReadable(be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ke.textureTypeReadable(Te))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=M.width-B&&z>=0&&z<=M.height-O){const Se=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Se),L.bufferData(L.PIXEL_PACK_BUFFER,ie.byteLength,L.STREAM_READ),L.readPixels(U,z,B,O,ce.convert(be),ce.convert(Te),0),L.flush();const Xe=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);await hu(L,Xe,4);try{L.bindBuffer(L.PIXEL_PACK_BUFFER,Se),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,ie)}finally{L.deleteBuffer(Se),L.deleteSync(Xe)}return ie}}finally{const ge=w!==null?Oe.get(w).__webglFramebuffer:null;ye.bindFramebuffer(L.FRAMEBUFFER,ge)}}},this.copyFramebufferToTexture=function(M,U=null,z=0){M.isTexture!==!0&&(console.warn("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,M=arguments[1]);const B=Math.pow(2,-z),O=Math.floor(M.image.width*B),ie=Math.floor(M.image.height*B),ue=U!==null?U.x:0,fe=U!==null?U.y:0;Re.setTexture2D(M,0),L.copyTexSubImage2D(L.TEXTURE_2D,z,0,0,ue,fe,O,ie),ye.unbindTexture()},this.copyTextureToTexture=function(M,U,z=null,B=null,O=0){M.isTexture!==!0&&(console.warn("WebGLRenderer: copyTextureToTexture function signature has changed."),B=arguments[0]||null,M=arguments[1],U=arguments[2],O=arguments[3]||0,z=null);let ie,ue,fe,ge,be,Te;z!==null?(ie=z.max.x-z.min.x,ue=z.max.y-z.min.y,fe=z.min.x,ge=z.min.y):(ie=M.image.width,ue=M.image.height,fe=0,ge=0),B!==null?(be=B.x,Te=B.y):(be=0,Te=0);const Se=ce.convert(U.format),Xe=ce.convert(U.type);Re.setTexture2D(U,0),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,U.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,U.unpackAlignment);const it=L.getParameter(L.UNPACK_ROW_LENGTH),st=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Pt=L.getParameter(L.UNPACK_SKIP_PIXELS),$e=L.getParameter(L.UNPACK_SKIP_ROWS),xe=L.getParameter(L.UNPACK_SKIP_IMAGES),vt=M.isCompressedTexture?M.mipmaps[O]:M.image;L.pixelStorei(L.UNPACK_ROW_LENGTH,vt.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,vt.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,fe),L.pixelStorei(L.UNPACK_SKIP_ROWS,ge),M.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,O,be,Te,ie,ue,Se,Xe,vt.data):M.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,O,be,Te,vt.width,vt.height,Se,vt.data):L.texSubImage2D(L.TEXTURE_2D,O,be,Te,Se,Xe,vt),L.pixelStorei(L.UNPACK_ROW_LENGTH,it),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,st),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Pt),L.pixelStorei(L.UNPACK_SKIP_ROWS,$e),L.pixelStorei(L.UNPACK_SKIP_IMAGES,xe),O===0&&U.generateMipmaps&&L.generateMipmap(L.TEXTURE_2D),ye.unbindTexture()},this.copyTextureToTexture3D=function(M,U,z=null,B=null,O=0){M.isTexture!==!0&&(console.warn("WebGLRenderer: copyTextureToTexture3D function signature has changed."),z=arguments[0]||null,B=arguments[1]||null,M=arguments[2],U=arguments[3],O=arguments[4]||0);let ie,ue,fe,ge,be,Te,Se,Xe,it;const st=M.isCompressedTexture?M.mipmaps[O]:M.image;z!==null?(ie=z.max.x-z.min.x,ue=z.max.y-z.min.y,fe=z.max.z-z.min.z,ge=z.min.x,be=z.min.y,Te=z.min.z):(ie=st.width,ue=st.height,fe=st.depth,ge=0,be=0,Te=0),B!==null?(Se=B.x,Xe=B.y,it=B.z):(Se=0,Xe=0,it=0);const Pt=ce.convert(U.format),$e=ce.convert(U.type);let xe;if(U.isData3DTexture)Re.setTexture3D(U,0),xe=L.TEXTURE_3D;else if(U.isDataArrayTexture||U.isCompressedArrayTexture)Re.setTexture2DArray(U,0),xe=L.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,U.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,U.unpackAlignment);const vt=L.getParameter(L.UNPACK_ROW_LENGTH),qe=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Yt=L.getParameter(L.UNPACK_SKIP_PIXELS),Ni=L.getParameter(L.UNPACK_SKIP_ROWS),En=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,st.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,st.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,ge),L.pixelStorei(L.UNPACK_SKIP_ROWS,be),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Te),M.isDataTexture||M.isData3DTexture?L.texSubImage3D(xe,O,Se,Xe,it,ie,ue,fe,Pt,$e,st.data):U.isCompressedArrayTexture?L.compressedTexSubImage3D(xe,O,Se,Xe,it,ie,ue,fe,Pt,st.data):L.texSubImage3D(xe,O,Se,Xe,it,ie,ue,fe,Pt,$e,st),L.pixelStorei(L.UNPACK_ROW_LENGTH,vt),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,qe),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Yt),L.pixelStorei(L.UNPACK_SKIP_ROWS,Ni),L.pixelStorei(L.UNPACK_SKIP_IMAGES,En),O===0&&U.generateMipmaps&&L.generateMipmap(xe),ye.unbindTexture()},this.initRenderTarget=function(M){Oe.get(M).__webglFramebuffer===void 0&&Re.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?Re.setTextureCube(M,0):M.isData3DTexture?Re.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?Re.setTexture2DArray(M,0):Re.setTexture2D(M,0),ye.unbindTexture()},this.resetState=function(){R=0,A=0,w=null,ye.reset(),Ie.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return tn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===Nr?"display-p3":"srgb",t.unpackColorSpace=Ye.workingColorSpace===As?"display-p3":"srgb"}}class Br{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ae(e),this.density=t}clone(){return new Br(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class ym extends ft{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $t,this.environmentIntensity=1,this.environmentRotation=new $t,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class ac extends pi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ae(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Es=new D,bs=new D,vo=new Qe,Si=new Rs,rs=new Cs,pr=new D,xo=new D;class Sm extends ft{constructor(e=new Vt,t=new ac){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,s=t.count;i<s;i++)Es.fromBufferAttribute(t,i-1),bs.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Es.distanceTo(bs);e.setAttribute("lineDistance",new At(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,s=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),rs.copy(n.boundingSphere),rs.applyMatrix4(i),rs.radius+=s,e.ray.intersectsSphere(rs)===!1)return;vo.copy(i).invert(),Si.copy(e.ray).applyMatrix4(vo);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,u=n.index,f=n.attributes.position;if(u!==null){const m=Math.max(0,a.start),_=Math.min(u.count,a.start+a.count);for(let v=m,p=_-1;v<p;v+=l){const d=u.getX(v),E=u.getX(v+1),y=as(this,e,Si,c,d,E);y&&t.push(y)}if(this.isLineLoop){const v=u.getX(_-1),p=u.getX(m),d=as(this,e,Si,c,v,p);d&&t.push(d)}}else{const m=Math.max(0,a.start),_=Math.min(f.count,a.start+a.count);for(let v=m,p=_-1;v<p;v+=l){const d=as(this,e,Si,c,v,v+1);d&&t.push(d)}if(this.isLineLoop){const v=as(this,e,Si,c,_-1,m);v&&t.push(v)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=i.length;s<a;s++){const o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function as(r,e,t,n,i,s){const a=r.geometry.attributes.position;if(Es.fromBufferAttribute(a,i),bs.fromBufferAttribute(a,s),t.distanceSqToSegment(Es,bs,pr,xo)>n)return;pr.applyMatrix4(r.matrixWorld);const c=e.ray.origin.distanceTo(pr);if(!(c<e.near||c>e.far))return{distance:c,point:xo.clone().applyMatrix4(r.matrixWorld),index:i,face:null,faceIndex:null,object:r}}class kr extends Vt{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};const s=[],a=[];o(i),l(n),u(),this.setAttribute("position",new At(s,3)),this.setAttribute("normal",new At(s.slice(),3)),this.setAttribute("uv",new At(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(E){const y=new D,T=new D,R=new D;for(let A=0;A<t.length;A+=3)m(t[A+0],y),m(t[A+1],T),m(t[A+2],R),c(y,T,R,E)}function c(E,y,T,R){const A=R+1,w=[];for(let I=0;I<=A;I++){w[I]=[];const b=E.clone().lerp(T,I/A),S=y.clone().lerp(T,I/A),P=A-I;for(let X=0;X<=P;X++)X===0&&I===A?w[I][X]=b:w[I][X]=b.clone().lerp(S,X/P)}for(let I=0;I<A;I++)for(let b=0;b<2*(A-I)-1;b++){const S=Math.floor(b/2);b%2===0?(f(w[I][S+1]),f(w[I+1][S]),f(w[I][S])):(f(w[I][S+1]),f(w[I+1][S+1]),f(w[I+1][S]))}}function l(E){const y=new D;for(let T=0;T<s.length;T+=3)y.x=s[T+0],y.y=s[T+1],y.z=s[T+2],y.normalize().multiplyScalar(E),s[T+0]=y.x,s[T+1]=y.y,s[T+2]=y.z}function u(){const E=new D;for(let y=0;y<s.length;y+=3){E.x=s[y+0],E.y=s[y+1],E.z=s[y+2];const T=p(E)/2/Math.PI+.5,R=d(E)/Math.PI+.5;a.push(T,1-R)}_(),h()}function h(){for(let E=0;E<a.length;E+=6){const y=a[E+0],T=a[E+2],R=a[E+4],A=Math.max(y,T,R),w=Math.min(y,T,R);A>.9&&w<.1&&(y<.2&&(a[E+0]+=1),T<.2&&(a[E+2]+=1),R<.2&&(a[E+4]+=1))}}function f(E){s.push(E.x,E.y,E.z)}function m(E,y){const T=E*3;y.x=e[T+0],y.y=e[T+1],y.z=e[T+2]}function _(){const E=new D,y=new D,T=new D,R=new D,A=new Me,w=new Me,I=new Me;for(let b=0,S=0;b<s.length;b+=9,S+=6){E.set(s[b+0],s[b+1],s[b+2]),y.set(s[b+3],s[b+4],s[b+5]),T.set(s[b+6],s[b+7],s[b+8]),A.set(a[S+0],a[S+1]),w.set(a[S+2],a[S+3]),I.set(a[S+4],a[S+5]),R.copy(E).add(y).add(T).divideScalar(3);const P=p(R);v(A,S+0,E,P),v(w,S+2,y,P),v(I,S+4,T,P)}}function v(E,y,T,R){R<0&&E.x===1&&(a[y]=E.x-1),T.x===0&&T.z===0&&(a[y]=R/2/Math.PI+.5)}function p(E){return Math.atan2(E.z,-E.x)}function d(E){return Math.atan2(-E.y,Math.sqrt(E.x*E.x+E.z*E.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new kr(e.vertices,e.indices,e.radius,e.details)}}class Vr extends kr{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Vr(e.radius,e.detail)}}class Ci extends Vt{constructor(e=1,t=32,n=16,i=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));const c=Math.min(a+o,Math.PI);let l=0;const u=[],h=new D,f=new D,m=[],_=[],v=[],p=[];for(let d=0;d<=n;d++){const E=[],y=d/n;let T=0;d===0&&a===0?T=.5/t:d===n&&c===Math.PI&&(T=-.5/t);for(let R=0;R<=t;R++){const A=R/t;h.x=-e*Math.cos(i+A*s)*Math.sin(a+y*o),h.y=e*Math.cos(a+y*o),h.z=e*Math.sin(i+A*s)*Math.sin(a+y*o),_.push(h.x,h.y,h.z),f.copy(h).normalize(),v.push(f.x,f.y,f.z),p.push(A+T,1-y),E.push(l++)}u.push(E)}for(let d=0;d<n;d++)for(let E=0;E<t;E++){const y=u[d][E+1],T=u[d][E],R=u[d+1][E],A=u[d+1][E+1];(d!==0||a>0)&&m.push(y,T,A),(d!==n-1||c<Math.PI)&&m.push(T,R,A)}this.setIndex(m),this.setAttribute("position",new At(_,3)),this.setAttribute("normal",new At(v,3)),this.setAttribute("uv",new At(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ci(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class mr extends pi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ae(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ko,this.normalScale=new Me(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $t,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Is extends ft{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}}class Mm extends Is{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ft.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ae(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const gr=new Qe,yo=new D,So=new D;class oc{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Me(512,512),this.map=null,this.mapPass=null,this.matrix=new Qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fr,this._frameExtents=new Me(1,1),this._viewportCount=1,this._viewports=[new Je(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;yo.setFromMatrixPosition(e.matrixWorld),t.position.copy(yo),So.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(So),t.updateMatrixWorld(),gr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(gr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(gr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Mo=new Qe,Mi=new D,_r=new D;class Em extends oc{constructor(){super(new Dt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Me(4,2),this._viewportCount=6,this._viewports=[new Je(2,1,1,1),new Je(0,1,1,1),new Je(3,1,1,1),new Je(1,1,1,1),new Je(3,0,1,1),new Je(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,i=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),Mi.setFromMatrixPosition(e.matrixWorld),n.position.copy(Mi),_r.copy(n.position),_r.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(_r),n.updateMatrixWorld(),i.makeTranslation(-Mi.x,-Mi.y,-Mi.z),Mo.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Mo)}}class bm extends Is{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Em}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class Tm extends oc{constructor(){super(new Qo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class wm extends Is{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ft.DEFAULT_UP),this.updateMatrix(),this.target=new ft,this.shadow=new Tm}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Am extends Is{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}const Eo=new Qe;class Cm{constructor(e,t,n=0,i=1/0){this.ray=new Rs(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new Or,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Eo.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Eo),this}intersectObject(e,t=!0,n=[]){return Ar(e,this,n,t),n.sort(bo),n}intersectObjects(e,t=!0,n=[]){for(let i=0,s=e.length;i<s;i++)Ar(e[i],this,n,t);return n.sort(bo),n}}function bo(r,e){return r.distance-e.distance}function Ar(r,e,t,n){let i=!0;if(r.layers.test(e.layers)&&r.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){const s=r.children;for(let a=0,o=s.length;a<o;a++)Ar(s[a],e,t,!0)}}class To{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(yt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ur}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ur);const wo={type:"change"},vr={type:"start"},Ao={type:"end"},os=new Rs,Co=new dn,Rm=Math.cos(70*lu.DEG2RAD);class Pm extends zn{constructor(e,t){super(),this.object=e,this.domElement=t,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Bn.ROTATE,MIDDLE:Bn.DOLLY,RIGHT:Bn.PAN},this.touches={ONE:kn.ROTATE,TWO:kn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return o.phi},this.getAzimuthalAngle=function(){return o.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(g){g.addEventListener("keydown",se),this._domElementKeyEvents=g},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",se),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(wo),n.update(),s=i.NONE},this.update=function(){const g=new D,V=new Fn().setFromUnitVectors(e.up,new D(0,1,0)),F=V.clone().invert(),G=new D,J=new Fn,ve=new D,we=2*Math.PI;return function(rt=null){const We=n.object.position;g.copy(We).sub(n.target),g.applyQuaternion(V),o.setFromVector3(g),n.autoRotate&&s===i.NONE&&X(S(rt)),n.enableDamping?(o.theta+=c.theta*n.dampingFactor,o.phi+=c.phi*n.dampingFactor):(o.theta+=c.theta,o.phi+=c.phi);let at=n.minAzimuthAngle,ot=n.maxAzimuthAngle;isFinite(at)&&isFinite(ot)&&(at<-Math.PI?at+=we:at>Math.PI&&(at-=we),ot<-Math.PI?ot+=we:ot>Math.PI&&(ot-=we),at<=ot?o.theta=Math.max(at,Math.min(ot,o.theta)):o.theta=o.theta>(at+ot)/2?Math.max(at,o.theta):Math.min(ot,o.theta)),o.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,o.phi)),o.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(u,n.dampingFactor):n.target.add(u),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor);let Ct=!1;if(n.zoomToCursor&&A||n.object.isOrthographicCamera)o.radius=he(o.radius);else{const Rt=o.radius;o.radius=he(o.radius*l),Ct=Rt!=o.radius}if(g.setFromSpherical(o),g.applyQuaternion(F),We.copy(n.target).add(g),n.object.lookAt(n.target),n.enableDamping===!0?(c.theta*=1-n.dampingFactor,c.phi*=1-n.dampingFactor,u.multiplyScalar(1-n.dampingFactor)):(c.set(0,0,0),u.set(0,0,0)),n.zoomToCursor&&A){let Rt=null;if(n.object.isPerspectiveCamera){const nn=g.length();Rt=he(nn*l);const Sn=nn-Rt;n.object.position.addScaledVector(T,Sn),n.object.updateMatrixWorld(),Ct=!!Sn}else if(n.object.isOrthographicCamera){const nn=new D(R.x,R.y,0);nn.unproject(n.object);const Sn=n.object.zoom;n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),n.object.updateProjectionMatrix(),Ct=Sn!==n.object.zoom;const Mn=new D(R.x,R.y,0);Mn.unproject(n.object),n.object.position.sub(Mn).add(nn),n.object.updateMatrixWorld(),Rt=g.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;Rt!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(Rt).add(n.object.position):(os.origin.copy(n.object.position),os.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(os.direction))<Rm?e.lookAt(n.target):(Co.setFromNormalAndCoplanarPoint(n.object.up,n.target),os.intersectPlane(Co,n.target))))}else if(n.object.isOrthographicCamera){const Rt=n.object.zoom;n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/l)),Rt!==n.object.zoom&&(n.object.updateProjectionMatrix(),Ct=!0)}return l=1,A=!1,Ct||G.distanceToSquared(n.object.position)>a||8*(1-J.dot(n.object.quaternion))>a||ve.distanceToSquared(n.target)>a?(n.dispatchEvent(wo),G.copy(n.object.position),J.copy(n.object.quaternion),ve.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",me),n.domElement.removeEventListener("pointerdown",et),n.domElement.removeEventListener("pointercancel",x),n.domElement.removeEventListener("wheel",Q),n.domElement.removeEventListener("pointermove",C),n.domElement.removeEventListener("pointerup",x),n.domElement.getRootNode().removeEventListener("keydown",_e,{capture:!0}),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",se),n._domElementKeyEvents=null)};const n=this,i={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let s=i.NONE;const a=1e-6,o=new To,c=new To;let l=1;const u=new D,h=new Me,f=new Me,m=new Me,_=new Me,v=new Me,p=new Me,d=new Me,E=new Me,y=new Me,T=new D,R=new Me;let A=!1;const w=[],I={};let b=!1;function S(g){return g!==null?2*Math.PI/60*n.autoRotateSpeed*g:2*Math.PI/60/60*n.autoRotateSpeed}function P(g){const V=Math.abs(g*.01);return Math.pow(.95,n.zoomSpeed*V)}function X(g){c.theta-=g}function H(g){c.phi-=g}const K=function(){const g=new D;return function(F,G){g.setFromMatrixColumn(G,0),g.multiplyScalar(-F),u.add(g)}}(),j=function(){const g=new D;return function(F,G){n.screenSpacePanning===!0?g.setFromMatrixColumn(G,1):(g.setFromMatrixColumn(G,0),g.crossVectors(n.object.up,g)),g.multiplyScalar(F),u.add(g)}}(),Y=function(){const g=new D;return function(F,G){const J=n.domElement;if(n.object.isPerspectiveCamera){const ve=n.object.position;g.copy(ve).sub(n.target);let we=g.length();we*=Math.tan(n.object.fov/2*Math.PI/180),K(2*F*we/J.clientHeight,n.object.matrix),j(2*G*we/J.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(K(F*(n.object.right-n.object.left)/n.object.zoom/J.clientWidth,n.object.matrix),j(G*(n.object.top-n.object.bottom)/n.object.zoom/J.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function $(g){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l/=g:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function W(g){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?l*=g:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function le(g,V){if(!n.zoomToCursor)return;A=!0;const F=n.domElement.getBoundingClientRect(),G=g-F.left,J=V-F.top,ve=F.width,we=F.height;R.x=G/ve*2-1,R.y=-(J/we)*2+1,T.set(R.x,R.y,1).unproject(n.object).sub(n.object.position).normalize()}function he(g){return Math.max(n.minDistance,Math.min(n.maxDistance,g))}function pe(g){h.set(g.clientX,g.clientY)}function Be(g){le(g.clientX,g.clientX),d.set(g.clientX,g.clientY)}function Ge(g){_.set(g.clientX,g.clientY)}function q(g){f.set(g.clientX,g.clientY),m.subVectors(f,h).multiplyScalar(n.rotateSpeed);const V=n.domElement;X(2*Math.PI*m.x/V.clientHeight),H(2*Math.PI*m.y/V.clientHeight),h.copy(f),n.update()}function te(g){E.set(g.clientX,g.clientY),y.subVectors(E,d),y.y>0?$(P(y.y)):y.y<0&&W(P(y.y)),d.copy(E),n.update()}function de(g){v.set(g.clientX,g.clientY),p.subVectors(v,_).multiplyScalar(n.panSpeed),Y(p.x,p.y),_.copy(v),n.update()}function oe(g){le(g.clientX,g.clientY),g.deltaY<0?W(P(g.deltaY)):g.deltaY>0&&$(P(g.deltaY)),n.update()}function Ne(g){let V=!1;switch(g.code){case n.keys.UP:g.ctrlKey||g.metaKey||g.shiftKey?H(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):Y(0,n.keyPanSpeed),V=!0;break;case n.keys.BOTTOM:g.ctrlKey||g.metaKey||g.shiftKey?H(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):Y(0,-n.keyPanSpeed),V=!0;break;case n.keys.LEFT:g.ctrlKey||g.metaKey||g.shiftKey?X(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):Y(n.keyPanSpeed,0),V=!0;break;case n.keys.RIGHT:g.ctrlKey||g.metaKey||g.shiftKey?X(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):Y(-n.keyPanSpeed,0),V=!0;break}V&&(g.preventDefault(),n.update())}function Ce(g){if(w.length===1)h.set(g.pageX,g.pageY);else{const V=Le(g),F=.5*(g.pageX+V.x),G=.5*(g.pageY+V.y);h.set(F,G)}}function ke(g){if(w.length===1)_.set(g.pageX,g.pageY);else{const V=Le(g),F=.5*(g.pageX+V.x),G=.5*(g.pageY+V.y);_.set(F,G)}}function L(g){const V=Le(g),F=g.pageX-V.x,G=g.pageY-V.y,J=Math.sqrt(F*F+G*G);d.set(0,J)}function Ve(g){n.enableZoom&&L(g),n.enablePan&&ke(g)}function ze(g){n.enableZoom&&L(g),n.enableRotate&&Ce(g)}function Ke(g){if(w.length==1)f.set(g.pageX,g.pageY);else{const F=Le(g),G=.5*(g.pageX+F.x),J=.5*(g.pageY+F.y);f.set(G,J)}m.subVectors(f,h).multiplyScalar(n.rotateSpeed);const V=n.domElement;X(2*Math.PI*m.x/V.clientHeight),H(2*Math.PI*m.y/V.clientHeight),h.copy(f)}function ye(g){if(w.length===1)v.set(g.pageX,g.pageY);else{const V=Le(g),F=.5*(g.pageX+V.x),G=.5*(g.pageY+V.y);v.set(F,G)}p.subVectors(v,_).multiplyScalar(n.panSpeed),Y(p.x,p.y),_.copy(v)}function He(g){const V=Le(g),F=g.pageX-V.x,G=g.pageY-V.y,J=Math.sqrt(F*F+G*G);E.set(0,J),y.set(0,Math.pow(E.y/d.y,n.zoomSpeed)),$(y.y),d.copy(E);const ve=(g.pageX+V.x)*.5,we=(g.pageY+V.y)*.5;le(ve,we)}function Oe(g){n.enableZoom&&He(g),n.enablePan&&ye(g)}function Re(g){n.enableZoom&&He(g),n.enableRotate&&Ke(g)}function et(g){n.enabled!==!1&&(w.length===0&&(n.domElement.setPointerCapture(g.pointerId),n.domElement.addEventListener("pointermove",C),n.domElement.addEventListener("pointerup",x)),!ce(g)&&(Fe(g),g.pointerType==="touch"?Pe(g):k(g)))}function C(g){n.enabled!==!1&&(g.pointerType==="touch"?ne(g):Z(g))}function x(g){switch(Ee(g),w.length){case 0:n.domElement.releasePointerCapture(g.pointerId),n.domElement.removeEventListener("pointermove",C),n.domElement.removeEventListener("pointerup",x),n.dispatchEvent(Ao),s=i.NONE;break;case 1:const V=w[0],F=I[V];Pe({pointerId:V,pageX:F.x,pageY:F.y});break}}function k(g){let V;switch(g.button){case 0:V=n.mouseButtons.LEFT;break;case 1:V=n.mouseButtons.MIDDLE;break;case 2:V=n.mouseButtons.RIGHT;break;default:V=-1}switch(V){case Bn.DOLLY:if(n.enableZoom===!1)return;Be(g),s=i.DOLLY;break;case Bn.ROTATE:if(g.ctrlKey||g.metaKey||g.shiftKey){if(n.enablePan===!1)return;Ge(g),s=i.PAN}else{if(n.enableRotate===!1)return;pe(g),s=i.ROTATE}break;case Bn.PAN:if(g.ctrlKey||g.metaKey||g.shiftKey){if(n.enableRotate===!1)return;pe(g),s=i.ROTATE}else{if(n.enablePan===!1)return;Ge(g),s=i.PAN}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent(vr)}function Z(g){switch(s){case i.ROTATE:if(n.enableRotate===!1)return;q(g);break;case i.DOLLY:if(n.enableZoom===!1)return;te(g);break;case i.PAN:if(n.enablePan===!1)return;de(g);break}}function Q(g){n.enabled===!1||n.enableZoom===!1||s!==i.NONE||(g.preventDefault(),n.dispatchEvent(vr),oe(ee(g)),n.dispatchEvent(Ao))}function ee(g){const V=g.deltaMode,F={clientX:g.clientX,clientY:g.clientY,deltaY:g.deltaY};switch(V){case 1:F.deltaY*=16;break;case 2:F.deltaY*=100;break}return g.ctrlKey&&!b&&(F.deltaY*=10),F}function _e(g){g.key==="Control"&&(b=!0,n.domElement.getRootNode().addEventListener("keyup",re,{passive:!0,capture:!0}))}function re(g){g.key==="Control"&&(b=!1,n.domElement.getRootNode().removeEventListener("keyup",re,{passive:!0,capture:!0}))}function se(g){n.enabled===!1||n.enablePan===!1||Ne(g)}function Pe(g){switch(Ie(g),w.length){case 1:switch(n.touches.ONE){case kn.ROTATE:if(n.enableRotate===!1)return;Ce(g),s=i.TOUCH_ROTATE;break;case kn.PAN:if(n.enablePan===!1)return;ke(g),s=i.TOUCH_PAN;break;default:s=i.NONE}break;case 2:switch(n.touches.TWO){case kn.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;Ve(g),s=i.TOUCH_DOLLY_PAN;break;case kn.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;ze(g),s=i.TOUCH_DOLLY_ROTATE;break;default:s=i.NONE}break;default:s=i.NONE}s!==i.NONE&&n.dispatchEvent(vr)}function ne(g){switch(Ie(g),s){case i.TOUCH_ROTATE:if(n.enableRotate===!1)return;Ke(g),n.update();break;case i.TOUCH_PAN:if(n.enablePan===!1)return;ye(g),n.update();break;case i.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;Oe(g),n.update();break;case i.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;Re(g),n.update();break;default:s=i.NONE}}function me(g){n.enabled!==!1&&g.preventDefault()}function Fe(g){w.push(g.pointerId)}function Ee(g){delete I[g.pointerId];for(let V=0;V<w.length;V++)if(w[V]==g.pointerId){w.splice(V,1);return}}function ce(g){for(let V=0;V<w.length;V++)if(w[V]==g.pointerId)return!0;return!1}function Ie(g){let V=I[g.pointerId];V===void 0&&(V=new Me,I[g.pointerId]=V),V.set(g.pageX,g.pageY)}function Le(g){const V=g.pointerId===w[0]?w[1]:w[0];return I[V]}n.domElement.addEventListener("contextmenu",me),n.domElement.addEventListener("pointerdown",et),n.domElement.addEventListener("pointercancel",x),n.domElement.addEventListener("wheel",Q,{passive:!1}),n.domElement.getRootNode().addEventListener("keydown",_e,{passive:!0,capture:!0}),this.update()}}class Im{constructor(e){N(this,"config");N(this,"state");N(this,"scene");N(this,"camera");N(this,"renderer");N(this,"controls",null);N(this,"terrainMesh",null);N(this,"terrainGeometry",null);N(this,"orbMesh",null);N(this,"orbGlowMesh",null);N(this,"trailMesh",null);N(this,"trailGeometry",null);N(this,"trailMaterial",null);N(this,"textObjectGroup");N(this,"textObjects",new Map);N(this,"animationId",null);N(this,"lastTime",0);N(this,"colorScale",[new Ae(13158),new Ae(26316),new Ae(52479),new Ae(6750156),new Ae(13434726),new Ae(16763904),new Ae(16737792),new Ae(13369446)]);N(this,"orbPointLight");this.config={width:e.width||e.container.clientWidth||800,height:e.height||e.container.clientHeight||600,terrainSize:100,terrainResolution:128,terrainHeightScale:10,orbSize:1.5,orbGlowIntensity:2,trailMaxLength:200,trailFadeTime:1e4,textObjectSize:.8,textObjectGlowIntensity:1,cameraDistance:50,cameraHeight:30,autoRotate:!0,...e},this.state={readerPosition:new D(0,0,0),readerVelocity:new D(0,0,0),trailPoints:[],terrainData:new Float32Array(this.config.terrainResolution*this.config.terrainResolution),textObjects:new Map,selectedObject:null,time:0},this.scene=new ym,this.camera=new Dt(60,this.config.width/this.config.height,.1,1e3),this.renderer=new xm({antialias:!0,alpha:!0}),this.textObjectGroup=new Ti,this.init()}init(){this.renderer.setSize(this.config.width,this.config.height),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Io,this.config.container.appendChild(this.renderer.domElement),this.scene.background=new Ae(526360),this.scene.fog=new Br(526360,.015),this.camera.position.set(0,this.config.cameraHeight,this.config.cameraDistance),this.camera.lookAt(0,0,0),this.controls=new Pm(this.camera,this.renderer.domElement),this.controls.enableDamping=!0,this.controls.dampingFactor=.05,this.controls.minDistance=10,this.controls.maxDistance=200,this.controls.maxPolarAngle=Math.PI/2-.1,this.controls.target.set(0,0,0),this.setupLights(),this.buildTerrain(),this.buildOrb(),this.buildTrail(),this.buildTextObjectGroup(),this.animate()}setupLights(){const e=new Am(4473958,.5);this.scene.add(e);const t=new wm(16777198,1);t.position.set(50,100,50),t.castShadow=!0,t.shadow.mapSize.set(2048,2048),t.shadow.camera.near=10,t.shadow.camera.far=200,t.shadow.camera.left=-100,t.shadow.camera.right=100,t.shadow.camera.top=100,t.shadow.camera.bottom=-100,this.scene.add(t);const n=new Mm(8947967,2232576,.5);this.scene.add(n),this.orbPointLight=new bm(6809849,2,30,2),this.orbPointLight.castShadow=!0,this.scene.add(this.orbPointLight)}buildTerrain(){const{terrainSize:e,terrainResolution:t,terrainHeightScale:n}=this.config;this.terrainGeometry=new Di(e,e,t-1,t-1),this.terrainGeometry.rotateX(-Math.PI/2);const i=this.terrainGeometry.attributes.position;for(let o=0;o<i.count;o++){const c=i.getX(o),l=i.getZ(o);let u=0;u+=this.noise2D(c*.05,l*.05)*1,u+=this.noise2D(c*.1,l*.1)*.5,u+=this.noise2D(c*.2,l*.2)*.25,i.setY(o,u*n),this.state.terrainData[o]=u*n}this.terrainGeometry.computeVertexNormals();const s=new mr({color:16777215,roughness:.85,metalness:.05,vertexColors:!0,transparent:!0,opacity:.95}),a=new Float32Array(i.count*3);for(let o=0;o<i.count;o++){const c=i.getY(o),l=Math.max(0,Math.min(1,(c+n)/(n*2))),u=this.getHeightColor(l);a[o*3]=u.r,a[o*3+1]=u.g,a[o*3+2]=u.b}this.terrainGeometry.setAttribute("color",new Tt(a,3)),this.terrainMesh=new St(this.terrainGeometry,s),this.terrainMesh.receiveShadow=!0,this.scene.add(this.terrainMesh)}buildOrb(){const{orbSize:e,orbGlowIntensity:t}=this.config,n=new Ci(e,32,32),i=new mr({color:6809849,emissive:6809849,emissiveIntensity:1,metalness:.3,roughness:.2,transparent:!0,opacity:.9});this.orbMesh=new St(n,i),this.orbMesh.castShadow=!0,this.scene.add(this.orbMesh);const s=new Ci(e*1.5,16,16),a=new Ms({color:6809849,transparent:!0,opacity:.3,side:Et,depthWrite:!1});this.orbGlowMesh=new St(s,a),this.orbMesh.add(this.orbGlowMesh),this.orbPointLight.position.copy(this.orbMesh.position)}buildTrail(){const{trailMaxLength:e}=this.config;this.trailGeometry=new Vt;const t=new Float32Array(e*3),n=new Float32Array(e*3),i=new Float32Array(e);this.trailGeometry.setAttribute("position",new Tt(t,3)),this.trailGeometry.setAttribute("color",new Tt(n,3)),this.trailGeometry.setAttribute("alpha",new Tt(i,1)),this.trailGeometry.setDrawRange(0,0),this.trailMaterial=new ac({vertexColors:!0,transparent:!0,opacity:1,depthWrite:!1,blending:ps}),this.trailMesh=new Sm(this.trailGeometry,this.trailMaterial),this.scene.add(this.trailMesh)}buildTextObjectGroup(){this.scene.add(this.textObjectGroup)}updateReaderPosition(e,t){this.state.readerPosition.copy(e),t&&this.state.readerVelocity.copy(t),this.orbMesh&&(this.orbMesh.position.lerp(e,.1),this.orbPointLight.position.copy(this.orbMesh.position));const n=this.state.trailPoints[this.state.trailPoints.length-1];(!n||n.distanceToSquared(e)>1e-4)&&this.addTrailPoint(e.clone())}addTrailPoint(e){const{trailMaxLength:t}=this.config;this.state.trailPoints.push(e),this.state.trailPoints.length>t&&this.state.trailPoints.shift(),this.updateTrailGeometry()}updateTrailGeometry(){if(!this.trailGeometry||!this.trailMesh)return;const e=this.state.trailPoints,t=e.length;if(t<2){this.trailGeometry.setDrawRange(0,0);return}const n=this.trailGeometry.attributes.position.array,i=this.trailGeometry.attributes.color.array,s=this.trailGeometry.attributes.alpha.array;for(let a=0;a<t;a++){const o=e[a];n[a*3]=o.x,n[a*3+1]=o.y+.5,n[a*3+2]=o.z;const c=a/(t-1),l=this.getHeightColor(c).multiplyScalar(.2+c*.8);i[a*3]=l.r,i[a*3+1]=l.g,i[a*3+2]=l.b,s[a]=c*.8}this.trailGeometry.setDrawRange(0,t),this.trailGeometry.attributes.position.needsUpdate=!0,this.trailGeometry.attributes.color.needsUpdate=!0,this.trailGeometry.attributes.alpha.needsUpdate=!0}addTextObject(e,t,n={}){if(this.textObjects.has(e))return;const{textObjectSize:i,textObjectGlowIntensity:s}=this.config,a=new Vr(i,0),o=new mr({color:16763904,emissive:16763904,emissiveIntensity:.5,metalness:.5,roughness:.3}),c=new St(a,o);c.position.copy(t),c.castShadow=!0,c.userData={passageId:e};const l=new Ci(i*2,16,16),u=new Ms({color:16763904,transparent:!0,opacity:.2,depthWrite:!1,blending:ps}),h=new St(l,u);c.add(h);const f={id:`txt_${Date.now()}`,passageId:e,position:t,mesh:c,glowMesh:h,isVisited:!1,isCurrent:!1,metadata:n};this.textObjects.set(e,f),this.textObjectGroup.add(c)}updateTextObject(e,t){const n=this.textObjects.get(e);if(n){if(t.visited!==void 0){n.isVisited=t.visited;const i=n.mesh.material,s=n.glowMesh.material;i.emissiveIntensity=t.visited?.3:.5,i.color.setHex(t.visited?8956416:16763904),s.color.setHex(t.visited?8956416:16763904)}t.current!==void 0&&(n.isCurrent=t.current,n.mesh.scale.setScalar(t.current?1.5:1),n.glowMesh.material.opacity=t.current?.5:.2),t.position&&(n.position.copy(t.position),n.mesh.position.copy(t.position))}}getTextObject(e){return this.textObjects.get(e)}getTextObjects(){return Array.from(this.textObjects.values())}pickPassageId(e,t){if(this.textObjects.size===0)return null;const n=this.renderer.domElement.getBoundingClientRect();if(n.width<=0||n.height<=0)return null;const i=new Me((e-n.left)/n.width*2-1,-((t-n.top)/n.height)*2+1),s=new Cm;s.setFromCamera(i,this.camera);const a=Array.from(this.textObjects.values()).map(l=>l.mesh),o=s.intersectObjects(a,!1)[0],c=o==null?void 0:o.object.userData.passageId;return typeof c=="string"?c:null}removeTextObject(e){const t=this.textObjects.get(e);t&&(this.textObjectGroup.remove(t.mesh),t.mesh.geometry.dispose(),t.mesh.material.dispose(),t.glowMesh.geometry.dispose(),t.glowMesh.material.dispose(),this.textObjects.delete(e))}setTerrainFromObservations(e){if(!this.terrainGeometry||!this.terrainMesh)return;const{terrainResolution:t,terrainHeightScale:n}=this.config,i=this.terrainGeometry.attributes.position,s=this.terrainGeometry.attributes.color.array;for(let a=0;a<i.count;a++){const o=i.getX(a),c=i.getZ(a);let l=0;if(l+=this.noise2D(o*.05,c*.05)*1,l+=this.noise2D(o*.1,c*.1)*.5,e.length>0){const f=Math.floor(a/i.count*e.length),m=e[f];for(let _=0;_<Math.min(3,m.combinedVector.length);_++)l+=m.combinedVector[_]*.1}i.setY(a,l*n);const u=Math.max(0,Math.min(1,(l+1)/2)),h=this.getHeightColor(u);s[a*3]=h.r,s[a*3+1]=h.g,s[a*3+2]=h.b}this.terrainGeometry.attributes.position.needsUpdate=!0,this.terrainGeometry.attributes.color.needsUpdate=!0,this.terrainGeometry.computeVertexNormals(),this.terrainMesh.geometry=this.terrainGeometry}renderFrame(){this.controls&&this.controls.update(),this.renderer.render(this.scene,this.camera)}animate(){this.animationId=requestAnimationFrame(()=>this.animate());const e=performance.now(),t=(e-this.lastTime)/1e3;if(this.lastTime=e,this.state.time+=t,this.config.autoRotate&&this.controls&&this.controls.target.lerp(this.state.readerPosition,.02),this.orbMesh){const n=Math.min(1,t*4);this.orbMesh.rotation.y+=t*.2,this.orbMesh.position.x+=(this.state.readerPosition.x-this.orbMesh.position.x)*n,this.orbMesh.position.z+=(this.state.readerPosition.z-this.orbMesh.position.z)*n,this.orbMesh.position.y=this.state.readerPosition.y+Math.sin(this.state.time*2)*.2;const i=1+Math.sin(this.state.time*3)*.1;this.orbGlowMesh.scale.setScalar(i),this.orbMesh.material.emissiveIntensity=i}this.orbPointLight.intensity=2+Math.sin(this.state.time*2)*.5;for(const n of this.textObjects.values())n.isCurrent?(n.mesh.rotation.y+=t*.5,n.glowMesh.scale.setScalar(1+Math.sin(this.state.time*4)*.1)):n.isVisited&&(n.mesh.rotation.y+=t*.1);this.renderFrame()}noise2D(e,t){const n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)}getHeightColor(e){const t=e*(this.colorScale.length-1),n=Math.floor(t),i=t-n;return n>=this.colorScale.length-1?this.colorScale[this.colorScale.length-1].clone():this.colorScale[n].clone().lerp(this.colorScale[n+1],i)}resize(e,t){this.config.width=e,this.config.height=t,this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,t)}dispose(){this.animationId&&cancelAnimationFrame(this.animationId),this.renderer.dispose(),this.scene.traverse(e=>{e instanceof St&&(e.geometry.dispose(),Array.isArray(e.material)?e.material.forEach(t=>t.dispose()):e.material.dispose())}),this.config.container.removeChild(this.renderer.domElement)}setView(e){switch(e){case"landscape":this.camera.position.set(0,this.config.cameraHeight,this.config.cameraDistance);break;case"path":this.camera.position.set(0,this.config.cameraHeight*.5,this.config.cameraDistance*.5);break;case"dimension":this.camera.position.set(this.config.cameraDistance,this.config.cameraHeight,0);break}this.camera.lookAt(this.state.readerPosition),this.controls&&this.controls.target.copy(this.state.readerPosition)}getCanvas(){return this.renderer.domElement}}function Lm(r,e){return new Im({container:r,...e})}class Dm{constructor(e){N(this,"config");N(this,"landscapeViz",null);N(this,"root");N(this,"landscapeContainer");N(this,"stateContainer");N(this,"timelineContainer");N(this,"timelineEvents",[]);N(this,"maxTimelineEvents",100);this.config=e,this.root=this.createRoot(),this.landscapeContainer=this.root.querySelector("#landscape-panel"),this.stateContainer=this.root.querySelector("#state-panel"),this.timelineContainer=this.root.querySelector("#timeline-panel"),e.container.appendChild(this.root),this.initLandscape(),this.bindEvents()}createRoot(){const e=document.createElement("div");return e.className="mapel-root",e.style.cssText=`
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
        ">Kontextustáj · élő nézet</div>
        <div id="landscape-views" style="
          position: absolute; right: 12px; top: 8px; z-index: 2; display: flex; gap: 6px;
        ">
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
    `,e}initLandscape(){this.landscapeViz=Lm(this.landscapeContainer,{width:this.landscapeContainer.clientWidth||800,height:this.landscapeContainer.clientHeight||500}),typeof ResizeObserver<"u"&&new ResizeObserver(()=>{var i;const t=this.landscapeContainer.clientWidth,n=this.landscapeContainer.clientHeight;t>0&&n>0&&((i=this.landscapeViz)==null||i.resize(t,n))}).observe(this.landscapeContainer)}updateStatePanel(e){var u;const t=this.stateContainer.querySelector("#state-content"),{snapshot:n,currentObservation:i,currentPassage:s,readerPosition:a,dimensionsUsed:o,notice:c}=e;let l="";c&&(l+=`
        <div style="margin-bottom: 16px; padding: 10px 12px; background: rgba(251, 191, 36, 0.10); border: 1px solid rgba(251, 191, 36, 0.45); border-radius: 8px; font-size: 0.78rem; color: #fde68a;">
          <div style="display: flex; justify-content: space-between; gap: 10px; align-items: center;">
            <span>${this.escapeHtml(c.text)}</span>
            <button id="resume-live" style="background: #2c3c5a; border: none; color: #e7edf8; padding: 3px 10px; border-radius: 4px; cursor: pointer; font-size: 0.72rem; white-space: nowrap;">Élő nézet</button>
          </div>
        </div>
      `),s&&(l+=`
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Jelenlegi szöveghely</div>
          <div style="font-family: monospace; font-size: 0.85rem; color: #fff; max-height: 140px; overflow: auto; line-height: 1.5;">${this.escapeHtml(s.text||String(s))}</div>
          <div style="margin-top: 8px; font-size: 0.75rem; color: #a9b7cf;">
            ${"documentTitle"in s&&s.documentTitle?`Dokumentum: ${this.escapeHtml(s.documentTitle)}`:""}
            ${s.passageId?` | ID: ${s.passageId.slice(0,12)}`:""}
            ${"span"in s&&s.span?` | span: ${s.span[0]}–${s.span[1]}`:""}
          </div>
        </div>
      `),a&&(l+=`
        <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Vetített koordináta</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; font-family: monospace; font-size: 0.75rem; text-align: center;">
            <div style="padding: 4px 6px; background: rgba(103, 232, 249, 0.12); border-radius: 4px;">X ${a.x.toFixed(2)}</div>
            <div style="padding: 4px 6px; background: rgba(52, 211, 153, 0.12); border-radius: 4px;">Z ${a.z.toFixed(2)}</div>
            <div style="padding: 4px 6px; background: rgba(251, 191, 36, 0.12); border-radius: 4px;">H ${a.y.toFixed(2)}</div>
          </div>
          ${o?`
            <div style="margin-top: 8px; font-size: 0.7rem; color: #a9b7cf;">
              Vetítés: X = ${o.scale?`${o.scale} × `:""}d${o.x}, Z = ${o.scale?`${o.scale} × `:""}d${o.x+1}, magasság = ${o.heightOffset?`${o.heightOffset} + `:""}${o.heightScale?`${o.heightScale} × `:""}d${o.height}, szín = d${o.color}
            </div>
          `:""}
        </div>
      `),l+=`
      <div style="margin-bottom: 16px; padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
        <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Belső állapotvektor (anonimizált)</div>
        <div style="font-size: 0.68rem; color: #7f8ea8; margin-bottom: 6px;">első 16 / ${n.stateVector.length} dimenzió</div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; font-family: monospace; font-size: 0.7rem;">
          ${n.stateVector.slice(0,16).map(h=>`
            <div style="padding: 2px 6px; background: ${h>0?"rgba(103, 232, 249, 0.2)":"rgba(255, 107, 107, 0.2)"}; border-radius: 4px; text-align: center;">
              ${h.toFixed(3)}
            </div>
          `).join("")}
        </div>
      </div>
    `,l+=`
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
    `,i&&(l+=`
        <div style="padding: 12px; background: #0b1426; border-radius: 8px; border: 1px solid #2c3c5a;">
          <div style="font-size: 0.75rem; color: #a9b7cf; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 8px;">Érzékelő csatornák (${i.anonymousChannels.length})</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 0.75rem;">
            ${i.anonymousChannels.map(h=>`
              <div style="padding: 6px; background: rgba(103, 232, 249, 0.1); border-radius: 4px; border: 1px solid rgba(103, 232, 249, 0.2);">
                <div style="color: #67e8f9; font-weight: 500;">${h.anonChannelId}</div>
                <div style="color: #a9b7cf;">Dim: ${h.dimensionCount}</div>
              </div>
            `).join("")}
          </div>
        </div>
      `),t.innerHTML=l}addTimelineEvent(e){this.timelineEvents.unshift(e),this.timelineEvents.length>this.maxTimelineEvents&&this.timelineEvents.pop(),this.renderTimeline()}renderTimeline(){const e=this.timelineContainer.querySelector("#timeline-content");e.innerHTML=this.timelineEvents.map((t,n)=>`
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
    `).join("")}getEventColor(e){switch(e){case"perception":return"#67e8f9";case"action":return"#fbbf24";case"outcome":return"#34d399";case"speech":return"#f472b6";case"discrimination":return"#a78bfa";default:return"#a9b7cf"}}clearTimeline(){this.timelineEvents=[],this.renderTimeline()}getLandscapeViz(){return this.landscapeViz}updateLandscape(e){if(!this.landscapeViz)return;const t=new D(e.readerPosition.x,e.readerPosition.y,e.readerPosition.z),n=e.readerVelocity?new D(e.readerVelocity.x,e.readerVelocity.y,e.readerVelocity.z):void 0;this.landscapeViz.updateReaderPosition(t,n);for(const i of e.textObjects){const s=new D(i.position.x,i.position.y,i.position.z);this.landscapeViz.getTextObject(i.passageId)||this.landscapeViz.addTextObject(i.passageId,s,{}),this.landscapeViz.updateTextObject(i.passageId,{visited:i.visited,current:i.current,position:s})}}bindEvents(){var e,t,n;(e=this.root.querySelector("#clear-timeline"))==null||e.addEventListener("click",()=>this.clearTimeline()),this.stateContainer.addEventListener("click",i=>{var s,a;i.target.id==="resume-live"&&((a=(s=this.config).onResumeLive)==null||a.call(s))}),(t=this.landscapeViz)==null||t.getCanvas().addEventListener("click",i=>{var a,o,c;const s=(a=this.landscapeViz)==null?void 0:a.pickPassageId(i.clientX,i.clientY);s&&((c=(o=this.config).onPassageSelect)==null||c.call(o,s))}),(n=this.timelineContainer.querySelector("#timeline-content"))==null||n.addEventListener("click",i=>{var c,l;const s=i.target.closest(".timeline-event");if(!s)return;const a=Number(s.dataset.index),o=this.timelineEvents[a];o&&((l=(c=this.config).onTimelineSelect)==null||l.call(c,o))}),this.root.querySelectorAll(".view-btn").forEach(i=>{i.style.cssText=`
        background: rgba(44, 60, 90, 0.8); border: 1px solid #2c3c5a; color: #a9b7cf;
        padding: 3px 10px; border-radius: 4px; cursor: pointer; font-size: 0.72rem;
      `,i.addEventListener("click",()=>{var a;const s=i.dataset.view;s&&((a=this.landscapeViz)==null||a.setView(s))})})}escapeHtml(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;")}resize(e,t){var n;(n=this.landscapeViz)==null||n.resize(e,t)}dispose(){var e;(e=this.landscapeViz)==null||e.dispose(),this.root.remove()}}function Um(r){return new Dm(r)}const Dn=class Dn{constructor(e={}){N(this,"config");N(this,"textWorld");N(this,"textProcessors");N(this,"channelRegistry");N(this,"collector");N(this,"profileStore");N(this,"worldMap");N(this,"reader");N(this,"handExecutor");N(this,"resolver");N(this,"retriever");N(this,"renderer");N(this,"mouth",null);N(this,"speaker",null);N(this,"guardEvaluator");N(this,"accessControl");N(this,"traceRecorder",null);N(this,"metricsComputer",null);N(this,"leakageDetector",null);N(this,"reportGenerator",null);N(this,"panelController",null);N(this,"sessionId",null);N(this,"isRunning",!1);N(this,"stepCount",0);N(this,"stepInFlight",null);this.config={reader:{},seed:Date.now(),enableVisualization:!0,enableSpeech:!1,enableObserver:!0,...e},this.textWorld=new xc,this.textProcessors=new Pc,this.channelRegistry=new Ic,Lc(this.channelRegistry),this.collector=new Dc(this.config.seed),this.profileStore=new Uc,this.worldMap=new Rr(10,.01),this.reader=new Pr({...this.config.reader,seed:this.config.seed}),this.reader.setTextWorld(this.textWorld),this.reader.setTextProcessors(this.textProcessors),this.reader.setChannelRegistry(this.channelRegistry),this.reader.setCollector(this.collector),this.reader.setProfileStore(this.profileStore),this.reader.setWorldMap(this.worldMap),this.handExecutor=new kc(this.textWorld),this.resolver=new Vc(this.textWorld),this.retriever=new Hc(this.textWorld),this.renderer=new Zr,this.renderer.setLLMGenerator(new Gc),this.guardEvaluator=jc(this.textWorld),this.accessControl=Kc(),this.config.enableObserver&&(this.traceRecorder=Jc({seed:this.config.seed},this.config.seed),this.metricsComputer=el(this.traceRecorder),this.leakageDetector=nl(this.traceRecorder,this.collector),this.reportGenerator=sl(this.traceRecorder,this.metricsComputer,this.leakageDetector)),this.config.enableSpeech&&(this.mouth=Xc(this.reader.getStateManager()),this.mouth.setLLM(new $c),this.speaker=Yc(this.mouth,this.reader.getStateManager())),this.config.enableVisualization&&this.config.visualizationContainer&&(this.panelController=Um({container:this.config.visualizationContainer,onPassageSelect:t=>this.handlePassageSelect(t),onActionSelect:t=>this.handleActionSelect(t),onTimelineSelect:t=>this.handleTimelineSelect(t),onResumeLive:()=>this.updateVisualization()}))}addDocument(e,t,n={}){this.textWorld.addDocument(e,t,n)}loadDocuments(e){for(const t of e)this.addDocument(t.title,t.content,t.metadata||{})}startSession(){if(this.sessionId=`session_${je().slice(0,8)}`,this.stepCount=0,this.isRunning=!0,this.traceRecorder){const t=this.traceRecorder.startSession(this.reader.getStateManager().getState().readerId,{seed:this.config.seed,enableSpeech:this.config.enableSpeech,enableVisualization:this.config.enableVisualization});t&&(this.sessionId=t)}const e=this.textWorld.getAllPassages().filter(t=>t.level==="paragraph");return e.length>0&&this.perceive(e[0].passageId),this.sessionId}endSession(){this.isRunning=!1,this.traceRecorder&&this.traceRecorder.endSession(),this.speaker&&this.speaker.endConversation(),this.panelController&&this.updateVisualization()}perceive(e){const t=this.reader.perceive(e);if(t&&this.traceRecorder&&this.traceRecorder.recordPerception(e,t.combinedVector,this.reader.getStateManager().getUncertainty(),{passageId:e}),this.panelController&&t){const n=this.textWorld.getPassage(e);this.panelController.addTimelineEvent({timestamp:Date.now(),type:"perception",label:`Érzékelés: ${n?n.text.slice(0,40):e.slice(0,12)}`,details:{channels:t.anonymousChannels.length,dimensions:t.combinedVector.length,uncertainty:this.reader.getStateManager().getUncertainty().toFixed(3)},passageId:e,replay:this.makeReplay(e)})}return this.panelController&&t&&this.updateVisualization(),t}async step(){if(this.stepInFlight)return this.stepInFlight;const e=this.performStep().finally(()=>{this.stepInFlight=null});return this.stepInFlight=e,e}async performStep(){var l,u,h,f;if(!this.isRunning)return null;const e=this.reader.chooseAction();if(!e)return null;this.traceRecorder&&this.traceRecorder.recordActionChoice(e.choiceId,e.allOptions.length,e.allOptions.findIndex(m=>m.actionId===e.selectedActionId),e.scores,e.entropy),this.panelController&&this.panelController.addTimelineEvent({timestamp:Date.now(),type:"action",label:`Választás: ${e.selectedOption.label}`,details:{actionType:e.selectedOption.type,confidence:e.confidence.toFixed(3),entropy:e.entropy.toFixed(3)},replay:this.makeReplay()});const t={textWorld:this.textWorld,currentPassageId:this.reader.getCurrentPassageId(),visitedPassages:new Set(this.reader.getVisitedPassages()),sessionDuration:Date.now()-(((u=(l=this.traceRecorder)==null?void 0:l.getCurrentSession())==null?void 0:u.startTime)||Date.now()),actionCount:this.stepCount},n=this.handExecutor.execute(e,t);this.traceRecorder&&this.traceRecorder.recordActionExecution(n.requestId,n.status,n.resolvedAnchorId);const i=this.resolver.resolve({requestId:n.requestId,actionId:n.selectedActionId,actionType:e.selectedOption.type,targetAnchorId:n.resolvedAnchorId,readerContext:{currentPassageId:this.reader.getCurrentPassageId(),visitedPassages:this.reader.getVisitedPassages(),pressure:e.pressure,uncertainty:e.uncertainty},timestamp:Date.now()}),s=n.resolvedAnchorId?this.retriever.fetchWithProvenance(n.resolvedAnchorId,{requestId:n.requestId,actionType:e.selectedOption.type,readerState:e.stateVector}):{retrievalId:`ret_${Date.now()}`,status:"not_found",passage:null,errorMessage:"No anchor resolved",provenance:{requestId:n.requestId,reason:"no_anchor"}},a=await this.renderer.render({requestId:`render_${Date.now()}`,passage:s.passage,mode:"verbatim",options:{includeMetadata:!0,includeProvenance:!0},timestamp:Date.now()}),o=n.status==="resolved",c={choiceId:e.choiceId,timestamp:Date.now(),status:n.status,resolvedPassageId:n.resolvedAnchorId,sourceText:((h=s.passage)==null?void 0:h.text)||null,provenance:{handResponse:n,resolution:i,retrieval:s,render:a},technicalSuccess:o,readerSatisfaction:0,newObservation:null};if(this.reader.recordActionOutcome(c),o&&n.resolvedAnchorId&&e.selectedOption.type!=="stop"&&e.selectedOption.type!=="wait"){const m=this.perceive(n.resolvedAnchorId);m&&(c.newObservation=m)}return e.selectedOption.type==="stop"&&(this.isRunning=!1),this.traceRecorder&&this.traceRecorder.recordOutcome(e.choiceId,o,0),this.panelController&&this.panelController.addTimelineEvent({timestamp:Date.now(),type:"outcome",label:`Kimenet: ${n.status}`,details:{resolved:n.resolvedAnchorId,success:o,textLength:((f=s.passage)==null?void 0:f.text.length)||0},replay:this.makeReplay(n.resolvedAnchorId||void 0)}),this.stepCount++,this.panelController&&this.updateVisualization(),{choice:e,outcome:c,handResponse:n,resolution:i,retrieval:s,render:a}}async runSteps(e,t=1e3){for(let n=0;n<e&&this.isRunning;n++)await this.step(),t>0&&await new Promise(i=>setTimeout(i,t))}updateVisualization(){if(!this.panelController)return;const e=this.reader.getSnapshot(),t=this.reader.getCurrentObservation(),n=this.reader.getCurrentPassageId(),i=n?this.textWorld.getPassage(n)??null:null,s=n?this.worldMap.getNodeByPassage(n):null,a=s?this.projectPosition(s.position):{x:0,y:0,z:0};if(this.panelController.updateStatePanel({snapshot:e,currentObservation:t,currentPassage:i,readerPosition:a,dimensionsUsed:{x:0,height:2,color:3,scale:12,heightOffset:Dn.HEIGHT_OFFSET,heightScale:4.8}}),this.panelController.getLandscapeViz()){const o=new Set(this.reader.getVisitedPassages()),c=this.worldMap.getMap().nodes.size>0?Array.from(this.worldMap.getMap().nodes.values()).map(l=>({passageId:l.passageId,position:this.projectPosition(l.position),visited:o.has(l.passageId),current:l.passageId===n})):[];this.panelController.updateLandscape({readerPosition:a,textObjects:c})}}projectPosition(e){return{x:(e[0]||0)*12,y:(e[2]||0)*12*.4+Dn.HEIGHT_OFFSET,z:(e[1]||0)*12}}makeReplay(e){var s;const t=this.reader.getSnapshot(),n=e||this.reader.getCurrentPassageId()||void 0,i=n?this.worldMap.getNodeByPassage(n):null;return{stateVector:[...t.stateVector],uncertainty:t.uncertainty,pressure:t.pressure,observationCount:t.observationCount,actionCount:t.actionCount,visitedCount:t.visitedPassages.length,memoryStrength:((s=t.memoryStats.strongestMemory)==null?void 0:s.strength)??0,position:i?this.projectPosition(i.position):{x:0,y:0,z:0},passageId:n}}replaySnapshot(e){const t=e.replay;if(!t)return null;const n=this.reader.getSnapshot();return{...n,stateVector:[...t.stateVector],uncertainty:t.uncertainty,confidence:1-t.uncertainty,pressure:t.pressure,observationCount:t.observationCount,actionCount:t.actionCount,currentPassageId:t.passageId??null,visitedPassages:n.visitedPassages.slice(0,t.visitedCount),memoryStats:{...n.memoryStats,strongestMemory:n.memoryStats.strongestMemory?{...n.memoryStats.strongestMemory,strength:t.memoryStrength}:null}}}handlePassageSelect(e){var s;const t=this.textWorld.getPassage(e);if(!t||!this.panelController)return;const n=this.worldMap.getNodeByPassage(e),i=n?this.projectPosition(n.position):this.reader.getCurrentPassageId()?this.projectPosition(((s=this.worldMap.getNodeByPassage(this.reader.getCurrentPassageId()))==null?void 0:s.position)??[0,0,0]):void 0;this.panelController.updateStatePanel({snapshot:this.reader.getSnapshot(),currentObservation:null,currentPassage:t,readerPosition:i,dimensionsUsed:{x:0,height:2,color:3,scale:12,heightOffset:Dn.HEIGHT_OFFSET,heightScale:4.8},notice:{kind:"preview",text:"Kiválasztott szöveg előnézete – az Olvasó állapota nem változott."}})}handleTimelineSelect(e){if(!e.replay||!this.panelController)return;const t=this.replaySnapshot(e);if(!t)return;const n=e.replay.passageId?this.textWorld.getPassage(e.replay.passageId)??null:null;this.panelController.updateStatePanel({snapshot:t,currentObservation:null,currentPassage:n,readerPosition:e.replay.position,dimensionsUsed:{x:0,height:2,color:3,scale:12,heightOffset:Dn.HEIGHT_OFFSET,heightScale:4.8},notice:{kind:"replay",text:`Visszajátszás: ${new Date(e.timestamp).toLocaleTimeString()} – az akkori szöveg, állapot és koordináta.`}})}handleActionSelect(e){}async speakTurn(){this.speaker&&await this.speaker.takeTurn()}async generateSessionReport(){if(!this.traceRecorder||!this.reportGenerator||!this.sessionId)return null;const e=await this.reportGenerator.generateSessionReport(this.sessionId);return this.reportGenerator.formatSessionReport(e)}async generateExperimentReport(e,t){if(!this.reportGenerator)return null;const n=await this.reportGenerator.generateExperimentReport(e,t,e);return this.reportGenerator.formatExperimentReport(n)}async runLeakageTests(){!this.leakageDetector||!this.sessionId||await this.leakageDetector.runFullLeakageSuite(this.sessionId)}getTextWorld(){return this.textWorld}getReader(){return this.reader}getHandExecutor(){return this.handExecutor}getResolver(){return this.resolver}getRetriever(){return this.retriever}getRenderer(){return this.renderer}getTraceRecorder(){return this.traceRecorder}getPanelController(){return this.panelController}isSessionActive(){return this.isRunning}getSessionId(){return this.sessionId}getStepCount(){return this.stepCount}dispose(){var e;this.endSession(),(e=this.panelController)==null||e.dispose(),this.renderer=new Zr}};N(Dn,"HEIGHT_OFFSET",22);let Cr=Dn;function Nm(r={}){return new Cr(r)}const Ro=document.getElementById("session-status"),Om=document.getElementById("step-count"),Fm=document.getElementById("current-passage"),cc=document.getElementById("doc-list"),Ei=document.getElementById("log-area"),zm=document.getElementById("visualization-container"),lc=document.getElementById("btn-load-sample"),uc=document.getElementById("btn-start"),Ri=document.getElementById("btn-step"),wi=document.getElementById("btn-auto"),hc=document.getElementById("btn-stop"),dc=document.getElementById("btn-report"),mt=Nm({seed:12345,enableVisualization:!0,enableSpeech:!1,enableObserver:!0,visualizationContainer:zm});window.__endolexis=mt;function Mt(r,e=""){const t=document.createElement("div");t.className=`log-entry ${e}`,t.textContent=`[${new Date().toLocaleTimeString()}] ${r}`,Ei.insertBefore(t,Ei.firstChild),Ei.children.length>100&&Ei.removeChild(Ei.lastChild)}function Hr(){const r=mt.getReader();Om.textContent=`Steps: ${mt.getStepCount()}`;const e=r.getCurrentPassageId();Fm.textContent=e?e.slice(0,20):"N/A",Gr()}function Gr(){const r=mt.getTextWorld().getAllDocuments();cc.innerHTML=r.map(e=>`
        <div class="doc-item" data-id="${e.documentId}">
          <div class="doc-title">${e.title}</div>
          <div class="doc-meta">${e.versions.size} version(s), ${mt.getTextWorld().getPassagesByDocument(e.documentId).length} passages</div>
        </div>
      `).join("")}function Ls(r){Ro.textContent=r?"Running":"Stopped",Ro.className=`status-badge ${r?"running":"stopped"}`,uc.disabled=r,Ri.disabled=!r,wi.disabled=!r,hc.disabled=!r,dc.disabled=!mt.getSessionId(),lc.disabled=r}lc.addEventListener("click",()=>{const r=[{title:"Bevezetés a kognitív tudományba",content:`Az emberi gondolkodás tanulmányozása évtizedek óta a tudományok központi kérdése. A kognitív tudomány interdiszciplináris mezőként egyesíti a pszichológiát, a mesterséges intelligenciát, a nyelvészetet, a filozófiát és az idegtudományt.

A kognitív tudomány alapvető feltételezése, hogy az elme információfeldolgozó rendszer. A mintázatok felismerése, a szabályok megtanulása és az absztrakciók kialakítása mind ebben a keretben értelmezhetők.

Amodern kutatások három nagy irányt különülten el: a szimbolikus AI, a kapcsolatista modellek és az embodied cognition. Ezek nem zárják ki egymást, hanem kiegészítik egymást.`,metadata:{author:"Dr. Kovács László",year:2023,domain:"cognitive_science"}},{title:"Neurális hálózatok és mély tanulás",content:`A mesterséges neuronhálózatok biológiai neuronok egyszerűsített modelljei. A perceptrontól a modern transformer architektúrákig tart a fejlődés.

A backpropagation algoritmus lehetővé tette a sokrétegű hálózatok hatékony betanítását. Ez megalapozta a mély tanulás forradalmát.

A transformer architektúra (Vaswani et al., 2017) az attention mechanizmusra épít. Ez lehetővé teszi a párhuzamos feldolgozást és a távolsági függőségek modellezését.

A nagy nyelvi modellek (LLM-ek) milliárdskálájú paraméterekkel rendelkeznek. Ezek a modellek nemcsak szöveget generálnak, de a kontextusukból tanulnak.`,metadata:{author:"Prof. Nagy Andrea",year:2024,domain:"machine_learning"}},{title:"Embodied cognition és a test szerepe",content:`Az embodied cognition elmélet szerint a gondolkodás nem csupán az agyban történik, hanem a test és a környezet interakciójából emerges.

A fogalmi metaforák (Lakoff & Johnson) mutatják, hogy az absztrakt fogalmaink testbeli élményekre épülnek. Pl. "meleg ember", "nehéz döntés", "magas cél".

A kognitív robotika ezt az elvet alkalmazza: a robotok a fizikai interakció során tanulnak meg fogalmakat. A szenzorimotorikus tapasztalatok alapja a magasabb rendű gondolkodásnak.`,metadata:{author:"Dr. Szabó Péter",year:2022,domain:"embodied_cognition"}}];for(const e of r)mt.addDocument(e.title,e.content,e.metadata);Mt("Sample documents loaded","perception"),Gr()});uc.addEventListener("click",()=>{if(mt.getTextWorld().getAllDocuments().length===0){Mt("Load documents before starting a session","error");return}mt.startSession(),Ls(mt.isSessionActive()),Mt("Session started","perception"),Hr()});Ri.addEventListener("click",async()=>{if(!Ri.disabled){Ri.disabled=!0;try{const r=await mt.step();r?(Mt(`Step ${mt.getStepCount()}: ${r.choice.selectedOption.label} -> ${r.handResponse.status}`,"action"),r.retrieval.passage&&Mt(`Retrieved: ${r.retrieval.passage.text.slice(0,80)}...`,"outcome")):Mt("No action available","action")}catch(r){Mt(`Step failed: ${r instanceof Error?r.message:String(r)}`,"error")}finally{Ls(mt.isSessionActive()),Hr()}}});wi.addEventListener("click",async()=>{wi.textContent="Running...",wi.disabled=!0,Ri.disabled=!0;try{await mt.runSteps(20,1500)}catch(r){Mt(`Auto run failed: ${r instanceof Error?r.message:String(r)}`,"error")}finally{wi.textContent="Auto Run",Ls(mt.isSessionActive()),Hr()}});hc.addEventListener("click",()=>{mt.endSession(),Ls(!1),Mt("Session ended","outcome")});dc.addEventListener("click",async()=>{try{const r=await mt.generateSessionReport();r?(Mt("=== SESSION REPORT ===","outcome"),Mt(r,"outcome"),console.log(r)):Mt("No session report available","error")}catch(r){Mt(`Report failed: ${r instanceof Error?r.message:String(r)}`,"error")}});cc.addEventListener("click",r=>{const e=r.target.closest(".doc-item");if(e){document.querySelectorAll(".doc-item").forEach(n=>n.classList.remove("active")),e.classList.add("active");const t=e.dataset.id;Mt(`Selected document: ${t}`,"perception")}});Gr();Mt("Endolexis engine initialized. Load sample docs to begin.");
//# sourceMappingURL=index-C87lrfcZ.js.map
