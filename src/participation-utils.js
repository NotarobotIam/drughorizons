export function trialId(value){return String(value||'').trim().match(/\bNCT\d{8}\b/i)?.[0].toUpperCase()||null}
export function participationStatus(status){
 const states={
 RECRUITING:{kind:'open',title:'The registry lists this study as recruiting',text:'Ask the study team whether a site is currently accepting screening inquiries. Recruitment can differ by location, and the team must confirm eligibility.',action:'Ask about screening'},
 NOT_YET_RECRUITING:{kind:'planned',title:'This study is not yet recruiting',text:'You can ask the study team about the planned opening and how to hear when screening begins. There is no open enrollment confirmed by this record.',action:'Ask about the planned opening'},
 ENROLLING_BY_INVITATION:{kind:'invitation',title:'Enrollment is by invitation',text:'This is not open enrollment. Ask the study team how invitations are handled and whether any route to consideration is available.',action:'Ask about the invitation process'},
 ACTIVE_NOT_RECRUITING:{kind:'closed',title:'This study is active but not recruiting',text:'Existing participants may still be receiving treatment or follow-up. The registry does not list it as accepting new participants.'},
 COMPLETED:{kind:'closed',title:'This study has completed',text:'The registry does not list this study as enrolling new participants.'},
 TERMINATED:{kind:'closed',title:'This study was terminated',text:'The registry reports that the study stopped early. It is not listed as enrolling new participants.'},
 WITHDRAWN:{kind:'closed',title:'This study was withdrawn',text:'The registry reports that the study did not start enrollment.'},
 SUSPENDED:{kind:'closed',title:'This study is suspended',text:'The registry reports a temporary pause. Do not assume enrollment is available.'}
 };return states[status]||{kind:'unknown',title:'Recruitment availability is not confirmed',text:'Ask the study team to confirm the current status. Drug Horizon cannot verify an enrollment opening from this status.'};
}
export function emailAddress(value){const s=String(value||'').trim();return /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$/.test(s)&&s.length<=254?s:null}
export function telephone(value){const s=String(value||'').trim();if(!/^\+?[\d\s().-]{5,40}$/.test(s))return null;const cleaned=s.replace(/[^\d+]/g,'');return cleaned.replace(/\D/g,'').length>=5?cleaned:null}
export function inquiryDraft(id,title,status){const state=participationStatus(status);const question=state.kind==='planned'?'When do you expect screening to open, and how can I receive information about that opening?':state.kind==='invitation'?'How does the invitation process work, and is there a way to be considered?':'Are any study sites currently accepting screening inquiries, and what are the next steps?';return `Hello study team,\n\nI found your study on Drug Horizon:\n${id} — ${title}\n\n${question}\n\nCould you explain the screening process, participating locations, expected visits, and any costs or reimbursement? Please let me know a secure way to provide any information needed for screening.\n\nThank you.`}
export function inquiryLink(email,id,title,status){const address=emailAddress(email);if(!address||!participationStatus(status).action)return null;return 'mailto:'+encodeURIComponent(address)+'?subject='+encodeURIComponent('Study inquiry: '+id)+'&body='+encodeURIComponent(inquiryDraft(id,title,status))}
export function studyLink(value){try{const u=new URL(value);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}}
