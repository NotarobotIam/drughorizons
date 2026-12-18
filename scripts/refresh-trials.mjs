import { mkdir, writeFile, rename } from 'node:fs/promises';
// Public registry data only. Atomic replacement: never publish a partial refresh.
const queries={Brain:'glioblastoma OR Alzheimer disease OR Parkinson disease',Skin:'melanoma',Heart:'heart disease',Lungs:'lung disease',Digestive:'digestive disease',Kidneys:'kidney disease',Blood:'leukemia OR lymphoma',Bones:'arthritis',Alzheimers:'Alzheimer Disease'};
const now=new Date(),cutoff=new Date(now);cutoff.setUTCDate(cutoff.getUTCDate()-365);
const fields=['NCTId','BriefTitle','OverallStatus','StudyFirstPostDate','LastUpdatePostDate','Condition','Phase','StudyType','EnrollmentCount','EnrollmentType','InterventionType','InterventionName','PrimaryOutcomeMeasure','PrimaryOutcomeTimeFrame'];
const areas={};
for(const [area,condition] of Object.entries(queries)){
 const params=new URLSearchParams({'query.cond':condition,'query.term':`AREA[StudyFirstPostDate]RANGE[${cutoff.toISOString().slice(0,10)},MAX] AND (AREA[InterventionType]DRUG OR AREA[InterventionType]BIOLOGICAL)`,sort:'StudyFirstPostDate:desc',pageSize:'1000',format:'json',countTotal:'true',fields:fields.join(',')});
 let studies=[],next=null,total=0;
 do{
  if(next)params.set('pageToken',next);
  let data;
  for(let attempt=0;attempt<3;attempt++){try{const r=await fetch('https://clinicaltrials.gov/api/v2/studies?'+params,{signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error('Registry HTTP '+r.status);data=await r.json();break}catch(e){if(attempt===2)throw e;await new Promise(r=>setTimeout(r,1000*(attempt+1)))}}
  total=data.totalCount??total;studies.push(...(data.studies||[]));next=data.nextPageToken;
 }while(next);
 const unique=[...new Map(studies.map(s=>[s.protocolSection.identificationModule.nctId,s])).values()];
 if(unique.length!==total)throw Error(`${area}: expected ${total}, got ${unique.length}`);
 areas[area]={condition,totalCount:total,studies:unique};console.log(area+': '+unique.length+' records');
}
const records=new Set(Object.values(areas).flatMap(a=>a.studies.map(s=>s.protocolSection.identificationModule.nctId)));
const snapshot={schemaVersion:1,source:'ClinicalTrials.gov API v2',fetchedAt:now.toISOString(),dateField:'StudyFirstPostDate',since:cutoff.toISOString().slice(0,10),until:now.toISOString().slice(0,10),uniqueRecords:records.size,areas};
await mkdir('dist/data',{recursive:true});await writeFile('dist/data/recent-trials.json.next',JSON.stringify(snapshot));await rename('dist/data/recent-trials.json.next','dist/data/recent-trials.json');
const summary={schemaVersion:1,fetchedAt:snapshot.fetchedAt,since:snapshot.since,until:snapshot.until,uniqueRecords:snapshot.uniqueRecords,areas:Object.fromEntries(Object.entries(areas).map(([key,value])=>[key,{condition:value.condition,totalCount:value.totalCount}]))};await writeFile('dist/data/trial-collection-summary.json.next',JSON.stringify(summary));await rename('dist/data/trial-collection-summary.json.next','dist/data/trial-collection-summary.json');
console.log('Unique records: '+records.size);
