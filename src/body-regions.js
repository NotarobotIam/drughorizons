// Approximate surface navigation zones. Conditions are browse options, not diagnoses.
export const regions={
 head:{name:'Head',area:'Brain',conditions:['Alzheimer disease','Parkinson disease','Glioblastoma','Migraine']},
 neck:{name:'Neck',area:'Bones',conditions:['Cervical radiculopathy','Neck pain','Thyroid cancer']},
 chest:{name:'Chest',area:'Heart',conditions:['Heart disease','Lung cancer','Asthma','Breast cancer']},
 'upper-back':{name:'Upper back',area:'Bones',conditions:['Thoracic back pain','Scoliosis']},
 'lower-back':{name:'Lower back',area:'Bones',conditions:['Low back pain','Lumbar spinal stenosis']},
 abdomen:{name:'Abdomen',area:'Digestive',conditions:['Crohn disease','Ulcerative colitis','Colorectal cancer','Liver disease']},
 pelvis:{name:'Pelvis / urinary region',area:'Kidneys',conditions:['Chronic kidney disease','Bladder cancer','Prostate cancer','Ovarian cancer']},
 shoulder:{name:'Shoulder',area:'Bones',conditions:['Rotator cuff injury','Shoulder osteoarthritis']},
 'upper-arm':{name:'Upper arm',area:'Bones',conditions:['Muscular dystrophy','Peripheral neuropathy']},
 elbow:{name:'Elbow',area:'Bones',conditions:['Lateral epicondylitis','Rheumatoid arthritis']},
 forearm:{name:'Forearm',area:'Bones',conditions:['Peripheral neuropathy','Tendinopathy']},
 wrist:{name:'Wrist',area:'Bones',conditions:['Carpal tunnel syndrome','Rheumatoid arthritis']},
 hand:{name:'Hand',area:'Bones',conditions:['Hand osteoarthritis','Rheumatoid arthritis','Psoriatic arthritis']},
 hip:{name:'Hip',area:'Bones',conditions:['Hip osteoarthritis','Osteoporosis']},
 thigh:{name:'Thigh',area:'Bones',conditions:['Muscular dystrophy','Soft tissue sarcoma']},
 knee:{name:'Knee',area:'Bones',conditions:['Knee osteoarthritis','Rheumatoid arthritis']},
 calf:{name:'Lower leg',area:'Bones',conditions:['Peripheral artery disease','Peripheral neuropathy']},
 ankle:{name:'Ankle',area:'Bones',conditions:['Ankle osteoarthritis','Ankle injury']},
 foot:{name:'Foot',area:'Bones',conditions:['Diabetic foot ulcer','Plantar fasciitis','Peripheral neuropathy']}
};
export function regionAt(x,y,z){const a=Math.abs(x);let id;
 if(y>2.98)id='head';else if(y>2.82&&a<.22)id='neck';
 else if(a>.38&&y>1.9){id=y>2.68?'shoulder':y>2.50?'upper-arm':y>2.39?'elbow':y>2.20?'forearm':y>2.13?'wrist':'hand'}
 else if(y<.20)id='foot';else if(y<.40)id='ankle';else if(y<.96)id='calf';else if(y<1.16)id='knee';else if(y<1.65)id='thigh';
 else if(y<1.90&&a>.23)id='hip';else if(y<1.95)id='pelvis';
 else if(z<-.09)id=y>2.35?'upper-back':'lower-back';else id=y>2.35?'chest':'abdomen';
 const side=['shoulder','upper-arm','elbow','forearm','wrist','hand','hip','thigh','knee','calf','ankle','foot'].includes(id)?(x>0?'Left':'Right'):'';
 return {id:(side?side.toLowerCase()+'-':'')+id,baseId:id,...regions[id],name:(side?side+' ':'')+regions[id].name};
}
