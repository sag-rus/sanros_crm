<?php
// Run explicitly on CRM. Synthetic rows exist only in this connection's temporary tables.
if (PHP_SAPI !== 'cli' || ($argv[1] ?? '') !== '--temporary') exit(1);
define('_FOLDERSITE_', dirname(__DIR__));
require _FOLDERSITE_.'/config.php';
require _FOLDERSITE_.'/core/lib/Mysql.Class.php';
require _FOLDERSITE_.'/core/functions.php';
require _FOLDERSITE_.'/core/sync/booking-response-log.php';

$db = connect_to_MySQL_directory();
if (!$db->query("CREATE TEMPORARY TABLE tmp_vpn_log LIKE `1_vpn_req_log`")
    || !$db->query("CREATE TEMPORARY TABLE tmp_vpn_body LIKE `1_vpn_booking_response`")) {
    throw new RuntimeException('Cannot create isolated test tables');
}

$fixture = new class($db) {
    private $db;
    public function __construct($db) { $this->db = $db; }
    public function affectedRows() { return $this->db->affectedRows(); }
    public function query($sql, ...$args)
    {
        $sql = strtr($sql, ['`1_vpn_req_log`'=>'tmp_vpn_log', '`1_vpn_booking_response`'=>'tmp_vpn_body']);
        if (strpos($sql, 'UPDATE tmp_vpn_log ') !== 0 && strpos($sql, 'INSERT INTO tmp_vpn_body ') !== 0) {
            throw new LogicException('Unexpected test statement');
        }
        return $this->db->query($sql, ...$args);
    }
};
foreach ([50469, 65535, 65536, 250000] as $bytes) {
    $payload = ['success'=>1, 'result'=>[['name'=>"Тест ' & 🏠", 'note'=>'']]];
    $payload['result'][0]['note'] = str_repeat('x', $bytes - strlen(json_encode($payload)));
    $wire = json_encode($payload);
    if (!$db->query("INSERT INTO tmp_vpn_log SET `datetime`=NOW(), ip='', action='get_booking_data', `query`='', answer=''")) {
        throw new RuntimeException('Test row failed');
    }
    $id = $db->insertId();
    if (!BookingResponseLog::write($fixture, $id, $wire, 1)) {
        throw new RuntimeException('Test log write failed');
    }
    $stored = $db->getOne('SELECT answer FROM tmp_vpn_log WHERE id=?i', $id);
    if ($bytes > 65535) {
        $ref = json_decode($stored, true);
        $stored = $db->getOne('SELECT UNCOMPRESS(body_zlib) FROM tmp_vpn_body WHERE request_id=?i', $id);
        if ($ref['request_id'] !== (int)$id || $ref['sha256'] !== hash('sha256', $stored)) {
            throw new RuntimeException('Invalid body reference');
        }
    }
    if (strlen($wire) !== $bytes || $stored !== $wire) throw new RuntimeException('Response differs');
    echo "PASS: $bytes bytes round-tripped\n";
}
