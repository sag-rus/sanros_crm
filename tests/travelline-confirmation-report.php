<?php

require __DIR__.'/../tools/restore-yandex-quota-sources.php';

function quotaLogFixture($source)
{
    return print_r(['data'=>[
        'func'=>'booking_object', 'source'=>$source, 'site'=>'санатории-россии.рф',
        'id_obj'=>45, 'tel'=>'70000000001'
    ]], true).PHP_EOL;
}

$log = fopen('php://temp', 'w+');
fwrite($log, quotaLogFixture('yandex-direct')."ID=10 bnovo_in_sql=0"
    .quotaLogFixture('yandex-direct')."ID=11 bnovo_in_sql=0"
    .quotaLogFixture('other')."ID=11 bnovo_in_sql=0"
    .quotaLogFixture('other')."ID=12 bnovo_in_sql=0"
    .quotaLogFixture('yandex-direct'));
rewind($log);
if (array_keys(quotaDirectLogRecords($log)) !== [10]) throw new RuntimeException('Ambiguous or unlinked log records accepted');
fclose($log);

$report = file_get_contents(__DIR__.'/../core/report/general.php');
if (!preg_match('/\$travellineConfirmation = "([^"]+)";/', $report, $m)) throw new RuntimeException('Report condition missing');
$confirmed = $m[1];
$db = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
$db->exec("CREATE TABLE reckoning (id INTEGER, source INTEGER);
    CREATE TABLE booking (bid INTEGER, confirm INTEGER, id_travelline TEXT, status TEXT);
    INSERT INTO reckoning VALUES (1,2),(2,2),(3,2),(4,2),(5,2),(6,3),(7,2);
    INSERT INTO booking VALUES (1,1,'TL-1','new'),(1,1,'TL-2','new'),
        (2,1,'0','new'),(3,0,'TL-3','new'),(4,1,'TL-4','cancelled'),(6,1,'TL-6',NULL),(7,1,NULL,'new')");
$labels = $db->query("SELECT id, ".$confirmed." FROM reckoning ORDER BY id")->fetchAll(PDO::FETCH_KEY_PAIR);
$filtered = $db->query("SELECT id FROM reckoning WHERE source=2 AND ".$confirmed)->fetchAll(PDO::FETCH_COLUMN);
if (array_map('intval', $labels) !== [1=>1,2=>0,3=>0,4=>0,5=>0,6=>1,7=>0] || array_map('intval', $filtered) !== [1]) {
    throw new RuntimeException('Wrong TravelLine confirmation badge or result when combined with Yandex');
}
echo "PASS: explicit log IDs, no ambiguous matches, exact TravelLine confirmation, combined Yandex filter\n";
