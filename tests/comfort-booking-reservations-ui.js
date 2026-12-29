// NODE_PATH=/path/to/test-only/node_modules node tests/comfort-booking-reservations-ui.js
const fs=require('fs'),assert=require('assert'),{JSDOM}=require('jsdom');
const root=require('path').resolve(__dirname,'..');
const dom=new JSDOM('<div id="info_turist"></div>',{url:'https://crm.example/CRM/',runScripts:'outside-only'});
const w=dom.window;w.eval(fs.readFileSync(root+'/js/jquery-1.9.1.js','utf8'));const $=w.jQuery;
let prepareEstimate=null,prepareRules=[],draftMode=false,newWorkflow=false,prepareFailure=null,calls=[],failCommit=true,confirmed=false,canWaive=false,cancelled=false,checks=0;
let paymentSummary={state:'partial',received:'600.00',refunded:'0.00',pending:'100.00',remaining:'1400.00',overpaid:'0.00'};
const person={firstName:'Test',lastName:'Guest',phone:'+70000000000'};
const offer={roomId:10,rateId:20,room:'Room',rate:'Rate',total:'2000.00',rules:['First night penalty']};
const summary={hotel:'Fixture',arrival:'2026-11-10',departure:'2026-11-12',room:'Room',rate:'Rate',adults:1,children:0,total:'2000.00',prepayment:'2000.00',payment:'100% предоплата через Comfort Booking',channelFullPrepay:true,customer:person,guests:[person]};
const booking={number:'fixture',hotelId:'101',status:'new',arrivalDate:summary.arrival,departureDate:summary.departure,paymentInfo:{prepayment:{value:'0.00'}},paymentMethodComment:'Cash',customer:person,roomStays:[{adults:1,children:0,total:{amountAfterTaxes:'2000.00'},guests:[person]}]};
const historyEvents=[
 {action:'create',created:1793913993,actor_id:75,actorName:'tester — Иван Петров',details:{after:summary}},
 ...['new','modified','cancelled',undefined].map(status=>({action:'travelline-confirmed',created:1793914010,details:{status,externalNumber:'TL-fixture'}})),
 {action:'travelline-error',created:1793914011,details:{status:'modified',error:{code:123,message:'Test error'}}},
 {action:'travelline-confirmed',created:1793914012,details:{status:'cancelled'}}
];
function response(data){return {success:true,data,paymentSummary,crmStatus:cancelled?{status:6,changed:true}:null,csrf:'x'.repeat(64),calendarCsrf:'c'.repeat(64),canEdit:true,canWaive,defaults:{hotelId:101,arrivalDate:summary.arrival,departureDate:summary.departure,customer:person}};}
$.ajax=function(options){calls.push(options.data);const d=$.Deferred();setTimeout(()=>{
 const a=options.data.action;
 if(a==='detail')d.resolve(response(draftMode?{isDraft:true,booking:Object.assign({},booking,{number:'',status:'draft'}),selection:{roomId:10,rateId:20,room:'Room',rate:'Rate',adults:1,childrenAges:[]},hotel:{name:'Fixture'},delivery:'not_sent',canChange:true,revision:'draft-v',rules:[],history:[]}:confirmed?{managerWorkflow:newWorkflow,booking,selection:{room:'Room',rate:'Rate',adults:1},hotel:{name:'<img src=x onerror=alert(1)>',url:'https://санатории-россии.рф/fixture'},delivery:'confirmed',canChange:true,revision:'v',rules:[],history:historyEvents}:{booking:null,revision:'empty'}));
 if(a==='calendar-ticket')d.resolve({success:true,data:{entryUrl:'https://xn----7sba6aaba8akdsdekah.xn--p1ai/api/comfort_booking_calendar',object:101,ticket:'fixture-ticket'}});
 if(a==='offers')d.resolve(response({offers:[offer]}));
 if(a==='prepare'){if(prepareFailure)d.reject(prepareFailure);else d.resolve(response({token:'same-token',summary:{after:summary,rules:prepareRules,cancellationEstimate:prepareEstimate}}));}
 if(a==='commit'){if(failCommit){failCommit=false;d.reject({});}else d.resolve(response({booking,selection:{room:'Room',rate:'Rate'},hotel:{name:'Fixture'},delivery:'waiting',canChange:false,rules:[],history:[]}));}
},0);return d.promise();};
w.eval(fs.readFileSync(root+'/modules/module-object.js','utf8'));
w.open=()=>({closed:false,close(){}});
let transfer;
w.HTMLFormElement.prototype.submit=function(){transfer={method:this.method,url:this.action,object:this.elements.object.value,ticket:this.elements.ticket.value};};
w.confirm=()=>true;w.eval(fs.readFileSync(root+'/modules/module-comfort-booking-reservations.js','utf8'));
const wait=()=>new Promise(r=>setTimeout(r,20));
const click=t=>{$('button').filter(function(){return $(this).text()===t;}).trigger('click');};
function ok(v,m){assert(v,m);checks++;}
(async()=>{
 w.cbBookingMount(100);click('Открыть / обновить');await wait();
 ok(!$('button').filter(function(){return $(this).text()==='Подобрать номер и создать бронь';}).length,'creation disabled in CRM');
 confirmed=true;click('Открыть / обновить');await wait();
 ok($('#info_turist').text().includes('Оплата клиентом: Оплачено частично')&&$('#info_turist').text().includes('Осталось получить от клиента: 1400.00 RUB'),'current CRM payments shown instead of stored booking prepayment');
 ok(!$('#info_turist').text().includes('Оплата: Cash')&&!$('#info_turist').text().includes('Предоплата в СРМ'),'misleading payment comment and stale label absent');
 for(const [state,title,remaining,overpaid] of [['unpaid','Не оплачено','2000.00','0.00'],['paid','Оплачено полностью','0.00','0.00'],['overpaid','Переплата','0.00','100.00']]){
   paymentSummary={state,received:'2000.00',refunded:'0.00',pending:'0.00',remaining,overpaid};click('Открыть / обновить');await wait();
   ok($('#info_turist').text().includes('Оплата клиентом: '+title),'payment state '+state);
 }
 const hotelLink=$('#info_turist a[href$="/fixture"]');
 const calendar=hotelLink.parent('p').next('p').find('a');
 ok(calendar.text()==='Шахматка'&&!calls.some(x=>x.action==='calendar-ticket'),'calendar below hotel; ticket issued only on click');
 calendar.trigger('click');await wait();
 const ticket=calls.find(x=>x.action==='calendar-ticket');
 ok(ticket.id==='101'&&ticket.csrf==='c'.repeat(64)&&transfer.method==='post'&&transfer.object==='101'&&transfer.ticket==='fixture-ticket'&&!transfer.url.includes('?'),'shared one-time calendar POST for booked hotel');
 const history=$('#info_turist details');
 const titles=history.find('strong').map(function(){return $(this).text().split(' — ').pop();}).get();
 for(const event of ['новой брони','изменений брони','отмены брони','данных брони']){
   ok(titles.includes('TravelLine подтвердил получение '+event),'receipt identifies '+event);
 }
 ok(titles.includes('TravelLine сообщил об ошибке при обработке изменений брони')&&history.text().includes('Test error'),'error describes the failed event');
 ok(titles.includes('Получен ответ TravelLine'),'incomplete reply is neutral');
 ok(history.find('p').filter(function(){return $(this).text()==='Проживание: 10.11.2026 — 12.11.2026';}).length===1,'stay dates formatted in history');
 ok(history.find('p').filter(function(){return $(this).text()==='Номер: Room';}).length===1&&history.find('p').filter(function(){return $(this).text()==='Тариф: Rate';}).length===1,'room and rate on their own lines');
 ok(history.text().includes('Сотрудник: tester — Иван Петров')&&!history.text().includes('После операции'),'staff identity and creation entry');
 click('Изменить бронь');
 ok($('input[type=date]').length===6,'trip, guest and customer date controls');
 ok($('[data-cb-document=birthCertificate]').length===1,'birth certificate only for guests');
 $('[data-cb-guest=adult-0] [data-cb-document=passport]').val('PRIVATE-PASSPORT');
 ok($('.cb-adult-count').val()==='1'&&$('.cb-child-count').val()==='0','explicit adult and child count selectors');
 $('.cb-child-count').val('1').trigger('change');
 ok($('.cb-child-age').length===1&&$('.cb-child-age').val()==='','new child requires age');
 $('[data-cb-guest=child-0] [data-cb-document=birthCertificate]').val('PRIVATE-CERT');
 var beforeOffers=calls.filter(x=>x.action==='offers').length;
 click('Проверить цены и наличие');await wait();
 ok(calls.filter(x=>x.action==='offers').length===beforeOffers,'missing child age blocks offers');
 $('.cb-child-age').val('0').trigger('change');
 $('[data-cb-guest=child-0] input').eq(0).val('Child surname');
 $('[data-cb-guest=child-0] input').eq(1).val('Child name');
 $('.cb-adult-count').val('2').trigger('change');
 ok($('[data-cb-guest=adult-1] input').eq(0).val()===''&&$('[data-cb-guest=child-0] input').eq(0).val()==='Child surname','adding adult preserves child identity');
 $('.cb-child-count').val('0').trigger('change');$('.cb-child-count').val('1').trigger('change');
 ok($('.cb-child-age').val()==='0'&&$('[data-cb-guest=child-0] input').eq(1).val()==='Child name','restoring child preserves age zero and name');
 click('Проверить цены и наличие');await wait();
 var occupancy=JSON.parse(calls.filter(x=>x.action==='offers').slice(-1)[0].input);
 ok(occupancy.documents.guests[0].passport==='PRIVATE-PASSPORT'&&occupancy.documents.guests[2].birthCertificate==='PRIVATE-CERT'&&!('birthCertificate' in occupancy.documents.customer),'documents retained across occupant controls and isolated from customer');
 ok(!('passport' in occupancy.guests[0]),'channel person input separated from documents');
 ok(occupancy.adults===2&&occupancy.childrenAges[0]===0&&occupancy.guests.length===3&&occupancy.guests[2].firstName==='Child name','API receives ordered guests and numeric infant age');
 $('select').last().val('0').trigger('change');$('.cb-child-age').val('5').trigger('change');
 var beforePrepare=calls.filter(x=>x.action==='prepare').length;click('Проверить перед отправкой');await wait();
 ok(calls.filter(x=>x.action==='prepare').length===beforePrepare,'age change requires fresh availability');
 $('.cb-adult-count').val('1').trigger('change');$('.cb-child-count').val('0').trigger('change');
 ok($('[data-cb-guest=adult-0] input').eq(0).val()==='Guest','original adult preserved');
 click('Проверить цены и наличие');await wait();
 $('select').last().val('0').trigger('change');click('Проверить перед отправкой');await wait();
 ok(calls.find(x=>x.action==='prepare').requestId===100,'request bound to panel');
 click('Подтвердить и отправить');await wait();ok($('button').filter(function(){return $(this).text()==='Повторить тот же запрос';}).length===1,'uncertain request retry');
 click('Повторить тот же запрос');await wait();ok(calls.filter(x=>x.action==='commit').length===2&&calls.filter(x=>x.action==='commit').every(x=>x.token==='same-token'),'retry same idempotent token');
 ok($('#info_turist').text().includes('Ожидается подтверждение TravelLine'),'no fake confirmation');
 ok($('button').filter(function(){return $(this).text()==='Изменить бронь';}).prop('disabled')===true,'pending edit stays disabled after AJAX completion');
 ok($('#info_turist').text().includes('станут доступны после подтверждения'),'pending explains missing permission');
 confirmed=true;click('Открыть / обновить');await wait();ok(!$('button').filter(function(){return $(this).text()==='Отменить без штрафа';}).length,'manager cannot see waiver');
 ok($('img').length===0&&$('#info_turist').text().includes('<img'),'catalog text escaped');
 ok($('#info_turist').text().split('<img src=x onerror=alert(1)>').length===2,'hotel displayed once');
 click('Отменить бронь');$('textarea').val('Guest request');
 const failureMessage='Нет однозначно применимого сохранённого условия отмены.';
 for(const failure of [{status:409,responseText:JSON.stringify({success:false,error:failureMessage})},{status:409,responseJSON:{error:failureMessage}}]){
   prepareFailure=failure;click('Рассчитать и проверить');await wait();
   ok($('.alert-danger:visible').text()===failureMessage||$('.alert-danger').text()===failureMessage,'cancellation displays server error for legacy and current jQuery');
 }
 for(const raw of ['<html>Bad Gateway</html>','null','{"error":{"unexpected":true}}']){
   prepareFailure={status:502,responseText:raw};click('Рассчитать и проверить');await wait();
   ok($('.alert-danger').text().includes('Ответ не получен.'),'invalid response retains recovery guidance');
 }
 prepareFailure=null;click('Открыть / обновить');await wait();
 canWaive=true;click('Открыть / обновить');await wait();ok($('button').filter(function(){return $(this).text()==='Отменить без штрафа';}).length===1,'admin waiver button');
 $('#info_turist').append('<span data-reckoning-status="1" class="label label-default">Новая заявка</span>');
 paymentSummary={state:'cancelled',received:'600.00',refunded:'100.00',pending:'0.00',remaining:'1500.00',overpaid:'0.00'};
 cancelled=true;click('Открыть / обновить');await wait();
 ok($('#info_turist').text().includes('Возвращено клиенту: 100.00 RUB')&&!$('#info_turist').text().includes('Осталось получить от клиента'),'cancelled booking has no collection demand');
 ok($('[data-reckoning-status]').attr('data-reckoning-status')==='6'&&$('[data-reckoning-status]').text()==='Аннулированная'&&$('[data-reckoning-status]').hasClass('label-danger'),'CRM cancellation status displayed immediately');
 $('#info_turist').empty();var before=calls.length;w.cbBookingMount(100,true);await wait();ok(calls.length===before+1&&calls[calls.length-1].action==='detail','CB panel opens automatically with read only request');
 let reloaded=null;w.view_schet=id=>{reloaded=id;};
 click('Открыть / обновить');await wait();
 ok(reloaded===100,'synchronized booking reloads request fields and document menus');
 cancelled=false;delete w.view_schet;draftMode=true;newWorkflow=true;
 for(const state of ['unpaid','partial','paid']){
   paymentSummary={state,received:'0.00',refunded:'0.00',pending:'0.00',remaining:'2000.00',overpaid:'0.00'};
   click('Открыть / обновить');await wait();
   ok($('#info_turist').text().includes('Бронь в Comfort Booking ещё не создана'),'clear inquiry status');
   ok($('button').filter(function(){return $(this).text()==='Сформировать бронирование в Comfort Booking';}).prop('disabled')===false,'create allowed for '+state);
   ok(!$('button').filter(function(){return $(this).text()==='Отменить без штрафа';}).length,'no waiver on inquiry');
 }
 click('Изменить заявку');
 ok($('[data-cb-guest=adult-0] input').eq(0).val()==='Guest','draft editor restores guests');
 $('[data-cb-guest=adult-0] input').eq(1).val('Edited');
 click('Проверить изменения заявки');await wait();
 ok(calls.filter(x=>x.action==='prepare').slice(-1)[0].operation==='draft-save','draft editor saves locally');
 ok($('button').filter(function(){return $(this).text()==='Подтвердить и сохранить';}).length===1,'local confirmation distinct from channel send');
 click('Открыть / обновить');await wait();click('Сформировать бронирование в Comfort Booking');await wait();
 ok($('#info_turist').text().includes('100% предоплата — 2000.00 RUB'),'draft conversion preview shows full channel prepay');
 for(const rules of [[],['Независимо от времени отмены — без штрафа.'],['Точка отсчёта: время заезда.','Штраф <100%> стоимости первой ночи.']]){
   prepareRules=rules;click('Открыть / обновить');await wait();click('Сформировать бронирование в Comfort Booking');await wait();
 ok($('#info_turist').text().includes('100% предоплата — 2000.00 RUB'),'draft conversion preview shows full channel prepay');
   const terms=$('.cb-cancellation-terms');
   ok(terms.length===1&&terms.find('strong').text()==='Условия отмены: '&&terms.find('strong').css('color')==='rgb(169, 68, 66)','separate cancellation row with bold red heading');
   ok(terms.find('span').text()===(rules.length?rules.join(' '):'Условия отмены не переданы.')&&!terms.hasClass('text-muted'),'missing, free and penalty terms are visible in confirmation');
   ok(terms.find('span').children().length===0,'terms rendered as safe text');
 }
 prepareRules=[];
 for(const amount of ['0.00','900.00',null]){
   prepareEstimate=amount===null?null:{lines:['При отмене сейчас — '+amount+' RUB.','С 09.11.2026 14:00:00 — 900.00 RUB.']};
   click('Открыть / обновить');await wait();click('Сформировать бронирование в Comfort Booking');await wait();
 ok($('#info_turist').text().includes('100% предоплата — 2000.00 RUB'),'draft conversion preview shows full channel prepay');
   const calculation=$('.cb-cancellation-terms').next('.cb-cancellation-estimate');
   ok(calculation.length===1&&calculation.find('strong').text()==='Расчёт штрафа за отмену: ','calculation is directly below cancellation terms');
   ok(calculation.text().includes(amount===null?'Расчёт пока недоступен':amount+' RUB'),'zero, nonzero and unavailable calculation displayed explicitly');
 }
 prepareEstimate=null;
 var createCall=calls.filter(x=>x.action==='prepare').slice(-1)[0];
 ok(createCall.operation==='create'&&createCall.revision==='draft-v'&&createCall.input==='{}','creation bound to saved inquiry revision');
 click('Открыть / обновить');await wait();click('Закрыть предварительную заявку');$('input[type=text]').val('Client declined');click('Проверить');await wait();
 ok(calls.filter(x=>x.action==='prepare').slice(-1)[0].operation==='draft-close','closing inquiry uses local operation');
 draftMode=false;newWorkflow=true;click('Открыть / обновить');await wait();
 ok(!$('button').filter(function(){return $(this).text()==='Отменить без штрафа';}).length,'new actual booking hides waiver even with stale admin capability');
 const row=$('<table><tr><td>Стоимость номера за весь период</td><td><button data-revision="v1" data-csrf="test"></button></td></tr></table>').appendTo('body');
 const pencil=row.find('button'), cell=row.find('td').first();
 w.show_modal=function(modal){$('.modal').remove();$('body').append(modal);};
 $.fn.modal=function(){this.remove();};
 let posted;
 $.ajax=function(options){ posted=options.data;return $.Deferred().resolve({success:true,note:posted.note,revision:'v2'}); };
 w.cbEditRoomNote(pencil[0],100,20);
 ok($('#cb-room-note').val()===cell.text(),'opens current note');
 $('#cb-room-note').val('Тариф + SPA & питание');$('.modal .btn-success').click();
 ok(posted.action==='position-note' && posted.positionId===20 && posted.requestId===100 && posted.csrf==='test' && !posted.operation && !posted.sum,'local note action only');
 ok(cell.text()==='Тариф + SPA & питание' && pencil.attr('data-revision')==='v2','note updated on screen');
 w.cbEditRoomNote(pencil[0],100,20);$('#cb-room-note').val('');$('.modal .btn-success').click();
 ok(posted.revision==='v2' && cell.text()==='','clear the saved note');
 dom.window.close();console.log(checks+' UI checks passed');
})().catch(e=>{dom.window.close();console.error(e);process.exitCode=1;});
