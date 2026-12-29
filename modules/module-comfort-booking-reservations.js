/* Booking data is kept by the website; this panel holds it only while the request is open. */
(function (w, $) {
    'use strict';
    var poll = null;
    function el(tag, text, cls) { return $('<' + tag + '>').addClass(cls || '').text(text || ''); }
    function boldLine(text) { return el('p').append(el('strong', text)); }
    function historyTitle(action, details) {
        var event = {new:'новой брони', modified:'изменений брони', cancelled:'отмены брони'}[details.status];
        if (action === 'travelline-confirmed') {
            if (!details.externalNumber) return 'Получен ответ TravelLine';
            return 'TravelLine подтвердил получение ' + (event || 'данных брони');
        }
        if (action === 'travelline-error') {
            return 'TravelLine сообщил об ошибке при обработке ' + (event || 'данных брони');
        }
        return {'draft-created':'Предварительная заявка с сайта','draft-save':'Изменение предварительной заявки','draft-close':'Закрытие предварительной заявки',create:'Создание', modify:'Изменение', cancel:'Отмена', waive:'Отмена без штрафа'}[action] || action;
    }
    function button(text, cls, fn) { return el('button', text, 'btn ' + cls).attr('type', 'button').on('click', fn); }
    function date(v) { return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : ''; }
    function displayDate(value) {
        return date(value) ? value.split('-').reverse().join('.') : '—';
    }
    w.cbEditRoomNote = function (trigger, requestId, positionId) {
        var pencil = $(trigger), cell = pencil.closest('td').prev('td');
        var modal = $('<div class="modal fade model-reconing" role="dialog" aria-labelledby="cb-note-title">' +
            '<div class="modal-dialog"><div class="modal-content">' +
            '<div class="modal-header"><h4 class="modal-title" id="cb-note-title">Изменить примечание к номеру</h4></div>' +
            '<div class="modal-body"><label for="cb-room-note">Примечание</label>' +
            '<textarea id="cb-room-note" rows="4" class="form-control"></textarea>' +
            '<p class="help-block">Текст попадёт в счёт и договор. Чтобы убрать его, очистите поле.</p>' +
            '<div class="text-danger" role="alert"></div></div>' +
            '<div class="modal-footer"><button type="button" class="btn btn-success">Сохранить</button> ' +
            '<button type="button" class="btn btn-default" data-dismiss="modal">Отмена</button></div>' +
            '</div></div></div>');
        var field = modal.find('textarea').val(cell.text()), message = modal.find('[role="alert"]');
        modal.find('.btn-success').on('click', function () {
            modal.find('button,textarea').prop('disabled', true);
            message.empty();
            $.ajax({url: 'comfort_booking_reservations.php', type: 'POST', dataType: 'json', timeout: 50000,
                data: {action: 'position-note', requestId: requestId, positionId: positionId,
                    csrf: pencil.attr('data-csrf'), revision: pencil.attr('data-revision'), note: field.val()}
            }).done(function (r) {
                if (!r.success) { message.text(r.error || 'Не удалось сохранить примечание.'); return; }
                cell.text(r.note);
                pencil.attr('data-revision', r.revision);
                modal.modal('hide');
            }).fail(function (xhr) {
                var response = xhr.responseJSON;
                if (!response) { try { response = JSON.parse(xhr.responseText); } catch (ignored) {} }
                message.text(response && response.error || 'Не удалось сохранить примечание. Обновите заявку.');
            }).always(function () { modal.find('button,textarea').prop('disabled', false); });
        });
        modal.on('shown.bs.modal', function () { field.focus(); });
        show_modal(modal);
    };
    w.cbBookingMount = function (requestId, autoOpen) {
        if (poll) { clearTimeout(poll); poll = null; }
        var box = $('<section class="panel panel-default" style="margin-top:15px"></section>');
        var body = $('<div class="panel-body"></div>').hide(), state = null, csrf = '', caps = {}, defaults = {}, busy = false;
        var alert = $('<div class="alert alert-danger"></div>').hide(), content = $('<div></div>');
        var head = $('<div class="panel-heading"></div>').append(el('strong', 'Бронь Comfort Booking'));
        head.append(button('Открыть / обновить', 'btn-default btn-sm', function () { body.show(); load(); }).css('margin-left', '15px'));
        box.append(head, body.append(alert, content)); $('#info_turist').prepend(box);
        function alive() { return $.contains(document, box[0]); }
        function error(message) { alert.text(message).show(); }
        function api(action, extra, done, fail) {
            if (busy || !alive()) return;
            busy = true; alert.hide(); box.find('button').prop('disabled', true);
            $.ajax({url: 'comfort_booking_reservations.php', type: 'POST', dataType: 'json', timeout: 50000,
                data: $.extend({action: action, requestId: requestId, csrf: csrf}, extra || {})
            }).done(function (r) {
                if (!alive()) return;
                if (!r.success) { error(r.error); if (fail) fail(); return; }
                csrf = r.csrf; caps = r; defaults = r.defaults || {};
                if (r.crmStatus && r.crmStatus.status === 6) {
                    $('#info_turist [data-reckoning-status]').attr('data-reckoning-status','6').removeClass('label-default label-success label-warning label-info label-primary').addClass('label-danger').text('Аннулированная');
                }
                if (r.crmStatus && r.crmStatus.changed && window.view_schet) { view_schet(requestId); return; }
                done(r.data);
            }).fail(function (xhr) {
                if (!alive()) return;
                // jQuery 1.9.1 exposes failed JSON responses only as responseText.
                var r = xhr.responseJSON;
                if (!r && typeof xhr.responseText === 'string') {
                    try { r = JSON.parse(xhr.responseText); } catch (ignored) {}
                }
                error(r && typeof r.error === 'string' && r.error ? r.error : 'Ответ не получен. Обновите состояние брони перед новым действием.');
                if (fail) fail();
            }).always(function () { busy = false; if (alive()) box.find('button').not('[data-cb-disabled]').prop('disabled', false); });
        }
        function load() { api('detail', {}, function (d) { state = d; render(); }); }
        function line(target, label, value) { target.append(el('p', label + ': ' + (value === null || value === undefined || value === '' ? '—' : value))); }
        function cancellationTerms(target, values, estimate) {
            var terms = $.grep(values || [], function (t) { return typeof t === 'string' && $.trim(t) !== ''; });
            target.append(el('p', '', 'cb-cancellation-terms')
                .append(el('strong', 'Условия отмены: ', 'text-danger').css('color', '#a94442'))
                .append(el('span', terms.length ? terms.join(' ') : 'Условия отмены не переданы.')));
            var calculation = estimate && estimate.lines && estimate.lines.length ? estimate.lines.join(' ') :
                'Расчёт пока недоступен. Проверьте данные перед отправкой или обновите состояние брони. Это не означает отмену без штрафа.';
            target.append(el('p', '', 'cb-cancellation-estimate')
                .append(el('strong', 'Расчёт штрафа за отмену: '))
                .append(el('span', calculation)));

        }
        function personName(p) { return [p.lastName, p.firstName, p.middleName].filter(Boolean).join(' '); }
        function summary(target, s, hideHotel) {
            if (!hideHotel) line(target, 'Объект', s.hotel);
            line(target, 'Проживание', displayDate(s.arrival) + ' — ' + displayDate(s.departure));
            line(target, 'Номер', s.room);
            line(target, 'Тариф', s.rate);
            line(target, 'Гости', s.adults + ' взрослых, ' + s.children + ' детей');
            line(target, 'Стоимость', s.total + ' RUB');
            if (hideHotel) paymentSummary();
            else if(s.channelFullPrepay) {
                line(target, 'Оплата для Comfort Booking / TravelLine', '100% предоплата — ' + s.prepayment + ' RUB');
                target.append(el('p','Фактические платежи клиента и задолженность учитываются отдельно в CRM.','text-muted'));
            } else if(!state.isDraft) line(target, 'Предоплата для TravelLine', s.prepayment + ' RUB');
            line(target, 'Заказчик', personName(s.customer || {}));
            $.each(s.guests || [], function (_, g) { line(target, 'Гость', personName(g) + (g.isChild ? ' (' + g.age + ' лет)' : '')); });
            if (s.comment) line(target, 'Комментарий', s.comment);
        }
        function paymentSummary() {
            var p=caps.paymentSummary;
            if (!p) { line(content,'Оплата клиентом','Не удалось получить актуальные платежи CRM. Обновите данные.'); return; }
            var titles={unpaid:'Не оплачено',partial:'Оплачено частично',paid:'Оплачено полностью',overpaid:'Переплата',cancelled:state.isDraft?'Предварительная заявка закрыта':'Бронь отменена'};
            line(content,'Оплата клиентом',titles[p.state]||'Проверьте платежи');
            line(content,'Получено от клиента',p.received+' RUB');
            if(+p.refunded) line(content,'Возвращено клиенту',p.refunded+' RUB');
            if(p.state!=='cancelled') {
                if(+p.remaining) line(content,'Осталось получить от клиента',p.remaining+' RUB');
                if(+p.overpaid) line(content,'Переплата',p.overpaid+' RUB');
            }
            if(+p.pending) line(content,'Ожидают подтверждения платежа',p.pending+' RUB');
        }
        function render() {
            content.empty(); if (poll) clearTimeout(poll);
            content.append(el('p', 'Отмена реальной брони аннулирует заявку в СРМ. Денежный возврат выполняется отдельно.', 'text-muted'));
            if (!state.booking) {
                content.append(el('p', 'По этой заявке нет связанной брони или предварительной заявки Comfort Booking.'));

                return;
            }
            var b = state.booking, stay = b.roomStays[0], h = state.hotel || {};
            if(state.isDraft)content.append(boldLine(b.status==='draft_closed'?'Предварительная заявка закрыта. Бронь в отеле не создавалась.':'Бронь в Comfort Booking ещё не создана. Места не зарезервированы.'));
            if(!state.isDraft){line(content, 'Номер на сайте', b.number); line(content, 'Номер TravelLine', state.externalNumber);
            line(content, 'Статус брони', {new:'Создана', modified:'Изменена', cancelled:'Отменена'}[b.status] || b.status);
            line(content, 'Доставка в TravelLine', {waiting:'Ожидается подтверждение TravelLine', confirmed:'TravelLine подтвердил доставку', error:'TravelLine вернул ошибку'}[state.delivery]);
            if (state.confirmation && state.confirmation.error) line(content, 'Ошибка TravelLine', JSON.stringify(state.confirmation.error));
            }
            var hasHotelLink = h.url && /^https:\/\/(санатории-россии\.рф|xn----7sba6aaba8akdsdekah\.xn--p1ai)\//.test(h.url);
            if (hasHotelLink) {
                var link = el('a', h.name).attr({href:h.url, target:'_blank', rel:'noopener noreferrer'});
                content.append(el('p').append(link));
            } else {
                line(content, 'Объект', h.name);
            }
            if (b.hotelId && caps.calendarCsrf) {
                var calendar = el('a', 'Шахматка').attr({href:'#', target:'_blank', rel:'noopener'}).on('click', function(event) {
                    event.preventDefault();
                    w.openComfortBookingCalendar(b.hotelId, caps.calendarCsrf, error);
                });
                content.append(el('p').append(calendar));
            }
            summary(content, {hotel:h.name,arrival:b.arrivalDate,departure:b.departureDate,room:state.selection.room,rate:state.selection.rate,
                adults:stay.adults,children:stay.children,total:stay.total.amountAfterTaxes,prepayment:b.paymentInfo.prepayment.value,
                payment:b.paymentMethodComment,customer:b.customer,guests:stay.guests,comment:b.guestComment},true);
            if (b.paymentInfo.cancellation) line(content, 'Штраф при отмене', b.paymentInfo.cancellation.penaltyAmount + ' ' + b.paymentInfo.cancellation.currency);
            cancellationTerms(content, state.rules, state.cancellationEstimate);
            if(state.isDraft)content.append(el('p','Условия тарифа на момент расчёта; будут проверены перед бронированием.','text-muted'));
            if(caps.canEdit && state.isDraft && state.canChange){
                content.append(button('Изменить заявку','btn-primary',function(){editor(true);}).css('margin-right','8px'));
                content.append(button('Сформировать бронирование в Comfort Booking','btn-success',function(){prepare('create',{});}).css('margin-right','8px'));
                content.append(button('Закрыть предварительную заявку','btn-default',closeDraft));
                content.append(el('p','Договор и счёт доступны до бронирования. После изменения данных сформируйте документы заново. Решение об отправке брони принимает менеджер независимо от оплаты.','text-muted'));
            }
            if (caps.canEdit && state.canChange && !state.isDraft) {
                content.append(button('Изменить бронь', 'btn-primary', function () { editor(true); }).css('margin-right','8px'));
                content.append(button('Отменить бронь', 'btn-danger', function () { cancel(false); }).css('margin-right','8px'));
                if (caps.canWaive && !state.managerWorkflow) content.append(button('Отменить без штрафа', 'btn-danger', function () { cancel(true); }));
            }
            if(caps.canEdit && !state.isDraft && !state.canChange && b.status!=='cancelled') {
                content.append(button('Изменить бронь','btn-primary',function(){}).attr('data-cb-disabled','1').prop('disabled',true));
                var reason=state.delivery==='waiting'?'Редактирование и отмена станут доступны после подтверждения предыдущей операции TravelLine. Статус обновляется автоматически.':
                    (state.delivery==='error'?'TravelLine вернул ошибку. Перед изменением брони требуется проверить её передачу.':'Изменение этой брони сейчас недоступно.');
                content.append(el('p',reason,'text-muted'));
            }
            var log = $('<details style="margin-top:15px"></details>').append(el('summary', 'История брони'));
            $.each(state.history || [], function (_, item) {
                var d = item.details || {};
                var row = $('<div style="padding:10px 0;border-bottom:1px solid #ddd"></div>');
                row.append(boldLine(new Date(item.created * 1000).toLocaleString('ru-RU', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit'}) + ' — ' + historyTitle(item.action, d)));
                if (+item.actor_id) line(row, 'Сотрудник', item.actorName || 'Не найден в СРМ');
                if(d.reason)line(row,'Причина',d.reason);
                if(d.chargedPenalty !== undefined)line(row,'Штраф',d.chargedPenalty+' RUB (по правилу: '+d.standardPenalty+')');
                if(d.externalNumber)line(row,'Номер TravelLine',d.externalNumber);
                if(item.action === 'travelline-error' && d.error)line(row,'Ошибка',JSON.stringify(d.error));
                if (d.before) {
                    row.append(boldLine('До изменения'));
                    summary(row, d.before);
                }
                if (d.after) {
                    if (d.before) row.append(boldLine('После изменения'));
                    summary(row, d.after);
                }
                log.append(row);
            }); content.append(log);
            if (state.delivery === 'waiting') poll = setTimeout(function () { if (alive() && body.is(':visible')) load(); }, 30000);
        }
        function field(parent, label, type, value) {
            var group=$('<label style="display:inline-block;margin:0 12px 12px 0;vertical-align:top"></label>').append(el('span',label).css('display','block'));
            var input=$('<input class="form-control">').attr('type',type).val(value === undefined ? '' : value); group.append(input);parent.append(group);return input;
        }
        function documentFields(parent, values, guest) {
            values=values||{};var inputs={};
            [['birthDate','Дата рождения','date'],['passport','Паспорт','text'],['passportIssuedBy','Кем выдан','text'],['passportIssueDate','Дата выдачи','date']].concat(guest?[['birthCertificate','Свид. о рождении','text']]:[]).forEach(function(f){
                inputs[f[0]]=field(parent,f[1],f[2],values[f[0]]).attr('data-cb-document',f[0]);
                if(f[2]==='text')inputs[f[0]].attr('maxlength',f[0]==='passportIssuedBy'?500:100);
            });return inputs;
        }
        function documentValues(inputs) {var result={};$.each(inputs,function(key,input){result[key]=input.val();});return result;}
        function documentSummary(target, docs) {
            function person(label, values) {var parts=[];$.each({birthDate:'Дата рождения',passport:'Паспорт',passportIssuedBy:'Кем выдан',passportIssueDate:'Дата выдачи',birthCertificate:'Свид. о рождении'},function(key,title){if(values&&values[key])parts.push(title+': '+(key==='birthDate'||key==='passportIssueDate'?displayDate(values[key]):values[key]));});if(parts.length)line(target,label,parts.join('; '));}
            person('Заказчик',docs.customer);$.each(docs.guests||[],function(i,g){person('Гость '+(i+1),g);});
        }
        function editor(modify) {
            if(poll)clearTimeout(poll);content.empty();var b=state.booking, selected=state.selection || {}, def=defaults.customer || {};
            var title=state.isDraft?'Изменение предварительной заявки':(modify?'Изменение брони':'Новая бронь'); content.append(el('h4',title));
            content.append(el('p',state.isDraft?'Сохранение заявки не создаёт бронь в отеле. Для бронирования используется отдельная кнопка.':'Изменения отправляются после проверки и подтверждения. Оплата клиента учитывается в CRM.','text-muted'));
            var hotelId=modify ? +b.hotelId : (+defaults.hotelId || 0), hotelLabel=el('p',modify?state.hotel.name:(hotelId?'Объект из заявки: '+hotelId:'Выберите объект'));
            content.append(hotelLabel);
            if(!modify){
                var search=field(content,'Поиск объекта по названию или внутреннему ID','text','');
                var hotels=$('<select class="form-control" style="max-width:600px;margin:10px 0"></select>');
                content.append(button('Найти объект','btn-default',function(){api('hotels',{search:search.val()},function(d){hotels.empty().append($('<option value="">Выберите объект</option>'));$.each(d.hotels,function(_,h){hotels.append(el('option',h.name+' ('+h.id+')').val(h.id));});});}),hotels);
                hotels.on('change',function(){hotelId=+hotels.val();hotelLabel.text(hotels.find(':selected').text());clearOffers();});
            }
            var trip=$('<div></div>');content.append(trip);
            var arrival=field(trip,'Заезд','date',date(modify?b.arrivalDate:defaults.arrivalDate));
            var departure=field(trip,'Выезд','date',date(modify?b.departureDate:defaults.departureDate));
            function selectField(parent,label,options,value,cls){
                var group=$('<label style="display:inline-block;margin:0 12px 12px 0;vertical-align:top"></label>').append(el('span',label).css('display','block'));
                var select=$('<select class="form-control"></select>').addClass(cls||'');
                options.forEach(function(o){select.append(el('option',o.text).val(o.value));});
                select.val(String(value));group.append(select);parent.append(group);return select;
            }
            var adultOptions=[],childOptions=[{value:0,text:'Без детей'}];
            for(var ai=1;ai<=6;ai++)adultOptions.push({value:ai,text:String(ai)});
            for(var ci=1;ci<=4;ci++)childOptions.push({value:ci,text:String(ci)});
            var adults=selectField(trip,'Взрослые',adultOptions,modify?selected.adults:1,'cb-adult-count');
            var children=selectField(trip,'Дети',childOptions,modify?(selected.childrenAges||[]).length:0,'cb-child-count');
            var guestBox=$('<div></div>'),guestInputs=[],ageInputs=[],adultDraft=[],childDraft=[];
            content.append(boldLine('Данные гостей'),el('p','Для каждого ребёнка укажите возраст на дату заезда.','text-muted'),guestBox);
            content.append(el('p','Даты рождения и документы сохраняются только на сайте для договоров и ваучеров CRM. В TravelLine они не передаются.','text-muted'));
            var docs=state.documents||{};
            var initial=(modify?b.roomStays[0].guests:[def]).map(function(g,i){return $.extend({},g,{documents:(docs.guests||[])[i]||{}});}),initialAdults=+adults.val();
            initial.forEach(function(g,i){if(i<initialAdults)adultDraft[i]=$.extend({},g);else childDraft[i-initialAdults]=$.extend({},g,{age:(selected.childrenAges||[])[i-initialAdults]});});
            function ages(){return ageInputs.map(function(s){return s.val()===''?null:Number(s.val());});}
            function guests(){return guestInputs.map(function(g){return {lastName:g.fields[0].val(),firstName:g.fields[1].val(),middleName:g.fields[2].val()};});}
            function saveGuests(){guestInputs.forEach(function(g){var d={lastName:g.fields[0].val(),firstName:g.fields[1].val(),middleName:g.fields[2].val(),documents:documentValues(g.documents)};if(g.child){d.age=g.age.val();childDraft[g.index]=d;}else adultDraft[g.index]=d;});}
            function guestFields(){
                guestBox.empty();guestInputs=[];ageInputs=[];
                function row(child,i){
                    var g=(child?childDraft:adultDraft)[i]||{},r=$('<div class="well well-sm"></div>').attr('data-cb-guest',(child?'child-':'adult-')+i);
                    r.append(boldLine((child?'Ребёнок ':'Взрослый ')+(i+1)));guestBox.append(r);
                    var record={child:child,index:i,fields:[]};
                    if(child){var opts=[{value:'',text:'Выберите возраст'}];for(var age=0;age<=17;age++)opts.push({value:age,text:age===0?'До 1 года':age+' '+(age===1?'год':(age<5?'года':'лет'))});
                        record.age=selectField(r,'Возраст на дату заезда',opts,g.age===undefined?'':g.age,'cb-child-age');ageInputs.push(record.age);record.age.on('change',clearOffers);}
                    record.fields=[field(r,'Фамилия','text',g.lastName),field(r,'Имя','text',g.firstName),field(r,'Отчество','text',g.middleName)];
                    record.documents=documentFields(r,g.documents,true);guestInputs.push(record);
                }
                for(var i=0;i<+adults.val();i++)row(false,i);
                for(var j=0;j<+children.val();j++)row(true,j);
            }
            guestFields();
            function validAges(){var missing=ageInputs.filter(function(s){return s.val()==='';});if(missing.length){error('Выберите возраст каждого ребёнка на дату заезда.');missing[0].trigger('focus');return false;}return true;}
            adults.add(children).on('change',function(){saveGuests();guestFields();clearOffers();});arrival.add(departure).on('change',clearOffers);
            var customer=modify?b.customer:def, buyer=$('<div></div>');content.append(boldLine('Заказчик'),buyer);
            var surname=field(buyer,'Фамилия','text',customer.lastName),name=field(buyer,'Имя','text',customer.firstName),middle=field(buyer,'Отчество','text',customer.middleName);
            var phone=field(buyer,'Телефон','text',customer.phone),email=field(buyer,'E-mail','email',customer.email);
            var buyerDocuments=documentFields(buyer,docs.customer,false);
            var offerActions=$('<div style="display:flex;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:12px"></div>');content.append(offerActions);
            var comment=field(offerActions,'Комментарий для объекта','text',modify?b.guestComment:'');comment.parent().css('margin',0);
            var offerSelect=$('<select class="form-control" style="max-width:900px;margin:12px 0"></select>'),offerRules=$('<div></div>'),offers=[];
            function clearOffers(){offers=[];offerSelect.empty();offerRules.empty();}
            function input(){var o=offers[+offerSelect.val()]||{};return {useSavedQuote:!!(state.isDraft&&o.savedDraft),hotelId:hotelId,arrivalDate:arrival.val(),departureDate:departure.val(),adults:+adults.val(),childrenAges:ages(),roomId:o.roomId,rateId:o.rateId,guests:guests(),documents:{customer:documentValues(buyerDocuments),guests:guestInputs.map(function(g){return documentValues(g.documents);})},customer:{lastName:surname.val(),firstName:name.val(),middleName:middle.val(),phone:phone.val(),email:email.val()},comment:comment.val()};}
            offerActions.append(button('Проверить цены и наличие','btn-primary',function(){if(!validAges())return;api('offers',{input:JSON.stringify(input())},function(d){clearOffers();offers=d.offers;offerSelect.append($('<option value="">Выберите номер и тариф</option>'));$.each(offers,function(i,o){offerSelect.append(el('option',o.room+' / '+o.rate+' — '+o.total+' RUB за весь период').val(i));});if(!offers.length)error('На выбранные даты и состав гостей нет подходящих предложений.');});}).css('height','34px'));content.append(offerSelect,offerRules);
            if(state.isDraft){
                offers=[{roomId:selected.roomId,rateId:selected.rateId,total:b.roomStays[0].total.amountAfterTaxes,rules:state.rules,savedDraft:true}];
                offerSelect.append(el('option',selected.room+' / '+selected.rate+' — '+offers[0].total+' RUB (сохранённый расчёт)').val(0));
            }
            offerSelect.on('change',function(){offerRules.empty();if(offerSelect.val()!=='')cancellationTerms(offerRules,(offers[+offerSelect.val()]||{}).rules);});
            content.append(button(state.isDraft?'Проверить изменения заявки':'Проверить перед отправкой','btn-success',function(){if(!validAges())return;if(offerSelect.val()===null||offerSelect.val()===''||!offers.length){error('Сначала выберите доступный номер и тариф.');return;}prepare(state.isDraft?'draft-save':(modify?'modify':'create'),input());}).css('margin-right','10px'),button('Назад','btn-default',render));
        }
        function closeDraft(){
            content.empty();content.append(el('h4','Закрытие предварительной заявки'));
            var reason=field(content,'Причина закрытия','text','');
            content.append(button('Проверить','btn-default',function(){prepare('draft-close',{reason:reason.val()});}),button('Назад','btn-default',render));
        }
        function cancel(waive) {
            if(poll)clearTimeout(poll);content.empty();content.append(el('h4',waive?'Отмена без штрафа — только для администратора':'Отмена брони'));
            var reason=field(content,'Причина отмены (обязательно)','text','').css('min-width','450px');
            content.append(button('Рассчитать и проверить','btn-danger',function(){prepare(waive?'waive':'cancel',{reason:reason.val()});}),button('Назад','btn-default',render).css('margin-left','10px'));
        }
        function prepare(operation,input) {
            api('prepare',{operation:operation,revision:state.revision,input:JSON.stringify(input)},function(d){
                content.empty();var local=operation==='draft-save'||operation==='draft-close';content.append(el('h4',local?'Проверьте перед сохранением':'Проверьте перед отправкой'));var s=d.summary;
                if(s.before){content.append(boldLine('Сейчас'));summary(content,s.before);}
                if(s.after){content.append(boldLine(local?'Будет сохранено в заявке':'Будет передано в Comfort Booking'));summary(content,s.after);}
                if(s.penaltyAmount!==undefined){line(content,'Бронь',s.number);line(content,'Штраф к передаче',s.penaltyAmount+' '+s.currency);if(operation!=='waive')line(content,'Штраф по сохранённому правилу',s.standardPenalty+' '+s.currency);line(content,'Причина',s.reason);}
                if(s.documents){content.append(boldLine('Документы — только для сайта и CRM'));documentSummary(content,s.documents);}
                cancellationTerms(content,s.rules,s.cancellationEstimate);if(operation==='draft-close')line(content,'Причина',s.reason);content.append(el('p',local?'Изменения сохраняются только в заявке. В отель ничего не отправляется.': 'Расчёт действует 2 минуты. После отправки нужно дождаться подтверждения TravelLine.','text-muted'));
                var confirmText=local?(operation==='draft-close'?'Закрыть заявку без создания брони?':'Сохранить изменения предварительной заявки?'):s.after?'Передать '+(operation==='create'?'новую бронь':'изменение брони')+' на '+s.after.total+' RUB?':'Отменить бронь '+s.number+' со штрафом '+s.penaltyAmount+' '+s.currency+'?';
                var submit=button(local?'Подтвердить и сохранить':'Подтвердить и отправить',operation==='cancel'||operation==='waive'?'btn-danger':'btn-success',function(){if(!w.confirm(confirmText))return;commit();});
                function commit(){api('commit',{token:d.token},function(result){state=result;render();},function(){submit.text('Повторить тот же запрос');});}
                content.append(submit,button('Вернуться к состоянию брони','btn-default',load).css('margin-left','10px'));
            });
        }
        if(autoOpen){body.show();load();}
    };
})(window, jQuery);
