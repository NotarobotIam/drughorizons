let trialCollectionMode=false,trialCollectionSnapshot=null;
let trialCollectionReady=null;
function getTrialCollection(){return trialCollectionReady??=fetch(new URL('data/recent-trials.json',appBase),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('collection');return r.json()}).then(data=>{if(data.schemaVersion!==1||!data.areas)throw Error('collection schema');trialCollectionSnapshot=data;return data}).catch(()=>{trialCollectionReady=null;return null})}
if($('trialCollectionNote'))fetch(new URL('data/trial-collection-summary.json',appBase),{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('summary');return r.json()}).then(data=>{$('trialCollectionNote').textContent=`${data.uniqueRecords.toLocaleString()} unique registry records in the past-year collection · downloaded ${new Date(data.fetchedAt).toLocaleString()}. Includes overlapping body systems. Status is as of download.`}).catch(()=>{$('trialCollectionNote').textContent='Live registry search is available. Downloaded collection metadata could not be reached.'});
async function useTrialCollection({fallback=false,token=null}={}){
 const expected=token??(fallback?request:++request);const data=await getTrialCollection();if(expected!==request)return false;if(!data)return false;
 const focus=document.body.dataset.focus,key=focus==='alzheimers'?'Alzheimers':focus==='melanoma'?'Skin':area,entry=data.areas[key];if(!entry)return false;
 const query=$('search').value.trim(),exact=exactTrialId();
 if(fallback&&query&&!exact&&![entry.condition,systems[area][2]].some(x=>x.toLowerCase()===query.toLowerCase()))return false;
 let records=entry.studies;
 if(exact){const found=Object.values(data.areas).flatMap(a=>a.studies).find(s=>s.protocolSection.identificationModule.nctId===exact);if(!found)return false;records=[found]}
 if(!fallback){savedMode=false;$('search').value=focus==='alzheimers'?'Alzheimer Disease':focus==='melanoma'?'melanoma':'';$('trialSort').value='StudyFirstPostDate:desc';$('trialWindow').value='365';$('status').value='';$('phase').value='';$('modality').value='THERAPEUTIC'}
 const status=$('status').value;records=records.filter(s=>!status||s.protocolSection.statusModule.overallStatus===status).filter(withinTrialWindow);
 studies=records.map(s=>({...s,_summaryOnly:true}));registryTotal=studies.length;nextTrialPage=null;visibleTrialCount=12;trialCollectionMode=true;
 $('dataStatus').textContent=`${fallback?'Live registry unavailable. ':''}Downloaded registry collection · ${studies.length.toLocaleString()} records matching date/status filters · downloaded ${new Date(data.fetchedAt).toLocaleString()} · registrations ${data.since} through ${data.until}. This is not a live status check. Open a trial to request its current full record.`;renderTrials();return true;
}
$('browseTrialCollection')?.addEventListener('click',async()=>{if(!await useTrialCollection())toast('The downloaded collection is unavailable. Use the live registry search.')});
