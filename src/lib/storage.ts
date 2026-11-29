import { useSyncExternalStore } from 'react';
import {studio,type Studio,type Booking,type Inquiry,type Patient} from '../data/studio';
const KEY='verde-fizjo:v1'; const EVENT='verde-fizjo:change';
let rawCache:string|null=null; let snapshot:Studio=studio;
export function getStudio():Studio {
 if(typeof window==='undefined') return studio;
 try {const raw=localStorage.getItem(KEY);if(raw!==rawCache){if(raw){const old=JSON.parse(raw);const {clinic,bookings,...rest}=old;snapshot={...studio,...rest,clinicInfo:{...studio.clinicInfo,...(old.clinicInfo??clinic)},appointments:old.appointments??bookings??studio.appointments,services:(old.services??studio.services).map((s:any)=>({...s,visible:s.visible??true})),specialists:(old.specialists??studio.specialists).map((p:any)=>({photoUrl:'',workingDays:[1,2,3,4,5,6],...studio.specialists.find(x=>x.id===p.id),...p}))};}else snapshot=studio;rawCache=raw;}return snapshot;}catch{return studio;}
}
export function saveStudio(next:Studio){const raw=JSON.stringify(next);localStorage.setItem(KEY,raw);snapshot=next;rawCache=raw;window.dispatchEvent(new Event(EVENT));}
export function updateStudio(fn:(s:Studio)=>Studio){const next=fn(getStudio());saveStudio(next);return next;}
export function resetStudio(){saveStudio(JSON.parse(JSON.stringify(studio)));}
function subscribe(fn:()=>void){const handler=()=>fn();window.addEventListener(EVENT,handler);window.addEventListener('storage',handler);return()=>{window.removeEventListener(EVENT,handler);window.removeEventListener('storage',handler);};}
export function useStudio(){return useSyncExternalStore(subscribe,getStudio,()=>studio);}
export const times=['08:00','09:00','10:00','11:00','13:00','15:00','16:00','17:00','18:00','19:00'];
export const localDate=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const parseDate=(d:string)=>new Date(`${d}T00:00:00`);
export const dateLabel=(d:string)=>new Intl.DateTimeFormat('pl-PL',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(parseDate(d));
const minutes=(t:string)=>{const [h,m]=t.split(':').map(Number);return h*60+m;};
export function isAvailable(data:Studio,specialistId:string,serviceId:string,date:string,time:string,now=new Date()){
 const service=data.services.find(s=>s.id===serviceId&&s.visible);const specialist=data.specialists.find(s=>s.id===specialistId);if(!service||!specialist||!times.includes(time)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||localDate(parseDate(date))!==date)return false;
 const day=parseDate(date).getDay();const start=minutes(time);const end=start+service.duration;
 const hours=(day===6?data.clinicInfo.saturdayHours:data.clinicInfo.weekdayHours).match(/\d{2}:\d{2}/g);if(!hours||hours.length!==2||day===0||!specialist.workingDays.includes(day)||new Date(`${date}T${time}:00`)<=now||start<minutes(hours[0])||end>minutes(hours[1]))return false;
 return !data.appointments.some(b=>b.status!=='cancelled'&&b.specialistId===specialistId&&b.date===date&&start<minutes(b.time)+b.duration&&end>minutes(b.time));
}
export function createBooking(input:Omit<Booking,'id'|'createdAt'|'status'|'duration'|'price'|'serviceName'>):Booking {
 const data=getStudio();const service=data.services.find(s=>s.id===input.serviceId);
 if(!service||!isAvailable(data,input.specialistId,input.serviceId,input.date,input.time))throw Error('Ten termin nie jest już dostępny. Wybierz inną godzinę.');
 const booking:Booking={...input,id:`VF-${crypto.randomUUID().slice(0,8).toUpperCase()}`,createdAt:new Date().toISOString(),status:'pending',serviceName:service.name,duration:service.duration,price:service.price};
 saveStudio({...data,appointments:[...data.appointments,booking]});return booking;
}
export function setBookingStatus(id:string,status:Booking['status']){updateStudio(s=>({...s,appointments:s.appointments.map(b=>b.id===id?{...b,status}:b)}));}
export function patientForBooking(s:Studio,b:Booking){return s.patients.find(p=>p.id===b.patientId)||s.patients.find(p=>p.email.trim().toLowerCase()===b.email.trim().toLowerCase()&&p.email.trim()!=='');}
export function linkPatient(id:string):string{let patientId='';updateStudio(s=>{const b=s.appointments.find(x=>x.id===id);if(!b)throw Error('Nie znaleziono wizyty.');const existing=patientForBooking(s,b);const p:Patient=existing??{id:crypto.randomUUID(),name:b.name,phone:b.phone,email:b.email,diagnosis:b.notes||'Do ustalenia podczas badania',initialPain:1,currentPain:1,painUnassessed:true,status:'W trakcie terapii',exercises:'',recommendations:'',updatedAt:'',sessions:[],progress:[]};patientId=p.id;return {...s,patients:existing?s.patients:[...s.patients,p],appointments:s.appointments.map(x=>x.id===id?{...x,patientId}:x)};});return patientId;}
export function saveInquiry(input:Omit<Inquiry,'id'|'createdAt'>){updateStudio(s=>({...s,inquiries:[...s.inquiries,{...input,id:crypto.randomUUID(),createdAt:new Date().toISOString()}]}));}
