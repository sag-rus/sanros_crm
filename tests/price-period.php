<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
require __DIR__.'/../core/price.php';

class PeriodTestDb {
    public $writes = [];
    function getOne($sql, ...$args) {
        if (strpos($sql, 'SELECT id_obj FROM date_price') === 0) return 259;
        if (strpos($sql, 'FROM price_live_catalogue') !== false) return false;
        throw new LogicException($sql);
    }
    function getRow($sql, ...$args) {
        if (strpos($sql, 'FROM external_price_state') !== false) return false;
        throw new LogicException($sql);
    }
    function query($sql, ...$args) { $this->writes[] = [$sql, $args]; }
}

foreach (['save_date_price_manager', 'update_date_price_manager'] as $action) {
    $adding = $action === 'save_date_price_manager';
    foreach ([
        ['2027-06-01', '2027-05-15', false],
        ['2027-01-01', '2026-12-31', false],
        ['2027-02-29', '2027-03-01', false],
        ['2027-01-01', '2027-02-31', false],
        ['2027-01-01', '2027-1-2', false],
        ['', '2027-05-15', false],
        ['2027-05-15', null, false],
        [['2027-01-01'], '2027-02-01', false],
        ['2027-06-16', '2027-06-30', true],
        ['2026-12-31', '2027-01-01', true],
        ['2028-02-29', '2028-02-29', true],
    ] as [$start, $end, $valid]) {
        $db = new PeriodTestDb();
        $_POST = ['id'=>$adding ? 259 : 38116, 'start'=>$start, 'end'=>$end];
        http_response_code(200);
        ob_start();
        $result = $action($db);
        $message = ob_get_clean();
        if (!$valid) {
            if ($db->writes || http_response_code() !== 422 || $result !== false || !$message) {
                throw new RuntimeException($action.': invalid dates not blocked');
            }
            if ($start === '2027-06-01' && $message !== 'Дата окончания не может быть раньше даты начала.') {
                throw new RuntimeException('Unexpected warning');
            }
        } elseif (count($db->writes) !== 1 || http_response_code() !== 200 || $message !== ''
            || $db->writes[0][1] !== ($adding ? [259,$start,$end] : [$start,$end,38116])
            || $result !== ($adding ? null : 259)) {
            throw new RuntimeException($action.': valid operation changed');
        }
    }
}
echo "Price periods: 22 handler checks passed\n";
