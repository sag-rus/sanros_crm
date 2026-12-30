const assert = require('assert');
const fs = require('fs');
const {JSDOM} = require('jsdom');
const read = file => fs.readFileSync(__dirname + '/../' + file, 'utf8');
const common = read('modules/function.js');
const actions = read('modules/module-object.js');
const warning = 'Дата окончания не может быть раньше даты начала.';

for (const adding of [true, false]) {
    const dom = new JSDOM('<div class="date-price"><input id="date-start" class="datepicker">' +
        '<input id="date-end" class="datepicker"></div>', {runScripts:'outside-only'});
    const w = dom.window;
    for (const script of ['jquery-1.9.1', 'jquery-ui', 'jquery.inputmask', 'jquery.inputmask.date.extensions']) {
        w.eval(read('js/' + script + '.js'));
    }
    const $ = w.jQuery;
    const warningStart = common.indexOf('function show_warning(');
    w.eval(common.slice(warningStart, common.indexOf('function clear_mistake(', warningStart)));
    w.eval(common.slice(common.indexOf('function show_datepicker('), common.indexOf('function date_sum(')));
    w.eval(actions.slice(actions.indexOf('function save_date_price_manager('), actions.indexOf('function show_dates_copy_prices(')));
    const action = adding ? 'save_date_price_manager' : 'update_date_price_manager';
    const id = adding ? 259 : 38116;
    if (!adding) {
        $('#date-start').val('2027-06-01');
        $('#date-end').val('2027-05-15');
    }
    w.show_datepicker();
    const calls = [], completed = [];
    $.ajax = options => calls.push(options);
    w.remove_all_windows = () => completed.push('closed');
    w.show_alert = text => completed.push(text);
    w.view_dates_price_object = object => completed.push(Number(object));
    const set = (key, date) => $('#date-' + key).val(date).trigger('change');
    if (adding) {
        w[action](id);
        assert.strictEqual(calls.length, 0);
        set('start', '01.06.2027');
        set('end', '15.05.2027');
    }
    w[action](id);
    assert.strictEqual(calls.length, 0);
    assert($('.warning-alert').text().includes(warning));
    assert.strictEqual($('#date-end').val(), '15.05.2027');
    set('end', '01.06.2027');
    w[action](id);
    assert.strictEqual(calls.length, 1);
    assert.strictEqual(calls[0].data.start, '2027-06-01');
    assert.strictEqual(calls[0].data.end, '2027-06-01');
    calls[0].error({status:422, responseText:warning});
    assert($('.warning-alert').text().includes(warning));
    assert.deepStrictEqual(completed, []);
    set('start', '31.12.2026');
    set('end', '01.01.2027');
    w[action](id);
    assert.deepStrictEqual({...calls[1].data}, {func:action, id, start:'2026-12-31', end:'2027-01-01'});
    calls[1].success(adding ? '' : '259');
    assert.deepStrictEqual(completed, ['closed', 'Готово...', 259]);
    dom.window.close();
}
console.log('Price period add and edit UI checks passed');
