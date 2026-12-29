// Run with Node 18+ and jsdom. No connection to the CRM database or actual downloads.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const {window: w} = new JSDOM('<body><div id="body"><div id="data"><div id="filter_res"></div></div></div></body>',
    {url:'http://crm.example/CRM/', runScripts:'outside-only'});
Object.assign(w, {TextEncoder, Blob, alert: message => { throw Error(message); }});
function load(path) { w.eval(fs.readFileSync(__dirname + '/../' + path, 'utf8')); }
load('js/jquery-1.9.1.js');
load('modules/report-excel.js');
load('modules/module-report.js');
const $ = w.jQuery;
let file, name;
w.URL.createObjectURL = blob => { file = blob; return 'blob:report'; };
w.HTMLAnchorElement.prototype.click = function () { name = this.download; };
w.show_modal = html => { $('.modal').remove(); $('body').append(html); };
w.show_loader_element = w.show_tooltip = () => {};
$.fn.tablesorter = function () { return this; };

async function download(scope) {
    const button = $(scope).find('.crm-report-excel');
    assert.equal(button.length, 1);
    assert.equal(button.text().trim(), 'Скачать в формате Excel');
    file = undefined;
    button.trigger('click');
    assert.match(name, /\.xlsx$/);
    const bytes = Buffer.from(await file.arrayBuffer());
    const parts = {};
    let offset = 0;
    while (bytes.readUInt32LE(offset) === 0x04034b50) {
        const start = offset+30;
        const body = start + bytes.readUInt16LE(offset+26);
        offset = body + bytes.readUInt32LE(offset+18);
        const xml = bytes.toString('utf8',body,offset);
        const doc = new w.DOMParser().parseFromString(xml, 'application/xml');
        assert.equal(doc.querySelector('parsererror'),null);
        parts[bytes.toString('utf8',start,body)] = doc;
    }
    assert.equal(Object.keys(parts).length,6);
    const sheet = parts['xl/worksheets/sheet1.xml'];
    assert.equal(sheet.querySelector('f'), null);
    return Array.from(sheet.querySelectorAll('row'), row => Array.from(row.querySelectorAll('c'), c => c.textContent));
}

async function test() {
    const rows = [11,22,33].map(id => '<tr id="tr_'+id+'"><td><input type="checkbox" class="check_mass" value="'+id+'"></td>'+
        '<td>'+id+'</td><td>Иванов &amp; Ко<br>Ёлкина</td><td>17-12-2026<br>13:45:00</td><td>12 345,67 ₽</td>'+
        '<td>=1+2</td><td>0012345</td></tr>');
    const table = '<table class="table" id="tbl_filter"><thead><tr><th><input type="checkbox"></th><th>№</th>'+
        '<th>ФИО</th><th>Заявка</th><th>Сумма</th><th>Примечание</th><th>Телефон</th></tr></thead>'+
        '<tbody>'+rows.join('')+'</tbody></table>';
    $.ajax = options => options.success(table);
    w.filter_do_update();
    w.filter_do_update();
    $('#tr_22').prependTo('#tbl_filter tbody');
    $('#tr_22 input,#tr_11 input').prop('checked',true);
    const all = await download('#filter_res');
    assert.equal(all.length,4);
    assert.deepEqual(all[0],['№','ФИО','Заявка','Сумма','Примечание','Телефон']);
    assert.deepEqual(all[1],['22','Иванов & Ко\nЁлкина',String(Date.UTC(2026,11,17,13,45)/86400000+25569),'12345.67','=1+2','0012345']);
    w.show_reckoning_registry();
    assert.deepEqual(await download('.modal-header'),all.slice(0,3));
    assert.equal(name,'Реестр заявок.xlsx');
    if (process.argv.includes('--sample')) process.stdout.write(Buffer.from(await file.arrayBuffer()));

    const panel = $('#filter_res').html('<table class="table"><thead><tr><th rowspan="2">Месяц</th>'+
        '<th colspan="2">Оплаты туриста</th></tr><tr><th>Кол-во</th><th>Сумма</th></tr></thead>'+
        '<tbody><tr><td>Январь</td><td>15</td><td>15 000,50</td></tr><tr><td colspan="2">Итого</td><td>15000.50</td></tr></tbody></table>');
    w.CrmReportExcel.attach(panel,'Платежи');
    assert.deepEqual(await download('#filter_res'), [
        ['Месяц','Оплаты туриста — Кол-во','Оплаты туриста — Сумма'],['Январь','15','15000.5'],['Итого','','15000.5']
    ]);
    w.CrmReportExcel.attach(panel.html('<table class="tbl-filter table"><thead><tr><th>№</th><th>Объект</th><th>Сумма платежа</th></tr></thead>'+
        '<tbody><tr><td>21</td><td>Отель &amp; СПА <span class="label label-danger" title="Comfort Booking">CB</span></td><td>750.00</td></tr></tbody></table>'),'Платежи');
    assert.deepEqual((await download('#filter_res'))[1],['21','Отель & СПА CB','750']);
    w.CrmReportExcel.attach(panel.html('<table class="table"><tr><th>Объект</th><th colspan="2">Заездов</th></tr>'+
        '<tr><td>Санаторий</td><td>10</td><td><i class="fa fa-long-arrow-down"></i> 20%</td></tr></table>'),'Объекты');
    assert.deepEqual((await download('#filter_res'))[1],['Санаторий','10','-0.2']);
    w.CrmReportExcel.attach(panel.html('Нет данных'),'Бонусы');
    assert.equal(panel.find('button').length,0);
    w.CrmReportExcel.calendar(panel, [{start:'2026-12-7',title:'15 (3)'}]);
    assert.deepEqual((await download('#filter_res'))[1],['46363','15','3']);
    w.CrmReportExcel.attach(panel.html('<table class="table"><tr><td>Ёлкина</td><td>Сайт</td><td>01.01.2027</td><td>Анна</td></tr></table>'),
        'Заказы звонка',['Турист','Сайт','Дата','Менеджер']);
    assert.deepEqual((await download('#filter_res'))[1],['Ёлкина','Сайт','46388','Анна']);
    w.CrmReportExcel.paymentSummary($('.modal').html('<div class="modal-header"><h4 class="modal-title">Сводка</h4></div>'+
        '<div class="list-group-item"><div class="form-group"><label>Всего</label><div>12 345,60</div></div></div>'));
    assert.deepEqual((await download('.modal-header'))[1],['Всего','12345.6']);
    if (!process.argv.includes('--sample')) console.log('Report Excel UI: OK');
}
test().finally(() => w.close());
