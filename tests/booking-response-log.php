<?php
if (PHP_SAPI !== 'cli') exit(1);
require __DIR__.'/../core/sync/booking-response-log.php';

function checkBookingLog($ok, $case)
{
    if (!$ok) throw new LogicException($case);
}

class BookingLogFixture
{
    public $answer;
    public $overflow;
    public $fail;
    public function query($sql, ...$args)
    {
        if (strpos($sql, 'INSERT INTO `1_vpn_booking_response`') === 0) {
            if ($this->fail === 'overflow') return false;
            checkBookingLog($args[0] === 45 && strpos($sql, 'COMPRESS(?s)') !== false, 'wrong body key');
            $this->overflow = $args[1];
            return true;
        }
        checkBookingLog(strpos($sql, 'UPDATE `1_vpn_req_log`') === 0
            && $args[1] === 45 && $args[2] === 'get_booking_data', 'wrong log row');
        if ($this->fail === 'exception') throw new RuntimeException('synthetic private data');
        if ($this->fail === 'update') return false;
        checkBookingLog(strlen($args[0]) <= 65535, 'TEXT overflow');
        $this->answer = $args[0];
        return true;
    }
    public function affectedRows() { return $this->fail === 'missing' ? 0 : 1; }
}

$empty = ['title'=>'', 'msg'=>'', 'success'=>1, 'result'=>[]];
$batch = $empty;
$batch['result'] = array_fill(0, 39, ['guests'=>array_fill(0, 10, ['name'=>"Тест ' «№»", 'note'=>'🏠'])]);
checkBookingLog(strlen(print_r($batch, true)) > 65535 && strlen(json_encode($batch)) < 65535, 'fixture');
foreach ([$empty, $batch] as $response) {
    $db = new BookingLogFixture();
    $wire = json_encode($response);
    checkBookingLog(BookingResponseLog::write($db, 45, $wire, count($response['result']))
        && $wire === $db->answer && $db->overflow === null, 'wire JSON mismatch');
}
foreach ([65534, 65535, 65536, 250000] as $bytes) {
    $db = new BookingLogFixture();
    $wire = json_encode(['result'=>[str_repeat('x', $bytes - strlen('{"result":[""]}'))]]);
    checkBookingLog(strlen($wire) === $bytes && BookingResponseLog::write($db, 45, $wire, 1), 'boundary');
    if ($bytes <= 65535) {
        checkBookingLog($db->answer === $wire && $db->overflow === null, 'inline');
    } else {
        $ref = json_decode($db->answer, true);
        checkBookingLog($db->overflow === $wire && $ref['request_id'] === 45 && $ref['bytes'] === $bytes
            && $ref['bookings'] === 1 && hash('sha256', $db->overflow) === $ref['sha256'], 'overflow');
    }
}
foreach (['exception', 'update', 'missing', 'overflow'] as $mode) {
    $db = new BookingLogFixture();
    $db->fail = $mode;
    checkBookingLog(!BookingResponseLog::write($db, 45, $mode === 'overflow' ? $wire : '{}', 0), $mode);
    if ($mode === 'overflow') checkBookingLog($db->answer === null, 'dangling pointer');
}
$db = new BookingLogFixture();
checkBookingLog(!BookingResponseLog::write($db, 0, '{}', 0) && $db->answer === null, 'stale ID');
checkBookingLog(!BookingResponseLog::write($db, 45, false, 0)
    && json_decode($db->answer, true)['log_error'] === 'json_encode', 'JSON failure');
echo "PASS: exact JSON, TEXT boundaries, overflow integrity, failed inserts and updates\n";
