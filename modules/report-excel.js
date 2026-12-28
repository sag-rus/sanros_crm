// Build the XLSX from the displayed report. No client data is posted back or sent to external services.
window.CrmReportExcel = (function ($) {
    'use strict';

    const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

    // ZIP STORE: the six OOXML parts are UTF-8 bytes. No network, server temp files or compression API required.
    function archive(parts) {
        const encoder = new TextEncoder();
        const crcTable = new Uint32Array(256);
        for (let i = 0; i < 256; i++) {
            let v = i;
            for (let k = 0; k < 8; k++) v = (v >>> 1) ^ ((v & 1) ? 0xedb88320 : 0);
            crcTable[i] = v;
        }
        const entries = [], directory = [];
        let offset = 0, size = 0;
        for (const [path, content] of Object.entries(parts)) {
            const name = encoder.encode(path), bytes = encoder.encode(content);
            let crc = -1;
            for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
            const local = new DataView(new ArrayBuffer(30));
            local.setUint32(0, 0x04034b50, true);
            local.setUint16(4, 20, true);
            local.setUint16(12, 33, true); // DOS epoch
            local.setUint32(14, ~crc, true);
            local.setUint32(18, bytes.length, true);
            local.setUint32(22, bytes.length, true);
            local.setUint16(26, name.length, true);
            const central = new DataView(new ArrayBuffer(46));
            central.setUint32(0, 0x02014b50, true);
            central.setUint16(4, 20, true);
            new Uint8Array(central.buffer, 6, 26).set(new Uint8Array(local.buffer, 4));
            central.setUint32(42, offset, true);
            entries.push(local.buffer, name, bytes);
            directory.push(central.buffer, name);
            offset += 30 + name.length + bytes.length;
            size += 46 + name.length;
        }
        const end = new DataView(new ArrayBuffer(22));
        end.setUint32(0, 0x06054b50, true);
        end.setUint16(8, directory.length / 2, true);
        end.setUint16(10, directory.length / 2, true);
        end.setUint32(12, size, true);
        end.setUint32(16, offset, true);
        return new Blob([...entries, ...directory, end.buffer], {type: mime});
    }

    function xml(value) {
        return value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '')
            .replace(/_x([0-9a-f]{4})_/ig, '_x005F_x$1_')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function column(n) {
        let s = '';
        for (; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s;
        return s;
    }

    function cell(ref, text, label, header) {
        const number = (value, style) => '<c r="' + ref + '" s="' + style + '"><v>' + value + '</v></c>';
        if (!header && !/телефон|плат\.?\s*пор|^(фио|объект|турист|клиент|отдыхающий|примечание|подробности|сайт|email|агентство|менеджер|кампания)$/i.test(label)) {
            const d = text.match(/^(\d{1,2})[.-](\d{1,2})[.-](\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
            if (d) {
                const date = new Date(Date.UTC(+d[3], d[2]-1, +d[1], +d[4]||0, +d[5]||0, +d[6]||0));
                if (+d[3] >= 1901 && date.getUTCDate() === +d[1] && date.getUTCMonth() === d[2]-1)
                    return number(date.getTime()/86400000 + 25569, d[4] ? 4 : 3);
            }
            const m = text.match(/^(-?(?:0|[1-9]\d*|[1-9]\d{0,2}(?: \d{3})+)(?:[.,]\d+)?)\s*(%|₽|руб\.?)?$/i);
            if (m && m[1].replace(/\D/g, '').length <= 15) {
                const value = Number(m[1].replace(/ /g, '').replace(',', '.'));
                if (m[2] === '%') return number(value/100, 5);
                return number(value, /[.,]\d{1,2}$/.test(m[1]) || m[2] ? 2 : 0);
            }
        }
        // Literal strings, including those starting with =, +, - or @, never become formulas.
        if (text.length > 32767) throw new Error('В ячейке ' + ref + ' больше 32 767 символов.');
        return '<c r="' + ref + '" s="' + (header ? 1 : 0) + '" t="inlineStr"><is><t xml:space="preserve">' + xml(text) + '</t></is></c>';
    }

    const styles = '<styleSheet xmlns="' + ns + '">' +
        '<numFmts count="2"><numFmt numFmtId="164" formatCode="dd.mm.yyyy"/><numFmt numFmtId="165" formatCode="dd.mm.yyyy hh:mm:ss"/></numFmts>' +
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>' +
        '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
        '<fill><patternFill patternType="solid"><fgColor rgb="FF146747"/><bgColor indexed="64"/></patternFill></fill></fills>' +
        '<borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="6">' + [0,0,4,164,165,10].map((fmt, i) =>
            '<xf xfId="0" numFmtId="' + fmt + '" fontId="' + (i===1?1:0) + '" fillId="' + (i===1?2:0) +
            '" borderId="0" applyFont="1" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>'
        ).join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

    function workbook(title, rows) {
        const labels = rows[0], widths = labels.map(() => 14);
        if (rows.length > 1048576 || labels.length > 16384) throw new Error('Слишком много данных для одного листа Excel.');
        const data = rows.map((row, i) => {
            if (row.length !== labels.length) throw new Error('Не совпадает число столбцов в строке ' + (i+1));
            const cells = row.map((text, j) => {
                for (const line of text.split('\n')) widths[j] = Math.min(60, Math.max(widths[j], Math.ceil(line.length*1.25)+5));
                return cell(column(j+1)+(i+1), text, labels[j], i===0);
            });
            return '<row r="' + (i+1) + '">' + cells.join('') + '</row>';
        });
        const cols = widths.map((w, j) => '<col min="' + (j+1) + '" max="' + (j+1) + '" width="' + w + '" customWidth="1"/>');
        const rels = children => '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + children + '</Relationships>';
        const link = (id, kind, path) => '<Relationship Id="rId' + id + '" Type="' + rel + '/' + kind + '" Target="' + path + '"/>';
        return archive({
            '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
                '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
                '<Override PartName="/xl/workbook.xml" ContentType="' + mime + '.main+xml"/>' +
                '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
                '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
            '_rels/.rels': rels(link(1, 'officeDocument', 'xl/workbook.xml')),
            'xl/workbook.xml': '<workbook xmlns="' + ns + '" xmlns:r="' + rel + '"><sheets><sheet name="' +
                xml(title.slice(0,31)) + '" sheetId="1" r:id="rId1"/></sheets></workbook>',
            'xl/_rels/workbook.xml.rels': rels(link(1, 'worksheet', 'worksheets/sheet1.xml') + link(2, 'styles', 'styles.xml')),
            'xl/styles.xml': styles,
            'xl/worksheets/sheet1.xml': '<worksheet xmlns="' + ns + '"><sheetViews><sheetView workbookViewId="0">' +
                '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
                '<cols>' + cols.join('') + '</cols><sheetData>' + data.join('') + '</sheetData>' +
                '<autoFilter ref="A1:' + column(labels.length) + rows.length + '"/></worksheet>'
        });
    }

    function content(node) {
        if (node.nodeType === 3) return node.nodeValue.replace(/\s+/g, ' ');
        if (node.nodeType !== 1 || node.hidden || node.style.display === 'none' ||
            node.matches('script,style,input,select,button,.tooltip,.hidden,.sr-only,.btn,.dropdown-menu')) return '';
        if (node.tagName === 'BR') return '\n';
        if (node.matches('.fa-long-arrow-down')) return '-';
        if (node.matches('.fa')) return '';
        return Array.from(node.childNodes, content).join('');
    }

    function value(node) {
        return content(node).trim().replace(/ *\n+ */g, '\n').replace(/ +/g, ' ').replace(/^-\s+(?=\d)/, '-');
    }

    // Collapse grouped headings into one row so each Excel column can be sorted and filtered.
    function headings(table) {
        const first = table.rows[0];
        const rows = table.tHead ? Array.from(table.tHead.rows) : first && first.querySelector('th') ? [first] : [];
        const labels = [], occupied = [];
        rows.forEach((row, i) => {
            let j = 0;
            for (const cell of row.cells) {
                while (occupied[j] > i) j++;
                const name = value(cell).replace(/\n/g, ' ');
                for (let k=0; k<cell.colSpan; k++, j++) {
                    const suffix = rows.length===1 && k>0 ? ' — изменение, %' : '';
                    labels[j] = (labels[j] ? labels[j] + ' — ' : '') + name + suffix;
                    occupied[j] = i + cell.rowSpan;
                }
            }
        });
        return {labels, count:rows.length};
    }

    function tableRows(table, custom) {
        const head = headings(table);
        const labels = custom || head.labels;
        const keep = labels.map((name, j) => name ? j : -1).filter(j => j >= 0);
        const rows = [keep.map(j => labels[j])];
        for (const row of Array.from(table.rows).slice(head.count)) {
            if (row.hidden || row.style.display === 'none' || row.classList.contains('hidden')) continue;
            const cells = [];
            for (const td of row.cells) {
                cells.push(value(td));
                for (let k=1; k<td.colSpan; k++) cells.push('');
            }
            if (cells.length > labels.length) throw new Error('В таблице больше столбцов, чем заголовков.');
            rows.push(keep.map(j => cells[j] || ''));
        }
        return rows;
    }

    function button(title, read) {
        return $('<button type="button" class="btn btn-success btn-sm crm-report-excel" style="margin:5px 8px">' +
            '<i class="fa fa-download" aria-hidden="true"></i> Скачать в формате Excel</button>').on('click', function () {
            try {
                const rows = read();
                if (rows.length < 2 || !rows[0].length) throw new Error('Нет данных для выгрузки.');
                const link = document.createElement('a');
                link.download = title + '.xlsx';
                link.href = URL.createObjectURL(workbook(title, rows));
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(link.href), 60000);
            } catch (e) {
                alert('Не удалось скачать отчёт. ' + e.message);
            }
        });
    }

    function attach(container, title, labels) {
        container.find('table.table').each(function () {
            if (this.rows.length <= headings(this).count) return;
            button(title, () => tableRows(this, labels)).insertBefore(this);
        });
    }

    function modalButton(modal, title, read) {
        button(title, read).addClass('pull-right').css('margin-top', '-4px').insertBefore(modal.find('.modal-title').first());
    }

    function registry(modal, source) {
        const table = modal.find('.modal-body table')[0];
        if (!table || !table.rows.length || !source.length) return;
        // The modal copies only selected rows, stripping the first (checkbox) column.
        const labels = headings(source[0]).labels.slice(1);
        modalButton(modal, 'Реестр заявок', () => tableRows(table, labels));
    }

    function paymentSummary(modal) {
        const items = modal.find('.list-group-item .form-group');
        if (items.length) modalButton(modal, 'Сумма оплаты в санаторий', () =>
            [['Показатель','Значение'], ...items.toArray().map(row => Array.from(row.children, value))]);
    }

    function comparison(container) {
        const items = container.find('.list-group-item .form-group');
        if (items.length) button('Модуль сравнения цен', () =>
            [['Дата','Объект','Срок действия','Тариф','Запрос на оплату'], ...items.toArray().map(row =>
                [...Array.from(row.children).slice(0,4).map(value), row.children[5].textContent.trim()])
            ]).prependTo(container);
    }

    function calendar(container, events) {
        if (!events || !events.length) return;
        const rows = [['Дата заезда','Заезды','Неоплаченные']];
        for (const event of events) {
            const [year, month, day] = String(event.start).split('-');
            const counts = String(event.title).match(/\d+/g);
            rows.push([day+'.'+month+'.'+year, counts[0], counts[1] || '0']);
        }
        button('Календарь заездов', () => rows).appendTo(container);
    }

    return {attach, registry, paymentSummary, comparison, calendar};
})(jQuery);
