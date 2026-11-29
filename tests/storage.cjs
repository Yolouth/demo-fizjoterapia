// Dependency-light smoke tests of the real TypeScript storage module.
const ts=require('typescript'), fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const path=require('node:path'); const root=path.join(__dirname,'..');
const store=new Map(), events=new EventTarget();
const globals={console,Date,Intl,crypto:globalThis.crypto,Event,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},window:events};
const modules={};function load(relative){if(modules[relative])return modules[relative];const code=ts.transpileModule(fs.readFileSync(path.join(root,relative),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(code.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);const mod={exports:{}};vm.runInNewContext(code.outputText,{...globals,exports:mod.exports,module:mod,require:id=>id==='react'?{useSyncExternalStore:()=>{}}:load('src/data/studio.ts')});return modules[relative]=mod.exports;}
const api=load('src/lib/storage.ts');const data=api.getStudio();
assert.equal(data.services.length,5);assert.equal(data.specialists.length,2);assert.equal(data.patients.length,4);assert.equal(data.appointments.length,4);
// Find future Monday and Saturday so tests remain stable over time.
let monday=new Date();monday.setDate(monday.getDate()+7);while(monday.getDay()!==1)monday.setDate(monday.getDate()+1);let sat=new Date(monday);sat.setDate(sat.getDate()+5);let sun=new Date(monday);sun.setDate(sun.getDate()+6);
const day=api.localDate(monday),saturday=api.localDate(sat),sunday=api.localDate(sun);
assert.equal(api.isAvailable(data,'anna','pierwsza',day,'08:00'),true);
assert.equal(api.isAvailable(data,'anna','pierwsza',sunday,'10:00'),false);
assert.equal(api.isAvailable(data,'anna','pierwsza',saturday,'08:00'),false);
assert.equal(api.isAvailable(data,'anna','pierwsza',saturday,'13:00'),true);
assert.equal(api.isAvailable(data,'anna','pierwsza',saturday,'15:00'),false);
assert.equal(api.isAvailable(data,'anna','pierwsza','2020-01-01','10:00'),false);
assert.equal(api.isAvailable(data,'anna','pierwsza','9999-99-99','10:00'),false);
const payload={serviceId:'pierwsza',specialistId:'anna',date:day,time:'10:00',name:'Jan Testowy',phone:'000000000',email:'test@example.com',notes:''};
const booking=api.createBooking(payload);assert.match(booking.id,/^VF-/);assert.equal(booking.price,200);assert.equal(api.getStudio().appointments.length,5);
assert.equal(api.isAvailable(api.getStudio(),'anna','pierwsza',day,'10:00'),false);
assert.equal(api.isAvailable(api.getStudio(),'tomasz','pierwsza',day,'10:00'),true);
assert.equal(api.isAvailable(api.getStudio(),'anna','pierwsza',day,'11:00'),true);
assert.throws(()=>api.createBooking(payload));
api.updateStudio(s=>({...s,services:s.services.map(x=>x.id==='pierwsza'?{...x,price:220}:x)}));assert.equal(api.getStudio().services[0].price,220);assert.equal(api.getStudio().appointments.find(b=>b.id===booking.id).price,200);
api.setBookingStatus(booking.id,'cancelled');assert.equal(api.isAvailable(api.getStudio(),'anna','pierwsza',day,'10:00'),true);
api.saveInquiry({name:'Test',email:'test@example.com',message:'Test wiadomości'});assert.equal(api.getStudio().inquiries.length,1);
assert.equal(booking.status,'pending');
const patientId=api.linkPatient(booking.id);assert.equal(api.getStudio().patients.length,5);assert.equal(api.linkPatient(booking.id),patientId);assert.equal(api.getStudio().patients.length,5);
assert.equal(api.getStudio().appointments.find(b=>b.id===booking.id).patientId,patientId);
api.updateStudio(s=>({...s,patients:s.patients.map(p=>p.id===patientId?{...p,exercises:'Ćwiczenia testowe',recommendations:'Zalecenia testowe',currentPain:3,sessions:[{id:'test',date:day,tag:'Kontrola',notes:'Notatka testowa'}],progress:[{id:'test',date:day,pain:3,mobility:'Test',comment:'Pomiar'}]}:p)}));
assert.equal(api.getStudio().patients.find(p=>p.id===patientId).sessions[0].notes,'Notatka testowa');
api.updateStudio(s=>({...s,services:s.services.map(x=>x.id==='pierwsza'?{...x,visible:false}:x)}));assert.equal(api.isAvailable(api.getStudio(),'anna','pierwsza',day,'08:00'),false);
api.updateStudio(s=>({...s,services:s.services.map(x=>x.id==='pierwsza'?{...x,visible:true}:x),specialists:s.specialists.map(x=>x.id==='anna'?{...x,workingDays:[2,3]}:x)}));assert.equal(api.isAvailable(api.getStudio(),'anna','pierwsza',day,'08:00'),false);assert.equal(api.isAvailable(api.getStudio(),'tomasz','pierwsza',day,'08:00'),true);
api.updateStudio(s=>({...s,clinicInfo:{...s.clinicInfo,weekdayHours:'10:00 – 18:00',announcementEnabled:true,announcement:'Komunikat testowy'}}));assert.equal(api.isAvailable(api.getStudio(),'tomasz','pierwsza',day,'08:00'),false);assert.equal(api.getStudio().clinicInfo.announcement,'Komunikat testowy');
api.resetStudio();assert.equal(api.getStudio().patients.length,4);assert.equal(api.getStudio().appointments.length,4);assert.equal(api.getStudio().services[0].price,200);
// Zgodność z formatem części pierwszej.
store.set('verde-fizjo:v1',JSON.stringify({clinic:{name:'Gabinet testowy'},bookings:[booking],services:data.services.map(({visible,...x})=>x),specialists:data.specialists.map(({workingDays,photoUrl,...x})=>x)}));
assert.equal(api.getStudio().clinicInfo.name,'Gabinet testowy');assert.equal(api.getStudio().appointments.length,1);assert.equal(api.getStudio().services[0].visible,true);assert.equal(api.getStudio().specialists[0].workingDays.length,6);assert.equal(api.getStudio().patients.length,4);
console.log('OK: rezerwacje, blokady, anulowanie, kartoteka, zapis notatek i pomiarów, widoczność usług, grafik, ustawienia, reset i migracja danych.');
